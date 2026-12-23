import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodeMetadataBody } from '../utils/metadataDecoding';

describe('decodeMetadataBody()', () => {
  it('decodes gzip and x-gzip bodies, including normalized encodings', async () => {
    const expected = Buffer.from('registry metadata');
    const compressed = gzipSync(expected);

    await expect(decodeMetadataBody('gzip', compressed, expected.length)).resolves.toEqual({ kind: 'decoded', body: expected });
    await expect(decodeMetadataBody(' GZIP ', compressed, expected.length)).resolves.toEqual({ kind: 'decoded', body: expected });
    await expect(decodeMetadataBody('x-gzip', compressed, expected.length)).resolves.toEqual({ kind: 'decoded', body: expected });
  });

  it('returns the original body for an unsupported or missing encoding', async () => {
    const body = Buffer.from('registry metadata');

    await expect(decodeMetadataBody(undefined, body, body.length)).resolves.toEqual({ kind: 'decoded', body });
    await expect(decodeMetadataBody('br', body, body.length)).resolves.toEqual({ kind: 'decoded', body });
  });

  it('accepts the exact output limit and rejects output one byte over it', async () => {
    const expected = Buffer.alloc(32, 1);
    const compressed = gzipSync(expected);

    await expect(decodeMetadataBody('gzip', compressed, expected.length)).resolves.toEqual({ kind: 'decoded', body: expected });
    await expect(decodeMetadataBody('gzip', compressed, expected.length - 1)).resolves.toEqual({ kind: 'overflow' });
  });

  it('classifies truncated and invalid gzip bodies as malformed', async () => {
    const compressed = gzipSync(Buffer.from('registry metadata'));

    await expect(decodeMetadataBody('gzip', compressed.subarray(0, compressed.length - 3), 100)).resolves.toEqual({ kind: 'malformed' });
    await expect(decodeMetadataBody('gzip', Buffer.from('not gzip'), 100)).resolves.toEqual({ kind: 'malformed' });
  });
});