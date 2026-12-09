import React, { useState, useEffect } from 'react';
import { PatientResearchRecord, MajorAdverseEvent, GoogleSheetsConfig } from '../../types';
import { initAuth, googleSignIn, googleSignOut } from '../../lib/firebase';
import { createGoogleSheet, appendRecordsToSheet, verifySpreadsheetAccess } from '../../lib/googleSheetsApi';
import { User } from 'firebase/auth';
import {
  Database,
  Plus,
  Table,
  FileSpreadsheet,
  RefreshCw,
  CheckCircle,
  AlertOctagon,
  Copy,
  Download,
  Trash2,
  Settings,
  TrendingDown,
  Clock,
  ShieldAlert,
  Info,
  ExternalLink,
  LogOut,
  Sparkles,
  Pencil
} from 'lucide-react';

interface ResearchPortalProps {
  patients: PatientResearchRecord[];
  onRefreshPatients: () => void;
  onAddPatient: (patient: PatientResearchRecord) => void;
  onDeletePatient?: (id: string) => void;
}

export const ResearchPortal: React.FC<ResearchPortalProps> = ({
  patients,
  onRefreshPatients,
  onAddPatient,
  onDeletePatient
}) => {
  const [sheetsConfig, setSheetsConfig] = useState<GoogleSheetsConfig>({
    webhookUrl: '',
    sheetName: 'Hypertensive_Emergency_Research',
    autoSync: true
  });

  // Google OAuth State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [directSheetId, setDirectSheetId] = useState<string>('');
  const [directSheetUrl, setDirectSheetUrl] = useState<string>('');
  const [directSheetTitle, setDirectSheetTitle] = useState<string>('Hypertensive Emergency Clinical Trial Data');
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);

  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showScriptCodeModal, setShowScriptCodeModal] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Initialize Firebase Google Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setAuthUser(user);
        setAccessToken(token);
      },
      () => {
        setAuthUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Load Google Sheet Direct ID / Title / Webhook config from LocalStorage & Server
  useEffect(() => {
    const savedSheetId = localStorage.getItem('google_direct_sheet_id');
    const savedSheetUrl = localStorage.getItem('google_direct_sheet_url');
    const savedSheetTitle = localStorage.getItem('google_direct_sheet_title');
    if (savedSheetId) setDirectSheetId(savedSheetId);
    if (savedSheetUrl) setDirectSheetUrl(savedSheetUrl);
    if (savedSheetTitle) setDirectSheetTitle(savedSheetTitle);

    const localSaved = localStorage.getItem('google_sheets_config');
    if (localSaved) {
      try {
        const parsed = JSON.parse(localSaved);
        if (parsed && parsed.webhookUrl) {
          setSheetsConfig(parsed);
        }
      } catch (e) {
        console.error('Failed to parse local google sheets config', e);
      }
    }

    fetch('/api/research/sheets-config')
      .then(res => res.json())
      .then(data => {
        if (data.config) {
          if (data.config.webhookUrl) {
            setSheetsConfig(data.config);
            localStorage.setItem('google_sheets_config', JSON.stringify(data.config));
          }
          if (data.config.spreadsheetId) {
            setDirectSheetId(data.config.spreadsheetId);
            localStorage.setItem('google_direct_sheet_id', data.config.spreadsheetId);
          }
          if (data.config.spreadsheetUrl) {
            setDirectSheetUrl(data.config.spreadsheetUrl);
            localStorage.setItem('google_direct_sheet_url', data.config.spreadsheetUrl);
          }
          if (data.config.spreadsheetTitle) {
            setDirectSheetTitle(data.config.spreadsheetTitle);
            localStorage.setItem('google_direct_sheet_title', data.config.spreadsheetTitle);
          }
        }
      })
      .catch(err => console.error('Error fetching sheets config from server:', err));
  }, []);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setSyncStatusMsg(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setAuthUser(res.user);
        setAccessToken(res.accessToken);
        setSyncStatusMsg({
          type: 'success',
          text: `Signed in as ${res.user.displayName || res.user.email}. Google Sheets API access active!`
        });
      }
    } catch (err: any) {
      setSyncStatusMsg({
        type: 'error',
        text: err.message || 'Failed to sign in with Google'
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogout = async () => {
    await googleSignOut();
    setAuthUser(null);
    setAccessToken(null);
    setSyncStatusMsg({
      type: 'success',
      text: 'Signed out of Google account.'
    });
  };

  const handleCreateNewGoogleSheet = async () => {
    if (!accessToken) {
      handleGoogleLogin();
      return;
    }

    setIsCreatingSheet(true);
    setSyncStatusMsg(null);
    try {
      const sheetTitle = 'Hypertensive Emergency Clinical Trial Data';
      const sheetInfo = await createGoogleSheet(accessToken, sheetTitle);
      setDirectSheetId(sheetInfo.spreadsheetId);
      setDirectSheetUrl(sheetInfo.spreadsheetUrl);
      setDirectSheetTitle(sheetInfo.title || sheetTitle);

      localStorage.setItem('google_direct_sheet_id', sheetInfo.spreadsheetId);
      localStorage.setItem('google_direct_sheet_url', sheetInfo.spreadsheetUrl);
      localStorage.setItem('google_direct_sheet_title', sheetInfo.title || sheetTitle);

      // Persist config to backend server so it stays connected across sessions
      fetch('/api/research/sheets-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sheetsConfig,
          spreadsheetId: sheetInfo.spreadsheetId,
          spreadsheetUrl: sheetInfo.spreadsheetUrl,
          spreadsheetTitle: sheetInfo.title || sheetTitle
        })
      }).catch(err => console.error('Failed to persist sheet config to server:', err));

      // Append existing cases automatically
      if (patients.length > 0) {
        await appendRecordsToSheet(accessToken, sheetInfo.spreadsheetId, patients);
      }

      setSyncStatusMsg({
        type: 'success',
        text: `Connected to Google Sheet "${sheetInfo.title || sheetTitle}" and populated ${patients.length} record(s)!`
      });
    } catch (err: any) {
      setSyncStatusMsg({
        type: 'error',
        text: err.message || 'Failed to create Google Sheet'
      });
    } finally {
      setIsCreatingSheet(false);
    }
  };

  const handleDisconnectSheet = async () => {
    setDirectSheetId('');
    setDirectSheetUrl('');
    setDirectSheetTitle('Hypertensive Emergency Clinical Trial Data');
    localStorage.removeItem('google_direct_sheet_id');
    localStorage.removeItem('google_direct_sheet_url');
    localStorage.removeItem('google_direct_sheet_title');

    try {
      await fetch('/api/research/sheets-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sheetsConfig,
          spreadsheetId: '',
          spreadsheetUrl: '',
          spreadsheetTitle: ''
        })
      });
    } catch (err) {
      console.error('Failed to clear sheet config on server:', err);
    }

    setSyncStatusMsg({
      type: 'success',
      text: 'Disconnected Google Sheet connection.'
    });
  };

  const handleSaveConfig = async (newConfig?: GoogleSheetsConfig) => {
    const configToSave = newConfig || sheetsConfig;
    setSheetsConfig(configToSave);

    if (configToSave.webhookUrl) {
      localStorage.setItem('google_sheets_config', JSON.stringify(configToSave));
    } else {
      localStorage.removeItem('google_sheets_config');
    }

    try {
      await fetch('/api/research/sheets-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configToSave)
      });
    } catch (e) {
      console.error('Failed to save sheets config to server:', e);
    }

    setShowConfigModal(false);
  };

  const handleRemoveConfig = async () => {
    const emptyConfig: GoogleSheetsConfig = {
      webhookUrl: '',
      sheetName: 'Hypertensive_Emergency_Research',
      autoSync: true
    };
    setSheetsConfig(emptyConfig);
    localStorage.removeItem('google_sheets_config');

    try {
      await fetch('/api/research/sheets-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emptyConfig)
      });
    } catch (e) {
      console.error('Failed to clear config on server:', e);
    }

    setShowConfigModal(false);
  };

  // New Patient Form State
  const [editingPatientId, setEditingPatientId] = useState<string | null>(null);
  const [patientInitials, setPatientInitials] = useState('A.B.');
  const [patientAge, setPatientAge] = useState(62);
  const [patientGender, setPatientGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [primaryDiagnosis, setPrimaryDiagnosis] = useState('Malignant Hypertension with TMA');
  const [medicationGiven, setMedicationGiven] = useState('Labetalol');
  const [medicationDose, setMedicationDose] = useState('0.5 mg/kg IV bolus then 2 mg/min infusion');
  const [route, setRoute] = useState('Intravenous');
  const [notes, setNotes] = useState('');

  // Serial Half-hourly BP Readings
  const [sbp0, setSbp0] = useState(215);
  const [dbp0, setDbp0] = useState(128);
  const [sbp30, setSbp30] = useState(190);
  const [dbp30, setDbp30] = useState(115);
  const [sbp60, setSbp60] = useState(175);
  const [dbp60, setDbp60] = useState(105);
  const [sbp90, setSbp90] = useState(165);
  const [dbp90, setDbp90] = useState(98);

  // Major Adverse Events List
  const [adverseEvents, setAdverseEvents] = useState<MajorAdverseEvent[]>([]);
  const [aeType, setAeType] = useState('Acute Kidney Injury');
  const [aeOnset, setAeOnset] = useState(45);
  const [aeDesc, setAeDesc] = useState('Serum creatinine rose by 0.4 mg/dL during acute lowering');
  const [aeSeverity, setAeSeverity] = useState<'Mild' | 'Moderate' | 'Severe' | 'Life-Threatening'>('Moderate');

  const handleOpenAddModal = (patientToEdit?: PatientResearchRecord) => {
    if (patientToEdit) {
      setEditingPatientId(patientToEdit.id);
      setPatientInitials(patientToEdit.patientInitials);
      setPatientAge(patientToEdit.age);
      setPatientGender(patientToEdit.gender);
      setPrimaryDiagnosis(patientToEdit.primaryDiagnosis);
      setMedicationGiven(patientToEdit.medicationGiven);
      setMedicationDose(patientToEdit.medicationDose);
      setRoute(patientToEdit.route || 'Intravenous');
      setNotes(patientToEdit.notes || '');

      const bp0 = patientToEdit.bpLogs.find(l => l.timeOffset.includes('0'));
      const bp30 = patientToEdit.bpLogs.find(l => l.timeOffset.includes('30'));
      const bp60 = patientToEdit.bpLogs.find(l => l.timeOffset.includes('60'));
      const bp90 = patientToEdit.bpLogs.find(l => l.timeOffset.includes('90'));

      setSbp0(bp0 ? bp0.sbp : 215);
      setDbp0(bp0 ? bp0.dbp : 125);
      setSbp30(bp30 ? bp30.sbp : 185);
      setDbp30(bp30 ? bp30.dbp : 110);
      setSbp60(bp60 ? bp60.sbp : 170);
      setDbp60(bp60 ? bp60.dbp : 100);
      setSbp90(bp90 ? bp90.sbp : 160);
      setDbp90(bp90 ? bp90.dbp : 95);

      setAdverseEvents(patientToEdit.adverseEvents || []);
    } else {
      setEditingPatientId(null);
      setPatientInitials('A.B.');
      setPatientAge(58);
      setPatientGender('Male');
      setPrimaryDiagnosis('Malignant Hypertension with Retinopathy & AKI');
      setMedicationGiven('Labetalol IV');
      setMedicationDose('20mg IV bolus, then 2mg/min infusion');
      setRoute('Intravenous');
      setNotes('Initial SBP target achieved safely with ~25% MAP reduction.');
      setSbp0(215); setDbp0(128);
      setSbp30(190); setDbp30(112);
      setSbp60(175); setDbp60(102);
      setSbp90(162); setDbp90(92);
      setAdverseEvents([]);
    }
    setShowAddModal(true);
  };

  const handleApplyPreset = (presetKey: string) => {
    if (presetKey === 'malignant_htn') {
      setPatientInitials('J.D.');
      setPatientAge(58);
      setPatientGender('Male');
      setPrimaryDiagnosis('Malignant Hypertension with Retinopathy & AKI');
      setMedicationGiven('Labetalol IV');
      setMedicationDose('20mg IV bolus, then 2mg/min infusion');
      setRoute('Intravenous');
      setSbp0(220); setDbp0(130);
      setSbp30(195); setDbp30(115);
      setSbp60(180); setDbp60(105);
      setSbp90(165); setDbp90(95);
      setAdverseEvents([]);
      setNotes('Target MAP reduction of 20-25% achieved safely in 2 hours.');
    } else if (presetKey === 'eclampsia') {
      setPatientInitials('M.K.');
      setPatientAge(32);
      setPatientGender('Female');
      setPrimaryDiagnosis('Severe Preeclampsia / Eclampsia (34 Wks Gestation)');
      setMedicationGiven('Hydralazine IV + Magnesium Sulfate');
      setMedicationDose('5mg IV slow bolus; MgSO4 4g loading dose');
      setRoute('Intravenous');
      setSbp0(185); setDbp0(118);
      setSbp30(160); setDbp30(102);
      setSbp60(150); setDbp60(95);
      setSbp90(140); setDbp90(88);
      setAdverseEvents([
        {
          id: `ae-${Date.now()}`,
          type: 'Severe Hypotensive Overshoot',
          onsetMinutes: 20,
          description: 'Transient maternal flushing post bolus',
          severity: 'Mild'
        }
      ]);
      setNotes('Seizures controlled with MgSO4 loading.');
    } else if (presetKey === 'aortic_dissection') {
      setPatientInitials('R.S.');
      setPatientAge(64);
      setPatientGender('Male');
      setPrimaryDiagnosis('Acute Aortic Dissection Type A');
      setMedicationGiven('Esmolol IV + Nitroprusside');
      setMedicationDose('500 mcg/kg loading bolus, then 50 mcg/kg/min infusion');
      setRoute('Intravenous');
      setSbp0(210); setDbp0(120);
      setSbp30(140); setDbp30(82);
      setSbp60(118); setDbp60(72);
      setSbp90(115); setDbp90(70);
      setAdverseEvents([]);
      setNotes('Target SBP < 120 and HR < 60 bpm achieved in 30 minutes.');
    } else if (presetKey === 'pulmonary_edema') {
      setPatientInitials('H.L.');
      setPatientAge(67);
      setPatientGender('Female');
      setPrimaryDiagnosis('Hypertensive Emergency with Acute Pulmonary Edema');
      setMedicationGiven('Nitroglycerin IV + Furosemide');
      setMedicationDose('20 mcg/min IV infusion + 40mg IV furosemide');
      setRoute('Intravenous');
      setSbp0(205); setDbp0(115);
      setSbp30(175); setDbp30(100);
      setSbp60(155); setDbp60(90);
      setSbp90(140); setDbp90(85);
      setAdverseEvents([]);
      setNotes('Dyspnoea and rales improved significantly after SBP reduction below 140.');
    }
  };

  const sampleAppsScriptCode = `// Google Apps Script to collect Hypertensive Emergency Research Data
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    // Auto create header row if empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Record_ID", "Initials", "Age", "Gender", "Diagnosis", "Medication", "Dose",
        "Baseline_BP", "BP_30min", "BP_60min", "BP_90min", "BP_120min",
        "Adverse_Events_Count", "Adverse_Events_Detail", "Entry_Time"
      ]);
    }
    
    if (data.records && data.records.length > 0) {
      var lastRow = sheet.getLastRow();
      var existingMap = {};
      if (lastRow > 1) {
        var existingIds = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
        for (var i = 0; i < existingIds.length; i++) {
          if (existingIds[i][0]) {
            existingMap[String(existingIds[i][0]).trim()] = i + 2; // 1-indexed row in sheet
          }
        }
      }

      var addedCount = 0;
      var updatedCount = 0;

      data.records.forEach(function(rec) {
        var rowData = [
          rec.id, rec.initials, rec.age, rec.gender, rec.diagnosis, rec.medication, rec.dose,
          rec.baselineBP, rec.bp30min, rec.bp60min, rec.bp90min, rec.bp120min,
          rec.adverseEventsCount, rec.adverseEventsDetail, rec.entryTime
        ];
        var recId = String(rec.id).trim();

        if (existingMap[recId]) {
          var targetRow = existingMap[recId];
          sheet.getRange(targetRow, 1, 1, rowData.length).setValues([rowData]);
          updatedCount++;
        } else {
          sheet.appendRow(rowData);
          addedCount++;
        }
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "SUCCESS",
      count: data.records.length,
      added: addedCount,
      updated: updatedCount
    })).setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "ERROR", error: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(sampleAppsScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 3000);
  };

  const handleAddAdverseEvent = () => {
    const newAe: MajorAdverseEvent = {
      id: `ae-${Date.now()}`,
      type: aeType,
      onsetMinutes: aeOnset,
      description: aeDesc,
      severity: aeSeverity
    };
    setAdverseEvents(prev => [...prev, newAe]);
    setAeDesc('');
  };

  const handleRemoveAdverseEvent = (id: string) => {
    setAdverseEvents(prev => prev.filter(a => a.id !== id));
  };

  const handleSavePatient = () => {
    const map0 = Math.round(dbp0 + (sbp0 - dbp0) / 3);
    const map30 = Math.round(dbp30 + (sbp30 - dbp30) / 3);
    const map60 = Math.round(dbp60 + (sbp60 - dbp60) / 3);
    const map90 = Math.round(dbp90 + (sbp90 - dbp90) / 3);

    const recordToSave: PatientResearchRecord = {
      id: editingPatientId || `pt-${Date.now()}`,
      patientInitials,
      age: patientAge,
      gender: patientGender,
      primaryDiagnosis,
      medicationGiven,
      medicationDose,
      route,
      entryTimestamp: editingPatientId
        ? (patients.find(p => p.id === editingPatientId)?.entryTimestamp || new Date().toISOString())
        : new Date().toISOString(),
      bpLogs: [
        { timeOffset: '0 min (Baseline)', sbp: sbp0, dbp: dbp0, map: map0 },
        { timeOffset: '30 min', sbp: sbp30, dbp: dbp30, map: map30 },
        { timeOffset: '60 min', sbp: sbp60, dbp: dbp60, map: map60 },
        { timeOffset: '90 min', sbp: sbp90, dbp: dbp90, map: map90 }
      ],
      adverseEvents,
      syncedToGoogleSheets: false,
      notes
    };

    onAddPatient(recordToSave);
    setShowAddModal(false);
    setEditingPatientId(null);

    // Auto-sync case to connected Google Sheet in background
    if (accessToken && directSheetId) {
      appendRecordsToSheet(accessToken, directSheetId, [recordToSave])
        .then(res => {
          setSyncStatusMsg({
            type: 'success',
            text: `Successfully ${editingPatientId ? 'updated' : 'saved'} case in "${directSheetTitle || 'Hypertensive Emergency Clinical Trial Data'}"!`
          });
        })
        .catch(err => {
          console.warn('Background sheet auto-sync failed:', err);
        });
    } else if (sheetsConfig.webhookUrl) {
      fetch('/api/research/sync-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl: sheetsConfig.webhookUrl, patientIds: [recordToSave.id] })
      }).catch(err => console.warn('Webhook auto-sync failed:', err));
    }
  };

  const handleSyncToSheets = async () => {
    setIsSyncing(true);
    setSyncStatusMsg(null);

    try {
      // 1. Direct Google Sheets REST API sync if Google OAuth token & Sheet ID exist
      if (accessToken && directSheetId) {
        const res = await appendRecordsToSheet(accessToken, directSheetId, patients);
        const activeTitle = directSheetTitle || 'Hypertensive Emergency Clinical Trial Data';
        let msgText = `Synced with Google Sheet "${activeTitle}"!`;
        if (res.addedRows > 0 && res.updatedRows > 0) {
          msgText = `Synced with "${activeTitle}": ${res.addedRows} new case(s) added, ${res.updatedRows} existing record(s) updated in place.`;
        } else if (res.addedRows > 0) {
          msgText = `Synced with "${activeTitle}": ${res.addedRows} new case(s) added.`;
        } else if (res.updatedRows > 0) {
          msgText = `Synced with "${activeTitle}": ${res.updatedRows} existing record(s) updated in place (no duplicates).`;
        } else {
          msgText = `"${activeTitle}" is up to date (${res.totalProcessed} records verified).`;
        }

        setSyncStatusMsg({
          type: 'success',
          text: msgText
        });
        onRefreshPatients();
        return;
      }

      // 2. Webhook Sync if Webhook URL is configured
      if (sheetsConfig.webhookUrl) {
        const res = await fetch('/api/research/sync-sheets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            webhookUrl: sheetsConfig.webhookUrl
          })
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Failed to sync with Google Sheets');
        }

        setSyncStatusMsg({
          type: 'success',
          text: `Successfully synced ${data.syncedCount} patient record(s) via Webhook!`
        });
        onRefreshPatients();
        return;
      }

      // 3. If neither configured, open setup modal
      setShowConfigModal(true);
    } catch (err: any) {
      setSyncStatusMsg({
        type: 'error',
        text: err.message || 'Error syncing data to Google Sheets.'
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleExportCSV = () => {
    window.open('/api/research/export-csv', '_blank');
  };

  return (
    <div className="space-y-6">
      
      {/* Research Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2.5 rounded-lg text-white shadow-xs">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                Clinical Research Data Collection Backend
              </h2>
              {directSheetId && (
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center space-x-1">
                  <CheckCircle className="w-3 h-3" />
                  <span>Google Sheet Active</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 max-w-xl mt-0.5">
              Serial half-hourly BP monitoring & Major Adverse Event (MAE) tracking. Direct Google Sheets API and Apps Script sync active.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Sign In / User Badge */}
          {authUser ? (
            <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
              {authUser.photoURL ? (
                <img src={authUser.photoURL} alt={authUser.displayName || 'User'} className="w-5 h-5 rounded-full" />
              ) : (
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center">
                  {(authUser.displayName || authUser.email || 'G')[0].toUpperCase()}
                </div>
              )}
              <span className="font-semibold text-slate-700 max-w-[120px] truncate">
                {authUser.displayName || authUser.email}
              </span>
              <button
                onClick={handleGoogleLogout}
                className="text-slate-400 hover:text-red-600 ml-1"
                title="Sign out of Google"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleGoogleLogin}
              disabled={isLoggingIn}
              className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-xs px-3 py-2 rounded-xl transition-all flex items-center space-x-2 shadow-xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>{isLoggingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          )}

          <button
            onClick={() => handleOpenAddModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-all flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Patient Case</span>
          </button>

          <button
            onClick={handleSyncToSheets}
            disabled={isSyncing}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl shadow-xs transition-all flex items-center space-x-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Sync Google Sheets</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-semibold text-xs px-3 py-2 rounded-xl transition-all flex items-center space-x-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setShowConfigModal(true)}
            className="bg-slate-100 hover:bg-slate-200 text-slate-600 p-2 rounded-xl border border-slate-200"
            title="Google Sheet Integration Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sync Status Alert */}
      {syncStatusMsg && (
        <div className={`p-4 rounded-xl border text-xs font-medium flex items-center justify-between space-x-2 ${
          syncStatusMsg.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <div className="flex items-center space-x-2">
            {syncStatusMsg.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />}
            <span>{syncStatusMsg.text}</span>
          </div>
          {directSheetUrl && (
            <a
              href={directSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 hover:underline font-bold text-xs flex items-center space-x-1 shrink-0 ml-2"
            >
              <span>View Sheet</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      {/* Google Sheets Integration Quick Banner */}
      <div className="bg-emerald-900 text-emerald-100 rounded-2xl p-4 border border-emerald-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
        <div className="flex items-center space-x-3">
          <FileSpreadsheet className="w-6 h-6 text-emerald-300 shrink-0" />
          <div>
            <div className="font-bold text-white text-sm flex items-center space-x-2">
              <span>Google Sheets Integration Engine</span>
              {directSheetId ? (
                <span className="bg-emerald-700 text-emerald-100 text-[10px] font-bold px-2 py-0.5 rounded">
                  Direct API Connected
                </span>
              ) : sheetsConfig.webhookUrl ? (
                <span className="bg-emerald-800 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded">
                  Webhook Active
                </span>
              ) : null}
            </div>
            <div className="text-emerald-200/90 mt-0.5">
              {directSheetUrl ? (
                <span>Connected Sheet: <strong className="text-white font-semibold">{directSheetTitle || 'Hypertensive Emergency Clinical Trial Data'}</strong></span>
              ) : sheetsConfig.webhookUrl ? (
                <span>Connected Webhook: <strong className="text-white font-semibold">Active Apps Script Webhook</strong></span>
              ) : (
                <span>Connect Google Sheets to stream research records directly into your spreadsheet. Click 'Create Google Sheet' to provision automatically!</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          {directSheetUrl ? (
            <a
              href={directSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-emerald-900 hover:bg-emerald-50 px-3.5 py-2 rounded-xl font-bold text-xs transition-all flex items-center space-x-1.5 shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Google Sheet</span>
            </a>
          ) : (
            <button
              onClick={handleCreateNewGoogleSheet}
              disabled={isCreatingSheet}
              className="bg-emerald-500 hover:bg-emerald-400 text-white px-3.5 py-2 rounded-xl font-bold text-xs transition-all flex items-center space-x-1.5 shadow-xs disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isCreatingSheet ? 'Creating Sheet...' : 'Create Google Sheet'}</span>
            </button>
          )}

          <button
            onClick={() => setShowScriptCodeModal(true)}
            className="bg-emerald-800 hover:bg-emerald-700 text-white px-3 py-2 rounded-xl font-semibold text-xs transition-all"
            title="Alternative Apps Script Webhook"
          >
            <span>Apps Script</span>
          </button>
        </div>
      </div>

      {/* Patient Research Cases Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Recorded Clinical Research Cases</h3>
            <p className="text-xs text-slate-500">Tracking BP reduction trajectory every 30 minutes & Major Adverse Events (MAE)</p>
          </div>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            {patients.length} Total Cases
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {patients.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Table className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-800 text-sm">No Research Patient Cases Recorded</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No patient records exist. Click 'Add Patient Case' above or log a patient case directly from the ESC Clinical Decision Tree.
              </p>
              <button
                onClick={() => handleOpenAddModal()}
                className="mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl transition-all shadow-xs"
              >
                + Add First Patient Case
              </button>
            </div>
          ) : (
            patients.map((pt) => {
              const baseline = pt.bpLogs.find(l => l.timeOffset.includes('0'));
              const bp30 = pt.bpLogs.find(l => l.timeOffset.includes('30'));
              const bp60 = pt.bpLogs.find(l => l.timeOffset.includes('60'));
              const bp90 = pt.bpLogs.find(l => l.timeOffset.includes('90'));

              return (
                <div key={pt.id} className="p-5 hover:bg-slate-50/80 transition-colors space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-slate-900 text-white font-black text-sm flex items-center justify-center shrink-0">
                        {pt.patientInitials}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-bold text-slate-900 text-sm">{pt.patientInitials} ({pt.age}y, {pt.gender})</h4>
                          <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded">
                            {pt.primaryDiagnosis}
                          </span>
                          {pt.syncedToGoogleSheets && (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Synced to Sheets
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Medication: <strong className="text-slate-800">{pt.medicationGiven}</strong> ({pt.medicationDose}) • Route: {pt.route}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <div className="text-xs text-slate-400 font-medium mr-1">
                        Logged: {new Date(pt.entryTimestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </div>
                      <button
                        onClick={() => handleOpenAddModal(pt)}
                        className="bg-white hover:bg-blue-50 text-blue-700 border border-slate-300 hover:border-blue-300 px-2.5 py-1.5 rounded-lg transition-colors flex items-center space-x-1 text-xs font-semibold shadow-2xs"
                        title="Edit patient entry"
                      >
                        <Pencil className="w-3.5 h-3.5 text-blue-600" />
                        <span>Edit Case</span>
                      </button>
                      {onDeletePatient && (
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete record for patient ${pt.patientInitials}?`)) {
                              onDeletePatient(pt.id);
                            }
                          }}
                          className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 border border-slate-200 transition-colors"
                          title="Delete patient record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                {/* Serial Half-Hourly Blood Pressure Trajectory Boxes */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div className="bg-slate-100/80 p-2.5 rounded-xl border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">0 min (Baseline)</span>
                    <span className="text-sm font-black text-slate-900">
                      {baseline ? `${baseline.sbp}/${baseline.dbp}` : 'N/A'}
                    </span>
                    <span className="text-[10px] text-slate-500 block">MAP: {baseline?.map} mmHg</span>
                  </div>

                  <div className="bg-rose-50/60 p-2.5 rounded-xl border border-rose-100 text-center">
                    <span className="text-[10px] text-rose-600 uppercase font-bold block">30 min Effect</span>
                    <span className="text-sm font-black text-rose-900">
                      {bp30 ? `${bp30.sbp}/${bp30.dbp}` : 'Pending'}
                    </span>
                    <span className="text-[10px] text-rose-600 block">MAP: {bp30?.map} mmHg</span>
                  </div>

                  <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100 text-center">
                    <span className="text-[10px] text-emerald-700 uppercase font-bold block">60 min Effect</span>
                    <span className="text-sm font-black text-emerald-900">
                      {bp60 ? `${bp60.sbp}/${bp60.dbp}` : 'Pending'}
                    </span>
                    <span className="text-[10px] text-emerald-700 block">MAP: {bp60?.map} mmHg</span>
                  </div>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-500 uppercase font-bold block">90–120 min Effect</span>
                    <span className="text-sm font-black text-slate-800">
                      {bp90 ? `${bp90.sbp}/${bp90.dbp}` : 'Pending'}
                    </span>
                    <span className="text-[10px] text-slate-500 block">MAP: {bp90?.map} mmHg</span>
                  </div>
                </div>

                {/* Major Adverse Events (MAE) list */}
                {pt.adverseEvents.length > 0 ? (
                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs">
                    <span className="font-bold text-amber-900 flex items-center mb-1">
                      <ShieldAlert className="w-3.5 h-3.5 mr-1 text-amber-600" />
                      Major Adverse Events (MAE) Observed ({pt.adverseEvents.length}):
                    </span>
                    <div className="space-y-1">
                      {pt.adverseEvents.map((ae, idx) => (
                        <div key={idx} className="flex items-center justify-between text-amber-800">
                          <span><strong>{ae.type}</strong> at {ae.onsetMinutes}m — {ae.description}</span>
                          <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded font-bold">
                            {ae.severity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 flex items-center">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 mr-1" />
                    <span>No Major Adverse Events (MAE) reported for this case.</span>
                  </div>
                )}
              </div>
            );
          })
        )}
        </div>
      </div>

      {/* ADD PATIENT RESEARCH CASE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl relative my-8">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingPatientId ? 'Edit Clinical Research Case' : 'Add Clinical Research Case'}
                </h3>
                <p className="text-xs text-slate-500">
                  {editingPatientId ? 'Modify details for patient case entry' : 'Auto-populate preset case or enter new patient details'}
                </p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700 font-bold">✕</button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              
              {/* Presets & Load Existing Bar */}
              <div className="bg-blue-50/80 p-3 rounded-xl border border-blue-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-900 text-xs flex items-center">
                    <Sparkles className="w-3.5 h-3.5 mr-1 text-blue-600" />
                    Auto-Populate Presets & Existing Patient Records:
                  </span>
                  {editingPatientId && (
                    <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded">
                      Editing Case ID: {editingPatientId}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('malignant_htn')}
                    className="bg-white hover:bg-blue-100 text-blue-800 border border-blue-300 font-semibold text-[11px] px-2.5 py-1 rounded-lg transition-all"
                  >
                    ⚡ Malignant HTN
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('eclampsia')}
                    className="bg-white hover:bg-rose-100 text-rose-800 border border-rose-300 font-semibold text-[11px] px-2.5 py-1 rounded-lg transition-all"
                  >
                    ⚡ Eclampsia
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('aortic_dissection')}
                    className="bg-white hover:bg-amber-100 text-amber-800 border border-amber-300 font-semibold text-[11px] px-2.5 py-1 rounded-lg transition-all"
                  >
                    ⚡ Aortic Dissection
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('pulmonary_edema')}
                    className="bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold text-[11px] px-2.5 py-1 rounded-lg transition-all"
                  >
                    ⚡ Pulmonary Edema
                  </button>

                  {patients.length > 0 && (
                    <select
                      onChange={(e) => {
                        const found = patients.find(p => p.id === e.target.value);
                        if (found) handleOpenAddModal(found);
                      }}
                      value={editingPatientId || ''}
                      className="bg-white text-slate-700 border border-slate-300 font-semibold text-[11px] px-2 py-1 rounded-lg outline-none ml-auto max-w-[200px] truncate"
                    >
                      <option value="" disabled>-- Load Existing Patient --</option>
                      {patients.map(p => (
                        <option key={p.id} value={p.id}>
                          Load: {p.patientInitials} ({p.age}y {p.gender})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
              
              {/* Demographics */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Patient Initials</label>
                  <input
                    type="text"
                    value={patientInitials}
                    onChange={(e) => setPatientInitials(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Age</label>
                  <input
                    type="number"
                    value={patientAge}
                    onChange={(e) => setPatientAge(Number(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Gender</label>
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Clinical Diagnosis & Drug */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Primary Diagnosis</label>
                  <input
                    type="text"
                    value={primaryDiagnosis}
                    onChange={(e) => setPrimaryDiagnosis(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Medication & Dose</label>
                  <input
                    type="text"
                    value={medicationGiven}
                    onChange={(e) => setMedicationGiven(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>

              {/* Half-hourly BP Trajectory Input */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="font-bold text-slate-900 block mb-2 uppercase text-[11px] tracking-wider">
                  Serial Blood Pressure Effect (Every 30 Minutes)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block">0 min (Baseline)</label>
                    <div className="flex space-x-1 mt-1">
                      <input type="number" placeholder="SBP" value={sbp0} onChange={(e) => setSbp0(Number(e.target.value))} className="w-1/2 p-1.5 bg-white border border-slate-300 rounded text-center text-xs" />
                      <input type="number" placeholder="DBP" value={dbp0} onChange={(e) => setDbp0(Number(e.target.value))} className="w-1/2 p-1.5 bg-white border border-slate-300 rounded text-center text-xs" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block">30 min Effect</label>
                    <div className="flex space-x-1 mt-1">
                      <input type="number" placeholder="SBP" value={sbp30} onChange={(e) => setSbp30(Number(e.target.value))} className="w-1/2 p-1.5 bg-white border border-slate-300 rounded text-center text-xs" />
                      <input type="number" placeholder="DBP" value={dbp30} onChange={(e) => setDbp30(Number(e.target.value))} className="w-1/2 p-1.5 bg-white border border-slate-300 rounded text-center text-xs" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block">60 min Effect</label>
                    <div className="flex space-x-1 mt-1">
                      <input type="number" placeholder="SBP" value={sbp60} onChange={(e) => setSbp60(Number(e.target.value))} className="w-1/2 p-1.5 bg-white border border-slate-300 rounded text-center text-xs" />
                      <input type="number" placeholder="DBP" value={dbp60} onChange={(e) => setDbp60(Number(e.target.value))} className="w-1/2 p-1.5 bg-white border border-slate-300 rounded text-center text-xs" />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block">90 min Effect</label>
                    <div className="flex space-x-1 mt-1">
                      <input type="number" placeholder="SBP" value={sbp90} onChange={(e) => setSbp90(Number(e.target.value))} className="w-1/2 p-1.5 bg-white border border-slate-300 rounded text-center text-xs" />
                      <input type="number" placeholder="DBP" value={dbp90} onChange={(e) => setDbp90(Number(e.target.value))} className="w-1/2 p-1.5 bg-white border border-slate-300 rounded text-center text-xs" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Major Adverse Events Logger */}
              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200/80 space-y-2">
                <span className="font-bold text-amber-900 block text-[11px] uppercase tracking-wider">
                  Log Major Adverse Event (MAE)
                </span>

                <div className="grid grid-cols-3 gap-2">
                  <select value={aeType} onChange={(e) => setAeType(e.target.value)} className="bg-white border border-amber-300 rounded p-1.5 text-xs">
                    <option value="Acute Kidney Injury">Acute Kidney Injury</option>
                    <option value="Cyanide Toxicity">Cyanide Toxicity</option>
                    <option value="Severe Hypotensive Overshoot">Severe Hypotensive Overshoot</option>
                    <option value="Extension of Cerebral Ischemia">Extension of Cerebral Ischemia</option>
                    <option value="Severe Bradycardia / Heart Block">Severe Bradycardia / Heart Block</option>
                    <option value="Fetal Distress / Bradycardia">Fetal Distress / Bradycardia</option>
                  </select>

                  <input
                    type="number"
                    placeholder="Onset min"
                    value={aeOnset}
                    onChange={(e) => setAeOnset(Number(e.target.value))}
                    className="bg-white border border-amber-300 rounded p-1.5 text-xs"
                  />

                  <select value={aeSeverity} onChange={(e) => setAeSeverity(e.target.value as any)} className="bg-white border border-amber-300 rounded p-1.5 text-xs font-bold">
                    <option value="Mild">Mild</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Severe">Severe</option>
                    <option value="Life-Threatening">Life-Threatening</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Describe clinical incidence / manifestation..."
                    value={aeDesc}
                    onChange={(e) => setAeDesc(e.target.value)}
                    className="flex-1 bg-white border border-amber-300 rounded p-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddAdverseEvent}
                    className="bg-amber-800 text-white font-semibold px-3 py-1.5 rounded text-xs"
                  >
                    Add MAE
                  </button>
                </div>

                {adverseEvents.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {adverseEvents.map(ae => (
                      <div key={ae.id} className="flex items-center justify-between bg-white p-2 rounded border border-amber-200">
                        <span>{ae.type} ({ae.onsetMinutes}m): {ae.description}</span>
                        <button onClick={() => handleRemoveAdverseEvent(ae.id)} className="text-rose-600 font-bold ml-2">✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePatient}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-xs transition-all"
              >
                {editingPatientId ? 'Save Changes' : 'Save Research Case'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* GOOGLE SHEETS CONFIGURATION MODAL */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Google Sheets Integration Setup</h3>
                <p className="text-xs text-slate-500">Choose direct OAuth API sync or Apps Script Webhook stream.</p>
              </div>
              <button onClick={() => setShowConfigModal(false)} className="text-slate-400 font-bold hover:text-slate-600">✕</button>
            </div>

            {/* Option 1: Direct Google Sheets REST API */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Method 1: Direct Google Sheets API (OAuth)</h4>
                </div>
                {directSheetId && (
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">Active</span>
                )}
              </div>

              {!authUser ? (
                <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200">
                  <span className="text-xs text-slate-600 font-medium">Sign in with Google to manage sheet connection:</span>
                  <button
                    onClick={handleGoogleLogin}
                    disabled={isLoggingIn}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-all shrink-0 ml-2"
                  >
                    {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="text-slate-700 font-medium truncate">Google Account: <strong>{authUser.displayName || authUser.email}</strong></span>
                  </div>

                  {directSheetId ? (
                    <div className="text-xs bg-emerald-50/80 p-3 rounded-xl border border-emerald-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">
                          {directSheetTitle || 'Hypertensive Emergency Clinical Trial Data'}
                        </span>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center">
                          <CheckCircle className="w-3 h-3 mr-1" /> Connected in Background
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Data stays connected in the background. New patient cases auto-sync automatically.
                      </p>
                      <div className="flex items-center space-x-2 pt-1 border-t border-emerald-100">
                        <a
                          href={directSheetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1"
                        >
                          <span>Open Sheet</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          onClick={handleCreateNewGoogleSheet}
                          disabled={isCreatingSheet}
                          className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-xs px-3 py-1.5 rounded-lg transition-all"
                        >
                          {isCreatingSheet ? 'Creating...' : 'Connect to New Sheet'}
                        </button>
                        <button
                          onClick={handleDisconnectSheet}
                          className="text-red-600 hover:text-red-700 font-semibold text-xs px-2 py-1.5 ml-auto"
                        >
                          Disconnect
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200">
                      <span className="text-xs text-slate-600 font-medium">No active sheet connected:</span>
                      <button
                        onClick={handleCreateNewGoogleSheet}
                        disabled={isCreatingSheet}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-all shrink-0 ml-2"
                      >
                        {isCreatingSheet ? 'Creating Sheet...' : 'Auto-Create Google Sheet'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Option 2: Apps Script Webhook */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Method 2: Google Apps Script Webhook</h4>
                {sheetsConfig.webhookUrl && (
                  <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded">Webhook Set</span>
                )}
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1 text-xs">Apps Script Webhook URL</label>
                <input
                  type="text"
                  placeholder="https://script.google.com/macros/s/.../exec"
                  value={sheetsConfig.webhookUrl}
                  onChange={(e) => setSheetsConfig(prev => ({ ...prev, webhookUrl: e.target.value }))}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowConfigModal(false);
                  setShowScriptCodeModal(true);
                }}
                className="text-xs text-blue-600 font-semibold hover:underline"
              >
                Get Apps Script Code
              </button>

              <div className="flex items-center space-x-2">
                {sheetsConfig.webhookUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveConfig}
                    className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-3 py-2 rounded-xl text-xs font-semibold transition-colors"
                  >
                    Clear Webhook
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSaveConfig()}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors"
                >
                  Save & Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GOOGLE APPS SCRIPT CODE GENERATOR MODAL */}
      {showScriptCodeModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">Google Apps Script Generator</h3>
              <button onClick={() => setShowScriptCodeModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <div className="mt-3 text-xs text-slate-600 space-y-2">
              <p>Follow these 3 simple steps to connect Google Sheets:</p>
              <ol className="list-decimal list-inside space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <li>Open your Google Sheet & go to <strong>Extensions &gt; Apps Script</strong>.</li>
                <li>Paste the code below and click <strong>Deploy &gt; New deployment &gt; Web app</strong>.</li>
                <li>Set "Who has access" to <strong>Anyone</strong>, copy the Web App URL, and paste it into the configuration panel!</li>
              </ol>

              <div className="relative mt-3">
                <pre className="bg-slate-900 text-emerald-400 p-3.5 rounded-xl text-[11px] font-mono overflow-x-auto max-h-56">
                  {sampleAppsScriptCode}
                </pre>
                <button
                  onClick={handleCopyScript}
                  className="absolute right-3 top-3 bg-slate-800 hover:bg-slate-700 text-white text-[11px] px-3 py-1 rounded-lg border border-slate-700 font-semibold flex items-center space-x-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedScript ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 text-right">
              <button
                onClick={() => {
                  setShowScriptCodeModal(false);
                  setShowConfigModal(true);
                }}
                className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-xs font-bold"
              >
                I have deployed the script → Set Webhook URL
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
