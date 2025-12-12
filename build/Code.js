"use strict";
(() => {
  // src/core/testCore.ts
  function testRunCore() {
    var _a;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const message = `TS \u2192 GAS is running correctly \u2014 ${now}`;
    const g = globalThis;
    if ((_a = g.log) == null ? void 0 : _a.info) {
      g.log.info(message);
    } else {
      Logger.log(message);
    }
    return message;
  }

  // src/core/notion/parser.ts
  var NotionParser = class {
    static parse(page) {
      const cleanObj = {
        id: page.id,
        url: page.url
      };
      for (const [key, prop] of Object.entries(page.properties)) {
        cleanObj[key] = this.extractValue(prop);
      }
      cleanObj["Created Time"] = page.created_time;
      cleanObj["Last Edited Time"] = page.last_edited_time;
      return cleanObj;
    }
    static extractValue(prop) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s;
      switch (prop.type) {
        case "title":
          return ((_a = prop.title) == null ? void 0 : _a.map((t) => t.plain_text).join("")) || "";
        case "rich_text":
          return ((_b = prop.rich_text) == null ? void 0 : _b.map((t) => t.plain_text).join("")) || "";
        case "number":
          return prop.number;
        case "select":
          return ((_c = prop.select) == null ? void 0 : _c.name) || null;
        case "multi_select":
          return ((_d = prop.multi_select) == null ? void 0 : _d.map((s) => s.name)) || [];
        case "date":
          if (!prop.date) return null;
          return {
            start: prop.date.start,
            end: prop.date.end,
            time_zone: prop.date.time_zone
          };
        case "people":
          return ((_e = prop.people) == null ? void 0 : _e.map((p) => p.name || p.id)) || [];
        // Fallback to ID if name missing
        case "files":
          return ((_f = prop.files) == null ? void 0 : _f.map((f) => f.name)) || [];
        case "checkbox":
          return prop.checkbox;
        case "url":
          return prop.url;
        case "email":
          return prop.email;
        case "phone_number":
          return prop.phone_number;
        case "formula":
          if (((_g = prop.formula) == null ? void 0 : _g.type) === "string") return prop.formula.string;
          if (((_h = prop.formula) == null ? void 0 : _h.type) === "number") return prop.formula.number;
          if (((_i = prop.formula) == null ? void 0 : _i.type) === "boolean") return prop.formula.boolean;
          if (((_j = prop.formula) == null ? void 0 : _j.type) === "date") return (_k = prop.formula.date) == null ? void 0 : _k.start;
          return null;
        case "relation":
          return ((_l = prop.relation) == null ? void 0 : _l.map((r) => r.id)) || [];
        case "rollup":
          if (((_m = prop.rollup) == null ? void 0 : _m.type) === "array") {
            return prop.rollup.array;
          }
          return (_n = prop.rollup) == null ? void 0 : _n[prop.rollup.type];
        case "created_time":
          return prop.created_time;
        case "created_by":
          return ((_o = prop.created_by) == null ? void 0 : _o.name) || ((_p = prop.created_by) == null ? void 0 : _p.id);
        case "last_edited_time":
          return prop.last_edited_time;
        case "last_edited_by":
          return ((_q = prop.last_edited_by) == null ? void 0 : _q.name) || ((_r = prop.last_edited_by) == null ? void 0 : _r.id);
        case "status":
          return ((_s = prop.status) == null ? void 0 : _s.name) || null;
        default:
          return null;
      }
    }
  };

  // src/core/notion/mapper.ts
  var SheetMapper = class {
    /**
     * Maps a CleanObject to a SheetRow based on the provided column mapping.
     * @param obj The CleanObject to map.
     * @param columns A Record where keys are the property names in CleanObject and values are the Sheet headers.
     *                The order of keys in this object determines the order of columns in the row.
     * @returns A SheetRow (array of values).
     */
    static mapToSheetRow(obj, columns) {
      const row = [];
      for (const key of Object.keys(columns)) {
        const value = obj[key];
        row.push(this.normalizeForSheet(value));
      }
      return row;
    }
    /**
     * Reverse maps a SheetRow to a CleanObject.
     * @param row The SheetRow to map.
     * @param columns A Record where keys are the property names in CleanObject and values are the Sheet headers.
     *                The order of keys must match the order of columns in the row.
     * @returns A CleanObject.
     */
    static mapFromSheetRow(row, columns) {
      const obj = { id: "", url: "" };
      const keys = Object.keys(columns);
      keys.forEach((key, index) => {
        if (index < row.length) {
          obj[key] = row[index];
        }
      });
      return obj;
    }
    static normalizeForSheet(value) {
      if (value === null || value === void 0) {
        return "";
      }
      if (Array.isArray(value)) {
        return value.map((v) => {
          if (typeof v === "object" && v !== null) {
            return v.name || v.id || JSON.stringify(v);
          }
          return String(v);
        }).join(", ");
      }
      if (typeof value === "object") {
        return value.name || value.id || JSON.stringify(value);
      }
      return value;
    }
  };

  // src/shared/sheetConfig.ts
  var SHEETS = {
    mandates: {
      spreadsheetId: "1XXw4MdnBFadtJny82-3OUetNwbmAy1P3zmcOi-sq9xQ",
      // TODO: Replace with actual ID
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
        Hours_decimal: "Hours (decimal)"
      }
    },
    tasks: {
      spreadsheetId: "1XXw4MdnBFadtJny82-3OUetNwbmAy1P3zmcOi-sq9xQ",
      // Using same sheet for now
      sheetName: "Tasks",
      columns: {
        id: "Task ID",
        task: "Task Name",
        status: "Status",
        dueDate: "Due Date",
        assignee: "Assignee"
      }
    },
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
    }
  };

  // src/gas/utils/sheetInit.ts
  function getOrCreateSheet(configKey) {
    const cfg = SHEETS[configKey];
    const ss = SpreadsheetApp.openById(cfg.spreadsheetId);
    let sheet = ss.getSheetByName(cfg.sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(cfg.sheetName);
    }
    const headers = Object.values(cfg.columns);
    const range = sheet.getRange(1, 1, 1, headers.length);
    const firstRow = range.getValues()[0].map((x) => String(x || "").trim());
    const needsUpdate = firstRow.length < headers.length || headers.some((h, i) => firstRow[i] !== h);
    if (needsUpdate) {
      range.setValues([headers]);
    }
    return sheet;
  }

  // src/gas/writer.ts
  function writeObjects(configKey, rows, mode = "APPEND" /* APPEND */) {
    if (rows.length === 0) return;
    const cfg = SHEETS[configKey];
    const sheet = getOrCreateSheet(configKey);
    const lastCol = sheet.getLastColumn();
    if (lastCol === 0) throw new Error(`Sheet "${cfg.sheetName}" has no headers.`);
    const headerRow = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map((x) => String(x || "").trim());
    const fieldToHeader = cfg.columns;
    const fieldToColIdx = {};
    for (const field in fieldToHeader) {
      const headerText = fieldToHeader[field];
      const idx = headerRow.indexOf(headerText);
      if (idx !== -1) {
        fieldToColIdx[field] = idx;
      } else {
        console.warn(`Header "${headerText}" (for field "${field}") not found in sheet "${cfg.sheetName}". Data for this field will be skipped.`);
      }
    }
    const outputValues = rows.map((obj) => {
      var _a;
      const rowData = new Array(lastCol).fill("");
      for (const field in fieldToColIdx) {
        const colIdx = fieldToColIdx[field];
        rowData[colIdx] = (_a = obj[field]) != null ? _a : "";
      }
      return rowData;
    });
    if (mode === "OVERWRITE" /* OVERWRITE */) {
      const lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        sheet.getRange(2, 1, lastRow - 1, lastCol).clearContent();
      }
    }
    let startRow = 2;
    if (mode === "APPEND" /* APPEND */) {
      startRow = sheet.getLastRow() + 1;
    }
    sheet.getRange(startRow, 1, outputValues.length, lastCol).setValues(outputValues);
  }
  function appendRows(configKey, rows) {
    const sheet = getOrCreateSheet(configKey);
    if (rows.length === 0) return;
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  }
  function writeMandates(rows) {
    writeObjects("mandates", rows, "OVERWRITE" /* OVERWRITE */);
  }
  function writePeople(rows) {
    appendRows("people", rows);
  }

  // src/jobs/idResolvers.ts
  var positionIdToName = /* @__PURE__ */ new Map([
    ["25b815dd-f30b-80d2-bf77-f92144a63377", "Content Creator"],
    ["23a815dd-f30b-80b0-81ff-f5e2dc0121c4", "Intern"],
    ["236815dd-f30b-8081-91e7-d23a7987d608", "Team Lead"],
    ["236815dd-f30b-800e-b297-fe2fab896082", "Knowledge Lead"],
    ["23a815dd-f30b-8058-9fa3-cf17db92c919", "Volunteer"],
    ["236815dd-f30b-800f-8aa0-e3f12baf84f5", ""],
    ["25b815dd-f30b-8044-8089-c72e5e8ee712", "Software Developer"]
  ]);
  var teamIdToName = /* @__PURE__ */ new Map([
    ["f47d2383-8e95-4ed8-9371-4c20214d4b5c", "wil-uni-nottingham"],
    ["91d4c937-8e3d-49c8-8b41-0803d75e00e7", "marketing"],
    ["ac2ec250-e593-4481-9085-aa1f3bad008e", "wil-uni-georgebrown-ux"],
    ["8d350a9c-6df3-46b8-8d97-622f7f787520", "wil-codex-georgebrown-biz2"],
    ["7fd7acb1-c741-439e-b224-c629b7e00077", "wil-uni-volunteers2024"],
    ["5d4bb5e8-a244-4968-bff2-1770592b9fd9", "wil-admin-scrum"],
    ["770a0a5a-1b9f-46ea-b8e7-f4348e0d3509", "wil-admin-thejobhackers"],
    ["8ed4eb04-9f3c-4e64-a195-214800c78b95", "wil-marketing-hyperisland"],
    ["d167817b-c1c3-4bcd-8872-f1b8a28c5716", "wil-uni-asu-mesh"],
    ["28eea0a8-a1a7-4e44-85a7-62bef5f72acc", "wil-codex-volunteers2023"],
    ["919d4796-1a23-4f49-a995-aaaf70dc9942", "wil-uni-ccsu-blue"],
    ["5e2eb06f-f066-4073-bb91-74846ffbffb8", "wil-codex-cbu"],
    ["59fb8c60-18b6-4844-bab1-2b78b74d137d", "wil-codex-georgebrown-biz"],
    ["113815dd-f30b-8097-902e-eaa57e7746c9", "wil-codex-it"]
  ]);
  function resolvePosition(id) {
    if (!id) return "";
    return positionIdToName.get(id) || "";
  }
  function resolveTeams(ids) {
    if (!ids || ids.length === 0) return "";
    return ids.map((id) => teamIdToName.get(id)).filter((name) => name).join(", ");
  }

  // src/jobs/mandatesJob.ts
  var getTitle = (p) => {
    var _a, _b;
    return ((_b = (_a = p == null ? void 0 : p.title) == null ? void 0 : _a[0]) == null ? void 0 : _b.plain_text) || "";
  };
  var getRichText = (p) => {
    var _a, _b;
    return ((_b = (_a = p == null ? void 0 : p.rich_text) == null ? void 0 : _a[0]) == null ? void 0 : _b.plain_text) || "";
  };
  var getSelect = (p) => {
    var _a, _b;
    return ((_a = p == null ? void 0 : p.select) == null ? void 0 : _a.name) || ((_b = p == null ? void 0 : p.status) == null ? void 0 : _b.name) || "";
  };
  var getRelationIds = (p) => {
    var _a;
    return ((_a = p == null ? void 0 : p.relation) == null ? void 0 : _a.map((x) => x.id)) || [];
  };
  var getDateStart = (p) => {
    var _a;
    return ((_a = p == null ? void 0 : p.date) == null ? void 0 : _a.start) || "";
  };
  var getNumber = (p) => {
    var _a;
    return (_a = p == null ? void 0 : p.number) != null ? _a : "";
  };
  var getEmail = (p) => (p == null ? void 0 : p.email) || "";
  var getCreatedTime = (p) => (p == null ? void 0 : p.created_time) || "";
  var getRollup = (p) => {
    if (!(p == null ? void 0 : p.rollup)) return "";
    const r = p.rollup;
    if (r.type === "array") {
      return r.array.map((x) => {
        var _a;
        if (x.type === "relation") return x.relation.map((r2) => r2.id).join(", ");
        if (x.type === "multi_select") {
          return x.multi_select.map((m) => m.name).join(", ");
        }
        if (x.type === "status") return x.status.name;
        if (x.type === "date") return (_a = x.date) == null ? void 0 : _a.start;
        if (x.type === "number") return x.number;
        return JSON.stringify(x);
      }).join(", ");
    }
    return "";
  };
  var mapPageToMandateRow = (page) => {
    const props = page.properties || {};
    const firstName = getRichText(props["First Name"]);
    const lastName = getRichText(props["Last Name"]);
    const greyboxId = firstName && lastName ? `${firstName}.${lastName}` : firstName || lastName || "";
    const positionIds = getRelationIds(props["Position (Current)"]);
    const positionName = resolvePosition(positionIds[0]);
    const teamCurrentIds = getRelationIds(props["Team (Current)"]);
    const teamCurrentName = resolveTeams(teamCurrentIds);
    const teamPreviousIds = getRelationIds(props["Team (Previous)"]);
    const teamPreviousName = resolveTeams(teamPreviousIds);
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
      Hours_decimal: ""
    };
  };

  // src/gas/debug.ts
  function testSyncSampleData() {
    const html = HtmlService.createHtmlOutputFromFile("example").getContent();
    const data = JSON.parse(html);
    const pages = data.object === "list" ? data.results : [data];
    pages.forEach((page) => {
      const cleanObj = NotionParser.parse(page);
      const config = SHEETS.people;
      const row = SheetMapper.mapToSheetRow(cleanObj, config.columns);
      console.log("Processed page:", cleanObj.id);
      writePeople([row]);
    });
    Logger.log("Successfully wrote sample data to People sheet");
  }
  function testMandateSync() {
    const html = HtmlService.createHtmlOutputFromFile("example").getContent();
    const data = JSON.parse(html);
    const pages = data.object === "list" ? data.results : [data];
    const rows = pages.map(mapPageToMandateRow);
    writeMandates(rows);
    Logger.log(`Successfully wrote ${rows.length} mandate rows.`);
  }

  // src/gas/gas.entry.ts
  globalThis.DEBUG = true;
  globalThis.DRY_RUN = false;
  globalThis.log = {
    debug: (...a) => Logger.log(["DEBUG", ...a].map(String).join(" ")),
    info: (...a) => Logger.log(["INFO ", ...a].map(String).join(" ")),
    warn: (...a) => Logger.log(["WARN ", ...a].map(String).join(" ")),
    error: (...a) => Logger.log(["ERROR", ...a].map(String).join(" "))
  };
  globalThis.testRun = function() {
    return testRunCore();
  };
  globalThis.notionPeopleActivityDaily = function() {
    const pageIds = [];
  };
  globalThis.testSyncSampleData = function() {
    testSyncSampleData();
  };
  globalThis.testMandateSync = function() {
    testMandateSync();
  };
})();
function testRun() {
      return globalThis.testRun && globalThis.testRun()
      }
      function testSyncSampleData() {
        return globalThis.testSyncSampleData && globalThis.testSyncSampleData()
      }
      function testMandateSync() {
        return globalThis.testMandateSync && globalThis.testMandateSync()
      }
