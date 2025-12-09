
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { writeObjects, WriteMode } from '../../src/gas/writer';
import { SHEETS } from '../../src/shared/sheetConfig';

// Mock getOrCreateSheet
const mockSheet = {
    getLastColumn: vi.fn(),
    getRange: vi.fn(),
    getLastRow: vi.fn(),
};

const mockRange = {
    getValues: vi.fn(),
    setValues: vi.fn(),
    clearContent: vi.fn(),
};

vi.mock('../../src/gas/utils/sheetInit', () => ({
    getOrCreateSheet: vi.fn(() => mockSheet),
}));

// Mock SHEETS config if necessary, but we can use real one or mock it
// referencing real SHEETS is fine, but we might want to override for test
vi.mock('../../src/shared/sheetConfig', async (importOriginal) => {
    const actual = await importOriginal() as Record<string, unknown>;
    return {
        ...actual,
        SHEETS: {
            test: {
                sheetName: "Test Sheet",
                columns: {
                    "fieldA": "Header A", // mapped
                    "fieldB": "Header B", // mapped
                    "fieldC": "Header C", // mapped
                }
            }
        }
    };
});

describe('writeObjects', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockSheet.getRange.mockReturnValue(mockRange);
        mockSheet.getLastColumn.mockReturnValue(3);
        mockSheet.getLastRow.mockReturnValue(1); // empty sheet (header only)
        // Mock headers: Header C, Header A, Header B (mixed order)
        mockRange.getValues.mockReturnValue([['Header C', 'Header A', 'Header B']]);
    });

    it('should map fields to correct columns', () => {
        const rows = [
            { fieldA: 'Val A1', fieldB: 'Val B1', fieldC: 'Val C1' },
            { fieldA: 'Val A2', fieldB: 'Val B2', fieldC: 'Val C2' },
        ];

        // @ts-ignore - explicitly using "test" key which we mocked
        writeObjects('test', rows, WriteMode.APPEND);

        // Expect setValues to be called with mapped array
        // Headers: [C, A, B]
        // Row 1: [Val C1, Val A1, Val B1]
        // Row 2: [Val C2, Val A2, Val B2]
        expect(mockRange.setValues).toHaveBeenCalledWith([
            ['Val C1', 'Val A1', 'Val B1'],
            ['Val C2', 'Val A2', 'Val B2'],
        ]);
    });

    it('should overwrite existing data in OVERWRITE mode', () => {
        mockSheet.getLastRow.mockReturnValue(5); // 5 rows exist
        const rows = [{ fieldA: 'New' }];

        // @ts-ignore
        writeObjects('test', rows, WriteMode.OVERWRITE);

        // Should clear 4 rows (2 to 5)
        expect(mockRange.clearContent).toHaveBeenCalled();
        // Should write at row 2
        expect(mockSheet.getRange).toHaveBeenCalledWith(2, 1, 1, 3);
    });
});
