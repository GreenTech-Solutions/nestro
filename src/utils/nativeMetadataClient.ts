import { checkCliMetadataRequest, runCliMetadata } from './metadata/cliAdapter';
import { parsePackument } from './metadata/packument';
import type { MetadataAdapter, MetadataRequest, PackageMetadata, PackageMetadataOutcome } from './metadataRegistry';
import type { MetadataSchemaResult } from './metadataRunner';
import { PACKAGE_MANAGERS } from '../shared';

const nativePackageManagers = ['npm', 'pnpm'] as const;

/** Reads a package document, which npm 12 wraps in a one-element array. */
function parseNativeMetadata(json: unknown): MetadataSchemaResult<PackageMetadata> {
  return parsePackument(Array.isArray(json) && json.length === 1 ? json[0] : json);
}

/** Runs the package manager's own metadata command in the package root. */
export async function fetchPackageMetadataFromNativeCli(
  request: MetadataRequest,
): Promise<PackageMetadataOutcome> {
  const checked = checkCliMetadataRequest(request, nativePackageManagers);
  if (checked.kind === 'rejected') {
    return checked.outcome;
  }

  const { packageManager, packageRoot } = checked;
  return await runCliMetadata(
    request,
    packageManager,
    PACKAGE_MANAGERS[packageManager].dialect.metadata,
    packageRoot,
    parseNativeMetadata,
  );
}

export const nativeCliMetadataAdapter: MetadataAdapter = {
  tier: 'native-cli',
  packageManagers: nativePackageManagers,
  fetchMetadata: fetchPackageMetadataFromNativeCli,
};