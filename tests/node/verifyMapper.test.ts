
import { describe, it, expect } from 'vitest';
import { mapPageToMandateRow } from '../../src/jobs/mandatesJob';

describe('mapPageToMandateRow', () => {
    it('should generate Id from First Name and Last Name', () => {
        const page = {
            properties: {
                "First Name": { rich_text: [{ plain_text: "John" }] },
                "Last Name": { rich_text: [{ plain_text: "Doe" }] },
                "Mandate (Status)": { select: { name: "Active" } },
                "Name": { title: [{ plain_text: "Title Name" }] }
            }
        };

        const result = mapPageToMandateRow(page);
        expect(result.Id).toBe("John.Doe");
    });

    it('should handle missing Last Name', () => {
        const page = {
            properties: {
                "First Name": { rich_text: [{ plain_text: "John" }] },
                // Last Name missing
            }
        };
        const result = mapPageToMandateRow(page);
        expect(result.Id).toBe("John");
    });

    it('should handle missing First Name', () => {
        const page = {
            properties: {
                "Last Name": { rich_text: [{ plain_text: "Doe" }] },
            }
        };
        const result = mapPageToMandateRow(page);
        expect(result.Id).toBe("Doe");
    });

    it('should return empty string if both missing', () => {
        const page = { properties: {} };
        const result = mapPageToMandateRow(page);
        expect(result.Id).toBe("");
    });
});
