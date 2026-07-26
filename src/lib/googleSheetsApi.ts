import { PatientResearchRecord } from '../types';

export interface SpreadsheetInfo {
  spreadsheetId: string;
  spreadsheetUrl: string;
  title: string;
}

const HEADERS = [
  'Patient ID',
  'Initials',
  'Age',
  'Gender',
  'Primary Diagnosis',
  'Medication Given',
  'Dose & Route',
  'Entry Timestamp',
  'Baseline BP (0m)',
  '30m BP',
  '60m BP',
  '90m BP',
  '120m BP',
  'Major Adverse Events (MAE)',
  'Clinical Notes'
];

/**
 * Creates a brand new Google Spreadsheet in the user's Google Drive via Sheets API v4
 */
export async function createGoogleSheet(
  accessToken: string,
  title: string = 'Hypertensive Emergency Research Data'
): Promise<SpreadsheetInfo> {
  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title,
      },
      sheets: [
        {
          properties: {
            title: 'Research_Records',
            gridProperties: {
              frozenRowCount: 1,
            },
          },
          data: [
            {
              startRow: 0,
              startColumn: 0,
              rowData: [
                {
                  values: HEADERS.map((header) => ({
                    userEnteredValue: { stringValue: header },
                    userEnteredFormat: {
                      textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
                      backgroundColor: { red: 0.1, green: 0.2, blue: 0.4 },
                      horizontalAlignment: 'CENTER',
                    },
                  })),
                },
              ],
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Failed to create Google Sheet (${response.status})`);
  }

  const data = await response.json();
  return {
    spreadsheetId: data.spreadsheetId,
    spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    title: data.properties?.title || title,
  };
}

/**
 * Formats a PatientResearchRecord into a row array for Google Sheets
 */

function formatRecordToRow(record: PatientResearchRecord): (string | number)[] {
  const getBPText = (offsetLabel: string) => {
    const log = record.bpLogs?.find((l) => l.timeOffset.includes(offsetLabel));
    return log ? `${log.sbp}/${log.dbp} (${log.map || Math.round((2 * log.dbp + log.sbp) / 3)} mmHg)` : 'N/A';
  };

  const maeText = record.adverseEvents?.length > 0
    ? record.adverseEvents.map((a) => `[${a.severity}] ${a.type}: ${a.description} (@${a.onsetMinutes}m)`).join('; ')
    : 'None';

  return [
    record.id,
    record.patientInitials,
    record.age,
    record.gender,
    record.primaryDiagnosis,
    record.medicationGiven,
    `${record.medicationDose} (${record.route})`,
    new Date(record.entryTimestamp).toLocaleString(),
    getBPText('0'),
    getBPText('30'),
    getBPText('60'),
    getBPText('90'),
    getBPText('120'),
    maeText,
    record.notes || ''
  ];
}

/**
 * Syncs patient research records to an existing Google Spreadsheet.
 * Upserts records by checking for existing Patient IDs in Column A:
 * - Updates previous existing records in place
 * - Appends new records that do not exist yet
 * Prevents duplicate row creation.
 */
export async function appendRecordsToSheet(
  accessToken: string,
  spreadsheetId: string,
  records: PatientResearchRecord[]
): Promise<{ updatedRows: number; addedRows: number; totalProcessed: number }> {
  if (!records || records.length === 0) {
    return { updatedRows: 0, addedRows: 0, totalProcessed: 0 };
  }

  // Step 1: Read existing sheet rows to find existing Patient IDs
  const range = 'Research_Records!A:O';
  const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`;

  let existingValues: any[][] = [];
  try {
    const getRes = await fetch(getUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (getRes.ok) {
      const getData = await getRes.json();
      existingValues = getData.values || [];
    }
  } catch (err) {
    console.warn('Could not fetch existing spreadsheet values prior to sync:', err);
  }

  // Build a map of existing Patient ID -> 1-indexed row number in the sheet
  const existingMap = new Map<string, number>();
  for (let i = 0; i < existingValues.length; i++) {
    const row = existingValues[i];
    if (row && row[0]) {
      const patientId = String(row[0]).trim();
      existingMap.set(patientId, i + 1); // 1-indexed row number (e.g. index 1 is Row 2)
    }
  }

  const updateBatchData: { range: string; values: (string | number)[][] }[] = [];
  const newRecordsToAppend: PatientResearchRecord[] = [];

  for (const record of records) {
    const formattedRow = formatRecordToRow(record);
    const existingRowIndex = existingMap.get(String(record.id).trim());

    if (existingRowIndex) {
      // Update existing row in place
      updateBatchData.push({
        range: `Research_Records!A${existingRowIndex}:O${existingRowIndex}`,
        values: [formattedRow],
      });
    } else {
      // Collect new records to append
      newRecordsToAppend.push(record);
    }
  }

  let updatedCount = 0;
  let addedCount = 0;

  // Step 2: Execute batchUpdate for existing records
  if (updateBatchData.length > 0) {
    const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`;
    const updateRes = await fetch(updateUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: updateBatchData,
      }),
    });

    if (!updateRes.ok) {
      const errData = await updateRes.json().catch(() => ({}));
      console.error('Batch update failed:', errData);
      throw new Error(errData?.error?.message || `Failed to update existing records (${updateRes.status})`);
    }

    updatedCount = updateBatchData.length;
  }

  // Step 3: Append new records that don't exist yet
  if (newRecordsToAppend.length > 0) {
    const appendRows = newRecordsToAppend.map(formatRecordToRow);
    const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;

    const appendRes = await fetch(appendUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: appendRows,
      }),
    });

    if (!appendRes.ok) {
      const errData = await appendRes.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `Failed to append new records (${appendRes.status})`);
    }

    addedCount = newRecordsToAppend.length;
  }

  return {
    updatedRows: updatedCount,
    addedRows: addedCount,
    totalProcessed: updatedCount + addedCount,
  };
}

/**
 * Reads headers / row count from an existing Google Sheet to check connection
 */
export async function verifySpreadsheetAccess(
  accessToken: string,
  spreadsheetId: string
): Promise<{ title: string; rowCount: number }> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=properties.title,sheets.properties`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Cannot access spreadsheet (${response.status}). Check ID or permissions.`);
  }

  const data = await response.json();
  return {
    title: data.properties?.title || 'Google Sheet',
    rowCount: data.sheets?.[0]?.properties?.gridProperties?.rowCount || 0,
  };
}
