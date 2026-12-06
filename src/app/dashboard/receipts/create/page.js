"use client";

import React, { Suspense, useState, useEffect } from 'react';
import { getLocalDB, saveLocalDB, generateId, getNextBillNo } from '@/lib/db';
import PrintableReceipt from '@/components/PrintableReceipt';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Printer,
  Save,
  ArrowLeft,
  CheckCircle2,
  Plus,
  Trash2
} from 'lucide-react';

function CreateReceiptContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPatientId = searchParams.get('patientId');
  const initialTreatment = searchParams.get('treatment');
  const editReceiptId = searchParams.get('receiptId');

  const [patients, setPatients] = useState([]);
  const [toast, setToast] = useState(null);

  // Service Description & Amount items
  const [serviceItems, setServiceItems] = useState([
    { service: "Physiotherapy Treatment & Rehabilitation", amount: "500" }
  ]);

  // Form State
  const [form, setForm] = useState({
    billNo: `RCPT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-001`,
    date: new Date().toISOString().slice(0, 10),
    docName: "Dr. Shantanu Waidande (PT)",
    docQual: "B.P.Th, Msc Sport Medicine (UK)",
    docReg: "2026/09/PT/015830",
    patientId: "",
    caseNo: "",
    patName: "",
    condition: "",
    age: "",
    sex: "Male",
    mobile: "",
    address: "",
    mode: "Online",
    transId: "UPI/Direct",
    customText: "Received with thanks towards physiotherapy treatment charges."
  });

  useEffect(() => {
    const syncReceiptDefaults = () => {
      const db = getLocalDB();
      const allPatients = db.patients || [];
      setPatients(allPatients);

      const therapist = db.therapists && db.therapists.length > 0 ? db.therapists[0] : null;

      if (editReceiptId) {
        const existing = (db.receipts || []).find(r => r.id === editReceiptId);
        if (existing) {
          const parsedServices = Array.isArray(existing.services)
            ? existing.services.map(s => ({
                service: s.service || s.name || 'Physiotherapy Session',
                amount: String(s.amount ?? '0')
              }))
            : String(existing.services || '')
                .split('\n')
                .filter(Boolean)
                .map(line => {
                  const parts = line.split('|').map(p => p.trim());
                  return { service: parts[0] || '', amount: String(parts[2] || parts[1] || '0') };
                });

          if (parsedServices.length > 0) {
            setServiceItems(parsedServices);
          }

          setForm(prev => ({
            ...prev,
            billNo: existing.billNo || prev.billNo,
            date: existing.date || prev.date,
            docName: existing.therapistName || prev.docName,
            docQual: existing.therapistQual || prev.docQual,
            docReg: (existing.therapistRegNo && existing.therapistRegNo !== 'PT-2024/8912')
              ? existing.therapistRegNo
              : (existing.therapistReg && existing.therapistReg !== 'PT-2024/8912')
                ? existing.therapistReg
                : prev.docReg,
            patientId: existing.patientId || '',
            caseNo: existing.caseNo || '',
            patName: existing.patientName || '',
            condition: existing.patientCondition || existing.condition || '',
            age: String(existing.patientAge || existing.age || ''),
            sex: existing.patientSex || existing.sex || 'Male',
            mobile: existing.patientMobile || existing.mobile || '',
            address: existing.patientAddress || existing.address || '',
            mode: existing.paymentMode || 'Online',
            transId: existing.transactionId || '',
            customText: existing.customText || existing.note || prev.customText
          }));
          return;
        }
      }

      if (initialTreatment) {
        setServiceItems([{ service: initialTreatment, amount: "500" }]);
      }

      setForm(prev => {
        const nextBill = getNextBillNo(db.receipts || [], prev.date);
        const docDetails = therapist
          ? {
              docName: therapist.name || prev.docName,
              docQual: therapist.qualification || prev.docQual,
              docReg: (therapist.regNo && therapist.regNo !== 'PT-2024/8912') ? therapist.regNo : prev.docReg
            }
          : {};

        if (initialPatientId) {
          const selectedP = allPatients.find(p => p.id === initialPatientId);
          if (selectedP) {
            return {
              ...prev,
              ...docDetails,
              billNo: nextBill,
              patientId: selectedP.id,
              caseNo: selectedP.caseNo || "",
              patName: selectedP.name,
              condition: selectedP.condition || "",
              age: selectedP.age ? String(selectedP.age) : "",
              sex: selectedP.gender === 'F' ? 'Female' : selectedP.gender === 'O' ? 'Other' : 'Male',
              mobile: selectedP.mobile || "",
              address: selectedP.address || ""
            };
          }
        }

        return { ...prev, ...docDetails, billNo: nextBill };
      });
    };

    const timer = setTimeout(syncReceiptDefaults, 0);
    window.addEventListener('local-db-updated', syncReceiptDefaults);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('local-db-updated', syncReceiptDefaults);
    };
  }, [editReceiptId, initialPatientId, initialTreatment]);

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handlePatientSelect = (e) => {
    const pId = e.target.value;
    const p = patients.find(x => x.id === pId);
    if (p) {
      setForm(prev => ({
        ...prev,
        patientId: p.id,
        caseNo: p.caseNo || "",
        patName: p.name,
        condition: p.condition || "",
        age: p.age ? String(p.age) : "",
        sex: p.gender === 'F' ? 'Female' : p.gender === 'O' ? 'Other' : 'Male',
        mobile: p.mobile || "",
        address: p.address || ""
      }));
    } else {
      setForm(prev => ({
        ...prev,
        patientId: "",
        caseNo: "",
        patName: "",
        condition: "",
        age: "",
        sex: "Male",
        mobile: "",
        address: ""
      }));
    }
  };

  const handleServiceChange = (index, field, value) => {
    const updated = [...serviceItems];
    updated[index][field] = value;
    setServiceItems(updated);
  };

  const handleAddService = () => {
    setServiceItems([...serviceItems, { service: "", amount: "0" }]);
  };

  const handleRemoveService = (index) => {
    if (serviceItems.length === 1) return;
    setServiceItems(serviceItems.filter((_, i) => i !== index));
  };

  const totalAmountNum = serviceItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

  const handleSaveReceipt = (advanceAfter = true) => {
    if (!form.patName) {
      triggerToast('Please enter patient name');
      return false;
    }

    const db = getLocalDB();
    const receiptPayload = {
      billNo: form.billNo,
      date: form.date,
      patientId: form.patientId || null,
      caseNo: form.caseNo,
      patientName: form.patName,
      patientCondition: form.condition,
      age: form.age,
      sex: form.sex,
      mobile: form.mobile,
      patientAddress: form.address,
      therapistName: form.docName,
      therapistQual: form.docQual,
      therapistReg: form.docReg,
      services: serviceItems,
      amount: totalAmountNum,
      paymentMode: form.mode,
      transactionId: form.transId,
      note: form.customText,
      customText: form.customText,
    };

    let updated;
    if (editReceiptId) {
      updated = (db.receipts || []).map(r =>
        r.id === editReceiptId ? { ...r, ...receiptPayload } : r
      );
      saveLocalDB({ ...db, receipts: updated });
      triggerToast('Receipt updated');
      return true;
    }

    const newReceipt = {
      id: generateId('r'),
      ...receiptPayload,
      createdAt: new Date().toISOString()
    };

    updated = [newReceipt, ...(db.receipts || [])];
    saveLocalDB({ ...db, receipts: updated });
    triggerToast('Receipt saved to records');
    if (advanceAfter) {
      setForm(prev => ({ ...prev, billNo: getNextBillNo(updated, prev.date) }));
    }
    return true;
  };

  const handlePrint = () => {
    const saved = handleSaveReceipt(false);
    window.print();
    if (saved && !editReceiptId) {
      const db = getLocalDB();
      setForm(prev => ({ ...prev, billNo: getNextBillNo(db.receipts || [], prev.date) }));
    }
  };

  return (
    <div className="space-y-6 print:space-y-0">

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 bg-foreground text-surface border border-border rounded-lg text-xs font-medium flex items-center gap-2 print:hidden">
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          {toast}
        </div>
      )}

      {/* Top Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 bg-surface hover:bg-raised border border-border text-secondary rounded-lg inline-flex items-center justify-center transition-colors duration-150"
            aria-label="Go back"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-normal text-foreground tracking-[-0.02em] m-0">
              {editReceiptId ? 'Edit patient receipt' : 'Create patient receipt'}
            </h1>
            <p className="text-sm text-secondary mt-1 m-0">Printable landscape layout for clinical documentation</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSaveReceipt(!editReceiptId)}
            className="h-9 px-4 bg-raised hover:bg-border border border-border text-foreground text-xs font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            <Save className="w-4 h-4 text-primary" strokeWidth={1.5} /> {editReceiptId ? 'Update receipt' : 'Save receipt'}
          </button>

          <button
            onClick={handlePrint}
            className="h-9 px-4 bg-primary hover:bg-primary-hover text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors duration-150 active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" strokeWidth={1.5} /> Print receipt
          </button>
        </div>
      </div>

      {/* Main Grid: Form Inputs (Left) vs Live A5 Paper (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start print:block">

        {/* Left: Input Form Controls */}
        <div className="lg:col-span-5 bg-surface p-5 rounded-xl border border-border space-y-4 text-xs print:hidden">

          <div className="flex items-center justify-between pb-2 border-b border-border">
            <h2 className="font-medium text-foreground text-sm">
              Receipt parameters
            </h2>
            <span className="text-xs font-mono text-primary font-medium tabular-nums">{form.billNo}</span>
          </div>

          {/* Quick Select Registered Patient */}
          <div>
            <label className="block font-medium text-secondary mb-1">Select registered patient</label>
            <select
              value={form.patientId}
              onChange={handlePatientSelect}
              className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground font-medium focus:outline-none focus:border-primary"
            >
              <option value="">-- Manual entry / pick from register --</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.caseNo || 'No Case'}) - {p.condition}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-secondary mb-1">Receipt / Bill no</label>
              <input
                type="text"
                value={form.billNo}
                onChange={(e) => setForm({ ...form, billNo: e.target.value })}
                className="w-full p-2.5 bg-background border border-border rounded-lg font-mono text-foreground tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block font-medium text-secondary mb-1">Billing date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => {
                  const newDate = e.target.value;
                  const db = getLocalDB();
                  setForm(prev => ({
                    ...prev,
                    date: newDate,
                    billNo: /^RCPT-\d{8}-\d+$/.test(prev.billNo)
                      ? getNextBillNo(db.receipts || [], newDate)
                      : prev.billNo
                  }));
                }}
                className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Patient Info Fields */}
          <div className="space-y-3 pt-2 border-t border-border">
            <p className="font-medium text-muted text-xs">Patient details</p>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-secondary mb-1">Patient name *</label>
                <input
                  type="text"
                  value={form.patName}
                  onChange={(e) => setForm({ ...form, patName: e.target.value })}
                  placeholder="Full patient name"
                  className="w-full p-2.5 bg-background border border-border rounded-lg font-medium text-foreground focus:outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="block font-medium text-secondary mb-1">Case</label>
                <input
                  type="text"
                  value={form.caseNo}
                  onChange={(e) => setForm({ ...form, caseNo: e.target.value })}
                  placeholder="PC-2026-001"
                  className="w-full p-2.5 bg-background border border-border rounded-lg font-mono text-foreground tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-secondary mb-1">Condition / Diagnosis</label>
              <input
                type="text"
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                placeholder="e.g. Lumbar Spondylosis, Frozen Shoulder"
                className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="block font-medium text-secondary mb-1">Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Patient home address"
                className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-medium text-secondary mb-1">Age</label>
                <input
                  type="text"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  placeholder="34"
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block font-medium text-secondary mb-1">Gender</label>
                <select
                  value={form.sex}
                  onChange={(e) => setForm({ ...form, sex: e.target.value })}
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:border-primary"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-secondary mb-1">Mobile</label>
                <input
                  type="text"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="98230..."
                  className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          {/* Service Items Section */}
          <div className="space-y-3 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <p className="font-medium text-muted text-xs">Service items</p>
              <button
                type="button"
                onClick={handleAddService}
                className="text-xs font-medium text-primary hover:underline inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={1.5} /> Add service row
              </button>
            </div>

            <div className="space-y-2">
              {serviceItems.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Treatment description"
                    value={item.service}
                    onChange={(e) => handleServiceChange(index, 'service', e.target.value)}
                    className="flex-1 p-2.5 bg-background border border-border rounded-lg text-xs text-foreground font-medium focus:outline-none focus:border-primary"
                  />
                  <div className="w-24 relative">
                    <span className="absolute left-2.5 top-2.5 text-muted font-mono">₹</span>
                    <input
                      type="number"
                      placeholder="500"
                      value={item.amount}
                      onChange={(e) => handleServiceChange(index, 'amount', e.target.value)}
                      className="w-full pl-6 pr-2 py-2.5 bg-background border border-border rounded-lg text-xs font-medium text-foreground tabular-nums focus:outline-none focus:border-primary"
                    />
                  </div>
                  {serviceItems.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveService(index)}
                      className="p-1.5 text-muted hover:text-red-700 rounded-lg transition-colors duration-150"
                      aria-label="Remove service row"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Payment & Mode */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
            <div>
              <label className="block font-medium text-secondary mb-1">Total bill amount</label>
              <input
                type="text"
                value={`₹ ${totalAmountNum}`}
                readOnly
                className="w-full p-2.5 bg-primary/8 border border-primary/20 rounded-lg font-medium text-primary text-base tabular-nums"
              />
            </div>
            <div>
              <label className="block font-medium text-secondary mb-1">Payment mode</label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                className="w-full p-2.5 bg-background border border-border rounded-lg text-foreground font-medium focus:outline-none focus:border-primary"
              >
                <option value="Online">Online / GPay</option>
                <option value="Cash">Cash</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-secondary mb-1">Transaction ref / note</label>
            <input
              type="text"
              value={form.transId}
              onChange={(e) => setForm({ ...form, transId: e.target.value })}
              className="w-full p-2.5 bg-background border border-border rounded-lg font-mono text-foreground focus:outline-none focus:border-primary"
            />
          </div>

        </div>

        {/* Right: Live Landscape Printable Paper Preview */}
        <div className="lg:col-span-7 overflow-x-auto w-full flex justify-center bg-raised/60 p-3 sm:p-6 rounded-xl border border-border print:p-0 print:bg-white print:border-none print:shadow-none">
          <PrintableReceipt
            docName={form.docName}
            docQual={form.docQual}
            docReg={form.docReg}
            billNo={form.billNo}
            date={form.date}
            patName={form.patName}
            caseNo={form.caseNo}
            condition={form.condition}
            mobile={form.mobile}
            address={form.address}
            age={form.age}
            sex={form.sex}
            mode={form.mode}
            services={serviceItems}
            totalAmount={totalAmountNum}
            customText={form.customText}
          />
        </div>

      </div>

    </div>
  );
}

export default function CreateReceiptPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-muted">Loading receipt creator...</div>}>
      <CreateReceiptContent />
    </Suspense>
  );
}
