import { describe, expect, it, beforeEach } from 'vitest'

import ExcellentExport, { ConvertOptions, SheetOptions } from '../src/excellentexport';

describe('convert() error handling and download options', function() {

    beforeEach(() => {
        document.body.innerHTML = '';
        const element = document.createElement('div');
        element.innerHTML = '<a id="anchor">Link</a>';
        document.body.appendChild(element);
    });

    const sheet = (overrides: Partial<SheetOptions> = {}): SheetOptions => ({
        name: 'Sheet1',
        from: { array: [['a', 'b'], [1, 2]] },
        ...overrides,
    } as SheetOptions);

    it('should throw when filterRowFn is not a function', function() {
        const options = { anchor: 'anchor', format: 'xlsx' } as ConvertOptions;

        expect(() => ExcellentExport.convert(options, [sheet({ filterRowFn: 'not a function' as any })]))
            .toThrow('Parameter "filterRowFn" must be a function.');
    });

    it('should filter rows with filterRowFn', function() {
        const options = { anchor: 'anchor', format: 'csv' } as ConvertOptions;
        const out = ExcellentExport.convert(options, [sheet({
            from: { array: [['keep', 'x'], ['drop', 'y'], ['keep', 'z']] },
            filterRowFn: (row: any[]) => row[0] === 'keep',
        })]) as string;

        expect(out).toContain('keep');
        expect(out).not.toContain('drop');
    });

    it('should throw a wrapped error when the anchor does not exist', function() {
        const options = { anchor: 'missing-anchor', format: 'xlsx' } as ConvertOptions;

        expect(() => ExcellentExport.convert(options, [sheet()]))
            .toThrow(/^Error converting to xlsx\. /);
    });

    it('should return the workbook data when using an anchor', function() {
        const options = { anchor: 'anchor', format: 'xlsx' } as ConvertOptions;
        const out = ExcellentExport.convert(options, [sheet()]);

        expect(typeof out).toBe('string');
        expect((out as string).length).toBeGreaterThan(0);
        expect((document.getElementById('anchor') as HTMLAnchorElement).href.startsWith('blob:')).toBe(true);
    });

    it('should set the download file name from options.filename and format', function() {
        const options = { anchor: 'anchor', format: 'xlsx', filename: 'report' } as ConvertOptions;
        ExcellentExport.convert(options, [sheet()]);

        expect((document.getElementById('anchor') as HTMLAnchorElement).download).toBe('report.xlsx');
    });

    it('should default the file name to "download" when none is given', function() {
        const options = { anchor: 'anchor', format: 'csv' } as ConvertOptions;
        ExcellentExport.convert(options, [sheet()]);

        expect((document.getElementById('anchor') as HTMLAnchorElement).download).toBe('download.csv');
    });

    it('should download without an anchor when openAsDownload is true, and leave no link in the DOM', function() {
        const before = document.querySelectorAll('a').length;
        const options = { openAsDownload: true, format: 'xlsx', filename: 'auto' } as ConvertOptions;

        const out = ExcellentExport.convert(options, [sheet()]);

        expect(typeof out).toBe('string');
        expect(document.querySelectorAll('a').length).toBe(before);
    });
});
