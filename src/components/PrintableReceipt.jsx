"use client";

import React from 'react';
import { formatDateDDMMYYYY, numberToWords } from '@/lib/db';

export default function PrintableReceipt({
  docName,
  docQual,
  docReg,
  billNo,
  date,
  patName,
  caseNo,
  condition,
  mobile,
  address,
  age,
  sex,
  mode,
  services = [],
  totalAmount,
  customText,
  className = '',
}) {
  const safeReg =
    docReg && docReg !== 'PT-2024/8912' ? docReg : '2026/09/PT/015830';
  const amountNum =
    totalAmount !== undefined
      ? totalAmount
      : services.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  const wordsAmount = numberToWords(amountNum);

  return (
    <div
      className={`w-full max-w-[297mm] min-h-[380px] sm:aspect-[297/210] bg-white p-6 sm:p-8 text-black shadow-sm rounded-sm font-sans flex flex-col justify-between border border-border print:shadow-none print:border-none print:max-w-none print:w-full print:aspect-auto print:min-h-0 print:h-[182mm] print:max-h-[182mm] print:overflow-hidden print:p-6 ${className}`}
    >
      <div>
        {/* Centered Doctor Name Header */}
        <div className="text-center border-b-2 border-black pb-3">
          <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-neutral-900 font-serif m-0">
            {docName || 'Dr. Shantanu Waidande (PT)'}
          </h2>
          <p className="text-xs font-medium text-neutral-700 mt-0.5 m-0">
            {docQual || 'B.P.Th, Msc Sport Medicine (UK)'}
          </p>
          <p className="text-[10px] text-neutral-500 italic mt-0.5 m-0">
            Reg. No: {safeReg}
          </p>
        </div>

        {/* Receipt Title & Meta Row */}
        <div className="flex justify-between items-center pt-3 pb-1">
          <span className="text-base font-bold tracking-widest text-neutral-900 uppercase">
            RECEIPT
          </span>
          <div className="text-right text-xs font-mono">
            <span className="font-medium text-neutral-800 mr-4">No: {billNo}</span>
            <span className="text-neutral-600">Date: {formatDateDDMMYYYY(date)}</span>
          </div>
        </div>

        {/* Patient Details Row */}
        <div className="grid grid-cols-2 gap-4 my-3 py-2.5 bg-neutral-50 px-3 border border-neutral-200 text-xs">
          <div className="space-y-0.5">
            <p className="m-0">
              <span className="font-semibold text-neutral-600">Patient Name:</span>{' '}
              <span className="font-bold text-neutral-900 uppercase">{patName || 'Patient Name'}</span>
            </p>
            <p className="m-0">
              <span className="font-semibold text-neutral-600">Case:</span>{' '}
              <span className="font-mono text-neutral-800">{caseNo || '-'}</span>
            </p>
            <p className="m-0">
              <span className="font-semibold text-neutral-600">Mobile:</span> {mobile || '-'}
            </p>
            <p className="m-0">
              <span className="font-semibold text-neutral-600">Address:</span> {address || '-'}
            </p>
          </div>
          <div className="text-right space-y-0.5">
            <p className="m-0">
              <span className="font-semibold text-neutral-600">Age / Sex:</span> {age || '-'} / {sex || 'Male'}
            </p>
            <p className="m-0">
              <span className="font-semibold text-neutral-600">Condition / Diagnosis:</span>{' '}
              <span className="font-medium text-neutral-900">{condition || '-'}</span>
            </p>
            <p className="m-0">
              <span className="font-semibold text-neutral-600">Mode:</span>{' '}
              <span className="font-medium">{mode || 'Online'}</span>
            </p>
          </div>
        </div>

        {/* Services Itemized Table */}
        <table className="w-full text-xs border-collapse my-3">
          <thead>
            <tr className="border-b-2 border-black text-neutral-800 font-bold uppercase text-[11px]">
              <th className="text-left py-1">Particulars / Treatment Service</th>
              <th className="text-right py-1 w-28">Amount (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {services.length === 0 ? (
              <tr>
                <td colSpan="2" className="py-4 text-center text-neutral-400 italic">
                  No treatment services entered
                </td>
              </tr>
            ) : (
              services.map((srv, i) => (
                <tr key={i}>
                  <td className="py-2 font-medium text-neutral-800">
                    {srv.service || srv.label || 'Physiotherapy Session'}
                  </td>
                  <td className="py-2 text-right font-mono font-semibold text-neutral-900">
                    ₹{srv.amount ?? srv.price ?? '0'}
                  </td>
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
              Total: ₹{amountNum}
            </div>
            <p className="text-[11px] font-medium text-neutral-700 mt-1 italic">
              Amount in words: <span className="font-semibold text-neutral-900">{wordsAmount}</span>
            </p>
            <p className="text-[10px] text-neutral-500 mt-1">
              {customText || 'Received with thanks towards physiotherapy treatment charges.'}
            </p>
          </div>

          <div className="text-right">
            <div className="w-44 border-b border-black mb-1 h-10"></div>
            <p className="text-[10px] font-bold uppercase text-neutral-800">Authorized Signature</p>
            <p className="text-[9px] text-neutral-500">For {docName || 'Dr. Shantanu Waidande (PT)'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
