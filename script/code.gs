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

// Helper: Parse a single expense sheet into clean JSON objects
function parseExpenseSheet(sheet) {
  const values = sheet.getDataRange().getValues();
  if (values.length === 0) return { headers: STANDARD_HEADERS, rows: [], totalRow: null };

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

    // Detect TOTAL row
    if (colG === "TOTAL" || String(row[0]).trim().toUpperCase() === "TOTAL") {
      totalRow = row[7] || 0;
      continue;
    }

    // Skip empty rows or merged note rows (like row 4 in laboratory Equipments)
    if (!srNo && !dateVal && !partyVal) continue;

    const obj = { _rowNumber: r + 1 };
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = row[c] !== undefined ? row[c] : "";
    }
    rows.push(obj);
  }

  return { headers, rows, total: totalRow };
}

// ==========================================
// 1. READ DATA (GET)
// Usage:
//   ?sheet=laboratory consumable   -> returns single sheet data
//   ?action=all                    -> returns all 11 expense sheets + Available budget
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

      // Also include Available budget summary if present
      const budgetSheet = ss.getSheetByName("Available budget");
      const budgetData = budgetSheet ? budgetSheet.getDataRange().getValues() : [];

      return ContentService.createTextOutput(
        JSON.stringify({
          status: "success",
          sheets: sheetsData,
          availableBudget: budgetData
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "error", message: `Sheet "${sheetName}" not found.` })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // If requesting non-expense sheets like "Available budget" or "summary"
    if (!EXPENSE_SHEETS.includes(sheetName)) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "success", sheetName, data: sheet.getDataRange().getValues() })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const parsed = parseExpenseSheet(sheet);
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
// Appends a new entry to the target sheet (inserting before TOTAL row if needed)
// and uploads optional Bill/Invoice file to Google Drive.
// ==========================================
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const body = JSON.parse(e.postData.contents);
    const sheetName = body.sheetName;
    const entry = body.entry || body; // Supports nested { sheetName, entry } or flat payload

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      return ContentService.createTextOutput(
        JSON.stringify({ status: "error", message: `Target sheet "${sheetName}" not found.` })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // 1. Optional File Upload to Google Drive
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

    // 2. Find the next available row (before any TOTAL row)
    const values = sheet.getDataRange().getValues();
    const headerIdx = findHeaderRowIndex(values);
    let targetRow = -1;
    let totalRowIdx = -1;
    let lastSrNo = 0;

    // Start scanning after header (skip row 4 note in laboratory Equipments)
    const startIdx = sheetName === "laboratory Equipments" ? headerIdx + 2 : headerIdx + 1;

    for (let r = startIdx; r < values.length; r++) {
      const colA = String(values[r][0]).trim();
      const colB = String(values[r][1]).trim();
      const colC = String(values[r][2]).trim();
      const colG = String(values[r][6]).trim().toUpperCase();

      if (colG === "TOTAL" || colA.toUpperCase() === "TOTAL") {
        totalRowIdx = r + 1; // 1-based
        break;
      }

      if (!colA && !colB && !colC) {
        if (targetRow === -1) targetRow = r + 1; // First empty row
      } else if (!isNaN(Number(colA)) && Number(colA) > lastSrNo) {
        lastSrNo = Number(colA);
      }
    }

    // If no empty row was found before TOTAL, insert a new row above TOTAL
    if (targetRow === -1) {
      if (totalRowIdx !== -1) {
        sheet.insertRowBefore(totalRowIdx);
        targetRow = totalRowIdx;
      } else {
        targetRow = sheet.getLastRow() + 1;
      }
    }

    // 3. Build the 15-column row matching STANDARD_HEADERS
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
