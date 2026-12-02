"use client";

import React, { Suspense, useState, useEffect } from 'react';
import { getLocalDB, saveLocalDB, generateId, numberToWords, getNextBillNo, formatDateDDMMYYYY } from '@/lib/db';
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
    patName: "",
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
              patName: selectedP.name,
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
  }, [initialPatientId, initialTreatment]);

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
        patName: p.name,
        age: p.age ? String(p.age) : "",
        sex: p.gender === 'F' ? 'Female' : p.gender === 'O' ? 'Other' : 'Male',
        mobile: p.mobile || "",
        address: p.address || ""
      }));
    } else {
      setForm(prev => ({
        ...prev,
        patientId: "",
        patName: "",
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
  const wordsAmount = numberToWords(totalAmountNum);

  const handleSaveReceipt = (advanceAfter = true) => {
    if (!form.patName) {
      triggerToast('Please enter patient name');
      return false;
    }

    const db = getLocalDB();
    const newReceipt = {
      id: generateId('r'),
      billNo: form.billNo,
      date: form.date,
      patientId: form.patientId || null,
      patientName: form.patName,
      age: form.age,
      sex: form.sex,
      mobile: form.mobile,
      therapistName: form.docName,
      therapistQual: form.docQual,
      therapistReg: form.docReg,
      services: serviceItems,
      amount: totalAmountNum,
      paymentMode: form.mode,
      transactionId: form.transId,
      note: form.customText,
      createdAt: new Date().toISOString()
    };

    const updated = [newReceipt, ...(db.receipts || [])];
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
    if (saved) {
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
              Create patient receipt
            </h1>
            <p className="text-sm text-secondary mt-1 m-0">Printable A5 layout for clinical documentation</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSaveReceipt(true)}
            className="h-9 px-4 bg-raised hover:bg-border border border-border text-foreground text-xs font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors duration-150"
          >
            <Save className="w-4 h-4 text-primary" strokeWidth={1.5} /> Save receipt
          </button>

          <button
            onClick={handlePrint}
            className="h-9 px-4 bg-primary hover:bg-primary-hover text-white text-xs font-medium rounded-lg inline-flex items-center gap-1.5 transition-colors duration-150 active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" strokeWidth={1.5} /> Print A5 receipt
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

        {/* Right: Live A5 Printable Paper Preview — Responsive Scroll Container */}
        <div className="lg:col-span-7 overflow-x-auto w-full flex justify-center bg-raised/60 p-3 sm:p-6 rounded-xl border border-border print:p-0 print:bg-white print:border-none print:shadow-none">

          <div className="w-full max-w-[210mm] min-h-[148mm] bg-white p-6 sm:p-8 text-black shadow-sm rounded-sm font-sans flex flex-col justify-between border border-border print:shadow-none print:border-none print:w-full print:min-h-0 print:h-[265mm] print:max-h-[265mm] print:overflow-hidden print:p-6">

            {/* Receipt Header */}
            <div>
              <div className="flex justify-between items-start border-b-2 border-black pb-4">
                <div>
                  <h2 className="text-xl font-bold uppercase tracking-tight text-neutral-900 font-serif">{form.docName || 'Dr. Shantanu Waidande (PT)'}</h2>
                  <p className="text-xs font-medium text-neutral-700">{form.docQual || 'B.P.Th, Msc Sport Medicine (UK)'}</p>
                  <p className="text-[10px] text-neutral-500 italic">Reg. No: {form.docReg || 'PT-XXXX'}</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold tracking-widest text-neutral-900 uppercase">RECEIPT</span>
                  <p className="text-xs font-mono font-medium mt-1 text-neutral-800">No: {form.billNo}</p>
                  <p className="text-xs text-neutral-600 font-mono">Date: {formatDateDDMMYYYY(form.date)}</p>
                </div>
              </div>

              {/* Patient Details Row */}
              <div className="grid grid-cols-2 gap-4 my-4 py-2 bg-neutral-50 px-3 border border-neutral-200 text-xs">
                <div>
                  <p><span className="font-semibold text-neutral-600">Patient Name:</span> <span className="font-bold text-neutral-900 uppercase">{form.patName || 'Patient Name'}</span></p>
                  <p><span className="font-semibold text-neutral-600">Mobile:</span> {form.mobile || '-'}</p>
                </div>
                <div className="text-right">
                  <p><span className="font-semibold text-neutral-600">Age / Sex:</span> {form.age || '-'} / {form.sex}</p>
                  <p><span className="font-semibold text-neutral-600">Mode:</span> <span className="font-medium">{form.mode}</span></p>
                </div>
              </div>

              {/* Services Itemized Table */}
              <table className="w-full text-xs border-collapse my-4">
                <thead>
                  <tr className="border-b-2 border-black text-neutral-800 font-bold uppercase text-[11px]">
                    <th className="text-left py-1">Particulars / Treatment Service</th>
                    <th className="text-right py-1 w-28">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {serviceItems.length === 0 ? (
                    <tr>
                      <td colSpan="2" className="py-4 text-center text-neutral-400 italic">No treatment services entered</td>
                    </tr>
                  ) : (
                    serviceItems.map((srv, i) => (
                      <tr key={i}>
                        <td className="py-2 font-medium text-neutral-800">{srv.service || 'Physiotherapy Session'}</td>
                        <td className="py-2 text-right font-mono font-semibold text-neutral-900">₹{srv.amount || '0'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Receipt Footer */}
            <div className="pt-4 border-t border-neutral-300 mt-auto">
              <div className="flex justify-between items-end">
                <div>
                  <div className="border-2 border-black px-3 py-1 inline-block font-semibold text-sm font-mono">
                    Total: ₹{totalAmountNum}
                  </div>
                  <p className="text-[11px] font-medium text-neutral-700 mt-1 italic">
                    Amount in words: <span className="font-semibold text-neutral-900">{wordsAmount}</span>
                  </p>
                  <p className="text-[10px] text-neutral-500 mt-1">{form.customText}</p>
                </div>

                <div className="text-right">
                  <div className="w-44 border-b border-black mb-1 h-12"></div>
                  <p className="text-[10px] font-bold uppercase text-neutral-800">Authorized Signature</p>
                  <p className="text-[9px] text-neutral-500">For {form.docName}</p>
                </div>
              </div>
            </div>

          </div>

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
