
import * as fs from "fs";
import * as path from "path";
import { mapPageToMandateRow } from "./mandatesJob";

// Mock Writer for testing
const writeMandates = (rows: any[]) => {
    console.log("Writing Mandates (Test Output):");
    console.log(JSON.stringify(rows, null, 2));
};

// Test Execution
const runTest = () => {
    const examplePath = path.resolve(process.cwd(), "build/example.json");

    if (!fs.existsSync(examplePath)) {
        console.error("Example file not found at:", examplePath);
        process.exit(1);
    }

    const exampleData = JSON.parse(fs.readFileSync(examplePath, "utf-8"));
    const pages = exampleData.results;

    console.log(`Loaded ${pages.length} pages from example.json`);

    const newRows = pages.map(mapPageToMandateRow);

    writeMandates(newRows);
    console.log(`Successfully mapped ${newRows.length} rows.`);
};

runTest();
