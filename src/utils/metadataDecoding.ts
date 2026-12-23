import { gunzip } from 'node:zlib';
import { hasErrorCode } from '../shared';

export type DecodedMetadataBody
  = | { kind: 'decoded'; body: Buffer }
    | { kind: 'overflow' }
    | { kind: 'malformed' };

export function decodeMetadataBody(
  contentEncoding: string | undefined,
  body: Buffer,
  maxBytes: number,
): Promise<DecodedMetadataBody> {
  const encoding = contentEncoding?.trim().toLowerCase();
  if (encoding !== 'gzip' && encoding !== 'x-gzip') {
    return Promise.resolve({ kind: 'decoded', body });
  }

  return new Promise((resolve) => {
    try {
      gunzip(body, { maxOutputLength: maxBytes }, (error, decoded) => {
        if (error !== null) {
          resolve(hasErrorCode(error, 'ERR_BUFFER_TOO_LARGE') ? { kind: 'overflow' } : { kind: 'malformed' });
          return;
        }
        resolve({ kind: 'decoded', body: decoded });
      });
    }
    catch {
      resolve({ kind: 'malformed' });
    }
  });
}