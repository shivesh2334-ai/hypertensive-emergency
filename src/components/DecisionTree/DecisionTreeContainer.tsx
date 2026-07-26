import React, { useState, useMemo } from 'react';
import { DecisionTreeInputs, PatientResearchRecord } from '../../types';
import { evaluateDecisionTree } from '../../data/escGuidelinesData';
import {
  Activity,
  AlertTriangle,
  Brain,
  Eye,
  Heart,
  ShieldAlert,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  ChevronDown,
  ChevronRight,
  Database,
  Info,
  Layers,
  ArrowRight
} from 'lucide-react';

interface DecisionTreeContainerProps {
  onLogToResearch: (patientRecord: Partial<PatientResearchRecord>) => void;
}

export const DecisionTreeContainer: React.FC<DecisionTreeContainerProps> = ({ onLogToResearch }) => {
  // Main Decision Tree Primary Inputs
  const [inputs, setInputs] = useState<DecisionTreeInputs>({
    sbp: 210,
    dbp: 125,
    hasAcuteSymptoms: true,
    symptoms: {
      headache: true,
      visualDisturbance: true,
      chestPain: false,
      dyspnoea: false,
      seizures: false,
      alteredMentalStatus: false,
      focalNeurologicalDeficit: false,
      severeBackPain: false,
      epigastricPain: false
    },
    fundoscopy: 'grade3',
    hasSchistocytes: true,
    hasThrombocytopenia: true,
    elevatedLDH: true,
    brainImagingFindings: 'none',
    ecgChanges: 'lvh',
    troponinElevated: false,
    pulmonaryEdemaOnImaging: false,
    bpAsymmetryLimb: false,
    acuteCreatinineElevation: true,
    oliguria: false,
    proteinuriaOrHematuria: true,
    isPregnant: false,
    hasEclampsiaSeizures: false,
    hasElevatedLiverEnzymes: false
  });

  const [expandedBranch, setExpandedBranch] = useState<'retina' | 'brain' | 'cardiac' | 'renal' | 'pregnancy' | null>('retina');
  const [patientInitials, setPatientInitials] = useState<string>('P.R.');
  const [patientAge, setPatientAge] = useState<number>(56);
  const [patientGender, setPatientGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [showLogSuccess, setShowLogSuccess] = useState<boolean>(false);

  // Mean Arterial Pressure (MAP)
  const mapValue = useMemo(() => {
    return Math.round(inputs.dbp + (inputs.sbp - inputs.dbp) / 3);
  }, [inputs.sbp, inputs.dbp]);

  // Evaluate ESC Decision Tree Rules
  const evaluationResult = useMemo(() => {
    return evaluateDecisionTree(inputs);
  }, [inputs]);

  const topDifferential = evaluationResult.differentials[0];

  const handleSymptomToggle = (key: keyof DecisionTreeInputs['symptoms']) => {
    setInputs(prev => ({
      ...prev,
      symptoms: {
        ...prev.symptoms,
        [key]: !prev.symptoms[key]
      }
    }));
  };

  const handleSendToResearchPortal = () => {
    if (!topDifferential) return;

    const newRecord: Partial<PatientResearchRecord> = {
      patientInitials,
      age: patientAge,
      gender: patientGender,
      primaryDiagnosis: topDifferential.name,
      medicationGiven: topDifferential.firstLineTherapy[0] || 'Labetalol IV',
      medicationDose: 'Standard initial bolus/infusion per guideline',
      route: 'Intravenous',
      entryTimestamp: new Date().toISOString(),
      bpLogs: [
        {
          timeOffset: '0 min (Baseline)',
          sbp: inputs.sbp,
          dbp: inputs.dbp,
          map: mapValue
        }
      ],
      adverseEvents: [],
      syncedToGoogleSheets: false,
      notes: `Logged from Diagnostic Decision Tree. SBP: ${inputs.sbp}, DBP: ${inputs.dbp}, Target Organ: ${topDifferential.category}.`
    };

    onLogToResearch(newRecord);
    setShowLogSuccess(true);
    setTimeout(() => setShowLogSuccess(false), 4000);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Welcome Banner & Clinical Status Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
                1. Diagnostic Tree
              </span>
              <span className="text-xs text-slate-500">ESC Guidelines Consensus</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 mt-2">
              Hypertensive Emergency Diagnostic & Protocol Engine
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              Enter primary parameters and explore secondary decision branches to determine target organ involvement, recommended investigations, immediate BP target, and 1st-line IV antihypertensive therapy.
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-200 shrink-0">
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Calculated MAP</div>
              <div className="text-xl font-black text-blue-600">{mapValue} <span className="text-xs font-normal text-slate-500">mmHg</span></div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Classification</div>
              <div className={`text-xs font-extrabold px-2.5 py-1 rounded-lg ${
                evaluationResult.isEmergency ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}>
                {evaluationResult.isEmergency ? 'HYPERTENSIVE EMERGENCY' : 'HYPERTENSIVE URGENCY'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Left Column = Input Tree & Branching Secondary Controls, Right Column = Diagnostic Output & Protocol */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: PRIMARY INPUT BOXES & SECONDARY BRANCHES (7 COLS) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* PRIMARY INPUT BOX 1: Blood Pressure Measurements */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 transition-all">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="bg-rose-100 text-rose-700 p-2 rounded-lg font-bold text-xs">
                  01
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Primary Input: Blood Pressure & Baseline</h3>
                  <p className="text-xs text-slate-500">Measure BP in both arms and confirm severe elevation</p>
                </div>
              </div>
              <span className="text-xs bg-rose-50 text-rose-700 font-semibold px-2.5 py-1 rounded-md border border-rose-100">
                BP Threshold &gt; 180/110 mmHg
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Systolic Blood Pressure (SBP) - mmHg
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={inputs.sbp}
                    onChange={(e) => setInputs(prev => ({ ...prev, sbp: Number(e.target.value) || 0 }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold text-base focus:ring-2 focus:ring-rose-500 focus:bg-white outline-none"
                    min={80}
                    max={300}
                  />
                  <span className="absolute right-3 top-3 text-xs text-slate-400 font-medium">mmHg</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Diastolic Blood Pressure (DBP) - mmHg
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={inputs.dbp}
                    onChange={(e) => setInputs(prev => ({ ...prev, dbp: Number(e.target.value) || 0 }))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-slate-900 font-bold text-base focus:ring-2 focus:ring-rose-500 focus:bg-white outline-none"
                    min={40}
                    max={200}
                  />
                  <span className="absolute right-3 top-3 text-xs text-slate-400 font-medium">mmHg</span>
                </div>
              </div>
            </div>

            <div className="mt-3 bg-slate-50 p-3 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
              <span>Mean Arterial Pressure (MAP = DBP + 1/3[SBP - DBP]):</span>
              <span className="font-bold text-slate-900 text-sm">{mapValue} mmHg</span>
            </div>
          </div>

          {/* PRIMARY INPUT BOX 2: Acute Clinical Symptoms Screening */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="bg-amber-100 text-amber-800 p-2 rounded-lg font-bold text-xs">
                  02
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Primary Input: Acute Symptom Presence</h3>
                  <p className="text-xs text-slate-500">Screen for alarming clinical features requiring acute intervention</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { key: 'headache', label: 'Severe Headache' },
                { key: 'visualDisturbance', label: 'Visual Blur / Blindness' },
                { key: 'chestPain', label: 'Chest Discomfort / Pain' },
                { key: 'dyspnoea', label: 'Acute Dyspnoea / Orthopnea' },
                { key: 'seizures', label: 'Seizures / Convulsions' },
                { key: 'alteredMentalStatus', label: 'Confusion / Lethargy / Coma' },
                { key: 'focalNeurologicalDeficit', label: 'Focal Neuro Deficit' },
                { key: 'severeBackPain', label: 'Severe Tearing Back Pain' },
                { key: 'epigastricPain', label: 'Epigastric / RUQ Pain' }
              ].map(({ key, label }) => {
                const isSelected = inputs.symptoms[key as keyof DecisionTreeInputs['symptoms']];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSymptomToggle(key as keyof DecisionTreeInputs['symptoms'])}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-medium transition-all text-left ${
                      isSelected
                        ? 'bg-rose-50 border-rose-300 text-rose-900 font-semibold shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>{label}</span>
                    {isSelected ? (
                      <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0 ml-1" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 shrink-0 ml-1" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* PRIMARY INPUT BOX 3: Branching Secondary Input Accordions */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="bg-indigo-100 text-indigo-800 p-2 rounded-lg font-bold text-xs">
                  03
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Secondary Decision Tree Input Branches</h3>
                  <p className="text-xs text-slate-500">Expand sub-system branches to supply specialized diagnostic inputs</p>
                </div>
              </div>
              <span className="text-[11px] text-slate-400 font-medium">Select Branch</span>
            </div>

            {/* Branch Selector Tabs */}
            <div className="flex flex-wrap gap-1.5 mb-4 p-1 bg-slate-100 rounded-xl">
              {[
                { id: 'retina', label: 'Retina & TMA', icon: Eye },
                { id: 'brain', label: 'Brain & Neuro', icon: Brain },
                { id: 'cardiac', label: 'Cardiac & Aorta', icon: Heart },
                { id: 'renal', label: 'Kidney & Urine', icon: Activity },
                { id: 'pregnancy', label: 'Pregnancy & HELLP', icon: Layers }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setExpandedBranch(expandedBranch === id ? null : id as any)}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    expandedBranch === id
                      ? 'bg-white text-indigo-700 shadow-sm font-bold border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* BRANCH CONTENT 1: RETINA & THROMBOTIC MICROANGIOPATHY (TMA) */}
            {expandedBranch === 'retina' && (
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between text-indigo-900 font-semibold text-xs border-b border-indigo-100 pb-2">
                  <span className="flex items-center space-x-1.5">
                    <Eye className="w-4 h-4 text-indigo-600" />
                    <span>Fundoscopy & Microvascular Hemolysis Branch</span>
                  </span>
                  <span className="text-[10px] text-indigo-600 font-bold uppercase">Retinopathy / TMA</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Fundoscopic Retinopathy Grade:
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'none', label: 'Grade 0–II (Mild / No lesions)' },
                      { value: 'grade3', label: 'Grade III (Flame hemorrhages / Cotton wool spots)' },
                      { value: 'grade4', label: 'Grade IV (Papilledema / Optic disc swelling)' }
                    ].map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setInputs(prev => ({ ...prev, fundoscopy: value as any }))}
                        className={`p-2.5 text-xs text-left rounded-xl border transition-all ${
                          inputs.fundoscopy === value
                            ? 'bg-indigo-600 text-white font-bold border-indigo-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inputs.hasSchistocytes}
                      onChange={(e) => setInputs(prev => ({ ...prev, hasSchistocytes: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-xs font-medium text-slate-800">Peripheral Schistocytes</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inputs.hasThrombocytopenia}
                      onChange={(e) => setInputs(prev => ({ ...prev, hasThrombocytopenia: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-xs font-medium text-slate-800">Thrombocytopenia</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inputs.elevatedLDH}
                      onChange={(e) => setInputs(prev => ({ ...prev, elevatedLDH: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-xs font-medium text-slate-800">Elevated Serum LDH</span>
                  </label>
                </div>
              </div>
            )}

            {/* BRANCH CONTENT 2: BRAIN & NEUROLOGICAL */}
            {expandedBranch === 'brain' && (
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-4">
                <div className="flex items-center justify-between text-indigo-900 font-semibold text-xs border-b border-indigo-100 pb-2">
                  <span className="flex items-center space-x-1.5">
                    <Brain className="w-4 h-4 text-indigo-600" />
                    <span>Cerebrovascular & Imaging Branch</span>
                  </span>
                  <span className="text-[10px] text-indigo-600 font-bold uppercase">Stroke / PRES</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Brain CT / MRI Findings:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'none', label: 'No Imaging Performed / Normal' },
                      { value: 'pres_edema', label: 'PRES / White Matter Edema (Encephalopathy)' },
                      { value: 'ischemic_stroke', label: 'Acute Ischemic Infarction' },
                      { value: 'hemorrhagic_stroke', label: 'Acute Intracerebral Hemorrhage' }
                    ].map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setInputs(prev => ({ ...prev, brainImagingFindings: value as any }))}
                        className={`p-2.5 text-xs text-left rounded-xl border transition-all ${
                          inputs.brainImagingFindings === value
                            ? 'bg-indigo-600 text-white font-bold border-indigo-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* BRANCH CONTENT 3: CARDIAC & AORTA */}
            {expandedBranch === 'cardiac' && (
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-4">
                <div className="flex items-center justify-between text-indigo-900 font-semibold text-xs border-b border-indigo-100 pb-2">
                  <span className="flex items-center space-x-1.5">
                    <Heart className="w-4 h-4 text-indigo-600" />
                    <span>Cardiovascular & Aortic Dissection Branch</span>
                  </span>
                  <span className="text-[10px] text-indigo-600 font-bold uppercase">ACS / Edema / Dissection</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      ECG Findings:
                    </label>
                    <select
                      value={inputs.ecgChanges}
                      onChange={(e) => setInputs(prev => ({ ...prev, ecgChanges: e.target.value as any }))}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="normal">Normal / Non-specific</option>
                      <option value="st_elevation">ST-Segment Elevation (STEMI)</option>
                      <option value="st_depression">ST Depression / T Inversion (NSTEMI)</option>
                      <option value="lvh">Left Ventricular Hypertrophy (LVH)</option>
                      <option value="arrhythmia">New Onset Tachyarrhythmia</option>
                    </select>
                  </div>

                  <div className="space-y-2 pt-4">
                    <label className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inputs.troponinElevated}
                        onChange={(e) => setInputs(prev => ({ ...prev, troponinElevated: e.target.checked }))}
                        className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                      />
                      <span className="text-xs font-medium text-slate-800">Elevated Cardiac Troponin</span>
                    </label>

                    <label className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inputs.pulmonaryEdemaOnImaging}
                        onChange={(e) => setInputs(prev => ({ ...prev, pulmonaryEdemaOnImaging: e.target.checked }))}
                        className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                      />
                      <span className="text-xs font-medium text-slate-800">Pulmonary Edema on CXR/POCUS</span>
                    </label>

                    <label className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={inputs.bpAsymmetryLimb}
                        onChange={(e) => setInputs(prev => ({ ...prev, bpAsymmetryLimb: e.target.checked }))}
                        className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                      />
                      <span className="text-xs font-medium text-slate-800">Inter-arm BP Disparity &gt;20 mmHg</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* BRANCH CONTENT 4: RENAL & URINE */}
            {expandedBranch === 'renal' && (
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between text-indigo-900 font-semibold text-xs border-b border-indigo-100 pb-2">
                  <span className="flex items-center space-x-1.5">
                    <Activity className="w-4 h-4 text-indigo-600" />
                    <span>Renal Function & Urinalysis Branch</span>
                  </span>
                  <span className="text-[10px] text-indigo-600 font-bold uppercase">Acute Kidney Injury</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inputs.acuteCreatinineElevation}
                      onChange={(e) => setInputs(prev => ({ ...prev, acuteCreatinineElevation: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-xs font-medium text-slate-800">Acute Creatinine Rise</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inputs.oliguria}
                      onChange={(e) => setInputs(prev => ({ ...prev, oliguria: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-xs font-medium text-slate-800">Oliguria (&lt;0.5 mL/kg/h)</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inputs.proteinuriaOrHematuria}
                      onChange={(e) => setInputs(prev => ({ ...prev, proteinuriaOrHematuria: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-xs font-medium text-slate-800">Proteinuria / RBC Casts</span>
                  </label>
                </div>
              </div>
            )}

            {/* BRANCH CONTENT 5: PREGNANCY & HELLP */}
            {expandedBranch === 'pregnancy' && (
              <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between text-indigo-900 font-semibold text-xs border-b border-indigo-100 pb-2">
                  <span className="flex items-center space-x-1.5">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    <span>Obstetric Hypertensive Disorder Branch</span>
                  </span>
                  <span className="text-[10px] text-indigo-600 font-bold uppercase">Pre-eclampsia / HELLP</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inputs.isPregnant}
                      onChange={(e) => setInputs(prev => ({ ...prev, isPregnant: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-xs font-medium text-slate-800">Patient is Pregnant</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={!inputs.isPregnant}
                      checked={inputs.hasEclampsiaSeizures}
                      onChange={(e) => setInputs(prev => ({ ...prev, hasEclampsiaSeizures: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 disabled:opacity-50"
                    />
                    <span className="text-xs font-medium text-slate-800">Eclamptic Seizures</span>
                  </label>

                  <label className="flex items-center space-x-2 bg-white p-2.5 rounded-xl border border-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={!inputs.isPregnant}
                      checked={inputs.hasElevatedLiverEnzymes}
                      onChange={(e) => setInputs(prev => ({ ...prev, hasElevatedLiverEnzymes: e.target.checked }))}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 disabled:opacity-50"
                    />
                    <span className="text-xs font-medium text-slate-800">HELLP Liver Enzyme Rise</span>
                  </label>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: DIAGNOSTIC OUTPUT, SUGGESTED INVESTIGATIONS & TREATMENT PLAN (5 COLS) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Primary Diagnosis & Classification Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 relative overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                ESC Differential Outcome
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                evaluationResult.isEmergency ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {topDifferential?.urgencyLevel || 'EVALUATING'}
              </span>
            </div>

            <div className="mt-3">
              <h3 className="text-xl font-bold text-slate-900 leading-tight">
                {topDifferential?.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {topDifferential?.description}
              </p>
            </div>

            {/* Target BP & Timeframe Highlights */}
            <div className="mt-4 grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Target BP Reduction</span>
                <span className="text-xs font-bold text-slate-900">{topDifferential?.targetBP}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Time Horizon</span>
                <span className="text-xs font-bold text-rose-700 flex items-center mt-0.5">
                  <Clock className="w-3 h-3 mr-1 shrink-0" />
                  {topDifferential?.timeToLowerBP}
                </span>
              </div>
            </div>

            {/* Key Clinical Indicators Match */}
            <div className="mt-4">
              <span className="text-xs font-bold text-slate-700 block mb-1.5">Matched Indicators:</span>
              <div className="space-y-1">
                {topDifferential?.keyIndicators.map((indicator, idx) => (
                  <div key={idx} className="flex items-start text-xs text-slate-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-rose-500 mr-1.5 mt-0.5 shrink-0" />
                    <span>{indicator}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recommended Diagnostic Investigations Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Suggested Investigations (Table 2)</span>
              <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px]">Priority Workup</span>
            </h4>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {evaluationResult.recommendedStudies.map((study, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-start justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{study.test}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{study.rationale}</div>
                  </div>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ml-2 shrink-0 ${
                    study.urgency === 'Immediate' ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {study.urgency}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Pharmacotherapy & Protocols */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Treatment & Medication Protocol
            </h4>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-semibold text-slate-700 block text-[11px] uppercase tracking-wide text-rose-600 mb-1">
                  First-Line Therapy:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {topDifferential?.firstLineTherapy.map((med, idx) => (
                    <span key={idx} className="bg-rose-50 text-rose-800 font-semibold px-2.5 py-1 rounded-lg border border-rose-200">
                      {med}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-semibold text-slate-700 block text-[11px] uppercase tracking-wide text-slate-500 mb-1">
                  Alternative Options:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {topDifferential?.alternativeTherapy.map((med, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200">
                      {med}
                    </span>
                  ))}
                </div>
              </div>

              {topDifferential?.contraindicatedDrugs && topDifferential.contraindicatedDrugs.length > 0 && (
                <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200/80">
                  <span className="font-bold text-amber-900 text-[11px] flex items-center mb-1">
                    <ShieldAlert className="w-3.5 h-3.5 mr-1 text-amber-600" />
                    Contraindicated in this state:
                  </span>
                  <ul className="list-disc list-inside text-[11px] text-amber-800 space-y-0.5">
                    {topDifferential.contraindicatedDrugs.map((contra, idx) => (
                      <li key={idx}>{contra}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Quick Action: Log to Research Portal */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Initials</label>
                  <input
                    type="text"
                    value={patientInitials}
                    onChange={(e) => setPatientInitials(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Age</label>
                  <input
                    type="number"
                    value={patientAge}
                    onChange={(e) => setPatientAge(Number(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">Gender</label>
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-1.5 py-1 text-xs font-semibold outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSendToResearchPortal}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center space-x-2"
              >
                <Database className="w-4 h-4 text-rose-400" />
                <span>Log Case to Research Portal & Google Sheets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {showLogSuccess && (
                <div className="mt-2 p-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-center space-x-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Case successfully logged to Research Portal! View half-hourly BP response under Research tab.</span>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
