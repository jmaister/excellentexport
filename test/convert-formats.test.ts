import { describe, expect, it, beforeEach } from 'vitest'
import * as XLSX from 'xlsx';

import ExcellentExport, { ConvertOptions } from '../src/excellentexport';
import { CellTypes, CellPatterns } from '../src/format';

// Reads a workbook produced by convert() back with the xlsx library.
function readSheet(out: string, sheetName: string) {
    const workbook = XLSX.read(out, { type: 'binary', cellNF: true, cellText: false });
    return workbook.Sheets[sheetName];
}

describe('convert() cell formats', function() {

    beforeEach(() => {
        document.body.innerHTML = '';
        const element = document.createElement('div');
        element.innerHTML = '<a id="anchor">Link</a>';
        document.body.appendChild(element);
    });

    const options = { anchor: 'anchor', format: 'xlsx' } as ConvertOptions;

    it('should convert "true" and "1" to boolean true, and "false" and "0" to boolean false', function() {
        const out = ExcellentExport.convert(options, [{
            name: 'Flags',
            from: { array: [['flag'], ['true'], ['1'], ['false'], ['0'], ['TRUE']] },
            formats: [{ range: 'A2:A6', format: { type: CellTypes.BOOLEAN } }],
        }]) as string;

        const sheet = readSheet(out, 'Flags');
        expect(sheet['A2'].v).toBe(true);
        expect(sheet['A3'].v).toBe(true);
        expect(sheet['A4'].v).toBe(false);
        expect(sheet['A5'].v).toBe(false);
        expect(sheet['A6'].v).toBe(true);
    });

    // Known bug in master: a non-boolean value in a BOOLEAN range gets cell.t = 'b' and is written as TRUE.
    // Remove .fails once fixed.
    it.fails('should leave non-boolean values unchanged in a boolean range', function() {
        const out = ExcellentExport.convert(options, [{
            name: 'Mixed',
            from: { array: [['value'], ['maybe']] },
            formats: [{ range: 'A2:A2', format: { type: CellTypes.BOOLEAN } }],
        }]) as string;

        expect(readSheet(out, 'Mixed')['A2'].v).toBe('maybe');
    });

    it('should apply the number pattern to the cells in the range', function() {
        const out = ExcellentExport.convert(options, [{
            name: 'Numbers',
            from: { array: [['amount'], [1000.5], [2]] },
            formats: [{ range: 'A2:A3', format: { type: CellTypes.NUMBER, pattern: CellPatterns.DECIMAL } }],
        }]) as string;

        const sheet = readSheet(out, 'Numbers');
        expect(sheet['A2'].z).toBe('0.00');
        expect(sheet['A3'].z).toBe('0.00');
    });

    it('should set the cell type from the format', function() {
        const out = ExcellentExport.convert(options, [{
            name: 'Types',
            from: { array: [['code'], ['0042']] },
            formats: [{ range: 'A2:A2', format: { type: CellTypes.TEXT } }],
        }]) as string;

        expect(readSheet(out, 'Types')['A2'].t).toBe('s');
    });

    it('should ignore null entries in formats', function() {
        const out = ExcellentExport.convert(options, [{
            name: 'Nulls',
            from: { array: [['a'], [1]] },
            formats: [null, { range: 'A2:A2', format: { type: CellTypes.NUMBER, pattern: CellPatterns.INTEGER } }],
        }]) as string;

        expect(readSheet(out, 'Nulls')['A2'].z).toBe('0');
    });

    it('should not apply a format to a range outside the data', function() {
        const out = ExcellentExport.convert(options, [{
            name: 'Outside',
            from: { array: [['a'], [1]] },
            formats: [{ range: 'C1:C5', format: { type: CellTypes.NUMBER, pattern: CellPatterns.PERCENTAGE } }],
        }]) as string;

        const sheet = readSheet(out, 'Outside');
        expect(sheet['C1']?.z).not.toBe('0.00%');
        expect(sheet['A2'].z).not.toBe('0.00%');
    });
});
