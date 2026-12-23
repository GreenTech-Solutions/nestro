import type { BoundedMetadataOutcome, MetadataOutcome } from './metadataRunner';
import { ABBREVIATED_REGISTRY_RESPONSE_MAX_BYTES, REGISTRY_RESPONSE_MAX_BYTES } from '../config';
import type { PackageMetadata, PackageMetadataOutcome } from './metadataRegistry';
import { parsePackument } from './metadata/packument';
import { getAuthorizationHeader } from './registry/auth';
import { resolveRegistryConfiguration } from './registry/configResolution';
import type { RegistryConfiguration } from './registry/configResolution';
import { requestRegistryPayload } from './registry/httpClient';
import { getPackageScope } from './registry/packageScope';
import { isNoProxyHost } from './registry/proxy';
import { buildRegistryPackageUrl, normalizeRegistryUrl } from './registry/registryUrl';
import { compareRawVersions, isPreReleaseVersion } from './versionUtils';
import { stripVersionDecorations } from '../shared';
import type { PackageManager } from '../shared';

const FULL_PACKUMENT_ACCEPT = 'application/json';
const ABBREVIATED_PACKUMENT_ACCEPT = 'application/vnd.npm.install-v1+json';

export async function fetchPackageMetadataFromRegistry(
  packageName: string,
  packageFilePath?: string,
  signal?: AbortSignal,
  packageManager?: PackageManager,
): Promise<PackageMetadataOutcome> {
  const encodedName = encodeURIComponent(packageName).replace('%40', '@');
  let configuration: RegistryConfiguration;
  try {
    configuration = await resolveRegistryConfiguration(packageName, packageFilePath, packageManager);
  }
  catch (error) {
    return configurationFailureOutcome(error, packageName, packageManager);
  }

  if (configuration.privateRegistryUnresolved) {
    return { kind: 'unavailable', reason: 'configuration-unavailable', privateRegistry: true };
  }

  let url: string;
  try {
    url = buildRegistryPackageUrl(configuration.registryUrl, encodedName);
  }
  catch {
    return markPrivateRegistryOutcome(
      { kind: 'unavailable', reason: 'configuration-unavailable' },
      configuration.registryConfigured,
    );
  }

  if (configuration.proxyConfigured && !isNoProxyHost(new URL(url).hostname, configuration.noProxy)) {
    return markPrivateRegistryOutcome(
      { kind: 'transport-error', reason: 'proxy-unsupported' },
      configuration.registryConfigured,
    );
  }

  return markPrivateRegistryOutcome(withoutTransportMessage(await requestPackument(
    url,
    packageName,
    configuration,
    signal,
  )), configuration.registryConfigured);
}

async function requestPackument(
  url: string,
  packageName: string,
  configuration: RegistryConfiguration,
  signal?: AbortSignal,
): Promise<BoundedMetadataOutcome<PackageMetadata>> {
  const fullOutcome = await requestRegistryPayload(
    url,
    parsePackument,
    packageName,
    {
      headers: buildRequestHeaders(url, configuration, FULL_PACKUMENT_ACCEPT),
      ca: configuration.ca,
      rejectUnauthorized: configuration.rejectUnauthorized,
      maxBufferBytes: REGISTRY_RESPONSE_MAX_BYTES,
    },
    signal,
  );
  if (fullOutcome.kind !== 'overflow' && fullOutcome.kind !== 'timeout') {
    return fullOutcome;
  }
  return requestRegistryPayload(
    url,
    parsePackument,
    packageName,
    {
      headers: buildRequestHeaders(url, configuration, ABBREVIATED_PACKUMENT_ACCEPT),
      ca: configuration.ca,
      rejectUnauthorized: configuration.rejectUnauthorized,
      maxBufferBytes: ABBREVIATED_REGISTRY_RESPONSE_MAX_BYTES,
    },
    signal,
  );
}

function configurationFailureOutcome(
  error: unknown,
  packageName: string,
  packageManager: PackageManager | undefined,
): PackageMetadataOutcome {
  const configurationMessage = packageManager === 'bun' && error instanceof Error
    ? error.message
    : undefined;
  return markPrivateRegistryOutcome(
    {
      kind: 'unavailable',
      reason: 'configuration-unavailable',
      ...(configurationMessage === undefined ? {} : { message: configurationMessage }),
    },
    packageManager === 'bun' || packageManager === 'yarn' || getPackageScope(packageName) !== undefined,
  );
}

function buildRequestHeaders(url: string, configuration: RegistryConfiguration, accept: string): Record<string, string> {
  const authorization = getAuthorizationHeader(url, {
    config: configuration.values,
    authToken: configuration.authToken,
    authIdent: configuration.authIdent,
    authRegistryUrl: configuration.authRegistryUrl,
  });
  return {
    Accept: accept,
    'Accept-Encoding': 'gzip',
    ...(authorization === undefined ? {} : { Authorization: authorization }),
  };
}

export async function resolvePackageRegistryUrl(
  packageName: string,
  packageFilePath?: string,
  packageManager?: PackageManager,
): Promise<string> {
  const configuration = await resolveRegistryConfiguration(packageName, packageFilePath, packageManager);
  return normalizeRegistryUrl(configuration.registryUrl);
}

function withoutTransportMessage<T>(outcome: BoundedMetadataOutcome<T>): MetadataOutcome<T> {
  if (outcome.kind !== 'transport-error') {
    return outcome;
  }
  if (outcome.statusCode === undefined) {
    return { kind: 'transport-error', reason: outcome.reason };
  }
  return { kind: 'transport-error', reason: outcome.reason, statusCode: outcome.statusCode };
}

function markPrivateRegistryOutcome(
  outcome: PackageMetadataOutcome,
  privateRegistry: boolean,
): PackageMetadataOutcome {
  if (!privateRegistry || outcome.kind === 'success' || outcome.kind === 'aborted') {
    return outcome;
  }
  return { ...outcome, privateRegistry: true };
}

export function selectVersionsForPicker(
  allVersions: readonly string[],
  _tags: Record<string, string>,
  currentVersion: string,
  includePreReleases: boolean,
): string[] {
  const normalizedCurrent = stripVersionDecorations(currentVersion);
  const selected = new Set([normalizedCurrent]);

  return allVersions
    .filter(version => (
      includePreReleases
      || !isPreReleaseVersion(version)
      || selected.has(version)
    ))
    .sort((left, right) => -compareRawVersions(left, right));
}