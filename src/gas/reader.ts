/// <reference types="google-apps-script" />

import { SHEETS } from "../shared/sheetConfig";
import { getOrCreateSheet } from "./utils/sheetInit";

export function readAsObjects<T>(
    configKey: keyof typeof SHEETS
): T[] {
    const sheet = getOrCreateSheet(configKey);
    const values = sheet.getDataRange().getValues();
    if (values.length < 2) return [];

    const cfg = SHEETS[configKey];
    const headerRow = values[0].map((x) => String(x || "").trim());
    const dataRows = values.slice(1);

    // Map header → field index
    const colByField: Record<string, number> = {};
    for (const field in cfg.columns) {
        const headerName = cfg.columns[field];
        const idx = headerRow.indexOf(headerName);
        if (idx >= 0) colByField[field] = idx;
    }

    return dataRows.map((row) => {
        const obj: any = {};
        for (const field in colByField) {
            obj[field] = row[colByField[field]];
        }
        return obj as T;
    });
}

// Example: Mandates Reader
export type MandateRow = {
    Id: string;
    Mandate_Status: string;
    Name: string;
    Position: string;
    Team_Current: string;
    Team_Previous: string;
    Mandate_Date: string;
    Hours_Initial: number;
    Hours_Current: number;
    Availability_avg_h_w: string;
    Email_Org: string;
    Created_Profile: string;
    Notion_Page_URL: string;
    Error_Detection: string;
    Last_Update: string;
    Start_Date: string;
    Hours_decimal: number | string;
};

export function readMandates(): MandateRow[] {
    return readAsObjects<MandateRow>("mandates");
}

export type TaskRow = {
    id: string;
    task: string;
    status: string;
    dueDate: string;
    assignee: string;
};

export function readTasks(): TaskRow[] {
    return readAsObjects<TaskRow>("tasks");
}
