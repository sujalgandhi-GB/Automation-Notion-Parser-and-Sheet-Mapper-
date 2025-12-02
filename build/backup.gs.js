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
        id: "Mandate ID",
        title: "Title",
        owner: "Owner",
        status: "Status"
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
  function appendRows(configKey, rows) {
    const sheet = getOrCreateSheet(configKey);
    if (rows.length === 0) return;
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  }
  function writePeople(rows) {
    appendRows("people", rows);
  }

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
})();
function testRun() {
      return globalThis.testRun && globalThis.testRun()
      }
      function testSyncSampleData() {
        return globalThis.testSyncSampleData && globalThis.testSyncSampleData()
      }
