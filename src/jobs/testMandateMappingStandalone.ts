
import * as fs from "fs";
import * as path from "path";

// Mock Types
interface INotionClientSync {
    get<T>(url: string): { ok: boolean; data: T };
}

type MandateRow = {
    "Greybox ID": string;
    "Mandate (Status)": string;
    "Name": string;
    "Position": string;
    "Team (Current)": string;
    "Team (Previous)": string;
    "Mandate (Date)": string;
    "Hours (Initial)": number;
    "Hours (Current)": number;
    "Availability (avg h/w)": string;
    "Email (Org)": string;
    "Created (Profile)": string;
    "Notion Page URL": string;
    "Error Detection": string;
    "Last Update": string;
    "Start Date": string;
    "Hours (decimal)": number | string;
};

// Mock Writer
const writeMandates = (rows: MandateRow[]) => {
    console.log("Writing Mandates:");
    console.log(JSON.stringify(rows, null, 2));
};

// Mock Logger
const log = {
    info: (...args: any[]) => console.log("[INFO]", ...args),
    error: (...args: any[]) => console.error("[ERROR]", ...args),
};

// Inlined Job Logic
function runMandatesSync(
    client: INotionClientSync,
    pageIds: string[]
) {
    let pages: any[] = [];

    if (pageIds.length > 0) {
        for (const id of pageIds) {
            const res = client.get<any>(`/pages/${id}`);
            if (res.ok) pages.push(res.data);
            else log.error("Failed fetching", id);
        }
    }

    const newRows: MandateRow[] = pages.map((page: any) => {
        const props = page.properties || {};

        // Helper functions
        const getTitle = (p: any) => p?.title?.[0]?.plain_text || "";
        const getRichText = (p: any) => p?.rich_text?.[0]?.plain_text || "";
        const getSelect = (p: any) => p?.select?.name || p?.status?.name || "";
        const getMultiSelect = (p: any) => p?.multi_select?.map((x: any) => x.name).join(", ") || "";
        const getRelation = (p: any) => p?.relation?.map((x: any) => x.id).join(", ") || "";
        const getDateStart = (p: any) => p?.date?.start || "";
        const getNumber = (p: any) => p?.number ?? "";
        const getEmail = (p: any) => p?.email || "";
        const getCreatedTime = (p: any) => p?.created_time || "";
        const getUrl = (p: any) => p?.url || "";

        // Rollup helper
        const getRollup = (p: any) => {
            if (!p?.rollup) return "";
            const r = p.rollup;
            if (r.type === "array") {
                return r.array.map((x: any) => {
                    if (x.type === "relation") return x.relation.map((r: any) => r.id).join(", ");
                    if (x.type === "multi_select") return x.multi_select.map((m: any) => m.name).join(", ");
                    if (x.type === "status") return x.status.name;
                    if (x.type === "date") return x.date?.start;
                    if (x.type === "number") return x.number;
                    return JSON.stringify(x);
                }).join(", ");
            }
            return "";
        };

        return {
            "Greybox ID": "",
            "Mandate (Status)": getSelect(props["Mandate (Status)"]),
            "Name": getTitle(props["Name"]),
            "Position": getRelation(props["Position (Current)"]),
            "Team (Current)": getRelation(props["Team (Current)"]) || getRollup(props["(L) Team (Current)"]),
            "Team (Previous)": getRelation(props["Team (Previous)"]),
            "Mandate (Date)": getDateStart(props["Mandate (Date)"]),
            "Hours (Initial)": getNumber(props["Hours (Initial)"]),
            "Hours (Current)": getNumber(props["Hours (Current)"]),
            "Availability (avg h/w)": getRichText(props["Availability (avg h/w)"]),
            "Email (Org)": getEmail(props["Email (Org)"]),
            "Created (Profile)": getCreatedTime(props["Created (Profile)"]),
            "Notion Page URL": page.url || "",
            "Error Detection": "",
            "Last Update": page.last_edited_time || "",
            "Start Date": getDateStart(props["Mandate (Date)"]),
            "Hours (decimal)": "",
        };
    });

    if (newRows.length > 0) {
        writeMandates(newRows);
        log.info("Wrote new mandate rows:", newRows.length);
    }
}

// Test Execution
const examplePath = path.resolve(process.cwd(), "build/example.json");
const exampleData = JSON.parse(fs.readFileSync(examplePath, "utf-8"));
const pages = exampleData.results;
const pageIds = pages.map((p: any) => p.id);

const testClient = {
    get: (url: string) => {
        const id = url.split("/").pop();
        const page = pages.find((p: any) => p.id === id);
        if (page) return { ok: true, data: page };
        return { ok: false, data: null };
    }
};

console.log("Running standalone test with", pages.length, "pages");
runMandatesSync(testClient, pageIds);
