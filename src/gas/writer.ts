/// <reference types="google-apps-script" />

import { SHEETS } from "../shared/sheetConfig";
import { getOrCreateSheet } from "./utils/sheetInit";

export enum WriteMode {
    APPEND = "APPEND",
    OVERWRITE = "OVERWRITE",
}

export function writeObjects<T extends Record<string, any>>(
    configKey: keyof typeof SHEETS,
    rows: T[],
    mode: WriteMode = WriteMode.APPEND
) {
    if (rows.length === 0) return;

    const cfg = SHEETS[configKey];
    const sheet = getOrCreateSheet(configKey);

    // 1. Read Headers
    const lastCol = sheet.getLastColumn();
    // If sheet is empty (no headers), we might need to write them? 
    // For now assuming headers exist as per partial code provided previously.
    if (lastCol === 0) throw new Error(`Sheet "${cfg.sheetName}" has no headers.`);

    const headerRow = sheet.getRange(1, 1, 1, lastCol)
        .getValues()[0]
        .map((x) => String(x || "").trim());

    // 2. Map Headers -> Column Index
    // keys: Field Name (e.g. "Name"), value: Header Text (e.g. "Full Name")
    const fieldToHeader = cfg.columns;

    // Map: FieldName -> ColumnIndex
    const fieldToColIdx: Record<string, number> = {};

    for (const field in fieldToHeader) {
        const headerText = fieldToHeader[field];
        const idx = headerRow.indexOf(headerText);
        if (idx !== -1) {
            fieldToColIdx[field] = idx;
        } else {
            console.warn(`Header "${headerText}" (for field "${field}") not found in sheet "${cfg.sheetName}". Data for this field will be skipped.`);
        }
    }

    // 3. Construct Rows
    const outputValues = rows.map((obj) => {
        // Create an array filled with empty strings (or null) of length headers
        const rowData = new Array(lastCol).fill("");

        for (const field in fieldToColIdx) {
            const colIdx = fieldToColIdx[field];
            rowData[colIdx] = obj[field] ?? "";
        }
        return rowData;
    });

    // 4. Write
    if (mode === WriteMode.OVERWRITE) {
        // Clear old data (preserve headers)
        const lastRow = sheet.getLastRow();
        if (lastRow > 1) {
            // clearContent clears data and formulas but preserves formatting
            sheet.getRange(2, 1, lastRow - 1, lastCol).clearContent();
        }
    }

    // Determine where to start writing
    // If Overwrite, we start at row 2.
    // If Append, we start at lastRow + 1.
    // However, if we just cleared the content, lastRow might still report the old value until flush? 
    // GAS `getLastRow` usually updates. 
    // Safest for Overwrite is row 2.

    let startRow = 2;
    if (mode === WriteMode.APPEND) {
        startRow = sheet.getLastRow() + 1;
    }

    sheet.getRange(startRow, 1, outputValues.length, lastCol)
        .setValues(outputValues);
}

// Keeping basic appendRows for generic usage if needed, or deprecating it.
export function appendRows(
    configKey: keyof typeof SHEETS,
    rows: any[][]
) {
    const sheet = getOrCreateSheet(configKey);
    if (rows.length === 0) return;
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length)
        .setValues(rows);
}

// Example: Mandates Writer
import type { MandateRow, TaskRow } from "./reader";

export function writeMandates(rows: MandateRow[]): void {
    // Defaulting to OVERWRITE as requested
    writeObjects("mandates", rows, WriteMode.OVERWRITE);
}

export function writeTasks(rows: TaskRow[]): void {
    writeObjects("tasks", rows);
}

export function writePeople(rows: any[][]): void {
    appendRows("people", rows);
}
