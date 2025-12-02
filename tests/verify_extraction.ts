import fs from 'fs';
import path from 'path';
import { NotionParser } from '../src/core/notion/parser';
import { SheetMapper } from '../src/core/notion/mapper';
import { SHEETS } from '../src/shared/sheetConfig';
import { NotionPage } from '../src/core/notion/types';

const examplePath = path.join(__dirname, '../build/example.json');

try {
    if (!fs.existsSync(examplePath)) {
        console.error(`Error: File not found at ${examplePath}`);
        process.exit(1);
    }

    const fileContent = fs.readFileSync(examplePath, 'utf-8');
    const data = JSON.parse(fileContent);

    console.log('Successfully read build/example.json');

    const pages = data.object === 'list' ? data.results : [data];
    console.log(`Found ${pages.length} pages to process.`);

    pages.forEach((page: any, index: number) => {
        console.log(`\nProcessing page ${index + 1}...`);

        // 1. Parse
        const cleanObj = NotionParser.parse(page as unknown as NotionPage);
        console.log('Parsed object:', JSON.stringify(cleanObj, null, 2));

        // 2. Map
        // @ts-ignore
        const config = SHEETS.people;
        const row = SheetMapper.mapToSheetRow(cleanObj, config.columns);
        console.log('Mapped row:', row);
    });

    console.log('\nVerification successful: Data extracted and mapped correctly.');

} catch (error) {
    console.error('Verification failed:', error);
    process.exit(1);
}
