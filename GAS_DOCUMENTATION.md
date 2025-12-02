# Google Apps Script (GAS) Documentation

This document explains the architecture, build artifacts, and code logic for the Google Apps Script deployment of this project.

## 1. Build Artifacts

When you run `npm run build:gas`, the following files are generated in the `build/` directory:

### `build/Code.js`
This is the main entry point for your Google Apps Script project.
- **What it is**: A single JavaScript bundle containing all your TypeScript code (from `src/gas/gas.entry.ts` and its dependencies).
- **How it's made**: The `esbuild` tool bundles your modular TypeScript code into a format that GAS can execute (IIFE - Immediately Invoked Function Expression).
- **Key Functions**: It exposes global functions like `testRun` and `testSyncSampleData` that can be triggered from the GAS editor or triggers.

### `build/example.html`
This file serves as a **local data source** for testing and debugging within GAS without making actual external API calls.
- **Origin**: It is a copy of `src/gas/data/example.json`.
- **Purpose**: Google Apps Script cannot easily import raw JSON files. By wrapping the JSON data in an HTML file, we can load it using `HtmlService`.

---

## 2. Data Extraction Process

The project uses a clever trick to load sample data for testing:

1.  **Source**: The raw data lives in `src/gas/data/example.json`.
2.  **Build**: During the build process, this JSON file is copied to `build/example.html`.
3.  **Runtime Extraction**:
    In `src/gas/debug.ts`, the function `testSyncSampleData` loads this data:

    ```typescript
    // Loads the content of example.html as a string
    const html = HtmlService.createHtmlOutputFromFile('example').getContent();
    // Parses the string back into a JSON object
    const data = JSON.parse(html);
    ```

This allows you to simulate API responses (like from Notion) using local data files.

---

## 3. Code Walkthrough

### Entry Points (`src/gas/gas.entry.ts`)

- **`testRun()`**: A simple smoke test function to verify the core logic is working. It calls `testRunCore()` from the shared core library.
- **`testSyncSampleData()`**: The main function for testing the synchronization logic using the local `example.html` data.

### Synchronization Logic (`testSyncSampleData` in `src/gas/debug.ts`)

The synchronization process follows a standard **ETL (Extract, Transform, Load)** pattern:

#### Step 1: Extract (Read Data)
```typescript
const html = HtmlService.createHtmlOutputFromFile('example').getContent();
const data = JSON.parse(html);
```
It reads the simulated Notion data from `example.html`.

#### Step 2: Transform (Parse & Map)
The code iterates through each page in the data:

1.  **Parsing (`NotionParser.parse`)**:
    - Takes the raw Notion API response.
    - Extracts useful fields (properties, ID, URL).
    - Returns a clean `CleanObject` (defined in `src/core/notion/types.ts`).

2.  **Mapping (`SheetMapper.mapToSheetRow`)**:
    - Takes the `CleanObject`.
    - Uses a configuration object (`SHEETS.people.columns`) to decide which properties go into which columns.
    - Converts the object into a simple array of strings/numbers (a "row") ready for Google Sheets.

#### Step 3: Load (Write Data)
```typescript
writePeople([row]);
```
- **`writePeople`**: A function (in `src/gas/writer.ts`) that handles writing the processed rows to the specific Google Sheet.

---

## 4. Key Components

### `NotionParser` (`src/core/notion/parser.ts`)
- **Responsibility**: Understands the complex structure of Notion API objects.
- **Action**: Extracts simple values (text, dates, selects) from the nested Notion properties.

### `SheetMapper` (`src/core/notion/mapper.ts`)
- **Responsibility**: Bridges the gap between your data model and the spreadsheet layout.
- **Action**: Converts your clean data objects into arrays of values based on column headers. It handles things like joining arrays into comma-separated strings.

### `writePeople` (`src/gas/writer.ts`)
- **Responsibility**: Interacts with the Google Sheets API (via `SpreadsheetApp`).
- **Action**: Appends or updates rows in the target sheet.

---

## 5. Build Process Overview

The build is managed by `esbuild.config.ts`.
1.  **Bundling**: Compiles `src/gas/gas.entry.ts` and all imports into `build/Code.js`.
2.  **Asset Copying**:
    - Copies `appsscript.json` (project config) to `build/`.
    - Copies `src/gas/data/example.json` to `build/example.html`.

This ensures that the `build/` folder contains everything needed to push to Google Apps Script using `clasp push`.
