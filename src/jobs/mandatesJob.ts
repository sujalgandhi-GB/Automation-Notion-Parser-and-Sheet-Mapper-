import type { INotionClientSync } from "../clients/notion/base";
import { resolvePosition, resolveTeams } from "./idResolvers";
import { writeMandates } from "../gas/writer";
import { MandateRow } from "../gas/reader";

// Helper to safely get property values
const getProperty = (page: any, propName: string) => {
    const props = page.properties || {};
    return props[propName];
};

const getTitle = (p: any) => p?.title?.[0]?.plain_text || "";
const getRichText = (p: any) => p?.rich_text?.[0]?.plain_text || "";
const getSelect = (p: any) => p?.select?.name || p?.status?.name || "";
const getMultiSelect = (p: any) => p?.multi_select?.map((x: any) => x.name).join(", ") || "";
const getRelation = (p: any) => p?.relation?.map((x: any) => x.id).join(", ") || "";
const getRelationIds = (p: any) => p?.relation?.map((x: any) => x.id) || [];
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
            if (x.type === "multi_select") {
                // Handle direct multi_select or nested logic if needed
                return x.multi_select.map((m: any) => m.name).join(", ");
            }
            if (x.type === "status") return x.status.name;
            if (x.type === "date") return x.date?.start;
            if (x.type === "number") return x.number;
            return JSON.stringify(x);
        }).join(", ");
    }
    return "";
};

export const mapPageToMandateRow = (page: any): MandateRow => {
    const props = page.properties || {};

    const firstName = getRichText(props["First Name"]);
    const lastName = getRichText(props["Last Name"]);
    const greyboxId = (firstName && lastName) ? `${firstName}.${lastName}` : (firstName || lastName || "");

    // Resolve Position and Team IDs to names
    const positionIds = getRelationIds(props["Position (Current)"]);
    const positionName = resolvePosition(positionIds[0]);

    const teamCurrentIds = getRelationIds(props["Team (Current)"]);
    const teamCurrentName = resolveTeams(teamCurrentIds);

    const teamPreviousIds = getRelationIds(props["Team (Previous)"]);
    const teamPreviousName = resolveTeams(teamPreviousIds);

    // Fallback to rollup if needed
    const teamCurrentFinal = teamCurrentName || getRollup(props["(L) Team (Current)"]);

    return {
        Id: greyboxId,
        Mandate_Status: getSelect(props["Mandate (Status)"]),
        Name: getTitle(props["Name"]),
        Position: positionName || positionIds.join(", "),
        Team_Current: teamCurrentFinal,
        Team_Previous: teamPreviousName || teamPreviousIds.join(", "),
        Mandate_Date: getDateStart(props["Mandate (Date)"]),
        Hours_Initial: getNumber(props["Hours (Initial)"]),
        Hours_Current: getNumber(props["Hours (Current)"]),
        Availability_avg_h_w: getRichText(props["Availability (avg h/w)"]),
        Email_Org: getEmail(props["Email (Org)"]),
        Created_Profile: getCreatedTime(props["Created (Profile)"]),
        Notion_Page_URL: page.url || "",
        Error_Detection: "",
        Last_Update: page.last_edited_time || "",
        Start_Date: getDateStart(props["Mandate (Date)"]),
        Hours_decimal: "",
    };
};

export function runMandatesSync(
    client: INotionClientSync,
    pageIds: string[] = []
) {
    const log = (globalThis as any).log ?? console;
    let pages: any[] = [];

    if (pageIds.length > 0) {
        for (const id of pageIds) {
            const res = client.get<any>(`/pages/${id}`);
            if (res.ok) pages.push(res.data);
            else log.error("Failed fetching", id);
        }
    } else {
        // TODO: Implement fetching all pages if no IDs provided
        // For now, we assume this job is called with IDs or used in a context where we might want to fetch a database
        log.info("No page IDs provided to runMandatesSync");
    }

    const newRows: MandateRow[] = pages.map(mapPageToMandateRow);

    if (newRows.length > 0) {
        writeMandates(newRows);
        log.info("Wrote new mandate rows:", newRows.length);
    }
}
