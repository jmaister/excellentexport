import { describe, expect, it, beforeEach } from 'vitest'

import ExcellentExport from '../src/excellentexport';

// Public excel() / csv() API, which download through an anchor element.
// These tests use the real URL.createObjectURL of the browser.

async function blobTextOf(anchor: HTMLAnchorElement): Promise<string> {
    const response = await fetch(anchor.href);
    return await response.text();
}

async function blobBytesOf(anchor: HTMLAnchorElement): Promise<Uint8Array> {
    const response = await fetch(anchor.href);
    return new Uint8Array(await response.arrayBuffer());
}

// Decode UTF-8 but keep a leading BOM, which TextDecoder strips by default.
function decodeKeepingBOM(bytes: Uint8Array): string {
    return new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes);
}

describe('excel() and csv() public API', function() {

    beforeEach(() => {
        document.body.innerHTML = '';
        const element = document.createElement('div');
        element.innerHTML = '<a id="anchor">Link</a><a id="anchor2">Link 2</a><table id="tbl"><tr><th>Name</th><th>Qty</th></tr><tr><td>John</td><td>2</td></tr></table>';
        document.body.appendChild(element);
    });

    describe('csv()', function() {
        it('should set a blob URL on the anchor and return true', function() {
            const anchor = document.getElementById('anchor') as HTMLAnchorElement;
            const table = document.getElementById('tbl') as HTMLTableElement;

            const result = ExcellentExport.csv(anchor, table);

            expect(result).toBe(true);
            expect(anchor.href.startsWith('blob:')).toBe(true);
        });

        it('should accept the anchor id and the table id as strings', async function() {
            ExcellentExport.csv('anchor', 'tbl');

            const anchor = document.getElementById('anchor') as HTMLAnchorElement;
            expect(await blobTextOf(anchor)).toContain('Name,Qty');
        });

        it('should write the CSV content with a UTF-8 BOM and CRLF line endings by default', async function() {
            const anchor = document.getElementById('anchor') as HTMLAnchorElement;
            ExcellentExport.csv(anchor, 'tbl');

            const bytes = await blobBytesOf(anchor);
            expect(Array.from(bytes.slice(0, 3))).toEqual([0xEF, 0xBB, 0xBF]);
            expect(decodeKeepingBOM(bytes)).toBe('﻿Name,Qty\r\nJohn,2\r\n');
        });

        it('should use the custom delimiter and new line', async function() {
            const anchor = document.getElementById('anchor') as HTMLAnchorElement;
            ExcellentExport.csv(anchor, 'tbl', ';', '\n');

            expect(decodeKeepingBOM(await blobBytesOf(anchor))).toBe('﻿Name;Qty\nJohn;2\n');
        });

        // Known bug in master: createDownloadLink does not set anchor.download. Remove .fails once fixed.
        it.fails('should set the download file name to export.csv', function() {
            const anchor = document.getElementById('anchor') as HTMLAnchorElement;
            ExcellentExport.csv(anchor, 'tbl');

            expect(anchor.download).toBe('export.csv');
        });
    });

    describe('excel()', function() {
        it('should set a blob URL on the anchor and return true', function() {
            const anchor = document.getElementById('anchor') as HTMLAnchorElement;
            const result = ExcellentExport.excel(anchor, document.getElementById('tbl') as HTMLTableElement, 'People');

            expect(result).toBe(true);
            expect(anchor.href.startsWith('blob:')).toBe(true);
        });

        it('should write an HTML table that Excel can open', async function() {
            const anchor = document.getElementById('anchor') as HTMLAnchorElement;
            ExcellentExport.excel(anchor, 'tbl', 'People');

            const text = await blobTextOf(anchor);
            expect(text).toContain('<x:Name>People</x:Name>');
            expect(text).toContain('<td>John</td>');
        });

        it('should use "Worksheet" as the sheet name when none is given', async function() {
            const anchor = document.getElementById('anchor2') as HTMLAnchorElement;
            ExcellentExport.excel(anchor, 'tbl');

            expect(await blobTextOf(anchor)).toContain('<x:Name>Worksheet</x:Name>');
        });

        // Known bug in master: createDownloadLink does not set anchor.download. Remove .fails once fixed.
        it.fails('should set the download file name to export.xls', function() {
            const anchor = document.getElementById('anchor') as HTMLAnchorElement;
            ExcellentExport.excel(anchor, 'tbl', 'People');

            expect(anchor.download).toBe('export.xls');
        });
    });
});
