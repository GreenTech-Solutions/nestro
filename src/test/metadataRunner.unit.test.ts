import { EventEmitter } from 'node:events';
import * as https from 'node:https';
import type { ClientRequest, IncomingMessage } from 'node:http';
import { gzipSync } from 'node:zlib';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { METADATA_REQUEST_TIMEOUT_MS, METADATA_RESPONSE_MAX_BYTES } from '../config';
import { isRecord } from '../shared';
import { runBoundedMetadataRequest } from '../utils/metadataRunner';
import type { MetadataSchemaResult } from '../utils/metadataRunner';

vi.mock('node:https', () => ({
  get: vi.fn(),
}));

interface MockClientRequest extends EventEmitter {
  destroy: ReturnType<typeof vi.fn>;
  setTimeout: ReturnType<typeof vi.fn>;
}

describe('runBoundedMetadataRequest()', () => {
  beforeEach(() => {
    vi.mocked(https.get).mockClear();
  });

  it('returns aborted without creating a request when the signal is already aborted', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      signal: controller.signal,
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'aborted' });
    expect(https.get).not.toHaveBeenCalled();
  });

  it('returns a recognized result after parsing a complete response', async () => {
    mockResponse(JSON.stringify({ value: 'metadata' }));

    const outcome = await runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (payload: unknown): MetadataSchemaResult<string> => {
        if (isRecord(payload) && payload.value === 'metadata') {
          return { kind: 'recognized', result: payload.value };
        }
        return { kind: 'unrecognized' };
      },
    });

    expect(outcome).toEqual({ kind: 'success', result: 'metadata' });
  });

  it('distinguishes unknown schemas from malformed schemas and JSON', async () => {
    mockResponse('{}');
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'unrecognized' }),
    })).resolves.toEqual({ kind: 'unrecognized' });

    mockResponse('{}');
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'malformed' }),
    })).resolves.toEqual({ kind: 'malformed', reason: 'schema' });

    mockResponse('{');
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'malformed', reason: 'json' });
  });

  it('decodes gzip responses before parsing JSON', async () => {
    const body = gzipSync(Buffer.from('{"value":"metadata"}'));
    mockResponse(body, 200, String(body.length), 'gzip');

    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (payload: unknown): MetadataSchemaResult<string> => {
        return isRecord(payload) && payload.value === 'metadata'
          ? { kind: 'recognized', result: 'metadata' }
          : { kind: 'unrecognized' };
      },
    })).resolves.toEqual({ kind: 'success', result: 'metadata' });
  });

  it('returns overflow for a decoded body over the configured limit and malformed for bad gzip', async () => {
    const body = gzipSync(Buffer.alloc(128, 1));
    mockResponse(body, 200, String(body.length), 'gzip');
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      maxBufferBytes: 127,
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'overflow', maxBufferBytes: 127 });

    mockResponse(Buffer.from('bad gzip'), 200, '8', 'gzip');
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'malformed', reason: 'json' });
  });

  it('classifies HTTP failures before decoding or overflowing their response bodies', async () => {
    mockResponse(Buffer.from('invalid gzip'), 404, '12', 'gzip');
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'transport-error', reason: 'http-status', statusCode: 404 });

    const largeBody = Buffer.alloc(METADATA_RESPONSE_MAX_BYTES + 1);
    const notFoundRequest = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      const response = createMockResponse(404);
      process.nextTick(() => {
        callback?.(response);
        response.emit('data', largeBody);
      });
      return toClientRequest(notFoundRequest);
    });
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'transport-error', reason: 'http-status', statusCode: 404 });
    expect(notFoundRequest.destroy).toHaveBeenCalledWith(expect.any(Error));

    const redirectRequest = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      const response = createMockResponse(302);
      response.headers = { location: 'https://registry.example.test/next' };
      process.nextTick(() => {
        callback?.(response);
        response.emit('data', largeBody);
      });
      return toClientRequest(redirectRequest);
    });
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({
      kind: 'transport-error',
      reason: 'http-status',
      statusCode: 302,
      redirectLocation: 'https://registry.example.test/next',
    });
    expect(redirectRequest.destroy).toHaveBeenCalledWith(expect.any(Error));
  });

  it('keeps cancellation active while gzip decoding', async () => {
    const compressed = gzipSync(Buffer.alloc(1024 * 1024, 1));
    const controller = new AbortController();
    const request = createMockRequest();
    let response: IncomingMessage | undefined;
    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      response = createMockResponse(200, String(compressed.length));
      response.headers = { 'content-length': String(compressed.length), 'content-encoding': 'gzip' };
      process.nextTick(() => {
        callback?.(response as IncomingMessage);
        response?.emit('data', compressed);
        response?.emit('end');
        controller.abort();
        response?.emit('aborted');
        response?.emit('error', new Error('late response error'));
        request.emit('error', new Error('late request error'));
      });
      return toClientRequest(request);
    });

    const parse = vi.fn((): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }));
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', { signal: controller.signal, parse }))
      .resolves.toEqual({ kind: 'aborted' });
    expect(parse).not.toHaveBeenCalled();
  });

  it('keeps the general timeout active while gzip decoding', async () => {
    const timeoutMs = 42;
    const compressed = gzipSync(Buffer.alloc(1024 * 1024, 1));
    const timeoutRequest = createMockRequest();
    const parse = vi.fn((): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }));
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
        const timeoutResponse = createMockResponse(200, String(compressed.length));
        timeoutResponse.headers = { 'content-length': String(compressed.length), 'content-encoding': 'gzip' };
        process.nextTick(() => {
          callback?.(timeoutResponse);
          timeoutResponse.emit('data', compressed);
          timeoutResponse.emit('end');
          vi.advanceTimersByTime(timeoutMs);
        });
        return toClientRequest(timeoutRequest);
      });
      await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
        timeoutMs,
        parse,
      })).resolves.toEqual({ kind: 'timeout', timeoutMs });
      expect(timeoutRequest.destroy).toHaveBeenCalledWith(expect.objectContaining({ message: `metadata request timed out after ${timeoutMs}ms` }));
      expect(parse).not.toHaveBeenCalled();
    }
    finally {
      vi.useRealTimers();
    }
  });

  it.each([
    ['response aborted', 'aborted'],
    ['response error', 'response-error'],
    ['request error', 'request-error'],
  ])('ignores a late %s during gzip decoding', async (_label, lateEvent) => {
    const completeBody = gzipSync(Buffer.from('{}'));
    const completeRequest = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      const completeResponse = createMockResponse(200, String(completeBody.length));
      completeResponse.headers = { 'content-length': String(completeBody.length), 'content-encoding': 'gzip' };
      process.nextTick(() => {
        callback?.(completeResponse);
        completeResponse.emit('data', completeBody);
        completeResponse.emit('end');
        if (lateEvent === 'aborted') {
          completeResponse.emit('aborted');
        }
        else if (lateEvent === 'response-error') {
          completeResponse.emit('error', new Error('late response error'));
        }
        else {
          completeRequest.emit('error', new Error('late request error'));
        }
      });
      return toClientRequest(completeRequest);
    });
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'complete' }),
    })).resolves.toEqual({ kind: 'success', result: 'complete' });
  });

  it('classifies a response that ends before its declared length as truncated', async () => {
    mockResponse('short', 200, '10');

    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'truncated' });
  });

  it('ignores a malformed Content-Length header', async () => {
    mockResponse('{}', 200, 'not-a-number');

    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'metadata' }),
    })).resolves.toEqual({ kind: 'success', result: 'metadata' });
  });

  it('classifies timeout and cancellation without trusting late completion', async () => {
    const timeoutRequest = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce(() => {
      process.nextTick(() => timeoutRequest.emit('timeout'));
      return toClientRequest(timeoutRequest);
    });

    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      timeoutMs: 42,
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'timeout', timeoutMs: 42 });
    expect(timeoutRequest.destroy).toHaveBeenCalledWith(expect.any(Error));

    const controller = new AbortController();
    let lateResponse: IncomingMessage | undefined;
    const request = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      lateResponse = createMockResponse(200);
      process.nextTick(() => callback?.(lateResponse as IncomingMessage));
      return toClientRequest(request);
    });

    const promise = runBoundedMetadataRequest('https://registry.example.test/pkg', {
      signal: controller.signal,
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'late' }),
    });
    await new Promise<void>(resolve => process.nextTick(resolve));
    controller.abort();
    lateResponse?.emit('data', '{}');
    lateResponse?.emit('end');

    await expect(promise).resolves.toEqual({ kind: 'aborted' });
    expect(request.destroy).toHaveBeenCalledWith();
  });

  it('classifies oversized output before buffering it as a result', async () => {
    const request = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      const response = createMockResponse(200);
      process.nextTick(() => {
        callback?.(response);
        response.emit('data', Buffer.alloc(METADATA_RESPONSE_MAX_BYTES + 1));
      });
      return toClientRequest(request);
    });

    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'overflow', maxBufferBytes: METADATA_RESPONSE_MAX_BYTES });
  });

  it('classifies response errors, aborted streams, parser exceptions, and synchronous request failures', async () => {
    const responseError = new Error('response reset');
    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      const response = createMockResponse(200);
      process.nextTick(() => {
        callback?.(response);
        response.emit('error', responseError);
      });
      return toClientRequest(createMockRequest());
    });
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'transport-error', reason: 'response' });

    vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
      const response = createMockResponse(200);
      process.nextTick(() => {
        callback?.(response);
        response.emit('aborted');
      });
      return toClientRequest(createMockRequest());
    });
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'truncated' });

    mockResponse('{}');
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => {
        throw new Error('parser failure');
      },
    })).resolves.toEqual({ kind: 'malformed', reason: 'schema' });

    vi.mocked(https.get).mockImplementationOnce(() => {
      throw new Error('request setup failed');
    });
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'transport-error', reason: 'request' });

    const nonErrorRequest = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce(() => {
      process.nextTick(() => nonErrorRequest.emit('error', 'request failed'));
      return toClientRequest(nonErrorRequest);
    });
    await expect(runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    })).resolves.toEqual({ kind: 'transport-error', reason: 'request' });
  });

  it('uses the established network bounds by default', async () => {
    const request = createMockRequest();
    vi.mocked(https.get).mockImplementationOnce(() => {
      process.nextTick(() => request.emit('timeout'));
      return toClientRequest(request);
    });

    await runBoundedMetadataRequest('https://registry.example.test/pkg', {
      parse: (): MetadataSchemaResult<string> => ({ kind: 'recognized', result: 'unused' }),
    });

    expect(request.setTimeout).toHaveBeenCalledWith(METADATA_REQUEST_TIMEOUT_MS);
  });
});

function mockResponse(body: string | Buffer, statusCode = 200, contentLength?: string, contentEncoding?: string): void {
  vi.mocked(https.get).mockImplementationOnce((_url, _options, callback) => {
    const response = createMockResponse(statusCode, contentLength);
    if (contentEncoding !== undefined) {
      response.headers = { 'content-length': contentLength, 'content-encoding': contentEncoding };
    }
    process.nextTick(() => {
      callback?.(response);
      response.emit('data', body);
      response.emit('end');
    });
    return toClientRequest(createMockRequest());
  });
}

function createMockRequest(): MockClientRequest {
  const request = new EventEmitter() as MockClientRequest;
  request.destroy = vi.fn();
  request.setTimeout = vi.fn();
  return request;
}

function createMockResponse(statusCode: number, contentLength?: string): IncomingMessage {
  const response = new EventEmitter() as IncomingMessage;
  response.statusCode = statusCode;
  response.headers = contentLength === undefined ? {} : { 'content-length': contentLength };
  response.destroy = vi.fn();
  return response;
}

function toClientRequest(request: MockClientRequest): ClientRequest {
  return request as unknown as ClientRequest;
}