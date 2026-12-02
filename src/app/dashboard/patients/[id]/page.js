"use client";

import React, { useState, useEffect } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getLocalDB, saveLocalDB, generateId } from '@/lib/db';
import { SkeletonPatientDetail } from '@/components/SkeletonLoader';
import {
  ArrowLeft, User, Activity, CalendarCheck, TrendingUp,
  PlusCircle, Trash2, CheckCircle2, Receipt, X, ChevronLeft, ChevronRight, Edit3
} from 'lucide-react';

export default function PatientDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const basePath = pathname?.startsWith('/demo') ? '/demo' : '/dashboard';
  const patientId = params?.id;

  const [patient, setPatient] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [toast, setToast] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [editingSessionId, setEditingSessionId] = useState(null);

  const [patientForm, setPatientForm] = useState({
    caseNo: '', name: '', age: '', gender: 'M', condition: '', history: '',
    startDate: '', status: 'Active', mobile: '', address: ''
  });

  const [sessionForm, setSessionForm] = useState({
    date: new Date().toISOString().slice(0, 10), type: 'Direct',
    treatment: '', progressNotes: '', status: 'Unbilled'
  });

  useEffect(() => {
    const loadData = () => {
      const db = getLocalDB();
      const p = (db.patients || []).find(x => x.id === patientId);
      if (p) {
        setPatient(p);
        setPatientForm({
          caseNo: p.caseNo || '', name: p.name || '', age: p.age || '',
          gender: p.gender || 'M', condition: p.condition || '', history: p.history || '',
          startDate: p.startDate || new Date().toISOString().slice(0, 10),
          status: p.status || 'Active', mobile: p.mobile || '', address: p.address || ''
        });
      }
      setSessions((db.sessions || []).filter(s => s.patientId === patientId));
    };
    loadData();
    if (typeof window !== 'undefined') {
      window.addEventListener('local-db-updated', loadData);
      return () => window.removeEventListener('local-db-updated', loadData);
    }
  }, [patientId]);

  const triggerToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const handleUpdatePatient = (e) => {
    e.preventDefault();
    if (!patientForm.name) return;
    const db = getLocalDB();
    const updatedPatients = (db.patients || []).map(p => p.id === patientId ? { ...p, ...patientForm } : p);
    saveLocalDB({ ...db, patients: updatedPatients });
    setPatient({ ...patient, ...patientForm });
    setEditModalOpen(false);
    triggerToast('Patient details updated successfully');
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('local-db-updated'));
  };

  const handleOpenNewSession = () => {
    setEditingSessionId(null);
    setSessionForm({ date: new Date().toISOString().slice(0, 10), type: 'Direct', treatment: '', progressNotes: '', status: 'Unbilled' });
    setSessionModalOpen(true);
  };

  const handleOpenEditSession = (session) => {
    setEditingSessionId(session.id);
    setSessionForm({
      date: session.date || new Date().toISOString().slice(0, 10),
      type: session.type || 'Direct',
      treatment: session.treatment || '',
      progressNotes: session.progressNotes || '',
      status: session.status || 'Unbilled'
    });
    setSelectedSession(null);
    setSessionModalOpen(true);
  };

  const handleSaveSession = (e, shouldCreateBill = false) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!sessionForm.treatment) return;
    const db = getLocalDB();
    let updatedSessions;
    if (editingSessionId) {
      updatedSessions = (db.sessions || []).map(s =>
        s.id === editingSessionId
          ? { ...s, date: sessionForm.date, treatment: sessionForm.treatment, progressNotes: sessionForm.progressNotes }
          : s
      );
      triggerToast('Rehabilitation session updated');
    } else {
      const newSession = {
        id: generateId('s'), patientId, date: sessionForm.date,
        treatment: sessionForm.treatment, progressNotes: sessionForm.progressNotes,
        status: 'Unbilled', createdAt: new Date().toISOString()
      };
      updatedSessions = [newSession, ...(db.sessions || [])];
      triggerToast('Rehabilitation session logged');
    }
    saveLocalDB({ ...db, sessions: updatedSessions });
    setSessions(updatedSessions.filter(s => s.patientId === patientId));
    setSessionModalOpen(false);
    setEditingSessionId(null);
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('local-db-updated'));
    if (shouldCreateBill) router.push(`${basePath}/receipts/create?patientId=${patientId}&treatment=${encodeURIComponent(sessionForm.treatment)}`);
    setSessionForm({ date: new Date().toISOString().slice(0, 10), type: 'Direct', treatment: '', progressNotes: '', status: 'Unbilled' });
  };

  const handleToggleStatus = () => {
    if (!patient) return;
    const nextStatus = patient.status === 'Active' ? 'Completed' : 'Active';
    const db = getLocalDB();
    const updatedPatients = (db.patients || []).map(p =>
      p.id === patientId ? { ...p, status: nextStatus } : p
    );
    saveLocalDB({ ...db, patients: updatedPatients });
    setPatient(prev => ({ ...prev, status: nextStatus }));
    setPatientForm(prev => ({ ...prev, status: nextStatus }));
    triggerToast(`Marked as ${nextStatus}`);
  };

  const handleDeleteSession = (sessionId) => {
    if (!confirm('Delete this session log?')) return;
    const db = getLocalDB();
    const updated = (db.sessions || []).filter(s => s.id !== sessionId);
    saveLocalDB({ ...db, sessions: updated });
    setSessions(updated.filter(s => s.patientId === patientId));
    triggerToast('Session log deleted');
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('local-db-updated'));
  };

  // Skeleton loading state
  if (!patient) {
    return (
      <div className="space-y-6">
        <SkeletonPatientDetail />
        <div className="text-center pt-4">
          <Link href={`${basePath}/patients`} className="text-xs text-primary font-medium hover:underline inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Return to patient directory
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 bg-foreground text-surface border border-border rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} /> {toast}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

        {/* Left: Patient Info */}
        <div className="lg:col-span-4 bg-surface p-5 rounded-xl border border-border space-y-4 text-xs">

          <div className="flex items-center justify-between border-b border-border pb-3 gap-2">
            <h3 className="font-medium text-foreground text-sm flex items-center gap-1.5">
              <User className="w-4 h-4 text-primary" strokeWidth={1.5} /> Patient overview
            </h3>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                role="switch"
                aria-checked={patient.status === 'Active'}
                onClick={handleToggleStatus}
                className="inline-flex items-center gap-1.5 cursor-pointer focus:outline-none"
                title="Toggle Active / Completed"
              >
                <span
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150 ${
                    patient.status === 'Active' ? 'bg-primary' : 'bg-border'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform duration-150 ${
                      patient.status === 'Active' ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </span>
                <span className={`text-xs font-medium ${patient.status === 'Active' ? 'text-primary' : 'text-muted'}`}>
                  {patient.status}
                </span>
              </button>
              <button onClick={() => setEditModalOpen(true)} className="text-primary font-medium hover:underline text-xs">Edit</button>
            </div>
          </div>

          <div className="space-y-3 text-secondary">
            <div>
              <span className="text-xs font-medium text-muted block">Condition / Diagnosis</span>
              <p className="font-normal text-foreground text-base mt-0.5 font-serif">{patient.condition}</p>
            </div>

            <div className="pt-2 border-t border-border">
              <span className="text-xs font-medium text-muted block">Age & gender</span>
              <p className="font-medium text-foreground tabular-nums">{patient.age} yrs / {patient.gender === 'M' ? 'Male' : patient.gender === 'F' ? 'Female' : 'Other'}</p>
            </div>

            <div className="pt-2 border-t border-border">
              <span className="text-xs font-medium text-muted block">Mobile</span>
              <p className="font-mono font-medium text-foreground tabular-nums">{patient.mobile || '-'}</p>
            </div>

            <div className="pt-2 border-t border-border">
              <span className="text-xs font-medium text-muted block">Address</span>
              <p className="font-medium text-secondary">{patient.address || '-'}</p>
            </div>

            <div className="pt-2 border-t border-border">
              <span className="text-xs font-medium text-muted block">Clinical history</span>
              <p className="text-secondary leading-relaxed bg-background p-3 rounded-lg border border-border mt-1">
                {patient.history || 'No medical history details logged.'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Rehabilitation Timeline */}
        <div className="lg:col-span-8 bg-surface p-5 rounded-xl border border-border space-y-4">

          <div className="flex items-center justify-between border-b border-border pb-3 gap-2">
            <div className="min-w-0">
              <h3 className="font-medium text-foreground text-sm flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-primary shrink-0" strokeWidth={1.5} />
                <span>Rehabilitation progression</span>
              </h3>
              <p className="text-xs text-muted">Daily sessions, modalities, and recovery notes</p>
            </div>
            <button onClick={handleOpenNewSession}
              className="h-8 px-3 bg-primary hover:bg-primary-hover text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors duration-150 shrink-0">
              <PlusCircle className="w-3.5 h-3.5" strokeWidth={1.5} /> Log session
            </button>
          </div>

          {sessions.length === 0 ? (
            <div className="p-12 text-center bg-background rounded-xl border border-dashed border-border space-y-3">
              <Activity className="w-8 h-8 text-muted mx-auto" strokeWidth={1.5} />
              <p className="text-secondary text-xs font-medium">No sessions logged for {patient.name} yet.</p>
              <button onClick={handleOpenNewSession} className="h-9 px-4 bg-primary hover:bg-primary-hover text-white text-xs font-medium rounded-lg transition-colors duration-150">
                Log first session
              </button>
            </div>
          ) : (
            <>
              {(() => {
                const totalPages = Math.ceil(sessions.length / pageSize) || 1;
                const startIndex = (currentPage - 1) * pageSize;
                const paginatedSessions = sessions.slice(startIndex, startIndex + pageSize);

                return (
                  <div className="space-y-3">
                    <div className="border border-border rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm border-collapse">
                          <thead>
                            <tr className="bg-background border-b border-border text-muted text-xs font-medium">
                              <th className="py-3 px-4 whitespace-nowrap">Date</th>
                              <th className="py-3 px-4">Treatment &amp; modalities</th>
                              <th className="py-3 px-4 w-10"></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {paginatedSessions.map((s) => (
                              <tr
                                key={s.id}
                                onClick={() => setSelectedSession(s)}
                                className="hover:bg-background/60 cursor-pointer transition-colors duration-150 group"
                              >
                                <td className="py-3.5 px-4 font-mono text-xs font-medium text-secondary tabular-nums whitespace-nowrap">
                                  {s.date}
                                </td>
                                <td className="py-3.5 px-4 font-medium text-foreground group-hover:text-primary transition-colors duration-150">
                                  {s.treatment}
                                </td>
                                <td className="py-3.5 px-4 text-right">
                                  <ChevronRight className="w-4 h-4 text-muted group-hover:text-primary inline-block transition-colors duration-150" strokeWidth={1.5} />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-border text-xs bg-background p-3 rounded-xl">
                      <div className="flex items-center gap-2 text-secondary">
                        <span>Per page:</span>
                        <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                          className="h-8 px-2 bg-surface border border-border rounded-lg text-foreground font-medium focus:outline-none tabular-nums">
                          <option value={5}>5</option><option value={10}>10</option><option value={20}>20</option>
                        </select>
                        <span className="text-muted tabular-nums">
                          Showing <span className="font-medium text-foreground">{startIndex + 1}</span>–<span className="font-medium text-foreground">{Math.min(startIndex + pageSize, sessions.length)}</span> of <span className="font-medium text-foreground">{sessions.length}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          className="h-8 px-2.5 bg-surface border border-border rounded-lg text-secondary font-medium disabled:opacity-40 hover:bg-raised transition-colors duration-150 inline-flex items-center gap-1 text-xs">
                          <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Prev
                        </button>
                        <span className="h-8 px-3 font-medium text-foreground bg-surface border border-border rounded-lg text-xs inline-flex items-center tabular-nums">Page {currentPage} of {totalPages}</span>
                        <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          className="h-8 px-2.5 bg-surface border border-border rounded-lg text-secondary font-medium disabled:opacity-40 hover:bg-raised transition-colors duration-150 inline-flex items-center gap-1 text-xs">
                          Next <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </>
          )}
        </div>
      </div>

      {/* Log Session Modal */}
      {sessionModalOpen && (
        <div className="fixed inset-0 z-[60] bg-foreground/50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-lg rounded-xl p-6 space-y-4 max-h-[90vh] overflow-y-auto border border-border">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <CalendarCheck className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-base font-medium text-foreground">{editingSessionId ? 'Edit rehab session' : 'Log rehab session'}</h3>
                  <p className="text-xs text-muted">Patient: <span className="font-medium text-foreground">{patient.name}</span> ({patient.caseNo})</p>
                </div>
              </div>
              <button onClick={() => setSessionModalOpen(false)} className="p-1 rounded-lg text-muted hover:text-foreground hover:bg-raised transition-colors duration-150">
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleSaveSession} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-secondary mb-1">Session date *</label>
                <input type="date" value={sessionForm.date} onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary" required />
              </div>
              <div>
                <label className="block font-medium text-secondary mb-1">Treatment & modalities *</label>
                <input type="text" placeholder="e.g. IFT 20 mins + Ultrasound + Core exercises" value={sessionForm.treatment}
                  onChange={(e) => setSessionForm({ ...sessionForm, treatment: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground font-medium focus:outline-none focus:border-primary" required />
              </div>
              <div>
                <label className="block font-medium text-secondary mb-1">Rehabilitation notes</label>
                <textarea rows="3" placeholder="e.g. Pain decreased to VAS 4/10. Knee flexion improved by 15 degrees..."
                  value={sessionForm.progressNotes} onChange={(e) => setSessionForm({ ...sessionForm, progressNotes: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary" />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button type="button" onClick={() => setSessionModalOpen(false)} className="sm:w-1/3 h-9 bg-raised hover:bg-border border border-border font-medium text-foreground rounded-lg transition-colors duration-150">Cancel</button>
                <button type="submit" onClick={(e) => handleSaveSession(e, false)} className="sm:w-1/3 h-9 bg-primary hover:bg-primary-hover font-medium text-white rounded-lg transition-colors duration-150">Save log</button>
                <button type="button" onClick={(e) => handleSaveSession(e, true)} className="sm:w-1/3 h-9 bg-raised hover:bg-border border border-border font-medium text-foreground rounded-lg inline-flex items-center justify-center gap-1 transition-colors duration-150">
                  <Receipt className="w-4 h-4" strokeWidth={1.5} /> Save & bill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Session Detail Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setSelectedSession(null)}>
          <div className="bg-surface w-full max-w-lg rounded-xl p-5 space-y-4 border border-border" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-medium text-foreground">Session details</h3>
                <p className="text-xs font-mono text-muted tabular-nums mt-0.5">{selectedSession.date}</p>
              </div>
              <button onClick={() => setSelectedSession(null)} className="text-muted hover:text-foreground transition-colors duration-150" aria-label="Close">
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-medium text-muted block">Treatment &amp; modalities</span>
                <p className="font-medium text-foreground text-sm mt-1">{selectedSession.treatment}</p>
              </div>

              <div className="pt-2 border-t border-border">
                <span className="font-medium text-muted block">Rehabilitation notes</span>
                <p className="text-secondary leading-relaxed bg-background p-3 rounded-lg border border-border mt-1">
                  {selectedSession.progressNotes || 'No rehabilitation notes recorded for this session.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  const idToDelete = selectedSession.id;
                  setSelectedSession(null);
                  handleDeleteSession(idToDelete);
                }}
                className="h-9 px-3 bg-raised hover:bg-red-50 text-muted hover:text-red-700 border border-border rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Delete
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEditSession(selectedSession)}
                  className="h-9 px-3 bg-raised hover:bg-border border border-border text-foreground rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
                >
                  <Edit3 className="w-3.5 h-3.5" strokeWidth={1.5} /> Edit
                </button>
                <Link
                  href={`${basePath}/receipts/create?patientId=${patient.id}&treatment=${encodeURIComponent(selectedSession.treatment || '')}`}
                  className="h-9 px-4 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5 no-underline transition-colors duration-150"
                >
                  <Receipt className="w-3.5 h-3.5" strokeWidth={1.5} /> Create bill
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Patient Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-lg rounded-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto border border-border">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <h3 className="text-base font-medium text-foreground">Edit patient details</h3>
              <button onClick={() => setEditModalOpen(false)} className="text-muted hover:text-foreground transition-colors duration-150"><X className="w-5 h-5" strokeWidth={1.5} /></button>
            </div>
            <form onSubmit={handleUpdatePatient} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block font-medium text-secondary mb-1">Case no</label><input type="text" value={patientForm.caseNo} onChange={(e) => setPatientForm({ ...patientForm, caseNo: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg font-mono text-foreground tabular-nums focus:outline-none focus:border-primary" required /></div>
                <div><label className="block font-medium text-secondary mb-1">Patient name</label><input type="text" value={patientForm.name} onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg font-medium text-foreground focus:outline-none focus:border-primary" required /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="block font-medium text-secondary mb-1">Age</label><input type="number" value={patientForm.age} onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground tabular-nums focus:outline-none focus:border-primary" /></div>
                <div><label className="block font-medium text-secondary mb-1">Gender</label><select value={patientForm.gender} onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"><option value="M">Male</option><option value="F">Female</option><option value="O">Other</option></select></div>
                <div><label className="block font-medium text-secondary mb-1">Status</label><select value={patientForm.status} onChange={(e) => setPatientForm({ ...patientForm, status: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"><option value="Active">Active</option><option value="Completed">Completed</option></select></div>
              </div>
              <div><label className="block font-medium text-secondary mb-1">Condition</label><input type="text" value={patientForm.condition} onChange={(e) => setPatientForm({ ...patientForm, condition: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary" required /></div>
              <div><label className="block font-medium text-secondary mb-1">Medical history</label><textarea rows="3" value={patientForm.history} onChange={(e) => setPatientForm({ ...patientForm, history: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary" /></div>
              <div><label className="block font-medium text-secondary mb-1">Mobile</label><input type="text" value={patientForm.mobile} onChange={(e) => setPatientForm({ ...patientForm, mobile: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground tabular-nums focus:outline-none focus:border-primary" /></div>
              <div><label className="block font-medium text-secondary mb-1">Address</label><input type="text" value={patientForm.address} onChange={(e) => setPatientForm({ ...patientForm, address: e.target.value })} className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary" /></div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setEditModalOpen(false)} className="w-1/2 h-9 bg-raised hover:bg-border border border-border font-medium text-foreground rounded-lg transition-colors duration-150">Cancel</button>
                <button type="submit" className="w-1/2 h-9 bg-primary hover:bg-primary-hover font-medium text-white rounded-lg transition-colors duration-150">Save changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
