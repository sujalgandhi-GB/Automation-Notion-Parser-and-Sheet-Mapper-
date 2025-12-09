import { NotionParser } from '../core/notion/parser';
import { SheetMapper } from '../core/notion/mapper';
import { SHEETS } from '../shared/sheetConfig';
import { writePeople, writeMandates } from './writer';
import { mapPageToMandateRow } from '../jobs/mandatesJob';
import { NotionPage } from '../core/notion/types';

// import SAMPLE_DATA from '../../tests/node/sample.json';

export function testSyncSampleData() {
    // Load data dynamically from example.html (which contains the JSON)
    const html = HtmlService.createHtmlOutputFromFile('example').getContent();
    const data = JSON.parse(html);

    const pages = data.object === 'list' ? (data as any).results : [data];

    pages.forEach((page: any) => {
        // 1. Parse
        const cleanObj = NotionParser.parse(page as unknown as NotionPage);

        // 2. Map
        // @ts-ignore
        const config = SHEETS.people;
        const row = SheetMapper.mapToSheetRow(cleanObj, config.columns);

        // 3. Write (Mocking the write for now or just logging)
        console.log('Processed page:', cleanObj.id);
        writePeople([row]); // Assuming writePeople takes an array of rows, or we call it per row
    });
    Logger.log('Successfully wrote sample data to People sheet');
}

export function testMandateSync() {
    const html = HtmlService.createHtmlOutputFromFile('example').getContent();
    const data = JSON.parse(html);
    const pages = data.object === 'list' ? (data as any).results : [data];

    const rows = pages.map(mapPageToMandateRow);
    writeMandates(rows);
    Logger.log(`Successfully wrote ${rows.length} mandate rows.`);
}
