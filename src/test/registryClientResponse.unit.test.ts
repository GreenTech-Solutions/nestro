import { EventEmitter } from 'node:events';
import { readFile } from 'node:fs/promises';
import * as https from 'node:https';
import type { IncomingMessage } from 'node:http';
import { ABBREVIATED_REGISTRY_RESPONSE_MAX_BYTES, REGISTRY_RESPONSE_MAX_BYTES } from '../config';
import * as vscode from 'vscode';
import { setWorkspaceFolders } from './fixtures';
import { createMockRequest, mockNpmrcFiles, mockRegistryResponse, toClientRequest } from './fixtures/registryClientHarness';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPackageMetadataFromRegistry } from '../utils/registryClient';

vi.mock('node:fs/promises', () => ({
  readFile: vi.fn(),
}));
vi.mock('node:https', () => ({
  get: vi.fn(),
}));
vi.mock('node:os', () => ({
  homedir: vi.fn(() => '/home/user'),
}));

const resolveYarnFamilyMock = vi.hoisted(() => vi.fn());

vi.mock('../utils/yarnFamily', async () => {
  const { runWithYarnFamilyMemoPassthrough } = await import('./fixtures/yarnFamilyMemo');
  return {
    resolveYarnFamily: resolveYarnFamilyMock,
    runWithYarnFamilyMemo: runWithYarnFamilyMemoPassthrough,
  };
});

describe('fetchPackageMetadataFromRegistry()', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('NO_PROXY', '');
    vi.stubEnv('no_proxy', '');
    vi.mocked(readFile).mockRejectedValue(new Error('missing npmrc'));
    resolveYarnFamilyMock.mockResolvedValue({ family: 'unknown', source: 'version-probe' });
    setWorkspaceFolders([{ uri: { fsPath: '/workspace' } }]);
    vi.mocked(vscode.workspace.getWorkspaceFolder).mockImplementation((uri: { fsPath: string }) => {
      return vscode.workspace.workspaceFolders?.find(folder => uri.fsPath.startsWith(`${folder.uri.fsPath}/`));
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('never applies HTTPS auth configuration to an HTTP registry', async () => {
    mockNpmrcFiles({
      '/workspace/.npmrc': [
        'registry=http://registry.example.com',
        '//registry.example.com/:_authToken=plaintext-token',
      ].join('\n'),
    });

    await expect(fetchPackageMetadataFromRegistry('react', '/workspace/package.json')).resolves.toEqual({
      kind: 'unavailable',
      reason: 'configuration-unavailable',
      privateRegistry: true,
    });
    expect(https.get).not.toHaveBeenCalled();
  });

  it('returns a transport outcome with the HTTP status for a missing package', async () => {
    mockRegistryResponse(JSON.stringify({ error: 'Not found' }), 404);

    await expect(fetchPackageMetadataFromRegistry('missing-package')).resolves.toEqual({
      kind: 'transport-error',
      reason: 'http-status',
      statusCode: 404,
    });
    expect(https.get).toHaveBeenCalledTimes(1);
  });

  it('returns a transport outcome with the HTTP status for a server failure', async () => {
    mockRegistryResponse(JSON.stringify({ error: 'Internal Server Error' }), 503);

    await expect(fetchPackageMetadataFromRegistry('@scope/package')).resolves.toEqual({
      kind: 'transport-error',
      reason: 'http-status',
      statusCode: 503,
    });
  });

  it('requests the full packument with gzip and returns publish times', async () => {
    mockRegistryResponse(JSON.stringify({
      'dist-tags': { latest: '1.0.0' },
      time: { '1.0.0': '2026-01-01T00:00:00.000Z' },
      versions: { '1.0.0': {} },
    }));

    await expect(fetchPackageMetadataFromRegistry('react')).resolves.toMatchObject({
      kind: 'success',
      result: { publishTimes: { kind: 'provided' } },
    });
    expect(https.get).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
      headers: expect.objectContaining({ Accept: 'application/json', 'Accept-Encoding': 'gzip' }),
    }), expect.any(Function));
  });

  it('sets a registry request timeout with package context', async () => {
    const requests = [createMockRequest(), createMockRequest()];
    for (const request of requests) {
      vi.mocked(https.get).mockImplementationOnce(() => {
        process.nextTick(() => request.emit('timeout'));
        return toClientRequest(request);
      });
    }

    await expect(fetchPackageMetadataFromRegistry('react')).resolves.toEqual({
      kind: 'timeout',
      timeoutMs: 15000,
    });
    expect(https.get).toHaveBeenCalledTimes(2);
    for (const request of requests) {
      expect(request.setTimeout).toHaveBeenCalledWith(15000);
      expect(request.destroy).toHaveBeenCalledWith(expect.objectContaining({
        message: 'npm registry request timed out after 15000ms for react',
      }));
    }
  });

  it('retries a full-packument timeout with the abbreviated request', async () => {
    mockNpmrcFiles({
      '/workspace/.npmrc': [
        'registry=https://private.example.com/npm/',
        '//private.example.com/npm/:_authToken=private-token',
      ].join('\n'),
    });
    const firstRequest = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce(() => {
      process.nextTick(() => firstRequest.emit('timeout'));
      return toClientRequest(firstRequest);
    });
    mockRegistryResponse(JSON.stringify({ 'dist-tags': {}, versions: { '1.0.0': {} } }));

    await expect(fetchPackageMetadataFromRegistry('react', '/workspace/package.json')).resolves.toMatchObject({
      kind: 'success',
      result: { publishTimes: { kind: 'not-provided' } },
    });
    const calls = vi.mocked(https.get).mock.calls;
    expect(calls).toHaveLength(2);
    expect(calls[0][1]).toMatchObject({ headers: { Accept: 'application/json', Authorization: 'Bearer private-token' } });
    expect(calls[1][1]).toMatchObject({ headers: { Accept: 'application/vnd.npm.install-v1+json', Authorization: 'Bearer private-token' } });
  });

  it('does not retry when the signal aborts the full request', async () => {
    const controller = new AbortController();
    const request = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce(() => {
      process.nextTick(() => controller.abort());
      return toClientRequest(request);
    });

    await expect(fetchPackageMetadataFromRegistry('react', undefined, controller.signal)).resolves.toEqual({ kind: 'aborted' });
    expect(https.get).toHaveBeenCalledTimes(1);
  });

  it('does not retry after the abbreviated request is aborted', async () => {
    const controller = new AbortController();
    const firstRequest = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce(() => {
      process.nextTick(() => firstRequest.emit('timeout'));
      return toClientRequest(firstRequest);
    });
    const secondRequest = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce(() => {
      process.nextTick(() => controller.abort());
      return toClientRequest(secondRequest);
    });

    await expect(fetchPackageMetadataFromRegistry('react', undefined, controller.signal)).resolves.toEqual({ kind: 'aborted' });
    expect(https.get).toHaveBeenCalledTimes(2);
  });

  it('returns a response transport outcome when the response stream errors', async () => {
    const error = new Error('response stream reset');
    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      const response = new EventEmitter() as IncomingMessage;
      response.statusCode = 200;
      process.nextTick(() => {
        callback?.(response);
        response.emit('error', error);
      });
      return toClientRequest(createMockRequest());
    });

    await expect(fetchPackageMetadataFromRegistry('react')).resolves.toEqual({
      kind: 'transport-error',
      reason: 'response',
    });
  });

  it('returns a malformed outcome for invalid JSON', async () => {
    mockRegistryResponse('not valid json');

    await expect(fetchPackageMetadataFromRegistry('react')).resolves.toEqual({
      kind: 'malformed',
      reason: 'json',
    });
  });

  it('ignores a request error that arrives after the request already timed out', async () => {
    const request = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce(() => {
      process.nextTick(() => {
        request.emit('timeout');
        request.emit('error', new Error('stray network error'));
      });
      return toClientRequest(request);
    });
    mockRegistryResponse(JSON.stringify({ 'dist-tags': {}, versions: { '1.0.0': {} } }));

    await expect(fetchPackageMetadataFromRegistry('react')).resolves.toMatchObject({ kind: 'success' });
    expect(https.get).toHaveBeenCalledTimes(2);
  });

  it('retries an oversized full packument with the abbreviated request and keeps authorization', async () => {
    mockNpmrcFiles({
      '/workspace/.npmrc': [
        'registry=https://private.example.com/npm/',
        '//private.example.com/npm/:_authToken=private-token',
      ].join('\n'),
    });
    mockRegistryBody(Buffer.alloc(REGISTRY_RESPONSE_MAX_BYTES + 1));
    mockRegistryResponse(JSON.stringify({ 'dist-tags': {}, versions: { '1.0.0': {} } }));

    await expect(fetchPackageMetadataFromRegistry('large-package', '/workspace/package.json')).resolves.toMatchObject({
      kind: 'success',
      result: { publishTimes: { kind: 'not-provided' } },
    });
    const calls = vi.mocked(https.get).mock.calls;
    expect(calls).toHaveLength(2);
    expect(calls[0][1]).toMatchObject({ headers: { Accept: 'application/json', 'Accept-Encoding': 'gzip', Authorization: 'Bearer private-token' } });
    expect(calls[1][1]).toMatchObject({ headers: { Accept: 'application/vnd.npm.install-v1+json', 'Accept-Encoding': 'gzip', Authorization: 'Bearer private-token' } });
  });

  it('accepts an abbreviated response between the full and abbreviated limits', async () => {
    const padding = 'x'.repeat(REGISTRY_RESPONSE_MAX_BYTES + 1);
    mockRegistryBody(Buffer.alloc(REGISTRY_RESPONSE_MAX_BYTES + 1));
    mockRegistryResponse(JSON.stringify({ 'dist-tags': {}, versions: { '1.0.0': {} }, description: padding }));

    await expect(fetchPackageMetadataFromRegistry('large-package')).resolves.toMatchObject({ kind: 'success' });
    expect(https.get).toHaveBeenCalledTimes(2);
    expect((vi.mocked(https.get).mock.calls[1][1] as { headers: Record<string, string> }).headers.Accept)
      .toBe('application/vnd.npm.install-v1+json');
  });

  it('returns the abbreviated limit when both requests overflow', async () => {
    const fullRequest = mockRegistryBody(Buffer.alloc(REGISTRY_RESPONSE_MAX_BYTES + 1));
    const abbreviatedRequest = mockRegistryBody(Buffer.alloc(ABBREVIATED_REGISTRY_RESPONSE_MAX_BYTES + 1));

    await expect(fetchPackageMetadataFromRegistry('large-package')).resolves.toEqual({
      kind: 'overflow',
      maxBufferBytes: ABBREVIATED_REGISTRY_RESPONSE_MAX_BYTES,
    });
    expect(https.get).toHaveBeenCalledTimes(2);
    expect(fullRequest.destroy).toHaveBeenCalledWith(expect.objectContaining({
      message: 'npm registry response exceeded 20971520 bytes for large-package',
    }));
    expect(abbreviatedRequest.destroy).toHaveBeenCalledWith(expect.objectContaining({
      message: 'npm registry response exceeded 41943040 bytes for large-package',
    }));
  });

  it('does not retry an HTTP failure, including when its body is over the full limit', async () => {
    mockRegistryBody(Buffer.alloc(REGISTRY_RESPONSE_MAX_BYTES + 1), 404);

    await expect(fetchPackageMetadataFromRegistry('missing-package')).resolves.toEqual({
      kind: 'transport-error',
      reason: 'http-status',
      statusCode: 404,
    });
    expect(https.get).toHaveBeenCalledTimes(1);
  });

  it('restarts the abbreviated request after a cross-origin redirect without forwarding credentials', async () => {
    mockNpmrcFiles({
      '/workspace/.npmrc': [
        'registry=https://private.example.com/npm/',
        '//private.example.com/npm/:_authToken=private-token',
      ].join('\n'),
    });
    mockRegistryResponse('', 302, 'https://public.example.com/npm/react');
    mockRegistryBody(Buffer.alloc(REGISTRY_RESPONSE_MAX_BYTES + 1));
    mockRegistryResponse('', 302, 'https://public.example.com/npm/react');
    mockRegistryResponse(JSON.stringify({ 'dist-tags': {}, versions: { '1.0.0': {} } }));

    await expect(fetchPackageMetadataFromRegistry('react', '/workspace/package.json')).resolves.toMatchObject({ kind: 'success' });
    const calls = vi.mocked(https.get).mock.calls;
    expect(calls).toHaveLength(4);
    expect(calls[0][1]).toMatchObject({ headers: { Authorization: 'Bearer private-token' } });
    expect(calls[1][1]).not.toMatchObject({ headers: { Authorization: 'Bearer private-token' } });
    expect(calls[2][1]).toMatchObject({ headers: { Authorization: 'Bearer private-token' } });
    expect(calls[3][1]).not.toMatchObject({ headers: { Authorization: 'Bearer private-token' } });
    expect(calls[0][1]).toMatchObject({ headers: { Accept: 'application/json' } });
    expect(calls[2][1]).toMatchObject({ headers: { Accept: 'application/vnd.npm.install-v1+json' } });
  });

  it('returns unavailable only when registry URL resolution throws', async () => {
    vi.mocked(vscode.workspace.getWorkspaceFolder).mockImplementationOnce(() => {
      throw new Error('workspace lookup failed');
    });

    await expect(fetchPackageMetadataFromRegistry('react', '/workspace/package.json')).resolves.toEqual({
      kind: 'unavailable',
      reason: 'configuration-unavailable',
    });
    expect(https.get).not.toHaveBeenCalled();
  });

  it('does not classify an invalid package name as unavailable', async () => {
    await expect(fetchPackageMetadataFromRegistry('\uD800')).rejects.toThrow(URIError);
    expect(https.get).not.toHaveBeenCalled();
  });

  it('ignores malformed npm auth keys and package scopes without a package name', async () => {
    mockNpmrcFiles({
      '/workspace/.npmrc': [
        'not-an-assignment',
        '//:_authToken=invalid',
        '//registry.example.com/:unsupported=value',
        '//[invalid/:_authToken=value',
        '//user:password@registry.example.com/:_authToken=value',
      ].join('\n'),
    });
    mockRegistryResponse(JSON.stringify({ 'dist-tags': {}, versions: { '1.0.0': {} } }));
    mockRegistryResponse(JSON.stringify({ 'dist-tags': {}, versions: { '1.0.0': {} } }));

    await fetchPackageMetadataFromRegistry('@scope', '/workspace/package.json');
    await fetchPackageMetadataFromRegistry('react', '/workspace/package.json');

    expect(vi.mocked(https.get)).toHaveBeenCalledTimes(2);
  });
});

function mockRegistryBody(body: Buffer, statusCode = 200, location?: string): ReturnType<typeof createMockRequest> {
  const request = createMockRequest();
  vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
    const response = new EventEmitter() as IncomingMessage;
    response.statusCode = statusCode;
    response.headers = location === undefined ? {} : { location };
    process.nextTick(() => {
      callback?.(response);
      response.emit('data', body);
      response.emit('end');
    });
    return toClientRequest(request);
  });
  return request;
}