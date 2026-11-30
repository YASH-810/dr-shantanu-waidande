"use client";

import React, { useState, useEffect } from 'react';
import { getLocalDB, saveLocalDB, generateId } from '@/lib/db';
import { 
  Users, 
  Calendar, 
  IndianRupee, 
  Clock, 
  Plus, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  ChevronRight, 
  UserCheck, 
  Activity,
  Copy,
  Phone
} from 'lucide-react';

export default function OverviewDashboard() {
  const [db, setDb] = useState({ patients: [], sessions: [], income: [], receipts: [] });
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [activeTab, setActiveTab] = useState('sessions');
  
  // Modals
  const [logSessionModal, setLogSessionModal] = useState(false);
  const [addIncomeModal, setAddIncomeModal] = useState(false);
  const [toast, setToast] = useState(null);

  // New Session Form State
  const [sessionForm, setSessionForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    type: 'Direct',
    treatment: ''
  });

  // New Income Form State
  const [incomeForm, setIncomeForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    amount: '',
    mode: 'Online',
    status: 'Completed',
    note: ''
  });

  useEffect(() => {
    const loadData = () => {
      const data = getLocalDB();
      setDb(data);
      if (data.patients && data.patients.length > 0 && !selectedPatientId) {
        setSelectedPatientId(data.patients[0].id);
      }
    };
    loadData();
    window.addEventListener('local-db-updated', loadData);
    return () => window.removeEventListener('local-db-updated', loadData);
  }, []);

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const selectedPatient = db.patients.find(p => p.id === selectedPatientId);

  // Metrics
  const totalPatients = db.patients.length;
  const totalSessions = db.sessions.length;
  const totalRevenue = db.income.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const unbilledSessionsCount = db.sessions.filter(s => s.status === 'Unbilled').length;

  // Selected Patient Data
  const patientSessions = db.sessions.filter(s => s.patientId === selectedPatientId);
  const patientUnbilledSessions = patientSessions.filter(s => s.status === 'Unbilled');
  const patientIncome = db.income.filter(i => i.patientId === selectedPatientId);

  // Quick Log Session
  const handleLogSession = (e) => {
    e.preventDefault();
    if (!selectedPatientId || !sessionForm.treatment) {
      triggerToast('Please select patient and treatment details', 'error');
      return;
    }
    const newSession = {
      id: generateId('s'),
      patientId: selectedPatientId,
      date: sessionForm.date,
      type: sessionForm.type,
      treatment: sessionForm.treatment,
      status: 'Unbilled',
      createdAt: new Date().toISOString()
    };

    const updatedDb = { ...db, sessions: [newSession, ...db.sessions] };
    setDb(updatedDb);
    saveLocalDB(updatedDb);
    setLogSessionModal(false);
    setSessionForm({ date: new Date().toISOString().slice(0, 10), type: 'Direct', treatment: '' });
    triggerToast('Session logged successfully!');
  };

  // Quick Add Income
  const handleAddIncome = (e) => {
    e.preventDefault();
    if (!selectedPatientId || !incomeForm.amount) {
      triggerToast('Please enter income amount', 'error');
      return;
    }

    const newIncome = {
      id: generateId('i'),
      patientId: selectedPatientId,
      date: incomeForm.date,
      receiptNo: `RCPT-${incomeForm.date.replace(/-/g,'')}-${Math.floor(100 + Math.random() * 900)}`,
      serialNo: `SR-${Math.floor(1000 + Math.random() * 9000)}`,
      amount: parseFloat(incomeForm.amount) || 0,
      units: 'Session Payment',
      mode: incomeForm.mode,
      status: incomeForm.status,
      type: 'Direct',
      note: incomeForm.note || 'Direct payment',
      sessionIds: [],
      createdAt: new Date().toISOString()
    };

    const updatedDb = { ...db, income: [newIncome, ...db.income] };
    setDb(updatedDb);
    saveLocalDB(updatedDb);
    setAddIncomeModal(false);
    setIncomeForm({ date: new Date().toISOString().slice(0, 10), amount: '', mode: 'Online', status: 'Completed', note: '' });
    triggerToast('Income record added!');
  };

  // Copy Unbilled Sessions text
  const handleCopyUnbilledText = () => {
    if (!selectedPatient || patientUnbilledSessions.length === 0) {
      triggerToast('No unbilled sessions to copy', 'error');
      return;
    }
    let text = `PhysioClinic Statement for ${selectedPatient.name}\nDoctor: Dr. Shantanu Waidande (PT) (+91 89563 29706)\nCase No: ${selectedPatient.caseNo}\nUnbilled Sessions (${patientUnbilledSessions.length}):\n`;
    patientUnbilledSessions.forEach((s, idx) => {
      text += `${idx + 1}. Date: ${s.date} | Treatment: ${s.treatment}\n`;
    });
    text += `\nPlease clear payment at your earliest convenience. Thank you!`;
    navigator.clipboard.writeText(text);
    triggerToast('Unbilled sessions text copied to clipboard!');
  };

  return (
    <div className="space-y-5">
      
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg border text-xs font-medium flex items-center gap-2 ${
          toast.type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-foreground text-surface border-border'
        }`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          {toast.message}
        </div>
      )}

      {/* Stat Cards — text-only, no icon squares */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-surface p-4 rounded-xl border border-border">
          <p className="text-xs font-medium text-muted">Patients</p>
          <p className="text-2xl font-serif text-foreground mt-1 tabular-nums">{totalPatients}</p>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-border">
          <p className="text-xs font-medium text-muted">Sessions</p>
          <p className="text-2xl font-serif text-foreground mt-1 tabular-nums">{totalSessions}</p>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-border">
          <p className="text-xs font-medium text-muted">Revenue</p>
          <p className="text-2xl font-serif text-primary mt-1 tabular-nums">₹{totalRevenue.toLocaleString('en-IN')}</p>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-border">
          <p className="text-xs font-medium text-muted">Unbilled</p>
          <p className="text-2xl font-serif text-amber-700 mt-1 tabular-nums">{unbilledSessionsCount}</p>
        </div>
      </div>

      {/* Main Layout: Patient Selector + Workspace */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Left: Patient List (scrollable, no dropdown) */}
        <div className="bg-surface p-4 rounded-xl border border-border space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-foreground flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-primary" strokeWidth={1.5} /> Focus patient
            </h2>
            <span className="text-xs text-muted tabular-nums">{db.patients.length} total</span>
          </div>

          <div className="space-y-1 max-h-[380px] overflow-y-auto">
            {db.patients.map((p) => {
              const isSelected = p.id === selectedPatientId;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPatientId(p.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors duration-150 border flex items-center justify-between ${
                    isSelected
                      ? 'bg-primary/8 border-primary/20 text-foreground font-medium'
                      : 'bg-transparent hover:bg-raised/60 border-transparent text-secondary'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-foreground truncate">{p.name}</div>
                    <div className="text-xs text-muted truncate tabular-nums">{p.caseNo} · {p.condition}</div>
                  </div>
                  <ChevronRight className={`w-4 h-4 shrink-0 ${isSelected ? 'text-primary' : 'text-muted'}`} strokeWidth={1.5} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Focused Patient Workspace */}
        <div className="md:col-span-2 space-y-5">
          {selectedPatient ? (
            <>
              {/* Patient Info */}
              <div className="bg-surface p-5 rounded-xl border border-border space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-normal text-foreground font-serif">{selectedPatient.name}</h3>
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                        selectedPatient.status === 'Active' ? 'bg-primary/10 text-primary' : 'bg-raised text-secondary'
                      }`}>
                        {selectedPatient.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-0.5">Case no: <span className="font-mono font-medium text-secondary tabular-nums">{selectedPatient.caseNo}</span></p>
                  </div>

                  <button
                    onClick={handleCopyUnbilledText}
                    className="h-8 px-3 bg-raised hover:bg-border text-foreground border border-border text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors duration-150"
                    title="Copy list of unbilled sessions to send to patient"
                  >
                    <Copy className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
                    Copy unbilled
                  </button>
                </div>

                {/* Profile Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-background p-2.5 rounded-lg border border-border">
                    <span className="text-muted block text-xs">Age / Gender</span>
                    <span className="font-medium text-foreground tabular-nums">{selectedPatient.age} yrs / {selectedPatient.gender === 'F' ? 'Female' : 'Male'}</span>
                  </div>
                  <div className="bg-background p-2.5 rounded-lg border border-border">
                    <span className="text-muted block text-xs">Referred by</span>
                    <span className="font-medium text-foreground">{selectedPatient.referredBy || 'Direct'}</span>
                  </div>
                  <div className="bg-background p-2.5 rounded-lg border border-border">
                    <span className="text-muted block text-xs">Start date</span>
                    <span className="font-medium text-foreground font-mono tabular-nums">{selectedPatient.startDate || '-'}</span>
                  </div>
                  <div className="bg-background p-2.5 rounded-lg border border-border">
                    <span className="text-muted block text-xs">Mobile</span>
                    <span className="font-medium text-foreground flex items-center gap-1 font-mono tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-muted" strokeWidth={1.5} />
                      {selectedPatient.mobile || '-'}
                    </span>
                  </div>
                </div>

                {/* Condition */}
                <div className="bg-primary/5 p-3.5 rounded-lg border border-primary/15 text-xs space-y-1">
                  <div className="font-medium text-foreground flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-primary" strokeWidth={1.5} />
                    Condition: {selectedPatient.condition}
                  </div>
                  <p className="text-secondary leading-relaxed">
                    <span className="font-medium text-foreground">History: </span>
                    {selectedPatient.history || 'No detailed clinical history recorded yet.'}
                  </p>
                </div>
              </div>

              {/* Sessions & Income Tabs */}
              <div className="bg-surface rounded-xl border border-border overflow-hidden">
                <div className="flex border-b border-border bg-background px-4 pt-3">
                  <button
                    onClick={() => setActiveTab('sessions')}
                    className={`px-4 py-2.5 font-medium text-xs transition-colors duration-150 border-b-2 tabular-nums ${
                      activeTab === 'sessions'
                        ? 'border-primary text-primary bg-surface'
                        : 'border-transparent text-muted hover:text-foreground'
                    }`}
                  >
                    Sessions ({patientSessions.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('income')}
                    className={`px-4 py-2.5 font-medium text-xs transition-colors duration-150 border-b-2 tabular-nums ${
                      activeTab === 'income'
                        ? 'border-primary text-primary bg-surface'
                        : 'border-transparent text-muted hover:text-foreground'
                    }`}
                  >
                    Income ({patientIncome.length})
                  </button>
                </div>

                {/* Tab: Sessions */}
                {activeTab === 'sessions' && (
                  <div className="p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-medium text-secondary">All sessions</h4>
                      <button
                        onClick={() => setLogSessionModal(true)}
                        className="h-8 px-3 bg-primary hover:bg-primary-hover text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors duration-150"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.5} /> Log session
                      </button>
                    </div>

                    {patientSessions.length === 0 ? (
                      <div className="text-center py-8 text-muted text-xs">
                        No sessions recorded for this patient yet.
                      </div>
                    ) : (
                      <>
                        {/* Desktop table */}
                        <div className="hidden sm:block overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-border text-muted font-medium">
                                <th className="py-2.5 px-2">Date</th>
                                <th className="py-2.5 px-2">Type</th>
                                <th className="py-2.5 px-2">Treatment</th>
                                <th className="py-2.5 px-2">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {patientSessions.map((s) => (
                                <tr key={s.id} className="hover:bg-background/60 transition-colors duration-150">
                                  <td className="py-2.5 px-2 font-mono text-secondary tabular-nums">{s.date}</td>
                                  <td className="py-2.5 px-2">
                                    <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                                      s.type === 'Hospital' ? 'bg-raised text-secondary' : 'bg-primary/10 text-primary'
                                    }`}>
                                      {s.type}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-2 font-medium text-foreground">{s.treatment}</td>
                                  <td className="py-2.5 px-2">
                                    <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                                      s.status === 'Billed' ? 'bg-primary/10 text-primary' : 'bg-amber-50 text-amber-800'
                                    }`}>
                                      {s.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Mobile cards */}
                        <div className="sm:hidden space-y-2">
                          {patientSessions.map((s) => (
                            <div key={s.id} className="p-3 bg-background rounded-lg border border-border text-xs space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-secondary tabular-nums">{s.date}</span>
                                <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                                  s.status === 'Billed' ? 'bg-primary/10 text-primary' : 'bg-amber-50 text-amber-800'
                                }`}>
                                  {s.status}
                                </span>
                              </div>
                              <p className="font-medium text-foreground">{s.treatment}</p>
                              <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${
                                s.type === 'Hospital' ? 'bg-raised text-secondary' : 'bg-primary/10 text-primary'
                              }`}>
                                {s.type}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Unbilled subsection */}
                    <div className="pt-4 border-t border-border">
                      <h4 className="text-xs font-medium text-amber-700 mb-2">Unbilled sessions</h4>
                      {patientUnbilledSessions.length === 0 ? (
                        <p className="text-xs text-muted">No pending unbilled sessions.</p>
                      ) : (
                        <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-3 space-y-2">
                          {patientUnbilledSessions.map((us) => (
                            <div key={us.id} className="flex items-center justify-between text-xs py-1 border-b border-amber-200/60 last:border-0">
                              <div>
                                <span className="font-mono text-secondary mr-2 tabular-nums">{us.date}</span>
                                <span className="font-medium text-foreground">{us.treatment}</span>
                              </div>
                              <span className="text-xs font-medium text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md">Unbilled</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Tab: Income */}
                {activeTab === 'income' && (
                  <div className="p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-medium text-secondary">Income records</h4>
                      <button
                        onClick={() => setAddIncomeModal(true)}
                        className="h-8 px-3 bg-primary hover:bg-primary-hover text-white text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors duration-150"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.5} /> Add income
                      </button>
                    </div>

                    {patientIncome.length === 0 ? (
                      <div className="text-center py-8 text-muted text-xs">
                        No financial records found for this patient.
                      </div>
                    ) : (
                      <>
                        {/* Desktop table */}
                        <div className="hidden sm:block overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-border text-muted font-medium">
                                <th className="py-2.5 px-2">Date</th>
                                <th className="py-2.5 px-2">Receipt no</th>
                                <th className="py-2.5 px-2">Amount</th>
                                <th className="py-2.5 px-2">Mode</th>
                                <th className="py-2.5 px-2">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {patientIncome.map((inc) => (
                                <tr key={inc.id} className="hover:bg-background/60 transition-colors duration-150">
                                  <td className="py-2.5 px-2 font-mono text-secondary tabular-nums">{inc.date}</td>
                                  <td className="py-2.5 px-2 font-mono text-xs text-primary tabular-nums">{inc.receiptNo}</td>
                                  <td className="py-2.5 px-2 font-medium text-foreground tabular-nums">₹{inc.amount}</td>
                                  <td className="py-2.5 px-2 text-secondary">{inc.mode}</td>
                                  <td className="py-2.5 px-2">
                                    <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                                      inc.status === 'Completed' ? 'bg-primary/10 text-primary' : 'bg-amber-50 text-amber-800'
                                    }`}>
                                      {inc.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Mobile cards */}
                        <div className="sm:hidden space-y-2">
                          {patientIncome.map((inc) => (
                            <div key={inc.id} className="p-3 bg-background rounded-lg border border-border text-xs space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-secondary tabular-nums">{inc.date}</span>
                                <span className="font-medium text-foreground tabular-nums">₹{inc.amount}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-muted text-xs tabular-nums">{inc.receiptNo}</span>
                                <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${
                                  inc.status === 'Completed' ? 'bg-primary/10 text-primary' : 'bg-amber-50 text-amber-800'
                                }`}>
                                  {inc.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="bg-surface p-12 rounded-xl border border-border text-center text-muted space-y-2">
              <UserCheck className="w-8 h-8 text-muted mx-auto" strokeWidth={1.5} />
              <p className="text-sm font-medium text-secondary">Select a patient to view history and log sessions.</p>
            </div>
          )}
        </div>

      </div>

      {/* Modal: Log Session */}
      {logSessionModal && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-md rounded-xl p-5 space-y-4 border border-border">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="text-base font-medium text-foreground">Log treatment session</h3>
              <button onClick={() => setLogSessionModal(false)} className="text-muted hover:text-foreground transition-colors duration-150">
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleLogSession} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-secondary mb-1">Session date</label>
                <input
                  type="date"
                  value={sessionForm.date}
                  onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-secondary mb-1">Session type</label>
                <select
                  value={sessionForm.type}
                  onChange={(e) => setSessionForm({ ...sessionForm, type: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                >
                  <option value="Direct">Direct Clinic Patient</option>
                  <option value="Hospital">Hospital Patient</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-secondary mb-1">Treatment details</label>
                <textarea
                  rows="3"
                  placeholder="e.g. IFT 20 min + Ultrasound + Lumbar mobilization"
                  value={sessionForm.treatment}
                  onChange={(e) => setSessionForm({ ...sessionForm, treatment: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setLogSessionModal(false)}
                  className="w-1/2 h-9 bg-raised hover:bg-border border border-border font-medium text-foreground rounded-lg transition-colors duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 h-9 bg-primary hover:bg-primary-hover font-medium text-white rounded-lg transition-colors duration-150"
                >
                  Save session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Income */}
      {addIncomeModal && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-md rounded-xl p-5 space-y-4 border border-border">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="text-base font-medium text-foreground">Record income payment</h3>
              <button onClick={() => setAddIncomeModal(false)} className="text-muted hover:text-foreground transition-colors duration-150">
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={handleAddIncome} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-secondary mb-1">Payment date</label>
                <input
                  type="date"
                  value={incomeForm.date}
                  onChange={(e) => setIncomeForm({ ...incomeForm, date: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-secondary mb-1">Amount (₹)</label>
                <input
                  type="number"
                  placeholder="600"
                  value={incomeForm.amount}
                  onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground font-medium tabular-nums focus:outline-none focus:border-primary"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-secondary mb-1">Payment mode</label>
                  <select
                    value={incomeForm.mode}
                    onChange={(e) => setIncomeForm({ ...incomeForm, mode: e.target.value })}
                    className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="Online">Online / GPay</option>
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-secondary mb-1">Status</label>
                  <select
                    value={incomeForm.status}
                    onChange={(e) => setIncomeForm({ ...incomeForm, status: e.target.value })}
                    className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-secondary mb-1">Payment note</label>
                <input
                  type="text"
                  placeholder="Package of 5 sessions"
                  value={incomeForm.note}
                  onChange={(e) => setIncomeForm({ ...incomeForm, note: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddIncomeModal(false)}
                  className="w-1/2 h-9 bg-raised hover:bg-border border border-border font-medium text-foreground rounded-lg transition-colors duration-150"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 h-9 bg-primary hover:bg-primary-hover font-medium text-white rounded-lg transition-colors duration-150"
                >
                  Record payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
