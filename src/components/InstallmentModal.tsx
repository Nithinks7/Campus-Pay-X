import React, { useState } from 'react';
import { X, Calendar, AlertCircle, CheckCircle2, Calculator, Info } from 'lucide-react';
import { Student } from '../types';
import { useAuth } from '../context/AuthContext';
import { CollegeLogo } from './CollegeLogo';

interface InstallmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
}

export const InstallmentModal: React.FC<InstallmentModalProps> = ({
  isOpen,
  onClose,
  student,
}) => {
  const { submitInstallmentRequest } = useAuth();
  const [numberOfInstallments, setNumberOfInstallments] = useState<2 | 3 | 4>(2);
  const [reason, setReason] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const isEligible = student.totalFees > 100000;
  const installmentAmount = Math.round(student.totalFees / numberOfInstallments);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!isEligible) {
      setErrorMsg('Installment plans are only available for students with total annual fees exceeding ₹1,00,000.');
      return;
    }

    if (!reason.trim()) {
      setErrorMsg('Please specify the reason for requesting an installment plan.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitInstallmentRequest({
        studentUsn: student.usn,
        studentName: student.name,
        totalFee: student.totalFees,
        numberOfInstallments,
        reason: reason.trim(),
      });

      if (!res.success) {
        setErrorMsg(res.message);
      } else {
        setSuccessMsg(res.message);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit installment request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white px-5 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <CollegeLogo size="md" className="ring-2 ring-amber-400" />
            <div>
              <h2 className="font-bold text-base sm:text-lg">Fee Installment Request</h2>
              <p className="text-xs text-blue-100">Rajeev Institute of Technology Scheme</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {/* Eligibility Banner */}
          {!isEligible ? (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Not Eligible for Installment Scheme</p>
                <p className="mt-1 text-amber-800">
                  College policy stipulates that only students with total college fees strictly greater than <strong>₹1,00,000</strong> are eligible for installment schemes. Your total fee is ₹{student.totalFees.toLocaleString('en-IN')}.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Eligible for Installment Facility</p>
                <p className="text-blue-700 mt-0.5">
                  Total Fees: <strong>₹{student.totalFees.toLocaleString('en-IN')}</strong> (Threshold: &gt; ₹1,00,000). You can choose 2, 3, or 4 installments.
                </p>
              </div>
            </div>
          )}

          {successMsg ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Request Submitted to Accounts</h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">{successMsg}</p>
              <button
                onClick={onClose}
                className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-xs font-semibold"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Number of Installments
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {([2, 3, 4] as const).map(count => {
                    const splitAmt = Math.round(student.totalFees / count);
                    const selected = numberOfInstallments === count;
                    return (
                      <button
                        type="button"
                        key={count}
                        onClick={() => setNumberOfInstallments(count)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selected
                            ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-500'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <p className={`font-bold text-sm ${selected ? 'text-blue-700' : 'text-slate-800'}`}>
                          {count} Installments
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          ~₹{splitAmt.toLocaleString('en-IN')} each
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Installment Breakdown Preview */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-2">
                  <Calculator className="w-4 h-4 text-blue-600" />
                  <span>Proposed Schedule Preview</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {Array.from({ length: numberOfInstallments }).map((_, idx) => (
                    <div key={idx} className="flex justify-between items-center py-1 border-b border-slate-200/60 last:border-0">
                      <span className="text-slate-600 font-medium">Installment {idx + 1} of {numberOfInstallments}</span>
                      <span className="font-mono font-bold text-slate-900">₹{installmentAmount.toLocaleString('en-IN')}.00</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Reason for Request <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Awaiting education loan disbursement / family agricultural income cycle..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                ></textarea>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!isEligible || isSubmitting}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-sm"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
