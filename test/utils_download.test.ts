import { describe, expect, it } from 'vitest'

import * as utils from '../src/utils';

describe('download helpers', function() {

    describe('b64toBlob', function() {
        it('should decode base64 into a Blob with the given content type', async function() {
            const blob = utils.b64toBlob(utils.base64('hello'), 'text/plain');

            expect(blob.size).toBe(5);
            expect(blob.type).toBe('text/plain');
            expect(await blob.text()).toBe('hello');
        });

        it('should keep all bytes when the data is longer than the slice size', async function() {
            const text = 'abcdefghij'.repeat(200); // 2000 bytes, more than the default 512 slice
            const blob = utils.b64toBlob(utils.base64(text), 'application/octet-stream');

            expect(blob.size).toBe(2000);
            expect(await blob.text()).toBe(text);
        });

        it('should keep all bytes with a small custom slice size', async function() {
            const text = 'xyz123';
            const blob = utils.b64toBlob(utils.base64(text), '', 4);

            expect(await blob.text()).toBe(text);
        });

        it('should use an empty content type when none is given', function() {
            const blob = utils.b64toBlob(utils.base64('a'), '');

            expect(blob.type).toBe('');
        });
    });

    describe('createDownloadLink', function() {
        it('should set the anchor href to a blob URL and return true', function() {
            const anchor = document.createElement('a');

            const result = utils.createDownloadLink(anchor, utils.base64('data'), 'application/csv', 'file.csv');

            expect(result).toBe(true);
            expect(anchor.href.startsWith('blob:')).toBe(true);
        });

        // Known bug in master: the createObjectURL branch does not set anchor.download. Remove .fails once fixed.
        it.fails('should set the download file name on the anchor', function() {
            const anchor = document.createElement('a');

            utils.createDownloadLink(anchor, utils.base64('data'), 'application/csv', 'file.csv');

            expect(anchor.download).toBe('file.csv');
        });

        it('should create a blob with the decoded content', async function() {
            const anchor = document.createElement('a');

            utils.createDownloadLink(anchor, utils.base64('payload'), 'application/csv', 'file.csv');

            const response = await fetch(anchor.href);
            expect(await response.text()).toBe('payload');
        });
    });

    describe('string2ArrayBuffer', function() {
        it('should convert each character to one byte', function() {
            const buffer = utils.string2ArrayBuffer('AZ~');

            expect(Array.from(new Uint8Array(buffer))).toEqual([65, 90, 126]);
        });

        it('should keep only the low 8 bits of each character', function() {
            const buffer = utils.string2ArrayBuffer('Ł'); // 321 = 0x141

            expect(Array.from(new Uint8Array(buffer))).toEqual([0x41]);
        });

        it('should return an empty buffer for an empty string', function() {
            expect(utils.string2ArrayBuffer('').byteLength).toBe(0);
        });
    });
});
