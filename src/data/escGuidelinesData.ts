import { MedicationMonograph, TreatmentProtocol, DecisionTreeInputs, DifferentialDiagnosis } from '../types';

export const ESC_MEDICATIONS: MedicationMonograph[] = [
  {
    id: 'labetalol',
    name: 'Labetalol',
    class: 'Alpha-1 and Non-selective Beta Blocker',
    onset: '5–10 min',
    duration: '3–6 h',
    dosage: '0.25–0.5 mg/kg i.v. bolus over 2 min',
    continuousInfusion: '2–4 mg/min continuous infusion until goal BP is reached, thereafter 5–20 mg/h',
    indications: [
      'Malignant hypertension with or without TMA',
      'Hypertensive encephalopathy',
      'Acute ischemic stroke & hemorrhagic stroke',
      'Acute coronary syndrome',
      'Eclampsia & severe pre-eclampsia / HELLP syndrome'
    ],
    contraindications: [
      '2nd or 3rd degree AV block (without pacemaker)',
      'Severe bradycardia (<50 bpm)',
      'Asthma or severe reactive airway disease',
      'Acute decompensated heart failure / cardiogenic shock'
    ],
    adverseEffects: [
      'Bronchoconstriction',
      'Fetal bradycardia (max cumulative dose 800 mg/24 h in pregnancy)',
      'Orthostatic hypotension',
      'Scalp tingling'
    ],
    clinicalNotes: 'Leaves cerebral blood flow relatively intact compared to nitroprusside; preferred in encephalopathy and acute stroke.'
  },
  {
    id: 'nicardipine',
    name: 'Nicardipine',
    class: 'Dihydropyridine Calcium Channel Blocker',
    onset: '5–15 min',
    duration: '30–40 min',
    dosage: 'Starting dose 5 mg/h continuous i.v. infusion',
    continuousInfusion: 'Increase every 15–30 min by 2.5 mg/h until target BP reached (max 15 mg/h), thereafter decrease to maintenance 3 mg/h',
    indications: [
      'Malignant hypertension',
      'Hypertensive encephalopathy',
      'Acute stroke (ischemic or intracerebral hemorrhage)',
      'Eclampsia and severe pre-eclampsia',
      'Perioperative pheochromocytoma'
    ],
    contraindications: [
      'Advanced aortic stenosis',
      'Severe liver impairment / liver failure'
    ],
    adverseEffects: [
      'Headache',
      'Reflex tachycardia',
      'Flushing',
      'Peripheral edema',
      'Phlebitis at infusion site'
    ],
    clinicalNotes: 'Provides smooth, predictable BP reduction. Excellent alternative to labetalol.'
  },
  {
    id: 'nitroprusside',
    name: 'Sodium Nitroprusside',
    class: 'Direct Nitric Oxide Donor / Vasodilator',
    onset: 'Immediate',
    duration: '1–2 min',
    dosage: '0.3–10 µg/kg/min continuous i.v. infusion',
    continuousInfusion: 'Start at 0.3 µg/kg/min, titrate upwards by 0.5 µg/kg/min every 5 min to target BP',
    indications: [
      'Acute aortic dissection (used with beta-blockers)',
      'Acute cardiogenic pulmonary edema',
      'Refractory malignant hypertension'
    ],
    contraindications: [
      'Pregnancy (fetal cyanide toxicity hazard)',
      'Severe liver failure or end-stage renal disease (relative)',
      'Inadequate cerebral perfusion / increased ICP'
    ],
    adverseEffects: [
      'Cyanide and thiocyanate toxicity (tachycardia, sweating, metabolic acidosis, confusion)',
      'Reflex tachycardia',
      'Coronary steal phenomenon in acute myocardial infarction',
      'Increased intracranial pressure'
    ],
    clinicalNotes: 'Must shield IV bag from light. Avoid prolonged use (>24–48 h) or high doses to prevent cyanide buildup.'
  },
  {
    id: 'nitroglycerine',
    name: 'Nitroglycerine (Glyceryl Trinitrate)',
    class: 'Venous & Arterial Nitrate Vasodilator',
    onset: '1–5 min',
    duration: '3–5 min',
    dosage: '5–200 µg/min continuous i.v. infusion',
    continuousInfusion: 'Start at 5 µg/min, increase by 5 µg/min every 5 min until response achieved',
    indications: [
      'Acute coronary syndrome (cardiac ischemia / acute MI)',
      'Acute cardiogenic pulmonary edema'
    ],
    contraindications: [
      'Concomitant use of PDE-5 inhibitors (sildenafil, tadalafil within 24–48 h)',
      'Right ventricular infarction',
      'Severe hypovolemia'
    ],
    adverseEffects: [
      'Throbbing headache',
      'Reflex tachycardia',
      'Tolerance (tachyphylaxis) with continuous prolonged infusion',
      'Methemoglobinemia (rare high dose)'
    ],
    clinicalNotes: 'Primarily a venodilator at low doses; reduces preload and myocardial wall stress.'
  },
  {
    id: 'esmolol',
    name: 'Esmolol',
    class: 'Ultra-Short Acting Cardioselective Beta-1 Blocker',
    onset: '1–2 min',
    duration: '10–30 min',
    dosage: '0.5–1 mg/kg i.v. bolus over 1 min',
    continuousInfusion: '50–300 µg/kg/min continuous i.v. infusion',
    indications: [
      'Acute aortic dissection (first-line therapy combined with nitroprusside/clevidipine)',
      'Severe postoperative hypertension with tachycardia'
    ],
    contraindications: [
      '2nd or 3rd degree AV block',
      'Systolic heart failure',
      'Severe asthma/bronchospasm',
      'Sinus bradycardia'
    ],
    adverseEffects: [
      'Bradycardia',
      'Hypotension',
      'Infusion site phlebitis',
      'Bronchospasm'
    ],
    clinicalNotes: 'Ultra-short half-life (~9 minutes) allows rapid dosage adjustment if hypotension or bradycardia occurs.'
  },
  {
    id: 'metoprolol',
    name: 'Metoprolol',
    class: 'Cardioselective Beta-1 Blocker',
    onset: '1–2 min',
    duration: '5–8 h',
    dosage: '2.5–5 mg i.v. bolus over 2 minutes',
    continuousInfusion: 'May repeat every 5 minutes to a maximum total dose of 15 mg',
    indications: [
      'Acute aortic dissection (alternative to esmolol)',
      'Acute coronary syndrome with tachycardia'
    ],
    contraindications: [
      '2nd/3rd degree AV block',
      'Decompensated heart failure',
      'Asthma',
      'Bradycardia'
    ],
    adverseEffects: [
      'Bradycardia',
      'Hypotension',
      'Heart block'
    ],
    clinicalNotes: 'Longer duration than esmolol; prohibits rapid correction if hypotension ensues.'
  },
  {
    id: 'urapidil',
    name: 'Urapidil',
    class: 'Alpha-1 Adrenoreceptor Antagonist & Central 5-HT1A Agonist',
    onset: '3–5 min',
    duration: '4–6 h',
    dosage: '12.5–25 mg i.v. bolus',
    continuousInfusion: '5–40 mg/h as continuous infusion',
    indications: [
      'Malignant hypertension',
      'Acute stroke',
      'Acute coronary events',
      'Hypertensive encephalopathy'
    ],
    contraindications: [
      'Aortic isthmus stenosis or arteriovenous shunt'
    ],
    adverseEffects: [
      'Dizziness',
      'Nausea',
      'Headache',
      'Palpitations'
    ],
    clinicalNotes: 'Does not cause reflex tachycardia or increase intracranial pressure. Widely used in Europe.'
  },
  {
    id: 'clevidipine',
    name: 'Clevidipine',
    class: 'Ultra-Short Acting Dihydropyridine Calcium Channel Blocker',
    onset: '2–3 min',
    duration: '5–15 min',
    dosage: '2 mg/h i.v. infusion',
    continuousInfusion: 'Double dose every 2 min until target BP reached (up to 16–32 mg/h max)',
    indications: [
      'Acute severe hypertension',
      'Perioperative hypertension',
      'Acute aortic dissection'
    ],
    contraindications: [
      'Soybean, egg, or lipid metabolism disorders',
      'Severe aortic stenosis'
    ],
    adverseEffects: [
      'Headache',
      'Reflex tachycardia',
      'Hypotension'
    ],
    clinicalNotes: 'Metabolized by blood and tissue esterases; independent of renal/hepatic clearance.'
  },
  {
    id: 'phentolamine',
    name: 'Phentolamine',
    class: 'Non-selective Competitive Alpha-1 and Alpha-2 Blocker',
    onset: '1–2 min',
    duration: '10–30 min',
    dosage: '0.5–1 mg/kg i.v. bolus OR 5–15 mg bolus',
    continuousInfusion: '50–300 µg/kg/min continuous i.v. infusion',
    indications: [
      'Adrenergic crisis (Cocaine or Methamphetamine toxicity)',
      'Pheochromocytoma hypertensive crisis',
      'Clonidine withdrawal crisis'
    ],
    contraindications: [
      'Coronary artery disease / angina (relative due to reflex tachycardia)'
    ],
    adverseEffects: [
      'Tachyarrhythmias',
      'Chest pain / angina',
      'Flushing',
      'Hypotension'
    ],
    clinicalNotes: 'First-line for catecholamine-induced severe hypertensive crises.'
  },
  {
    id: 'fenoldopam',
    name: 'Fenoldopam',
    class: 'Selective Dopamine-1 Receptor Agonist',
    onset: '5–15 min',
    duration: '30–60 min',
    dosage: '0.1 µg/kg/min i.v. infusion',
    continuousInfusion: 'Increase every 15 min by 0.05–0.1 µg/kg/min increments until goal BP reached',
    indications: [
      'Malignant hypertension with renal impairment',
      'Severe postoperative hypertension'
    ],
    contraindications: [
      'Glaucoma (increases intraocular pressure)'
    ],
    adverseEffects: [
      'Headache',
      'Flushing',
      'Hypokalemia',
      'Reflex tachycardia'
    ],
    clinicalNotes: 'Promotes renal vasodilation, natriuresis, and preserves renal function.'
  },
  {
    id: 'magnesium_sulfate',
    name: 'Magnesium Sulfate',
    class: 'Anticonvulsant & Neuroprotective Agent',
    onset: 'Immediate',
    duration: '30 min',
    dosage: '4–6 g i.v. loading dose over 15–20 min',
    continuousInfusion: '1–2 g/h continuous infusion for at least 24 h post-delivery',
    indications: [
      'Prevention and treatment of eclamptic seizures in pre-eclampsia / HELLP'
    ],
    contraindications: [
      'Myasthenia gravis',
      'Severe heart block',
      'Anuria / severe renal insufficiency'
    ],
    adverseEffects: [
      'Loss of deep tendon reflexes',
      'Respiratory depression',
      'Hypotension',
      'Flushing and warmth'
    ],
    clinicalNotes: 'First-line anticonvulsant in eclampsia. Monitor patellar reflexes and respiratory rate.'
  }
];

export function evaluateDecisionTree(inputs: DecisionTreeInputs): {
  isEmergency: boolean;
  differentials: DifferentialDiagnosis[];
  recommendedStudies: { category: string; test: string; rationale: string; urgency: string }[];
  treatmentPlan: TreatmentProtocol;
} {
  const { sbp, dbp, symptoms, fundoscopy, hasSchistocytes, hasThrombocytopenia, elevatedLDH, brainImagingFindings, ecgChanges, troponinElevated, pulmonaryEdemaOnImaging, bpAsymmetryLimb, acuteCreatinineElevation, oliguria, proteinuriaOrHematuria, isPregnant, hasEclampsiaSeizures, hasElevatedLiverEnzymes } = inputs;

  const map = Math.round(dbp + (sbp - dbp) / 3);
  const isSevereBP = sbp >= 180 || dbp >= 110;

  let isEmergency = false;
  const differentials: DifferentialDiagnosis[] = [];

  // 1. Acute Aortic Disease
  if (symptoms.severeBackPain || symptoms.chestPain || bpAsymmetryLimb) {
    const isAortic = symptoms.severeBackPain && bpAsymmetryLimb;
    isEmergency = true;
    differentials.push({
      id: 'aortic_dissection',
      name: 'Acute Aortic Disease / Dissection',
      category: 'Large Artery Emergency',
      urgencyLevel: 'EMERGENCY',
      matchScore: isAortic ? 95 : 75,
      keyIndicators: [
        'Severe tearing chest/back pain',
        'Limb BP differential (>20 mmHg)',
        'Widened mediastinum / CT angiography findings'
      ],
      description: 'Acute aortic wall tear requiring immediate reduction of blood pressure and heart rate to diminish aortic shear stress.',
      timeToLowerBP: 'Immediate (<15–30 minutes)',
      targetBP: 'Systolic BP < 120 mmHg AND Heart Rate < 60 bpm',
      firstLineTherapy: ['Esmolol + Sodium Nitroprusside', 'OR Esmolol + Clevidipine / Nicardipine'],
      alternativeTherapy: ['Labetalol IV bolus/infusion', 'Metoprolol IV + Vasodilator'],
      contraindicatedDrugs: ['Hydralazine (causes reflex tachycardia and shear stress)', 'Vasodilators WITHOUT prior beta-blockade']
    });
  }

  // 2. Eclampsia & Severe Pre-Eclampsia / HELLP
  if (isPregnant && (isSevereBP || hasEclampsiaSeizures || hasElevatedLiverEnzymes)) {
    isEmergency = true;
    differentials.push({
      id: 'eclampsia_hellp',
      name: 'Eclampsia / Severe Pre-eclampsia / HELLP Syndrome',
      category: 'Obstetric Emergency',
      urgencyLevel: 'EMERGENCY',
      matchScore: hasEclampsiaSeizures || hasElevatedLiverEnzymes ? 98 : 85,
      keyIndicators: [
        'Pregnancy with SBP >= 160 or DBP >= 105 mmHg',
        'Proteinuria, elevated liver enzymes, low platelets (HELLP)',
        'Seizures (Eclampsia)'
      ],
      description: 'Severe pregnancy-induced hypertensive disorder endangering maternal and fetal status.',
      timeToLowerBP: 'Immediate',
      targetBP: 'Systolic BP < 160 mmHg and Diastolic BP < 105 mmHg',
      firstLineTherapy: ['Labetalol IV', 'Nicardipine IV', 'Magnesium Sulfate IV (for seizure prophylaxis/treatment)'],
      alternativeTherapy: ['Methyldopa oral', 'Long-acting Nifedipine oral'],
      contraindicatedDrugs: ['Sodium Nitroprusside (fetal cyanide risk)', 'ACE Inhibitors / ARBs (teratogenic)', 'Hydralazine (adverse perinatal outcomes)']
    });
  }

  // 3. Acute Cardiogenic Pulmonary Edema
  if (pulmonaryEdemaOnImaging || (symptoms.dyspnoea && (sbp >= 180 || ecgChanges !== 'normal'))) {
    isEmergency = true;
    differentials.push({
      id: 'pulmonary_edema',
      name: 'Acute Cardiogenic Pulmonary Edema',
      category: 'Cardiac Emergency',
      urgencyLevel: 'EMERGENCY',
      matchScore: pulmonaryEdemaOnImaging ? 95 : 70,
      keyIndicators: [
        'Severe acute dyspnoea with orthopnea',
        'Bilateral pulmonary rales / Kerley B lines on CXR',
        'Left ventricular failure secondary to severe afterload'
      ],
      description: 'Acute left heart decompensation triggered by severe hypertensive afterload rise.',
      timeToLowerBP: 'Immediate',
      targetBP: 'Systolic BP < 140 mmHg',
      firstLineTherapy: ['Nitroglycerine IV', 'Sodium Nitroprusside IV', 'Loop Diuretics (Furosemide IV)'],
      alternativeTherapy: ['Urapidil IV with Loop Diuretic'],
      contraindicatedDrugs: ['Beta-blockers in acute decompensated heart failure']
    });
  }

  // 4. Acute Coronary Syndrome (ACS)
  if (symptoms.chestPain || troponinElevated || ecgChanges === 'st_elevation' || ecgChanges === 'st_depression') {
    isEmergency = true;
    differentials.push({
      id: 'acs',
      name: 'Acute Coronary Syndrome (Myocardial Ischemia / Infarction)',
      category: 'Cardiac Emergency',
      urgencyLevel: 'EMERGENCY',
      matchScore: troponinElevated || ecgChanges === 'st_elevation' ? 95 : 75,
      keyIndicators: [
        'Ischemic chest discomfort',
        'Troponin T/I elevation',
        'ECG ST-segment changes'
      ],
      description: 'Acute cardiac ischemia exacerbated by high BP increasing myocardial oxygen demand.',
      timeToLowerBP: 'Immediate',
      targetBP: 'Systolic BP < 140 mmHg',
      firstLineTherapy: ['Nitroglycerine IV', 'Labetalol IV'],
      alternativeTherapy: ['Urapidil IV'],
      contraindicatedDrugs: ['Short-acting Nifedipine (causes steal & tachycardia)', 'Sodium Nitroprusside (causes coronary steal)']
    });
  }

  // 5. Hypertensive Encephalopathy / PRES
  if (symptoms.seizures || symptoms.alteredMentalStatus || brainImagingFindings === 'pres_edema' || (symptoms.headache && symptoms.visualDisturbance && isSevereBP)) {
    isEmergency = true;
    differentials.push({
      id: 'encephalopathy',
      name: 'Hypertensive Encephalopathy / PRES',
      category: 'Cerebrovascular Emergency',
      urgencyLevel: 'EMERGENCY',
      matchScore: brainImagingFindings === 'pres_edema' || symptoms.seizures ? 95 : 80,
      keyIndicators: [
        'Lethargy, confusion, cortical blindness, or seizures',
        'Absence of focal neurological deficit',
        'Posterior reversible leukoencephalopathy on MRI (FLAIR)'
      ],
      description: 'Breakdown of cerebral autoregulation leading to vasogenic brain edema.',
      timeToLowerBP: 'Immediate',
      targetBP: 'Mean Arterial Pressure (MAP) reduction of 20% to 25%',
      firstLineTherapy: ['Labetalol IV', 'Nicardipine IV'],
      alternativeTherapy: ['Sodium Nitroprusside IV', 'Urapidil IV'],
      contraindicatedDrugs: ['Central sympatholitics with heavy sedation (masks neuro status)', 'Rapid BP drops >50% MAP']
    });
  }

  // 6. Acute Ischemic / Hemorrhagic Stroke
  if (symptoms.focalNeurologicalDeficit || brainImagingFindings === 'ischemic_stroke' || brainImagingFindings === 'hemorrhagic_stroke') {
    isEmergency = true;
    const isHemorrhagic = brainImagingFindings === 'hemorrhagic_stroke';
    differentials.push({
      id: isHemorrhagic ? 'hemorrhagic_stroke' : 'ischemic_stroke',
      name: isHemorrhagic ? 'Acute Intracerebral Hemorrhage' : 'Acute Ischemic Stroke',
      category: 'Cerebrovascular Emergency',
      urgencyLevel: 'EMERGENCY',
      matchScore: 90,
      keyIndicators: [
        'Focal neurological deficit (hemiparesis, aphasia, facial droop)',
        'CT/MRI brain showing ischemic core or hematoma'
      ],
      description: isHemorrhagic 
        ? 'Acute brain bleeding; careful BP reduction prevents hematoma expansion.' 
        : 'Cerebral arterial occlusion; BP lowering restricted unless SBP >220 or thrombolysis planned.',
      timeToLowerBP: isHemorrhagic ? 'Immediate' : '1 hour (if SBP >220 or prior to thrombolysis)',
      targetBP: isHemorrhagic ? 'Systolic BP 130–180 mmHg' : 'Thrombolysis candidate: SBP <185/110; Non-thrombolysis: MAP -15% over 24h if SBP >220/120',
      firstLineTherapy: ['Labetalol IV', 'Nicardipine IV'],
      alternativeTherapy: ['Urapidil IV', 'Sodium Nitroprusside IV'],
      contraindicatedDrugs: ['Aggressive BP lowering in ischemic stroke without indication (worsens penumbral ischemia)']
    });
  }

  // 7. Malignant Hypertension with/without TMA or Acute Renal Failure
  if ((fundoscopy === 'grade3' || fundoscopy === 'grade4' || hasSchistocytes || acuteCreatinineElevation) && isSevereBP) {
    isEmergency = true;
    differentials.push({
      id: 'malignant_hypertension',
      name: 'Malignant Hypertension (with TMA or Acute Renal Impairment)',
      category: 'Microvascular Emergency',
      urgencyLevel: 'EMERGENCY',
      matchScore: fundoscopy === 'grade4' || (fundoscopy === 'grade3' && hasSchistocytes) ? 98 : 85,
      keyIndicators: [
        'Severe BP elevation (usually >200/120 mmHg)',
        'Advanced retinopathy (Flame hemorrhages, cotton wool spots, papilledema)',
        'Thrombotic Microangiopathy (TMA) or acute renal failure'
      ],
      description: 'Severe vascular injury with renin-angiotensin cascade activation and microvascular thrombosis.',
      timeToLowerBP: 'Several hours',
      targetBP: 'MAP reduction of 20% to 25% over 2 to 6 hours',
      firstLineTherapy: ['Labetalol IV', 'Nicardipine IV'],
      alternativeTherapy: ['Sodium Nitroprusside IV', 'Urapidil IV'],
      contraindicatedDrugs: ['Short-acting sublingual Nifedipine', 'Aggressive precipitous BP drop >50% MAP']
    });
  }

  // Default if no specific target organ emergency detected
  if (!isEmergency) {
    if (isSevereBP) {
      differentials.push({
        id: 'uncontrolled_htn',
        name: 'Severe Uncontrolled Hypertension (without Acute HMOD)',
        category: 'Non-Emergency / Outpatient',
        urgencyLevel: 'URGENCY',
        matchScore: 90,
        keyIndicators: [
          'Blood pressure >180/110 mmHg',
          'Absence of acute hypertension-mediated organ damage'
        ],
        description: 'Marked BP elevation without acute organ dysfunction. Does NOT require IV therapy or ED admission.',
        timeToLowerBP: '24 to 48 hours',
        targetBP: 'Gradual reduction to <140/90 mmHg over days',
        firstLineTherapy: ['Oral Captopril', 'Oral Labetalol', 'Oral Nifedipine retard'],
        alternativeTherapy: ['Restarting or adjusting current oral medications'],
        contraindicatedDrugs: ['Sublingual short-acting Nifedipine', 'Intravenous antihypertensives']
      });
    } else {
      differentials.push({
        id: 'normotensive_mild',
        name: 'Normal to Moderate Hypertension',
        category: 'Routine Care',
        urgencyLevel: 'UNCONTROLLED_HYPERTENSION',
        matchScore: 100,
        keyIndicators: ['BP <180/110 mmHg without acute symptoms'],
        description: 'Does not qualify for hypertensive emergency.',
        timeToLowerBP: 'Weeks',
        targetBP: '<130/80 mmHg',
        firstLineTherapy: ['Routine oral antihypertensives'],
        alternativeTherapy: ['Lifestyle optimization'],
        contraindicatedDrugs: []
      });
    }
  }

  // Recommended Diagnostic Studies
  const recommendedStudies = [
    { category: 'Laboratory Analysis', test: 'Hemoglobin & Platelet Count', rationale: 'Detect microangiopathic hemolytic anemia or thrombocytopenia in TMA', urgency: 'Immediate' },
    { category: 'Laboratory Analysis', test: 'Creatinine, Na, K, LDH, Haptoglobin', rationale: 'Assess acute kidney injury, electrolyte status, and intravascular hemolysis', urgency: 'Immediate' },
    { category: 'Laboratory Analysis', test: 'Quantitative Urinalysis (Protein & Sediment)', rationale: 'Check for proteinuria, RBC casts, or leukocyturia indicating acute renal damage', urgency: 'Immediate' },
    { category: 'Laboratory Analysis', test: 'Peripheral Blood Smear', rationale: 'Look for schistocytes (fragmented red blood cells) to confirm TMA', urgency: 'Immediate' },
    { category: 'Diagnostic Examination', test: '12-Lead ECG', rationale: 'Screen for cardiac ischemia, arrhythmias, or left ventricular hypertrophy', urgency: 'Immediate' },
    { category: 'Diagnostic Examination', test: 'Fundoscopy', rationale: 'Identify Grade III/IV hypertensive retinopathy (flame hemorrhages, papilledema)', urgency: 'Immediate' },
    { category: 'On Indication', test: 'Cardiac Troponin T/I & CK-MB', rationale: 'Indicated if chest pain, ECG changes, or cardiac ischemia suspected', urgency: 'Immediate' },
    { category: 'On Indication', test: 'Chest X-ray or POCUS Lung Ultrasound', rationale: 'Indicated for dyspnoea to evaluate pulmonary edema or widened mediastinum', urgency: 'Immediate' },
    { category: 'On Indication', test: 'Brain CT Scan or MRI (FLAIR)', rationale: 'Indicated for altered consciousness, seizures, or focal neurological deficits', urgency: 'Immediate' },
    { category: 'On Indication', test: 'CT Angiography Thorax/Abdomen', rationale: 'Indicated for tearing chest/back pain or limb BP disparity to rule out aortic dissection', urgency: 'Immediate' }
  ];

  // Primary Differential
  const primaryDiff = differentials[0];

  const treatmentPlan: TreatmentProtocol = {
    clinicalCondition: primaryDiff.name,
    timeline: primaryDiff.timeToLowerBP,
    targetBP: primaryDiff.targetBP,
    firstLineTreatment: primaryDiff.firstLineTherapy,
    alternativeTreatment: primaryDiff.alternativeTherapy,
    pearlsAndPrecautions: [
      `Avoid precipitous BP drop >25% in the first hour unless acute aortic dissection or pulmonary edema is present.`,
      `Avoid short-acting sublingual nifedipine due to rapid unmonitored BP drops leading to stroke/MI.`,
      `In pregnant patients, cumulative labetalol dose must not exceed 800 mg/24h to prevent fetal bradycardia.`
    ],
    followUpPlan: [
      'Frequent (at least monthly) specialized clinical visits until target BP is achieved.',
      'Protracted long-term follow-up until regression of HMOD (renal function, proteinuria, LV mass).',
      'Evaluation for secondary causes of hypertension (renal artery stenosis, parenchymal renal disease, endocrine causes).',
      'Counseling on medication adherence and dietary sodium restriction.'
    ]
  };

  return {
    isEmergency,
    differentials,
    recommendedStudies,
    treatmentPlan
  };
}
