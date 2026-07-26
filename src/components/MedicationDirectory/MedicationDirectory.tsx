import React, { useState, useMemo } from 'react';
import { ESC_MEDICATIONS } from '../../data/escGuidelinesData';
import { MedicationMonograph } from '../../types';
import { Search, Pill, Clock, AlertTriangle, ShieldAlert, CheckCircle, Info, ChevronRight } from 'lucide-react';

export const MedicationDirectory: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedDrugModal, setSelectedDrugModal] = useState<MedicationMonograph | null>(null);

  const classesList = useMemo(() => {
    const set = new Set<string>();
    ESC_MEDICATIONS.forEach(m => set.add(m.class));
    return ['all', ...Array.from(set)];
  }, []);

  const filteredMedications = useMemo(() => {
    return ESC_MEDICATIONS.filter(med => {
      const matchesSearch = med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.class.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.indications.some(i => i.toLowerCase().includes(searchQuery.toLowerCase())) ||
        med.contraindications.some(c => c.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesClass = selectedClass === 'all' || med.class === selectedClass;

      return matchesSearch && matchesClass;
    });
  }, [searchQuery, selectedClass]);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center space-x-3 mb-2">
          <div className="bg-blue-600 p-2 rounded-lg text-white shadow-xs">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">
              Intravenous Antihypertensive Medication Directory
            </h2>
            <p className="text-xs text-slate-500">
              Complete pharmacological monographs based on ESC Guidelines (Table 4) including onset, duration, titration, contraindications & adverse reactions.
            </p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by drug name (e.g. Labetalol, Nitroprusside), indication, or contraindication..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            >
              <option value="all">All Drug Classes ({ESC_MEDICATIONS.length})</option>
              {classesList.filter(c => c !== 'all').map((cls, idx) => (
                <option key={idx} value={cls}>{cls}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Medication Monograph Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMedications.map((med) => (
          <div
            key={med.id}
            onClick={() => setSelectedDrugModal(med)}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-sm transition-all p-5 flex flex-col justify-between cursor-pointer group hover:border-blue-300"
          >
            <div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  {med.class}
                </span>
                <span className="text-slate-400 group-hover:text-blue-600 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>

              <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                {med.name}
              </h3>

              {/* Onset & Duration Badge */}
              <div className="flex items-center space-x-3 text-xs text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Onset: <strong className="text-slate-900">{med.onset}</strong></span>
                </div>
                <div className="h-3 w-px bg-slate-200" />
                <div>
                  <span>Duration: <strong className="text-slate-900">{med.duration}</strong></span>
                </div>
              </div>

              {/* Indications Bullet Preview */}
              <div className="mt-3">
                <span className="text-[11px] font-bold uppercase text-slate-400 tracking-wider block mb-1">
                  Primary Indications
                </span>
                <ul className="text-xs text-slate-700 space-y-1">
                  {med.indications.slice(0, 2).map((ind, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 mr-1.5 mt-0.5 shrink-0" />
                      <span className="line-clamp-1">{ind}</span>
                    </li>
                  ))}
                  {med.indications.length > 2 && (
                    <li className="text-[11px] text-slate-400 pl-5">
                      +{med.indications.length - 2} more indications...
                    </li>
                  )}
                </ul>
              </div>

              {/* Contraindications Warning */}
              <div className="mt-3 bg-amber-50/80 p-2.5 rounded-xl border border-amber-200/80">
                <span className="text-[11px] font-bold text-amber-900 flex items-center mb-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600 mr-1 shrink-0" />
                  Key Contraindication:
                </span>
                <p className="text-xs text-amber-800 line-clamp-1">
                  {med.contraindications[0] || 'None specified'}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-blue-600 group-hover:underline">View Dosage & Protocol</span>
              <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-mono font-bold text-slate-600">IV Route</span>
            </div>
          </div>
        ))}
      </div>

      {filteredMedications.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-500">
          <Pill className="w-10 h-10 mx-auto text-slate-300 mb-2" />
          <p className="font-semibold text-sm text-slate-700">No medications matched your search filters</p>
          <p className="text-xs text-slate-400 mt-1">Try clearing your search term or selecting 'All Drug Classes'.</p>
        </div>
      )}

      {/* DETAILED MONOGRAPH MODAL */}
      {selectedDrugModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl relative animate-scaleUp">
            
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-rose-600 uppercase tracking-wider bg-rose-50 px-2.5 py-1 rounded">
                  {selectedDrugModal.class}
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  {selectedDrugModal.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDrugModal(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg bg-slate-100 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              
              {/* Pharmacokinetics Row */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Onset of Action</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedDrugModal.onset}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Duration of Action</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedDrugModal.duration}</span>
                </div>
              </div>

              {/* Dosage & Titration */}
              <div className="space-y-2">
                <div>
                  <span className="font-bold text-slate-900 uppercase text-[11px] tracking-wide block text-rose-600">
                    Initial Bolus Dose:
                  </span>
                  <p className="p-2.5 bg-rose-50/50 rounded-xl border border-rose-100 font-medium text-slate-800">
                    {selectedDrugModal.dosage}
                  </p>
                </div>

                <div>
                  <span className="font-bold text-slate-900 uppercase text-[11px] tracking-wide block text-slate-700">
                    Continuous Infusion Titration:
                  </span>
                  <p className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 font-medium text-slate-800">
                    {selectedDrugModal.continuousInfusion}
                  </p>
                </div>
              </div>

              {/* Indications */}
              <div>
                <span className="font-bold text-slate-900 uppercase text-[11px] tracking-wide block mb-1">
                  Clinical Indications:
                </span>
                <ul className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {selectedDrugModal.indications.map((ind, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 mr-2 mt-0.5 shrink-0" />
                      <span className="text-slate-800">{ind}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contraindications */}
              <div>
                <span className="font-bold text-amber-900 uppercase text-[11px] tracking-wide block mb-1">
                  Contraindications & Warnings:
                </span>
                <ul className="space-y-1 bg-amber-50/80 p-3 rounded-xl border border-amber-200/80 text-amber-900">
                  {selectedDrugModal.contraindications.map((contra, idx) => (
                    <li key={idx} className="flex items-start">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600 mr-2 mt-0.5 shrink-0" />
                      <span>{contra}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Adverse Effects */}
              <div>
                <span className="font-bold text-slate-900 uppercase text-[11px] tracking-wide block mb-1">
                  Adverse Effects:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDrugModal.adverseEffects.map((ae, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-700 font-medium px-2.5 py-1 rounded-lg border border-slate-200">
                      {ae}
                    </span>
                  ))}
                </div>
              </div>

              {/* Clinical Pearl Note */}
              <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 text-indigo-900 flex items-start space-x-2">
                <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[11px] uppercase block">Clinical Guideline Pearl:</span>
                  <p className="text-indigo-950 mt-0.5">{selectedDrugModal.clinicalNotes}</p>
                </div>
              </div>

            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 text-right">
              <button
                onClick={() => setSelectedDrugModal(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs py-2 px-5 rounded-xl"
              >
                Close Monograph
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
