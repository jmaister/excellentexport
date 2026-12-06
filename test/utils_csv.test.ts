import { describe, expect, it, beforeEach } from 'vitest'

import * as utils from '../src/utils';

describe('CSV helpers', function() {

    describe('fixCSVField', function() {
        it('should leave a plain value unchanged', function() {
            expect(utils.fixCSVField('abc', ',')).toBe('abc');
        });

        it('should quote a value that contains the delimiter', function() {
            expect(utils.fixCSVField('a,b', ',')).toBe('"a,b"');
        });

        it('should quote and escape a value that contains double quotes', function() {
            expect(utils.fixCSVField('say "hi"', ',')).toBe('"say ""hi"""');
        });

        it('should quote a value that contains a line break', function() {
            expect(utils.fixCSVField('line1\nline2', ',')).toBe('"line1\nline2"');
            expect(utils.fixCSVField('a\rb', ',')).toBe('"a\rb"');
        });

        it('should only quote on the custom delimiter, not on a comma', function() {
            expect(utils.fixCSVField('a,b', ';')).toBe('a,b');
            expect(utils.fixCSVField('a;b', ';')).toBe('"a;b"');
        });
    });

    describe('tableToCSV', function() {
        let table: HTMLTableElement;

        beforeEach(() => {
            document.body.innerHTML = '';
            table = document.createElement('table');
            table.innerHTML = '<tr><th> Name </th><th>Note</th></tr><tr><td>John</td><td>says "hi", ok</td></tr>';
            document.body.appendChild(table);
        });

        it('should join cells with commas and rows with a line feed by default', function() {
            expect(utils.tableToCSV(table)).toBe('Name,Note\nJohn,"says ""hi"", ok"\n');
        });

        it('should trim the text of each cell', function() {
            expect(utils.tableToCSV(table).startsWith('Name,')).toBe(true);
        });

        it('should use the custom delimiter and new line', function() {
            expect(utils.tableToCSV(table, ';', '\r\n')).toBe('Name;Note\r\nJohn;"says ""hi"", ok"\r\n');
        });

        it('should return an empty string for an empty table', function() {
            expect(utils.tableToCSV(document.createElement('table'))).toBe('');
        });
    });

    describe('hasContent', function() {
        it('should be false for undefined, null and the empty string', function() {
            expect(utils.hasContent(undefined)).toBe(false);
            expect(utils.hasContent(null)).toBe(false);
            expect(utils.hasContent('')).toBe(false);
        });

        it('should be true for 0, false and non-empty strings', function() {
            expect(utils.hasContent(0)).toBe(true);
            expect(utils.hasContent(false)).toBe(true);
            expect(utils.hasContent('x')).toBe(true);
        });
    });
});
