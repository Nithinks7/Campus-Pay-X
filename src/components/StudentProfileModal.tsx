import React from 'react';
import { X, GraduationCap, Download, CheckCircle2, Clock, Ban } from 'lucide-react';
import { Student, PaymentRecord, Receipt } from '../types';
import { generatePdfReceipt } from '../lib/receiptGenerator';
import { CollegeLogo } from './CollegeLogo';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  payments: PaymentRecord[];
  receipts: Receipt[];
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  student,
  payments,
  receipts,
}) => {
  if (!isOpen || !student) return null;

  const studentPayments = payments.filter(
    p => p.studentUsn.toLowerCase() === student.usn.toLowerCase()
  );

  const handleDownload = (receiptNo: string) => {
    const rc = receipts.find(r => r.receiptNo === receiptNo);
    if (rc) generatePdfReceipt(rc);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-100 overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-800 to-indigo-900 text-white px-5 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <CollegeLogo size="md" className="ring-2 ring-amber-400" />
            <div>
              <h2 className="font-bold text-base sm:text-lg">{student.name}</h2>
              <p className="text-xs text-blue-200">
                USN: <span className="font-mono font-bold text-white">{student.usn}</span> • {student.branch} ({student.semester} Sem)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 text-xs max-h-[80vh] overflow-y-auto">
          {/* Key Metric Summary */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
              <span className="text-[10px] text-blue-700 font-bold uppercase">Total Fee</span>
              <p className="text-lg font-bold text-blue-900 mt-1">₹{student.totalFees.toLocaleString('en-IN')}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
              <span className="text-[10px] text-emerald-700 font-bold uppercase">Fees Paid</span>
              <p className="text-lg font-bold text-emerald-800 mt-1">₹{student.feesPaid.toLocaleString('en-IN')}</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
              <span className="text-[10px] text-amber-700 font-bold uppercase">Pending Balance</span>
              <p className="text-lg font-bold text-amber-900 mt-1">₹{student.pendingFees.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {/* Academic Profile Details */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-3">
              Student Particulars
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-700">
              <div>
                <span className="text-slate-400 block text-[10px]">Department</span>
                <span className="font-semibold">{student.branch}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Semester</span>
                <span className="font-semibold">{student.semester} Semester</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Section</span>
                <span className="font-semibold">Section {student.section}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Batch</span>
                <span className="font-semibold">{student.admissionYear} ({student.admissionType})</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Status</span>
                <span className="font-semibold text-emerald-700">{student.status}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Gender</span>
                <span className="font-semibold">{student.gender}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Contact</span>
                <span className="font-semibold">{student.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Email</span>
                <span className="font-semibold truncate block">{student.email}</span>
              </div>
            </div>
          </div>

          {/* Payment History */}
          <div>
            <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
              Payment & Verification Log
            </h4>
            {studentPayments.length === 0 ? (
              <p className="text-slate-400 py-3 text-center bg-slate-50 rounded-lg">No payments recorded yet.</p>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Fee Type</th>
                      <th className="py-2 px-3">UTR Reference</th>
                      <th className="py-2 px-3 text-right">Amount</th>
                      <th className="py-2 px-3 text-center">Status</th>
                      <th className="py-2 px-3 text-center">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentPayments.map(p => (
                      <tr key={p.id}>
                        <td className="py-2 px-3 text-slate-500 whitespace-nowrap">{p.createdAt}</td>
                        <td className="py-2 px-3 text-slate-800 font-medium">{p.feeType}</td>
                        <td className="py-2 px-3 font-mono font-bold text-blue-700">{p.utrNumber}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">₹{p.amount.toLocaleString('en-IN')}</td>
                        <td className="py-2 px-3 text-center">
                          {p.status === 'Verified' ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                              Verified
                            </span>
                          ) : p.status === 'Pending Verification' ? (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                              Pending
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {p.status === 'Verified' && p.receiptId ? (
                            <button
                              onClick={() => handleDownload(p.receiptId!)}
                              className="text-blue-600 hover:text-blue-800 font-semibold flex items-center justify-center gap-1 mx-auto hover:underline"
                            >
                              <Download className="w-3 h-3" />
                              <span>PDF</span>
                            </button>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
