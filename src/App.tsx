/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DecisionTreeContainer } from './components/DecisionTree/DecisionTreeContainer';
import { MedicationDirectory } from './components/MedicationDirectory/MedicationDirectory';
import { AIChatbot } from './components/AIChatbot/AIChatbot';
import { ResearchPortal } from './components/ResearchPortal/ResearchPortal';
import { PatientResearchRecord } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<'decision_tree' | 'medications' | 'ai_chat' | 'research'>('decision_tree');
  const [patients, setPatients] = useState<PatientResearchRecord[]>([]);

  // Fetch patient research records from Express backend
  const fetchPatients = async () => {
    try {
      const res = await fetch('/api/research/patients');
      if (res.ok) {
        const data = await res.json();
        setPatients(data.patients || []);
      }
    } catch (err) {
      console.error('Error fetching research patients:', err);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleAddPatientRecord = async (newPatient: Partial<PatientResearchRecord>) => {
    try {
      const res = await fetch('/api/research/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPatient)
      });
      if (res.ok) {
        fetchPatients();
      }
    } catch (err) {
      console.error('Error saving patient record:', err);
    }
  };

  const handleDeletePatientRecord = async (patientId: string) => {
    try {
      const res = await fetch(`/api/research/patients/${patientId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchPatients();
      }
    } catch (err) {
      console.error('Error deleting patient record:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans antialiased selection:bg-rose-500 selection:text-white pb-12">
      
      {/* Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        patientCount={patients.length}
      />

      {/* Main View Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'decision_tree' && (
          <DecisionTreeContainer
            onLogToResearch={(record) => {
              handleAddPatientRecord(record);
            }}
          />
        )}

        {activeTab === 'medications' && (
          <MedicationDirectory />
        )}

        {activeTab === 'ai_chat' && (
          <AIChatbot />
        )}

        {activeTab === 'research' && (
          <ResearchPortal
            patients={patients}
            onRefreshPatients={fetchPatients}
            onAddPatient={(record) => handleAddPatientRecord(record)}
            onDeletePatient={handleDeletePatientRecord}
          />
        )}
      </main>

    </div>
  );
}
