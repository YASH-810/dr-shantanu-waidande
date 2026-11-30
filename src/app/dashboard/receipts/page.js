"use client";

import React, { useState, useEffect } from 'react';
import { getLocalDB, saveLocalDB } from '@/lib/db';
import Link from 'next/link';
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
  ChevronRight
} from 'lucide-react';

export default function ReceiptsDirectoryPage() {
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    const db = getLocalDB();
    setReceipts(db.receipts || []);
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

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

  return (
    <div className="space-y-6">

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
          href="/dashboard/receipts/create"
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
            onChange={(e) => setSearch(e.target.value)}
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
                    <th className="py-3 px-4">Physiotherapist</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Mode</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {paginatedReceipts.map((r) => (
                    <tr key={r.id} className="hover:bg-background/60 transition-colors duration-150">
                      <td className="py-3 px-4 font-mono text-xs font-medium text-primary tabular-nums">{r.billNo}</td>
                      <td className="py-3 px-4 font-mono text-xs text-secondary tabular-nums">{r.date}</td>
                      <td className="py-3 px-4 font-medium text-foreground">{r.patientName}</td>
                      <td className="py-3 px-4 text-secondary">{r.therapistName}</td>
                      <td className="py-3 px-4 text-right font-medium text-foreground tabular-nums">₹{r.amount}</td>
                      <td className="py-3 px-4 text-secondary">{r.paymentMode}</td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <Link
                          href="/dashboard/receipts/create"
                          className="px-2.5 py-1.5 bg-raised hover:bg-border text-foreground border border-border rounded-lg text-xs font-medium inline-flex items-center gap-1.5 no-underline transition-colors duration-150"
                        >
                          <Printer className="w-3.5 h-3.5" strokeWidth={1.5} /> Print
                        </Link>
                        <button
                          onClick={() => handleDeleteReceipt(r.id)}
                          className="p-1.5 bg-raised hover:bg-red-50 text-muted hover:text-red-700 border border-border rounded-lg transition-colors duration-150"
                          title="Delete receipt"
                          aria-label="Delete receipt"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden divide-y divide-border">
              {paginatedReceipts.map((r) => (
                <div key={r.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-muted pb-2 border-b border-border">
                    <span className="flex items-center gap-1.5 font-mono tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-muted" strokeWidth={1.5} />
                      {r.date}
                    </span>
                    <span className="flex items-center gap-1.5 truncate max-w-[180px] text-secondary">
                      <User className="w-3.5 h-3.5 text-muted shrink-0" strokeWidth={1.5} />
                      {r.therapistName || 'Dr. Shantanu Waidande (PT)'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-medium text-primary block mb-0.5 tabular-nums">
                        {r.billNo}
                      </span>
                      <h4 className="text-sm font-medium text-foreground m-0">
                        {r.patientName}
                      </h4>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="px-2.5 py-1 rounded-lg text-sm font-medium text-foreground bg-raised border border-border tabular-nums block">
                        ₹{r.amount}
                      </span>
                    </div>
                  </div>

                  <div className="bg-background rounded-lg p-3 border border-border text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-muted">Payment mode</span>
                      <span className="text-foreground font-medium flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-muted" strokeWidth={1.5} />
                        {r.paymentMode || 'Online'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted">Physiotherapist</span>
                      <span className="text-secondary">{r.therapistName || 'Dr. Shantanu Waidande (PT)'}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Link
                      href="/dashboard/receipts/create"
                      className="flex-1 h-9 bg-raised hover:bg-border text-foreground border border-border text-xs font-medium rounded-lg text-center no-underline transition-colors duration-150 flex items-center justify-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" strokeWidth={1.5} /> Print A5 receipt
                    </Link>
                    <button
                      onClick={() => handleDeleteReceipt(r.id)}
                      className="w-9 h-9 bg-raised hover:bg-red-50 text-muted hover:text-red-700 border border-border rounded-lg inline-flex items-center justify-center transition-colors duration-150"
                      aria-label="Delete receipt"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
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

    </div>
  );
}
