import React, { useState } from 'react';
import { 
  CreditCard, 
  Wallet, 
  Calendar, 
  FileText, 
  Download, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  QrCode, 
  Layers, 
  GraduationCap, 
  Building, 
  ChevronRight,
  ShieldCheck,
  Ban,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Student, PaymentRecord, Receipt } from '../types';
import { DirectUpiModal } from './DirectUpiModal';
import { InstallmentModal } from './InstallmentModal';
import { generatePdfReceipt } from '../lib/receiptGenerator';
import { CollegeLogo } from './CollegeLogo';

export const StudentDashboard: React.FC = () => {
  const { currentStudent, students, payments, receipts, installmentRequests } = useAuth();
  
  // If currentStudent is null (e.g. browsing as student without USN set), default to first student
  const student = currentStudent || students[0];

  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);
  const [selectedPayAmount, setSelectedPayAmount] = useState<number>(0);
  const [selectedFeeType, setSelectedFeeType] = useState<string>('College Tuition & Development Fee');
  const [installmentNum, setInstallmentNum] = useState<number | undefined>(undefined);

  if (!student) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <p className="text-slate-500">No student profile loaded.</p>
      </div>
    );
  }

  // Student specific payments & receipts
  const studentPayments = payments.filter(
    p => p.studentUsn.toLowerCase() === student.usn.toLowerCase()
  );

  const studentReceipts = receipts.filter(
    r => r.studentUsn.toLowerCase() === student.usn.toLowerCase()
  );

  const studentInstallmentReqs = installmentRequests.filter(
    i => i.studentUsn.toLowerCase() === student.usn.toLowerCase()
  );

  const latestApprovedInstallment = studentInstallmentReqs.find(i => i.status === 'Approved');

  // Launch Full Payment modal
  const handlePayFullPending = () => {
    setSelectedPayAmount(student.pendingFees);
    setSelectedFeeType(`Outstanding Balance Fee (${student.semester} Sem)`);
    setInstallmentNum(undefined);
    setIsUpiModalOpen(true);
  };

  // Launch Installment modal payment
  const handlePayInstallment = (instNo: number, amount: number) => {
    setSelectedPayAmount(amount);
    setSelectedFeeType(`Installment ${instNo} of ${latestApprovedInstallment?.numberOfInstallments || 2}`);
    setInstallmentNum(instNo);
    setIsUpiModalOpen(true);
  };

  // Launch Custom part payment
  const handlePayCustom = (amt: number, label: string) => {
    setSelectedPayAmount(amt);
    setSelectedFeeType(label);
    setInstallmentNum(undefined);
    setIsUpiModalOpen(true);
  };

  // Download PDF
  const handleDownloadReceipt = (receiptNo: string) => {
    const rc = studentReceipts.find(r => r.receiptNo === receiptNo) || receipts.find(r => r.receiptNo === receiptNo);
    if (rc) {
      generatePdfReceipt(rc);
    }
  };

  const getStatusBadge = (status: PaymentRecord['status']) => {
    switch (status) {
      case 'Verified':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Verified & Paid
          </span>
        );
      case 'Pending Verification':
      case 'UTR Submitted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Pending Verification
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
            <Ban className="w-3.5 h-3.5 text-red-600" />
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white to-transparent pointer-events-none"></div>

        <div className="relative z-10 flex flex-wrap justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <CollegeLogo size="xl" className="ring-3 ring-amber-400 shadow-xl shadow-blue-950/40 hidden sm:inline-flex" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-blue-500/30 text-blue-200 text-xs font-semibold px-2.5 py-1 rounded-full border border-blue-400/30">
                  Official Student Portal
                </span>
                <span className="bg-amber-400/20 text-amber-300 text-xs font-bold px-2.5 py-1 rounded-full border border-amber-400/40">
                  RIT Hassan
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-400/30">
                  Direct UPI Mode
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Welcome, {student.name}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-blue-100/90 pt-0.5">
                <span className="flex items-center gap-1 font-mono font-bold bg-white/10 px-2.5 py-0.5 rounded">
                  USN: {student.usn}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4 text-blue-300" />
                  {student.branch} Department
                </span>
                <span>•</span>
                <span>Semester: {student.semester}</span>
                <span>•</span>
                <span>Batch: {student.admissionYear} ({student.admissionType})</span>
              </div>
            </div>
          </div>

          {/* Quick Pay CTA */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 flex flex-col items-center sm:items-end gap-3">
            <div className="text-center sm:text-right">
              <p className="text-xs text-blue-200 uppercase tracking-wider font-semibold">
                Outstanding Balance
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                ₹{student.pendingFees.toLocaleString('en-IN')}.00
              </p>
              <p className="text-[11px] text-blue-300 mt-0.5">
                Due Date: <span className="font-semibold text-white">{student.dueDate}</span>
              </p>
            </div>

            {student.pendingFees > 0 ? (
              <button
                onClick={handlePayFullPending}
                className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <QrCode className="w-4 h-4 text-slate-950" />
                <span>Pay via UPI QR (KUSHALSHETTY302@YBL)</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-500/30">
                <CheckCircle2 className="w-4 h-4" />
                <span>All Fees Cleared for Current Term</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Dashboard Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Annual Fees</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">
            ₹{student.totalFees.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Academic Year 2026-2027
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Fees Paid</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">
            ₹{student.feesPaid.toLocaleString('en-IN')}
          </p>
          <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-emerald-500 h-1.5 rounded-full"
              style={{ width: `${Math.min(100, (student.feesPaid / student.totalFees) * 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Balance</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">
            ₹{student.pendingFees.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {student.pendingFees === 0 ? 'No outstanding dues' : `Due by ${student.dueDate}`}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Payment Status</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            {student.pendingFees === 0 ? (
              <span className="text-lg font-bold text-emerald-600">Paid in Full</span>
            ) : student.feesPaid > 0 ? (
              <span className="text-lg font-bold text-blue-600">Partially Paid</span>
            ) : (
              <span className="text-lg font-bold text-amber-600">Payment Pending</span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-mono">
            Direct UPI: KUSHALSHETTY302@YBL
          </p>
        </div>
      </div>

      {/* Fee Breakdown & Installment Management Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Fee Breakdown Structure Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-base text-slate-900">
                Detailed College Fee Breakdown
              </h3>
              <p className="text-xs text-slate-500">
                Individual student fee structure approved by Rajeev Institute of Technology
              </p>
            </div>
            <span className="text-xs font-mono font-semibold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-100">
              {student.branch} • Sem {student.semester}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <th className="py-2.5 px-3">Fee Component</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3 text-right">Amount (INR)</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">Tuition Fee</td>
                  <td className="py-2.5 px-3 text-slate-500">Academic instruction and VTU syllabus delivery</td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                    ₹{(student.feeStructure?.tuitionFee || 85000).toLocaleString('en-IN')}.00
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handlePayCustom(student.feeStructure?.tuitionFee || 85000, 'Tuition Fee Payment')}
                      className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                    >
                      Pay UPI
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">University & VTU Fees</td>
                  <td className="py-2.5 px-3 text-slate-500">VTU registration, e-learning and development</td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                    ₹{(student.feeStructure?.universityFee || 12000).toLocaleString('en-IN')}.00
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handlePayCustom(student.feeStructure?.universityFee || 12000, 'VTU University Fee')}
                      className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                    >
                      Pay UPI
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">Laboratory & Equipment</td>
                  <td className="py-2.5 px-3 text-slate-500">Practical labs, hardware & computing clusters</td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                    ₹{(student.feeStructure?.labFee || 10000).toLocaleString('en-IN')}.00
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handlePayCustom(student.feeStructure?.labFee || 10000, 'Laboratory & Practical Fee')}
                      className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                    >
                      Pay UPI
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">Examination Fee</td>
                  <td className="py-2.5 px-3 text-slate-500">Semester end exam assessment & hall ticket</td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                    ₹{(student.feeStructure?.examFee || 5000).toLocaleString('en-IN')}.00
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handlePayCustom(student.feeStructure?.examFee || 5000, 'Semester Exam Fee')}
                      className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                    >
                      Pay UPI
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">Library & Digital Resources</td>
                  <td className="py-2.5 px-3 text-slate-500">IEEE e-journal access & textbook bank</td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                    ₹{(student.feeStructure?.libraryFee || 5000).toLocaleString('en-IN')}.00
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handlePayCustom(student.feeStructure?.libraryFee || 5000, 'Library Resource Fee')}
                      className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                    >
                      Pay UPI
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">Other Campus Facilities</td>
                  <td className="py-2.5 px-3 text-slate-500">Sports, student activities, campus Wi-Fi</td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-900">
                    ₹{(student.feeStructure?.otherFee || 8000).toLocaleString('en-IN')}.00
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handlePayCustom(student.feeStructure?.otherFee || 8000, 'Campus Facilities Fee')}
                      className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
                    >
                      Pay UPI
                    </button>
                  </td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="bg-blue-50/60 font-bold text-slate-900 border-t-2 border-blue-200">
                  <td colSpan={2} className="py-3 px-3 text-blue-900">
                    TOTAL ANNUAL FEES
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-sm text-blue-900">
                    ₹{student.totalFees.toLocaleString('en-IN')}.00
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      onClick={handlePayFullPending}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-[11px] font-bold"
                    >
                      Pay Balance
                    </button>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Installment Scheme Facility */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base mb-1">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>Installment Payment Facility</span>
            </div>
            <p className="text-xs text-slate-500">
              Students with total college fees strictly exceeding ₹1,00,000 can request 2, 3, or 4 installment schedules.
            </p>

            {/* Eligibility indicator */}
            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Eligibility Status:</span>
                {student.totalFees > 100000 ? (
                  <span className="text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                    Eligible (&gt; ₹1,00,000)
                  </span>
                ) : (
                  <span className="text-amber-700 font-bold bg-amber-100 px-2 py-0.5 rounded text-[11px]">
                    Ineligible (≤ ₹1,00,000)
                  </span>
                )}
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span>Total Annual Fees:</span>
                <span className="font-mono font-bold">₹{student.totalFees.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Active or Requested Installments */}
            {studentInstallmentReqs.length > 0 ? (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Installment Application Status:
                </p>
                {studentInstallmentReqs.map((req) => (
                  <div key={req.id} className="p-3 rounded-xl border border-blue-100 bg-blue-50/50 text-xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-blue-900">
                        {req.numberOfInstallments} Installments Scheme
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        req.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                        req.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{req.reason}</p>
                    {req.adminRemarks && (
                      <p className="text-slate-700 font-medium text-[11px] bg-white/70 p-1.5 rounded">
                        Admin Note: {req.adminRemarks}
                      </p>
                    )}

                    {req.status === 'Approved' && (
                      <div className="pt-2 border-t border-blue-100 space-y-1.5">
                        <p className="font-semibold text-slate-800 text-[11px]">Schedule Breakdown:</p>
                        {Array.from({ length: req.numberOfInstallments }).map((_, i) => {
                          const instAmt = Math.round(student.totalFees / req.numberOfInstallments);
                          const isInstPaid = student.feesPaid >= instAmt * (i + 1);
                          return (
                            <div key={i} className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-200">
                              <div>
                                <p className="font-semibold text-slate-800">Installment {i + 1}</p>
                                <p className="text-[10px] text-slate-500 font-mono">₹{instAmt.toLocaleString('en-IN')}</p>
                              </div>
                              {isInstPaid ? (
                                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                  ✓ Paid
                                </span>
                              ) : (
                                <button
                                  onClick={() => handlePayInstallment(i + 1, instAmt)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold px-2.5 py-1 rounded transition-colors"
                                >
                                  Pay Installment {i + 1}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500">
                No active installment request. If you require split payments across semesters, submit an application below.
              </p>
            )}
          </div>

          <button
            onClick={() => setIsInstallmentModalOpen(true)}
            disabled={student.totalFees <= 100000}
            className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors shadow-xs"
          >
            {studentInstallmentReqs.length > 0 ? 'Request New Installment Scheme' : 'Apply for Installments'}
          </button>
        </div>
      </div>

      {/* Payment History & Digital Receipts Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Payment Transactions & UTR Submission History
            </h3>
            <p className="text-xs text-slate-500">
              Real-time verification status of student-submitted UPI transaction reference numbers
            </p>
          </div>

          <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium">
            Total Transactions: {studentPayments.length}
          </span>
        </div>

        {studentPayments.length === 0 ? (
          <div className="py-8 text-center text-slate-500 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
            No payments recorded yet. Click "Pay via UPI QR" above to initiate a fee payment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Transaction Ref</th>
                  <th className="py-2.5 px-3">Fee Type</th>
                  <th className="py-2.5 px-3">UTR Reference</th>
                  <th className="py-2.5 px-3 text-right">Amount (INR)</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-center">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                      {p.createdAt}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-700">
                      {p.paymentRef}
                    </td>
                    <td className="py-3 px-3 text-slate-800 font-medium">
                      {p.feeType}
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-blue-700">
                      {p.utrNumber}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      ₹{p.amount.toLocaleString('en-IN')}.00
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      {getStatusBadge(p.status)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {p.status === 'Verified' && p.receiptId ? (
                        <button
                          onClick={() => handleDownloadReceipt(p.receiptId!)}
                          className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-colors"
                          title="Download Official PDF Receipt"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF Receipt</span>
                        </button>
                      ) : p.status === 'Pending Verification' ? (
                        <span className="text-[11px] text-amber-600 font-medium">
                          Verifying...
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400">N/A</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Direct UPI Modal */}
      <DirectUpiModal
        isOpen={isUpiModalOpen}
        onClose={() => setIsUpiModalOpen(false)}
        studentUsn={student.usn}
        studentName={student.name}
        branch={student.branch}
        semester={student.semester}
        feeType={selectedFeeType}
        amount={selectedPayAmount}
        installmentNumber={installmentNum}
      />

      {/* Installment Modal */}
      <InstallmentModal
        isOpen={isInstallmentModalOpen}
        onClose={() => setIsInstallmentModalOpen(false)}
        student={student}
      />
    </div>
  );
};
