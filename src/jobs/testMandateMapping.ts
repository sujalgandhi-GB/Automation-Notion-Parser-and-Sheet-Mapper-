
import { runMandatesSync } from "./mandatesJob";
import * as fs from "fs";
import * as path from "path";

// Mock Client
const mockResult = (data: any = {}) => ({
    ok: true,
    data,
    status: 200,
    headers: {},
    url: "",
    method: "GET" as any
});

const mockClient = {
    get: (url: string) => mockResult(),
    post: (url: string, body: any) => mockResult(),
    patch: (url: string, body: any) => mockResult(),
    delete: (url: string) => mockResult(),
    request: (params: any) => mockResult(),
};

// Mock Writer
(globalThis as any).writeMandates = (rows: any[]) => {
    console.log("Writing Mandates:");
    console.log(JSON.stringify(rows, null, 2));
};

// Mock Logger
(globalThis as any).log = {
    info: (...args: any[]) => console.log("[INFO]", ...args),
    error: (...args: any[]) => console.error("[ERROR]", ...args),
};

// Mock SpreadsheetApp
(globalThis as any).SpreadsheetApp = {
    openById: (id: string) => ({
        getSheetByName: (name: string) => ({
            getRange: () => ({
                getValues: () => [[]], // Return empty headers/data
                setValues: () => { },
                clearContent: () => { },
            }),
            getLastRow: () => 0,
            getLastColumn: () => 0,
            getDataRange: () => ({
                getValues: () => [[]]
            }),
            insertSheet: () => ({
                getRange: () => ({
                    getValues: () => [[]],
                    setValues: () => { },
                }),
            })
        }),
        insertSheet: () => ({
            getRange: () => ({
                getValues: () => [[]],
                setValues: () => { },
            }),
        })
    })
};

// Read example.json
const examplePath = path.resolve(__dirname, "../../build/example.json");
const exampleData = JSON.parse(fs.readFileSync(examplePath, "utf-8"));

// Inject example data into the job
// We'll modify the job slightly to accept data directly or we mock the client to return it
// Since we didn't modify the job to take data, we will mock the client to return pages based on IDs
// But wait, the job fetches by ID. The example data is a list of pages.
// We can just iterate over the example data and simulate the fetch.

const pages = exampleData.results;
const pageIds = pages.map((p: any) => p.id);

const testClient = {
    ...mockClient,
    get: (url: string) => {
        const id = url.split("/").pop();
        const page = pages.find((p: any) => p.id === id);
        if (page) return { ok: true, data: page };
        return { ok: false, data: null };
    }
};

console.log("Running test with", pages.length, "pages from example.json");
runMandatesSync(testClient, pageIds);
