export type SheetConfig = {
    spreadsheetId: string;
    sheetName: string;
    columns: Record<string, string>; // fieldName -> header text
};

export const SHEETS = {
    mandates: {
        spreadsheetId: "1XXw4MdnBFadtJny82-3OUetNwbmAy1P3zmcOi-sq9xQ", // TODO: Replace with actual ID
        sheetName: "Mandates",
        columns: {
            Id: "Greybox ID",
            Mandate_Status: "Mandate (Status)",
            Name: "Name",
            Position: "Position",
            Team_Current: "Team (Current)",
            Team_Previous: "Team (Previous)",
            Mandate_Date: "Mandate (Date)",
            Hours_Initial: "Hours (Initial)",
            Hours_Current: "Hours (Current)",
            Availability_avg_h_w: "Availability (avg h/w)",
            Email_Org: "Email (Org)",
            Created_Profile: "Created (Profile)",
            Notion_Page_URL: "Notion Page URL",
            Error_Detection: "Error Detection",
            Last_Update: "Last Update",
            Start_Date: "Start Date",
            Hours_decimal: "Hours (decimal)",
        },
    } as SheetConfig,

    tasks: {
        spreadsheetId: "1XXw4MdnBFadtJny82-3OUetNwbmAy1P3zmcOi-sq9xQ", // Using same sheet for now
        sheetName: "Tasks",
        columns: {
            id: "Task ID",
            task: "Task Name",
            status: "Status",
            dueDate: "Due Date",
            assignee: "Assignee",
        },
    } as SheetConfig,

    people: {
        spreadsheetId: "1XXw4MdnBFadtJny82-3OUetNwbmAy1P3zmcOi-sq9xQ",
        sheetName: "People",
        columns: {
            id: "Notion ID",
            "Name": "Full Name",
            "Email (Org)": "Email",
            "Skill (Current)": "Skills",
            "Mandate (Status)": "Status",
            "Hours (Current)": "Hours"
        }
    } as SheetConfig,
} as const;

//1XXw4MdnBFadtJny82-3OUetNwbmAy1P3zmcOi-sq9xQ
//test sheet id: 1bS8ZUwq0HfNZzihjx0TE1v2D-DhXkhFJFt-mBEVloKo