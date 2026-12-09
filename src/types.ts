export type TargetOrganType = 
  | 'retina'
  | 'brain'
  | 'cardiac'
  | 'aorta'
  | 'renal'
  | 'pregnancy'
  | 'none';

export type RetinopathyGrade = 'none' | 'grade3' | 'grade4';

export interface DecisionTreeInputs {
  // Primary Inputs
  sbp: number;
  dbp: number;
  hasAcuteSymptoms: boolean;
  
  // Secondary Branch Inputs (under primary categories)
  symptoms: {
    headache: boolean;
    visualDisturbance: boolean;
    chestPain: boolean;
    dyspnoea: boolean;
    seizures: boolean;
    alteredMentalStatus: boolean;
    focalNeurologicalDeficit: boolean;
    severeBackPain: boolean;
    epigastricPain: boolean;
  };
  
  // Secondary Input: Fundoscopy & Hematology (Retinal/TMA branch)
  fundoscopy: RetinopathyGrade;
  hasSchistocytes: boolean;
  hasThrombocytopenia: boolean;
  elevatedLDH: boolean;
  
  // Secondary Input: Brain / Neurological branch
  brainImagingFindings: 'normal' | 'ischemic_stroke' | 'hemorrhagic_stroke' | 'pres_edema' | 'none';
  
  // Secondary Input: Cardiac / Vascular branch
  ecgChanges: 'normal' | 'st_elevation' | 'st_depression' | 'lvh' | 'arrhythmia';
  troponinElevated: boolean;
  pulmonaryEdemaOnImaging: boolean;
  bpAsymmetryLimb: boolean; // Difference between arms >20mmHg
  
  // Secondary Input: Renal branch
  acuteCreatinineElevation: boolean;
  oliguria: boolean;
  proteinuriaOrHematuria: boolean;
  
  // Secondary Input: Obstetric branch
  isPregnant: boolean;
  gestationalWeeks?: number;
  hasEclampsiaSeizures: boolean;
  hasElevatedLiverEnzymes: boolean;
}

export interface DifferentialDiagnosis {
  id: string;
  name: string;
  category: string;
  urgencyLevel: 'EMERGENCY' | 'URGENCY' | 'UNCONTROLLED_HYPERTENSION';
  matchScore: number; // 0 to 100
  keyIndicators: string[];
  description: string;
  timeToLowerBP: string;
  targetBP: string;
  firstLineTherapy: string[];
  alternativeTherapy: string[];
  contraindicatedDrugs: string[];
}

export interface DiagnosticRecommendation {
  category: 'Laboratory Analysis' | 'Diagnostic Examination' | 'Specialized / On Indication';
  tests: {
    name: string;
    indication: string;
    urgency: 'Immediate' | 'Routine';
    statusKey?: string;
  }[];
}

export interface TreatmentProtocol {
  clinicalCondition: string;
  timeline: string;
  targetBP: string;
  firstLineTreatment: string[];
  alternativeTreatment: string[];
  pearlsAndPrecautions: string[];
  followUpPlan: string[];
}

export interface MedicationMonograph {
  id: string;
  name: string;
  class: string;
  onset: string;
  duration: string;
  dosage: string;
  continuousInfusion: string;
  indications: string[];
  contraindications: string[];
  adverseEffects: string[];
  clinicalNotes: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  modelUsed?: string;
}

export type LLMMode = 'gemini' | 'grok' | 'claude';

export interface PatientBPLog {
  timeOffset: string; // '0 min (Baseline)', '30 min', '60 min', '90 min', '120 min'
  sbp: number;
  dbp: number;
  hr?: number;
  map?: number;
}

export interface MajorAdverseEvent {
  id: string;
  type: string; // e.g. 'Acute Kidney Injury', 'Cyanide Toxicity', 'Severe Hypotension', 'Ischemia Extension', 'Bradycardia'
  onsetMinutes: number;
  description: string;
  severity: 'Mild' | 'Moderate' | 'Severe' | 'Life-Threatening';
}

export interface PatientResearchRecord {
  id: string;
  patientInitials: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  primaryDiagnosis: string;
  medicationGiven: string;
  medicationDose: string;
  route: string;
  entryTimestamp: string;
  bpLogs: PatientBPLog[];
  adverseEvents: MajorAdverseEvent[];
  syncedToGoogleSheets: boolean;
  notes?: string;
}

export interface GoogleSheetsConfig {
  webhookUrl: string;
  sheetName: string;
  autoSync: boolean;
  spreadsheetId?: string;
  spreadsheetUrl?: string;
  spreadsheetTitle?: string;
  lastSyncedAt?: string;
}
