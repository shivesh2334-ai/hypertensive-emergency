import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { PatientResearchRecord } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Persistent Disk Storage Helpers
const DATA_DIR = path.join(process.cwd(), 'data');
const PATIENTS_FILE = path.join(DATA_DIR, 'patients_data.json');
const CONFIG_FILE = path.join(DATA_DIR, 'sheets_config.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    } catch (err) {
      console.error('Error creating data directory:', err);
    }
  }
}

function loadSavedSheetsConfig() {
  ensureDataDir();
  const defaultConfig = {
    webhookUrl: '',
    sheetName: 'Hypertensive Emergency Clinical Trial Data',
    autoSync: true,
    spreadsheetId: '',
    spreadsheetUrl: '',
    spreadsheetTitle: ''
  };

  if (fs.existsSync(CONFIG_FILE)) {
    try {
      const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
      return { ...defaultConfig, ...JSON.parse(data) };
    } catch (e) {
      console.error('Failed to load sheets config from disk:', e);
    }
  }
  return defaultConfig;
}

function saveSheetsConfigToDisk(config: any) {
  ensureDataDir();
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  } catch (e) {
    console.error('Failed to save sheets config to disk:', e);
  }
}

function loadPatientsFromDisk(): PatientResearchRecord[] {
  ensureDataDir();
  if (fs.existsSync(PATIENTS_FILE)) {
    try {
      const data = fs.readFileSync(PATIENTS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      console.error('Failed to load patients from disk:', e);
    }
  }

  // Initial seed patient cases if file does not exist
  const seedPatients: PatientResearchRecord[] = [
    {
      id: 'pt-seed-1',
      patientInitials: 'J.D.',
      age: 58,
      gender: 'Male',
      primaryDiagnosis: 'Malignant Hypertension with Grade 3 Retinopathy & AKI',
      medicationGiven: 'Labetalol IV',
      medicationDose: '20mg IV bolus over 2 min, then 2mg/min infusion',
      route: 'Intravenous',
      entryTimestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      bpLogs: [
        { timeOffset: '0 min (Baseline)', sbp: 220, dbp: 130, map: 160 },
        { timeOffset: '30 min', sbp: 195, dbp: 115, map: 142 },
        { timeOffset: '60 min', sbp: 180, dbp: 105, map: 130 },
        { timeOffset: '90 min', sbp: 165, dbp: 95, map: 118 }
      ],
      adverseEvents: [],
      syncedToGoogleSheets: false,
      notes: 'Initial SBP target achieved safely with ~25% MAP reduction over first 2 hours.'
    },
    {
      id: 'pt-seed-2',
      patientInitials: 'M.K.',
      age: 34,
      gender: 'Female',
      primaryDiagnosis: 'Eclampsia / Severe Preeclampsia (32 Wks Gestation)',
      medicationGiven: 'Hydralazine IV + Magnesium Sulfate',
      medicationDose: '5mg IV slow bolus; MgSO4 4g loading dose',
      route: 'Intravenous',
      entryTimestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
      bpLogs: [
        { timeOffset: '0 min (Baseline)', sbp: 185, dbp: 118, map: 140 },
        { timeOffset: '30 min', sbp: 160, dbp: 102, map: 121 },
        { timeOffset: '60 min', sbp: 150, dbp: 95, map: 113 },
        { timeOffset: '90 min', sbp: 140, dbp: 88, map: 105 }
      ],
      adverseEvents: [
        {
          id: 'ae-1',
          type: 'Severe Hypotensive Overshoot',
          onsetMinutes: 25,
          description: 'Transient maternal flushing and mild dizziness post hydralazine bolus',
          severity: 'Mild'
        }
      ],
      syncedToGoogleSheets: false,
      notes: 'Seizure activity controlled with MgSO4 loading. Fetal heart rate monitored continuously.'
    }
  ];

  savePatientsToDisk(seedPatients);
  return seedPatients;
}

function savePatientsToDisk(patients: PatientResearchRecord[]) {
  ensureDataDir();
  try {
    fs.writeFileSync(PATIENTS_FILE, JSON.stringify(patients, null, 2));
  } catch (e) {
    console.error('Failed to save patients to disk:', e);
  }
}

// In-memory active stores loaded from disk
let savedSheetsConfig = loadSavedSheetsConfig();
let researchPatientsStore: PatientResearchRecord[] = loadPatientsFromDisk();

// Initialize Gemini API
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build'
    }
  }
});

// System prompt for Hypertensive Emergency Clinical Assistant
const CLINICAL_SYSTEM_PROMPT = `
You are an expert Clinical Consultant AI specializing in Hypertensive Emergencies, strictly adhering to the European Society of Cardiology (ESC) Council on Hypertension Position Document on the Management of Hypertensive Emergencies.

Key Knowledge Base Rules:
1. Hypertensive Emergency = Very high BP (often >180/110 or >200/120 mmHg) WITH acute hypertension-mediated organ damage (HMOD) in heart, retina, brain, kidneys, or large arteries.
2. Patients WITHOUT acute HMOD do NOT have an emergency; they have severe uncontrolled hypertension and should be treated with ORAL antihypertensives (e.g. captopril, labetalol, nifedipine retard) and discharged after observation. Short-acting sublingual nifedipine is STRICTLY CONTRAINDICATED due to unpredictable steep drops in BP.
3. Target BP & Timelines:
   - Malignant HTN / Encephalopathy: MAP -20% to -25% over several hours to immediate.
   - Acute Ischemic Stroke: Lower BP only if SBP >220 or DBP >120 (MAP -15% in 24h) or SBP <185/110 if thrombolysis candidate.
   - Intracerebral Hemorrhage: Target SBP 130-180 mmHg immediately.
   - Acute Coronary Events: SBP < 140 mmHg immediately (Nitroglycerin / Labetalol).
   - Acute Pulmonary Edema: SBP < 140 mmHg immediately (Nitroprusside / Nitroglycerin + Loop diuretic).
   - Acute Aortic Dissection: SBP < 120 mmHg AND HR < 60 bpm immediately (Esmolol + Nitroprusside/Clevidipine).
   - Eclampsia / Pre-eclampsia: SBP < 160 mmHg & DBP < 105 mmHg immediately (Labetalol / Nicardipine + MgSO4).
4. Drug Contraindications:
   - Nitroprusside: Contraindicated in pregnancy (fetal cyanide risk) and acute coronary events (coronary steal).
   - Beta blockers (Labetalol/Esmolol): Contraindicated in 2nd/3rd degree AV block, severe asthma, cardiogenic shock.
   - Nicardipine: Contraindicated in severe liver failure.
5. Provide evidence-based, concise, structured clinical explanations.
`;

// AI Chat endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, modelMode, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    let personaPrefix = '';
    if (modelMode === 'grok') {
      personaPrefix = '[Mode: Clinical Analytical Expert - Direct, concise, metric-focused response]\n';
    } else if (modelMode === 'claude') {
      personaPrefix = '[Mode: Structured Diagnostic Consultant - Step-by-step clinical breakdown with differential reasoning]\n';
    } else {
      personaPrefix = '[Mode: ESC Guidelines AI Specialist - Evidence-based clinical guidance]\n';
    }

    // Format prompt content
    const fullPrompt = `${CLINICAL_SYSTEM_PROMPT}\n\n${personaPrefix}User Query: ${message}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: fullPrompt
    });

    const reply = response.text || 'I could not process the request at this moment.';
    return res.json({ text: reply, modelUsed: 'gemini-3.6-flash' });
  } catch (err: any) {
    console.error('Error calling Gemini API:', err);
    return res.status(500).json({ error: err.message || 'Failed to communicate with AI model' });
  }
});

// Research API: GET all patient research records
app.get('/api/research/patients', (req: Request, res: Response) => {
  res.json({ patients: researchPatientsStore });
});

// Research API: POST add or update patient record
app.post('/api/research/patients', (req: Request, res: Response) => {
  const patientData: PatientResearchRecord = req.body;
  
  if (!patientData.patientInitials || !patientData.primaryDiagnosis) {
    return res.status(400).json({ error: 'Patient initials and primary diagnosis are required.' });
  }

  const existingIndex = researchPatientsStore.findIndex(p => p.id === patientData.id);
  
  if (existingIndex >= 0) {
    researchPatientsStore[existingIndex] = {
      ...researchPatientsStore[existingIndex],
      ...patientData
    };
  } else {
    patientData.id = patientData.id || `pt-${Date.now()}`;
    patientData.entryTimestamp = patientData.entryTimestamp || new Date().toISOString();
    researchPatientsStore.unshift(patientData);
  }

  savePatientsToDisk(researchPatientsStore);
  res.json({ success: true, patient: patientData, total: researchPatientsStore.length });
});

// Research API: DELETE patient record
app.delete('/api/research/patients/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  researchPatientsStore = researchPatientsStore.filter(p => p.id !== id);
  savePatientsToDisk(researchPatientsStore);
  res.json({ success: true, total: researchPatientsStore.length });
});

// Research API: Get saved Google Sheets Configuration
app.get('/api/research/sheets-config', (req: Request, res: Response) => {
  res.json({ config: savedSheetsConfig });
});

// Research API: Save Google Sheets Configuration
app.post('/api/research/sheets-config', (req: Request, res: Response) => {
  const { webhookUrl, sheetName, autoSync, spreadsheetId, spreadsheetUrl, spreadsheetTitle } = req.body;
  savedSheetsConfig = {
    webhookUrl: webhookUrl !== undefined ? webhookUrl : savedSheetsConfig.webhookUrl,
    sheetName: sheetName || savedSheetsConfig.sheetName,
    autoSync: autoSync !== undefined ? autoSync : savedSheetsConfig.autoSync,
    spreadsheetId: spreadsheetId !== undefined ? spreadsheetId : savedSheetsConfig.spreadsheetId,
    spreadsheetUrl: spreadsheetUrl !== undefined ? spreadsheetUrl : savedSheetsConfig.spreadsheetUrl,
    spreadsheetTitle: spreadsheetTitle !== undefined ? spreadsheetTitle : savedSheetsConfig.spreadsheetTitle,
  };
  saveSheetsConfigToDisk(savedSheetsConfig);
  res.json({ success: true, config: savedSheetsConfig });
});

// Research API: Sync to Google Sheets Webhook
app.post('/api/research/sync-sheets', async (req: Request, res: Response) => {
  const { webhookUrl: reqWebhookUrl, patientIds } = req.body;
  const webhookUrl = reqWebhookUrl || savedSheetsConfig.webhookUrl;

  if (!webhookUrl) {
    return res.status(400).json({ error: 'Google Apps Script Webhook URL is required' });
  }

  // Update saved config if URL was passed
  if (reqWebhookUrl) {
    savedSheetsConfig.webhookUrl = reqWebhookUrl;
  }

  const recordsToSync = patientIds && patientIds.length > 0 
    ? researchPatientsStore.filter(p => patientIds.includes(p.id))
    : researchPatientsStore;

  try {
    const payload = {
      timestamp: new Date().toISOString(),
      action: 'BULK_HYPERTENSIVE_EMERGENCY_LOG',
      records: recordsToSync.map(p => ({
        id: p.id,
        initials: p.patientInitials,
        age: p.age,
        gender: p.gender,
        diagnosis: p.primaryDiagnosis,
        medication: p.medicationGiven,
        dose: p.medicationDose,
        route: p.route,
        entryTime: p.entryTimestamp,
        baselineBP: p.bpLogs.find(l => l.timeOffset.includes('0')) ? `${p.bpLogs.find(l => l.timeOffset.includes('0'))?.sbp}/${p.bpLogs.find(l => l.timeOffset.includes('0'))?.dbp}` : 'N/A',
        bp30min: p.bpLogs.find(l => l.timeOffset.includes('30')) ? `${p.bpLogs.find(l => l.timeOffset.includes('30'))?.sbp}/${p.bpLogs.find(l => l.timeOffset.includes('30'))?.dbp}` : 'N/A',
        bp60min: p.bpLogs.find(l => l.timeOffset.includes('60')) ? `${p.bpLogs.find(l => l.timeOffset.includes('60'))?.sbp}/${p.bpLogs.find(l => l.timeOffset.includes('60'))?.dbp}` : 'N/A',
        bp90min: p.bpLogs.find(l => l.timeOffset.includes('90')) ? `${p.bpLogs.find(l => l.timeOffset.includes('90'))?.sbp}/${p.bpLogs.find(l => l.timeOffset.includes('90'))?.dbp}` : 'N/A',
        bp120min: p.bpLogs.find(l => l.timeOffset.includes('120')) ? `${p.bpLogs.find(l => l.timeOffset.includes('120'))?.sbp}/${p.bpLogs.find(l => l.timeOffset.includes('120'))?.dbp}` : 'N/A',
        adverseEventsCount: p.adverseEvents.length,
        adverseEventsDetail: p.adverseEvents.map(a => `${a.type} (${a.severity})`).join('; ') || 'None',
        notes: p.notes || ''
      }))
    };

    const sheetRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    // Mark synced
    recordsToSync.forEach(p => p.syncedToGoogleSheets = true);

    res.json({
      success: true,
      syncedCount: recordsToSync.length,
      statusText: sheetRes.statusText || 'OK'
    });
  } catch (err: any) {
    console.error('Google Sheet Sync Error:', err);
    res.status(500).json({ error: `Failed to sync with Google Sheets: ${err.message}` });
  }
});

// Research API: Export CSV
app.get('/api/research/export-csv', (req: Request, res: Response) => {
  const headers = [
    'Patient_ID',
    'Initials',
    'Age',
    'Gender',
    'Primary_Diagnosis',
    'Medication_Given',
    'Dose',
    'Route',
    'Baseline_SBP',
    'Baseline_DBP',
    'Baseline_MAP',
    'BP_30min',
    'BP_60min',
    'BP_90min',
    'BP_120min',
    'Major_Adverse_Events',
    'Notes',
    'Timestamp'
  ].join(',');

  const rows = researchPatientsStore.map(p => {
    const baseline = p.bpLogs.find(l => l.timeOffset.includes('0'));
    const bp30 = p.bpLogs.find(l => l.timeOffset.includes('30'));
    const bp60 = p.bpLogs.find(l => l.timeOffset.includes('60'));
    const bp90 = p.bpLogs.find(l => l.timeOffset.includes('90'));
    const bp120 = p.bpLogs.find(l => l.timeOffset.includes('120'));
    const maes = p.adverseEvents.map(a => `${a.type}[${a.severity}]`).join(';') || 'None';

    return [
      `"${p.id}"`,
      `"${p.patientInitials}"`,
      p.age,
      `"${p.gender}"`,
      `"${p.primaryDiagnosis}"`,
      `"${p.medicationGiven}"`,
      `"${p.medicationDose}"`,
      `"${p.route}"`,
      baseline?.sbp || '',
      baseline?.dbp || '',
      baseline?.map || '',
      bp30 ? `${bp30.sbp}/${bp30.dbp}` : '',
      bp60 ? `${bp60.sbp}/${bp60.dbp}` : '',
      bp90 ? `${bp90.sbp}/${bp90.dbp}` : '',
      bp120 ? `${bp120.sbp}/${bp120.dbp}` : '',
      `"${maes}"`,
      `"${(p.notes || '').replace(/"/g, '""')}"`,
      `"${p.entryTimestamp}"`
    ].join(',');
  });

  const csvContent = [headers, ...rows].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="hypertensive_emergency_research_data.csv"');
  res.status(200).send(csvContent);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
