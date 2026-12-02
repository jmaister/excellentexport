import { describe, expect, test, beforeEach, it, assert } from 'vitest'

import { removeColumns } from '../src/utils';


describe('Test utility functions: removeColumns', () => {

    it('should remove one column correctly', function() {
        const columns = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
            ['g', 'h', 'i'],
        ];

        removeColumns(columns, [0]);
        expect(columns.length).toEqual(3)
        expect(columns[0]).toStrictEqual(['b', 'c']);
        expect(columns[1]).toStrictEqual(['e', 'f']);
        expect(columns[2]).toStrictEqual(['h', 'i']);
    });

    it('should remove two columns', () => {
        const columns = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
            ['g', 'h', 'i'],
        ];

        removeColumns(columns, [0, 1]);
        expect(columns.length).toEqual(3)
        expect(columns[0]).toStrictEqual(['c']);
        expect(columns[1]).toStrictEqual(['f']);
    });

    it('should remove the last column', () => {
        const columns = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
            ['g', 'h', 'i'],
        ];

        removeColumns(columns, [2]);
        expect(columns.length).toEqual(3)
        expect(columns[0]).toStrictEqual(['a', 'b']);
        expect(columns[1]).toStrictEqual(['d', 'e']);
        expect(columns[2]).toStrictEqual(['g', 'h']);
    });

    it('should skip if remove out of range', () => {
        const columns = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
            ['g', 'h', 'i'],
        ];

        removeColumns(columns, [99]);
        expect(columns.length).toEqual(3);
        expect(columns[0]).toEqual(['a', 'b', 'c']);
    });

    it('should skip if remove out of range', () => {
        const columns = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
            ['g', 'h', 'i'],
        ];

        removeColumns(columns, [0, 99]);
        expect(columns.length).toEqual(3);
        expect(columns[0]).toEqual(['b', 'c']);
    });

    it('should not remove repeated columns', () => {
        const columns = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
            ['g', 'h', 'i'],
        ];

        removeColumns(columns, [0, 0]);
        expect(columns.length).toEqual(3);
        expect(columns[0]).toEqual(['b', 'c']);
    });

    it('should remove columns in the correct order', () => {
        const columns = [
            ['a', 'b', 'c'],
            ['d', 'e', 'f'],
            ['g', 'h', 'i'],
        ];

        removeColumns(columns, [0, 2]);
        expect(columns.length).toEqual(3);
        expect(columns[0]).toEqual(['b']);
        expect(columns[1]).toEqual(['e']);
    });

    // Regression test for https://github.com/jmaister/excellentexport/issues/727
    it('should remove columns with index 10+ in numeric order', () => {
        const headers = Array.from({ length: 15 }, (_, i) => 'c' + i);
        const columns = [headers.slice()];

        removeColumns(columns, [2, 10]);
        expect(columns[0]).toEqual(
            ['c0', 'c1', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c11', 'c12', 'c13', 'c14']
        );
    });

    it('should remove mixed single and two-digit indexes correctly', () => {
        const headers = Array.from({ length: 15 }, (_, i) => 'c' + i);
        const columns = [headers.slice()];

        removeColumns(columns, [0, 6, 10, 13]);
        expect(columns[0]).toEqual(
            ['c1', 'c2', 'c3', 'c4', 'c5', 'c7', 'c8', 'c9', 'c11', 'c12', 'c14']
        );
    });

});
