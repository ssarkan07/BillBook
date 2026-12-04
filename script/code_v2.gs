const SPREADSHEET_ID = "1OEXfyzjneqfOLTCudQiTJT71SeFecSmYLkO8XidFJJg";

// Paste your Google Drive folder URL (or ID) where Bill/Invoice files will be saved.
// Make sure your Google account has Editor access to this folder.
const DRIVE_FOLDER_URL = "1pukN2dbCsZgtrPiZBbsObONVTVloJPAw";

const EXPENSE_SHEETS = [
  "laboratory Equipments",
  "computer lab software",
  "laboratory consumable",
  "maintenance spares",
  "research and development student R&D",
  "faculty R&D",
  "training & travel seminar & workshop for staff",
  "seminar & workshop for student",
  "industrial visit",
  "miscellance expenses",
  "SDG"
];

const STANDARD_HEADERS = [
  "SR NO",
  "DATE OF ENTRY",
  "PARTY NAME",
  "PARTICULAR",
  "BILL NO./DATE",
  "QTY./RATE",
  "OPENING BALANCE",
  "TOTAL AMOUNT RS.",
  "SIGN. OF BILL OPERARTOR",
  "SIGN OF DEPT. BUDGET CO-ORDI.",
  "SIGN OF HOD",
  "SIGN OF PRINCIPAL",
  "CLOSING BALANCE",
  "REMARK",
  "Bill/Invoice"
];

const ADVANCE_HEADERS = [
  "SR NO",
  "DATE OF ENTRY",
  "PARTY NAME",
  "PARTICULAR",
  "TOTAL AMOUNT RS.",
  "SIGN OF HOD",
  "SIGN OF PRINCIPAL",
  "REMARK"
];

// Helper: Extract Folder ID from any Google Drive folder URL
function getFolderIdFromUrl(urlOrId) {
  if (!urlOrId) return "";
  const match = urlOrId.match(/[-\w]{25,}/);
  return match ? match[0] : urlOrId;
}

// Helper: Find the header row (Row 3 in laboratory Equipments, Row 4 in others)
function findHeaderRowIndex(values) {
  for (let i = 0; i < Math.min(values.length, 10); i++) {
    if (String(values[i][0]).trim().toUpperCase() === "SR NO") {
      return i; // 0-based index
    }
  }
  return 3; // Default to Row 4 (index 3)
}

// Helper: Parse a single 15-column expense sheet
function parseExpenseSheet(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length === 0) return { headers: STANDARD_HEADERS, rows: [], total: null };

  const headerIdx = findHeaderRowIndex(values);
  const headers = values[headerIdx].slice(0, 15).map(h => String(h).trim());
  const rows = [];
  let totalRow = null;

  for (let r = headerIdx + 1; r < values.length; r++) {
    const row = values[r];
    const srNo = String(row[0]).trim();
    const dateVal = String(row[1]).trim();
    const partyVal = String(row[2]).trim();
    const colG = String(row[6]).trim().toUpperCase();

    if (colG === "TOTAL" || srNo.toUpperCase() === "TOTAL") {
      totalRow = row[7] || 0;
      continue;
    }

    if (!srNo && !dateVal && !partyVal) continue;

    const obj = { _rowNumber: r + 1 };
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = row[c] !== undefined ? row[c] : "";
    }
    rows.push(obj);
  }

  return { headers, rows, total: totalRow };
}

// Helper: Parse "summary" sheet (Headers on Row 4 & 5, Data on Rows 6–20, Total on Row 22)
function parseSummarySheet(sheet) {
  const values = sheet.getDataRange().getValues();
  const headers = [
    "Sr No.",
    "Items",
    "Budgetted Amount",
    "Total Used Amount",
    "Closing balance"
  ];
  const rows = [];
  let totals = null;

  for (let r = 5; r < values.length; r++) {
    const row = values[r];
    const srNo = String(row[0]).trim();
    const item = String(row[1]).trim();

    if (srNo.toUpperCase() === "TOTAL" || item.toUpperCase() === "TOTAL") {
      if (row[2] !== "" || row[3] !== "" || row[4] !== "") {
        totals = {
          "Budgetted Amount": row[2],
          "Total Used Amount": row[3],
          "Closing balance": row[4]
        };
      }
      continue;
    }

    // Row 22 holds the numeric totals when A21:B22 is merged
    if (!srNo && !item && (row[2] !== "" || row[3] !== "" || row[4] !== "")) {
      totals = {
        "Budgetted Amount": row[2],
        "Total Used Amount": row[3],
        "Closing balance": row[4]
      };
      continue;
    }

    if (!srNo && !item) continue;

    rows.push({
      _rowNumber: r + 1,
      "Sr No.": srNo,
      "Items": item,
      "Budgetted Amount": row[2] !== undefined ? row[2] : "",
      "Total Used Amount": row[3] !== undefined ? row[3] : "",
      "Closing balance": row[4] !== undefined ? row[4] : ""
    });
  }

  return { headers, rows, totals };
}

// Helper: Parse "Available budget" sheet (Headers on Row 4, Data on Rows 5–13, Total on Row 14)
function parseAvailableBudgetSheet(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 4) return { headers: [], rows: [], totals: null };

  const headers = values[3].slice(0, 7).map(h => String(h).trim());
  const rows = [];
  let totals = null;

  for (let r = 4; r < values.length; r++) {
    const row = values[r];
    const srNo = String(row[0]).trim();
    const head = String(row[1]).trim();

    if (head.toUpperCase() === "TOTAL" || srNo.toUpperCase() === "TOTAL") {
      totals = {
        "Budget Sanction": row[2],
        "Expenses till date": row[3],
        "Available Balance": row[4]
      };
      continue;
    }

    if (!srNo && !head) continue;

    const obj = { _rowNumber: r + 1 };
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = row[c] !== undefined ? row[c] : "";
    }
    rows.push(obj);
  }

  return { headers, rows, totals };
}

// Helper: Parse "Advance" sheet (8 columns, Headers on Row 4)
function parseAdvanceSheet(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length < 4) return { headers: ADVANCE_HEADERS, rows: [] };

  const headers = values[3].slice(0, 8).map(h => String(h).trim());
  const rows = [];

  for (let r = 4; r < values.length; r++) {
    const row = values[r];
    const srNo = String(row[0]).trim();
    const dateVal = String(row[1]).trim();
    const partyVal = String(row[2]).trim();

    if (srNo.toUpperCase() === "TOTAL" || partyVal.toUpperCase() === "TOTAL") continue;
    if (!srNo && !dateVal && !partyVal) continue;

    const obj = { _rowNumber: r + 1 };
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = row[c] !== undefined ? row[c] : "";
    }
    rows.push(obj);
  }

  return { headers, rows };
}

// ==========================================
// 1. READ DATA (GET)
// Usage:
//   ?sheet=laboratory consumable   -> single expense sheet
//   ?sheet=summary                 -> parsed summary sheet
//   ?sheet=Available budget        -> parsed Available budget sheet
//   ?sheet=Advance                 -> parsed Advance sheet
//   ?action=all                    -> all 11 expense sheets + summary + availableBudget + advance
// ==========================================
function doGet(e) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const action = (e && e.parameter && e.parameter.action) || "";
    const sheetName = e && e.parameter && e.parameter.sheet;

    if (action === "all" || !sheetName) {
      const sheetsData = {};
      EXPENSE_SHEETS.forEach(name => {
        const sheet = ss.getSheetByName(name);
        if (sheet) {
          sheetsData[name] = parseExpenseSheet(sheet);
        }
      });

      const summarySheet = ss.getSheetByName("summary");
      const budgetSheet = ss.getSheetByName("Available budget");
      const advanceSheet = ss.getSheetByName("Advance");

      return ContentService.createTextOutput(
        JSON.stringify({
          status: "success",
          sheets: sheetsData,
          summary: summarySheet ? parseSummarySheet(summarySheet) : null,
          availableBudget: budgetSheet ? parseAvailableBudgetSheet(budgetSheet) : null,
          advance: advanceSheet ? parseAdvanceSheet(advanceSheet) : null
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "error", message: `Sheet "${sheetName}" not found.` })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    let parsed;
    if (sheetName === "summary") {
      parsed = parseSummarySheet(sheet);
    } else if (sheetName === "Available budget") {
      parsed = parseAvailableBudgetSheet(sheet);
    } else if (sheetName === "Advance") {
      parsed = parseAdvanceSheet(sheet);
    } else if (EXPENSE_SHEETS.includes(sheetName)) {
      parsed = parseExpenseSheet(sheet);
    } else {
      parsed = { data: sheet.getDataRange().getValues() };
    }

    return ContentService.createTextOutput(
      JSON.stringify({ status: "success", sheetName, ...parsed })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: err.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

// ==========================================
// 2. WRITE DATA (POST)
// Supports:
//   - All 11 expense sheets (15 columns + optional Drive file upload)
//   - "Advance" sheet (8 columns)
// ==========================================
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const body = JSON.parse(e.postData.contents);
    const sheetName = body.sheetName;
    const entry = body.entry || body;

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "error", message: `Target sheet "${sheetName}" not found.` })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // ------------------------------------------
    // CASE A: Write to "Advance" sheet (8 cols)
    // ------------------------------------------
    if (sheetName === "Advance") {
      const values = sheet.getDataRange().getValues();
      let targetRow = -1;
      let totalRowIdx = -1;
      let lastSrNo = 0;

      for (let r = 4; r < values.length; r++) {
        const colA = String(values[r][0]).trim();
        const colB = String(values[r][1]).trim();
        const colC = String(values[r][2]).trim();

        if (colA.toUpperCase() === "TOTAL" || colC.toUpperCase() === "TOTAL") {
          totalRowIdx = r + 1;
          break;
        }

        if (!colA && !colB && !colC) {
          if (targetRow === -1) targetRow = r + 1;
        } else if (!isNaN(Number(colA)) && Number(colA) > lastSrNo) {
          lastSrNo = Number(colA);
        }
      }

      if (targetRow === -1) {
        if (totalRowIdx !== -1) {
          sheet.insertRowBefore(totalRowIdx);
          targetRow = totalRowIdx;
        } else {
          targetRow = Math.max(sheet.getLastRow() + 1, 5);
        }
      }

      const advanceRow = [
        entry["SR NO"] || lastSrNo + 1,
        entry["DATE OF ENTRY"] || "",
        entry["PARTY NAME"] || "",
        entry["PARTICULAR"] || "",
        entry["TOTAL AMOUNT RS."] !== undefined ? entry["TOTAL AMOUNT RS."] : "",
        entry["SIGN OF HOD"] || "",
        entry["SIGN OF PRINCIPAL"] || "",
        entry["REMARK"] || ""
      ];

      sheet.getRange(targetRow, 1, 1, 8).setValues([advanceRow]);

      return ContentService.createTextOutput(
        JSON.stringify({
          status: "success",
          sheetName: "Advance",
          rowNumber: targetRow,
          srNo: advanceRow[0]
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // ------------------------------------------
    // CASE B: Write to 11 Expense Sheets (15 cols)
    // ------------------------------------------
    let billUrl = entry["Bill/Invoice"] || "";
    if (body.file && body.file.fileData && body.file.fileName && body.file.mimeType) {
      const folderId = getFolderIdFromUrl(DRIVE_FOLDER_URL);
      if (!folderId || DRIVE_FOLDER_URL.includes("PASTE_YOUR")) {
        throw new Error("DRIVE_FOLDER_URL is not configured in Apps Script.");
      }
      const decodedBytes = Utilities.base64Decode(body.file.fileData);
      const blob = Utilities.newBlob(decodedBytes, body.file.mimeType, body.file.fileName);
      const folder = DriveApp.getFolderById(folderId);
      const uploadedFile = folder.createFile(blob);
      billUrl = uploadedFile.getUrl();
    }

    const values = sheet.getDataRange().getValues();
    const headerIdx = findHeaderRowIndex(values);
    let targetRow = -1;
    let totalRowIdx = -1;
    let lastSrNo = 0;

    const startIdx = sheetName === "laboratory Equipments" ? headerIdx + 2 : headerIdx + 1;

    for (let r = startIdx; r < values.length; r++) {
      const colA = String(values[r][0]).trim();
      const colB = String(values[r][1]).trim();
      const colC = String(values[r][2]).trim();
      const colG = String(values[r][6]).trim().toUpperCase();

      if (colG === "TOTAL" || colA.toUpperCase() === "TOTAL") {
        totalRowIdx = r + 1;
        break;
      }

      if (!colA && !colB && !colC) {
        if (targetRow === -1) targetRow = r + 1;
      } else if (!isNaN(Number(colA)) && Number(colA) > lastSrNo) {
        lastSrNo = Number(colA);
      }
    }

    if (targetRow === -1) {
      if (totalRowIdx !== -1) {
        sheet.insertRowBefore(totalRowIdx);
        targetRow = totalRowIdx;
      } else {
        targetRow = sheet.getLastRow() + 1;
      }
    }

    const newRow = [
      entry["SR NO"] || lastSrNo + 1,
      entry["DATE OF ENTRY"] || "",
      entry["PARTY NAME"] || "",
      entry["PARTICULAR"] || "",
      entry["BILL NO./DATE"] || "",
      entry["QTY./RATE"] || "",
      entry["OPENING BALANCE"] !== undefined ? entry["OPENING BALANCE"] : "",
      entry["TOTAL AMOUNT RS."] !== undefined ? entry["TOTAL AMOUNT RS."] : "",
      entry["SIGN. OF BILL OPERARTOR"] || "",
      entry["SIGN OF DEPT. BUDGET CO-ORDI."] || "",
      entry["SIGN OF HOD"] || "",
      entry["SIGN OF PRINCIPAL"] || "",
      entry["CLOSING BALANCE"] !== undefined ? entry["CLOSING BALANCE"] : "",
      entry["REMARK"] || "",
      billUrl
    ];

    sheet.getRange(targetRow, 1, 1, 15).setValues([newRow]);

    return ContentService.createTextOutput(
      JSON.stringify({
        status: "success",
        sheetName,
        rowNumber: targetRow,
        srNo: newRow[0],
        billUrl
      })
    ).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: err.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}