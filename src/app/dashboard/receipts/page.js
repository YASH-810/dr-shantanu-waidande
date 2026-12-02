"use client";

import React, { useState, useEffect } from 'react';
import { getLocalDB, saveLocalDB, numberToWords, formatDateDDMMYYYY } from '@/lib/db';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  Plus,
  Printer,
  Trash2,
  CheckCircle2,
  Calendar,
  User,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';

export default function ReceiptsDirectoryPage() {
  const pathname = usePathname();
  const basePath = pathname?.startsWith('/demo') ? '/demo' : '/dashboard';
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const loadReceipts = () => {
      const db = getLocalDB();
      setReceipts(db.receipts || []);
    };
    loadReceipts();
    window.addEventListener('local-db-updated', loadReceipts);
    return () => window.removeEventListener('local-db-updated', loadReceipts);
  }, []);

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleDeleteReceipt = (id) => {
    if (!confirm('Are you sure you want to delete this receipt?')) return;
    const db = getLocalDB();
    const updated = (db.receipts || []).filter(r => r.id !== id);
    setReceipts(updated);
    saveLocalDB({ ...db, receipts: updated });
    triggerToast('Receipt deleted');
  };

  const filteredReceipts = receipts.filter(r => {
    const q = search.toLowerCase();
    return !q ||
      r.billNo?.toLowerCase().includes(q) ||
      r.patientName?.toLowerCase().includes(q) ||
      r.therapistName?.toLowerCase().includes(q);
  });

  const totalPages = Math.ceil(filteredReceipts.length / pageSize) || 1;
  const paginatedReceipts = filteredReceipts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const parseServices = (services) => {
    if (!services) return [];
    if (Array.isArray(services)) {
      return services.map(item => ({
        label: item.service || item.name || 'Physiotherapy Session',
        price: item.amount || '0'
      }));
    }
    return String(services)
      .split('\n')
      .filter(Boolean)
      .map(line => {
        const parts = line.split('|').map(s => s.trim());
        return { label: parts[0], price: parts[2] || parts[1] || '' };
      });
  };

  return (
    <>
      <div className="space-y-6 print:hidden">

      {toast && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 bg-foreground text-surface border border-border rounded-lg text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          {toast}
        </div>
      )}

      {/* Header & Main Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-normal text-foreground tracking-[-0.02em] m-0">
            Clinic receipts
          </h1>
          <p className="text-sm text-secondary mt-1 m-0">View, manage, and reprint generated patient receipts</p>
        </div>

        <Link
          href={`${basePath}/receipts/create`}
          className="h-9 px-4 bg-primary hover:bg-primary-hover text-white text-sm font-medium rounded-lg inline-flex items-center gap-2 no-underline transition-colors duration-150"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} /> Create receipt
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface p-4 rounded-xl border border-border space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="Search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full h-9 pl-9 pr-3 bg-background border border-border rounded-lg text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary transition-colors duration-150"
          />
        </div>
        <div className="text-xs text-muted tabular-nums">
          Showing <span className="font-medium text-foreground">{filteredReceipts.length}</span> of <span className="font-medium text-foreground">{receipts.length}</span> saved receipts
        </div>
      </div>

      {/* Receipts Table (Desktop) & Cards (Mobile) */}
      <div className="bg-surface rounded-xl border border-border overflow-hidden">
        {filteredReceipts.length === 0 ? (
          <div className="p-12 text-center text-muted text-sm">
            No saved receipts found. Select Create receipt to generate a new A5 receipt.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-background border-b border-border text-muted text-xs font-medium">
                    <th className="py-3 px-4">Bill no</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Patient</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedReceipts.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedReceipt(r)}
                      className="hover:bg-background/60 cursor-pointer transition-colors duration-150 group"
                    >
                      <td className="py-3.5 px-4 font-mono text-xs font-medium text-primary tabular-nums">{r.billNo}</td>
                      <td className="py-3.5 px-4 font-mono text-xs text-secondary tabular-nums">{formatDateDDMMYYYY(r.date)}</td>
                      <td className="py-3.5 px-4 font-medium text-foreground group-hover:text-primary transition-colors duration-150">{r.patientName}</td>
                      <td className="py-3.5 px-4 text-right font-medium text-foreground tabular-nums">₹{r.amount}</td>
                      <td className="py-3.5 px-4 text-right">
                        <ChevronRight className="w-4 h-4 text-muted group-hover:text-primary inline-block transition-colors duration-150" strokeWidth={1.5} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden divide-y divide-border">
              {paginatedReceipts.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedReceipt(r)}
                  className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-background/60 transition-colors duration-150"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-medium text-primary tabular-nums">{r.billNo}</span>
                      <span className="text-xs font-mono text-muted tabular-nums">{formatDateDDMMYYYY(r.date)}</span>
                    </div>
                    <div className="text-sm font-medium text-foreground truncate">{r.patientName}</div>
                    <div className="text-xs font-medium text-secondary tabular-nums">₹{r.amount} · {r.paymentMode || 'Online'}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted shrink-0" strokeWidth={1.5} />
                </button>
              ))}
            </div>

            {/* Pagination Controls Bar */}
            {filteredReceipts.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-border text-xs bg-background">
                <div className="flex items-center gap-2 text-secondary">
                  <span>Rows:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="h-8 px-2 bg-surface border border-border rounded-lg text-foreground font-medium focus:outline-none tabular-nums"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                  <span className="text-muted tabular-nums">
                    Showing <span className="font-medium text-foreground">{Math.min((currentPage - 1) * pageSize + 1, filteredReceipts.length)}</span>–<span className="font-medium text-foreground">{Math.min(currentPage * pageSize, filteredReceipts.length)}</span> of <span className="font-medium text-foreground">{filteredReceipts.length}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    className="h-8 px-2.5 bg-surface border border-border rounded-lg text-secondary font-medium disabled:opacity-40 hover:bg-raised transition-colors duration-150 inline-flex items-center gap-1 text-xs"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} /> Prev
                  </button>

                  <span className="h-8 px-3 font-medium text-foreground bg-surface border border-border rounded-lg text-xs inline-flex items-center tabular-nums">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    className="h-8 px-2.5 bg-surface border border-border rounded-lg text-secondary font-medium disabled:opacity-40 hover:bg-raised transition-colors duration-150 inline-flex items-center gap-1 text-xs"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Receipt Detail Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setSelectedReceipt(null)}>
          <div className="bg-surface w-full max-w-lg rounded-xl p-5 space-y-4 max-h-[90vh] overflow-y-auto border border-border" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-medium text-foreground">Receipt details</h3>
                <p className="text-xs font-mono text-primary tabular-nums mt-0.5">{selectedReceipt.billNo} · {formatDateDDMMYYYY(selectedReceipt.date)}</p>
              </div>
              <button onClick={() => setSelectedReceipt(null)} className="text-muted hover:text-foreground transition-colors duration-150" aria-label="Close">
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="font-medium text-muted block">Patient</span>
                  <p className="font-medium text-foreground text-sm mt-0.5">{selectedReceipt.patientName}</p>
                  {selectedReceipt.patientMobile && (
                    <p className="font-mono text-muted tabular-nums mt-0.5">{selectedReceipt.patientMobile}</p>
                  )}
                </div>
                <div className="text-right">
                  <span className="font-medium text-muted block">Amount</span>
                  <p className="font-serif text-xl text-foreground tabular-nums mt-0.5">₹{selectedReceipt.amount}</p>
                  <p className="text-secondary mt-0.5">{selectedReceipt.paymentMode || 'Online'}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-border grid grid-cols-2 gap-3">
                <div>
                  <span className="font-medium text-muted block">Physiotherapist</span>
                  <p className="text-foreground mt-0.5">{selectedReceipt.therapistName || 'Dr. Shantanu Waidande (PT)'}</p>
                </div>
                {selectedReceipt.transactionId && (
                  <div className="text-right">
                    <span className="font-medium text-muted block">Transaction ref</span>
                    <p className="font-mono text-secondary mt-0.5">{selectedReceipt.transactionId}</p>
                  </div>
                )}
              </div>

              {selectedReceipt.services && (
                <div className="pt-2 border-t border-border">
                  <span className="font-medium text-muted block">Services</span>
                  <div className="bg-background p-3 rounded-lg border border-border mt-1 space-y-1">
                    {parseServices(selectedReceipt.services).map((item, idx) => (
                      <div key={idx} className="flex justify-between gap-2 text-secondary">
                        <span>{item.label}</span>
                        {item.price && <span className="font-mono text-foreground tabular-nums">₹{item.price}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedReceipt.customText && (
                <div className="pt-2 border-t border-border">
                  <span className="font-medium text-muted block">Note</span>
                  <p className="text-secondary mt-0.5">{selectedReceipt.customText}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  const idToDelete = selectedReceipt.id;
                  setSelectedReceipt(null);
                  handleDeleteReceipt(idToDelete);
                }}
                className="h-9 px-3 bg-raised hover:bg-red-50 text-muted hover:text-red-700 border border-border rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Delete
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="h-9 px-4 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
              >
                <Printer className="w-3.5 h-3.5" strokeWidth={1.5} /> Print A5 receipt
              </button>
            </div>
          </div>
        </div>
      )}

      </div>

      {/* Print-only A5 Receipt Layout */}
      {selectedReceipt && (
        <div className="hidden print:flex w-full h-[265mm] max-h-[265mm] overflow-hidden bg-white p-6 text-black font-sans flex-col justify-between">
          <div>
            <div className="flex justify-between items-start border-b-2 border-black pb-4">
              <div>
                <h2 className="text-xl font-bold uppercase tracking-tight text-neutral-900 font-serif">
                  {selectedReceipt.therapistName || 'Dr. Shantanu Waidande (PT)'}
                </h2>
                <p className="text-xs font-medium text-neutral-700">
                  {selectedReceipt.therapistQual || 'B.P.Th, Msc Sport Medicine (UK)'}
                </p>
                <p className="text-[10px] text-neutral-500 italic">
                  Reg. No: {(selectedReceipt.therapistRegNo && selectedReceipt.therapistRegNo !== 'PT-2024/8912')
                    ? selectedReceipt.therapistRegNo
                    : (selectedReceipt.therapistReg && selectedReceipt.therapistReg !== 'PT-2024/8912')
                      ? selectedReceipt.therapistReg
                      : '2026/09/PT/015830'}
                </p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold tracking-widest text-neutral-900 uppercase">RECEIPT</span>
                <p className="text-xs font-mono font-medium mt-1 text-neutral-800">No: {selectedReceipt.billNo}</p>
                <p className="text-xs text-neutral-600 font-mono">Date: {formatDateDDMMYYYY(selectedReceipt.date)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 my-4 py-2 bg-neutral-50 px-3 border border-neutral-200 text-xs">
              <div>
                <p><span className="font-semibold text-neutral-600">Patient Name:</span> <span className="font-bold text-neutral-900 uppercase">{selectedReceipt.patientName || 'Patient Name'}</span></p>
                <p><span className="font-semibold text-neutral-600">Mobile:</span> {selectedReceipt.patientMobile || '-'}</p>
              </div>
              <div className="text-right">
                <p><span className="font-semibold text-neutral-600">Age / Sex:</span> {selectedReceipt.patientAge || '-'} / {selectedReceipt.patientSex || 'Male'}</p>
                <p><span className="font-semibold text-neutral-600">Mode:</span> <span className="font-medium">{selectedReceipt.paymentMode || 'Online'}</span></p>
              </div>
            </div>

            <table className="w-full text-xs border-collapse my-4">
              <thead>
                <tr className="border-b-2 border-black text-neutral-800 font-bold uppercase text-[11px]">
                  <th className="text-left py-1">Particulars / Treatment Service</th>
                  <th className="text-right py-1 w-28">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {parseServices(selectedReceipt.services).map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2 font-medium text-neutral-800">{item.label}</td>
                    <td className="py-2 text-right font-mono font-semibold text-neutral-900">₹{item.price || '0'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-4 border-t border-neutral-300 mt-auto">
            <div className="flex justify-between items-end">
              <div>
                <div className="border-2 border-black px-3 py-1 inline-block font-semibold text-sm font-mono">
                  Total: ₹{selectedReceipt.amount}
                </div>
                <p className="text-[11px] font-medium text-neutral-700 mt-1 italic">
                  Amount in words: <span className="font-semibold text-neutral-900">{numberToWords(selectedReceipt.amount)}</span>
                </p>
                <p className="text-[10px] text-neutral-500 mt-1">
                  {selectedReceipt.customText || 'Received with thanks towards physiotherapy treatment charges.'}
                </p>
              </div>

              <div className="text-right">
                <div className="w-44 border-b border-black mb-1 h-12"></div>
                <p className="text-[10px] font-bold uppercase text-neutral-800">Authorized Signature</p>
                <p className="text-[9px] text-neutral-500">For {selectedReceipt.therapistName || 'Dr. Shantanu Waidande (PT)'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
