import React, { useState, useEffect } from 'react';
import { 
  X, 
  QrCode, 
  Copy, 
  Check, 
  Download, 
  AlertCircle, 
  ShieldAlert, 
  Clock, 
  CheckCircle2, 
  ArrowRight,
  Smartphone,
  Info
} from 'lucide-react';
import { 
  OFFICIAL_UPI_ID, 
  COLLEGE_PAYEE_NAME, 
  generateUpiQrCodeDataUrl, 
  validateUtrFormat 
} from '../lib/upi';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import { CollegeLogo } from './CollegeLogo';

interface DirectUpiModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentUsn: string;
  studentName: string;
  branch: string;
  semester: string;
  feeType: string;
  amount: number;
  installmentNumber?: number;
}

export const DirectUpiModal: React.FC<DirectUpiModalProps> = ({
  isOpen,
  onClose,
  studentUsn,
  studentName,
  branch,
  semester,
  feeType,
  amount,
  installmentNumber,
}) => {
  const { submitUpiPayment } = useAuth();
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [submittedUtr, setSubmittedUtr] = useState('');

  const transactionRef = `PAYX-${studentUsn.replace(/[^a-zA-Z0-9]/g, '')}-${Date.now().toString().slice(-6)}`;

  // Generate QR on modal open
  useEffect(() => {
    if (isOpen) {
      setUtrNumber('');
      setErrorMsg('');
      setIsSubmitting(false);
      setSubmittedSuccess(false);

      generateUpiQrCodeDataUrl({
        amount,
        studentUsn,
        studentName,
        feeType,
        transactionRef,
      })
        .then(setQrDataUrl)
        .catch(err => console.error('Failed generating QR code:', err));
    }
  }, [isOpen, amount, studentUsn, feeType]);

  if (!isOpen) return null;

  const handleCopyUpiId = () => {
    navigator.clipboard.writeText(OFFICIAL_UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `UPI_QR_RIT_${studentUsn}_₹${amount}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validation = validateUtrFormat(utrNumber);
    if (!validation.isValid) {
      setErrorMsg(validation.message || 'Invalid UTR format.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitUpiPayment({
        studentUsn,
        studentName,
        branch,
        semester,
        feeType,
        amount,
        utrNumber: utrNumber.trim(),
        installmentNumber,
      });

      if (!res.success) {
        setErrorMsg(res.message);
        setIsSubmitting(false);
        return;
      }

      setSubmittedUtr(utrNumber.trim());
      setSubmittedSuccess(true);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while submitting UTR.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-800 to-indigo-900 text-white px-5 py-3.5 flex justify-between items-center border-b border-blue-700/50">
          <div className="flex items-center gap-3">
            <CollegeLogo size="md" className="ring-2 ring-amber-400 shadow-md" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base sm:text-lg">Direct UPI Fee Payment</h2>
                <span className="bg-amber-400/20 text-amber-300 text-[10px] font-bold px-1.5 py-0.2 rounded border border-amber-400/30">
                  RIT
                </span>
              </div>
              <p className="text-xs text-blue-200">{COLLEGE_PAYEE_NAME}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedSuccess ? (
          /* Post-submission Success State */
          <div className="p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-200">
              <Clock className="w-8 h-8 animate-pulse" />
            </div>

            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-300 uppercase tracking-wide">
              Status: Pending Verification
            </span>

            <h3 className="text-xl font-bold text-slate-900 mt-3">
              UTR Number Submitted Successfully
            </h3>
            <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
              Your payment claim of <strong className="text-slate-900">₹{amount.toLocaleString('en-IN')}</strong> with UTR <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">{submittedUtr}</span> has been logged.
            </p>

            <div className="my-5 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2 text-slate-600">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Security Note:</strong> Payments are not marked paid automatically. The Accounts Section of Rajeev Institute of Technology will cross-reference this UTR with bank settlements.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Once verified by the administrator, your outstanding balance will update and your official digital receipt will be available for download.
                </span>
              </div>
            </div>

            <div className="flex justify-center gap-3">
              <button
                onClick={onClose}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-xl text-sm transition-colors shadow-sm"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        ) : (
          /* Standard Payment & UTR Entry Flow */
          <div className="p-5 sm:p-6 space-y-5">
            {/* Payment Summary Box */}
            <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3.5 flex flex-wrap justify-between items-center gap-2">
              <div>
                <p className="text-xs text-blue-700 font-semibold uppercase tracking-wider">
                  {feeType} {installmentNumber ? `(#${installmentNumber})` : ''}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Student: <strong className="text-slate-800">{studentName}</strong> ({studentUsn})
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Payable Amount</p>
                <p className="text-xl font-bold text-blue-900">
                  ₹{amount.toLocaleString('en-IN')}.00
                </p>
              </div>
            </div>

            {/* Main UPI QR Section */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              {/* QR Code Container */}
              <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-slate-200 shadow-xs">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Direct UPI QR Code"
                    className="w-44 h-44 rounded-lg object-contain"
                  />
                ) : (
                  <div className="w-44 h-44 flex items-center justify-center bg-slate-100 text-slate-400 rounded-lg text-xs">
                    Generating dynamic QR...
                  </div>
                )}

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    onClick={handleDownloadQr}
                    type="button"
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download QR Code
                  </button>
                </div>
              </div>

              {/* UPI ID & Supported Apps */}
              <div className="space-y-3.5 text-left">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block uppercase tracking-wider mb-1">
                    Official College UPI ID
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 font-mono font-bold text-xs sm:text-sm text-slate-900 flex-1 truncate">
                      {OFFICIAL_UPI_ID}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyUpiId}
                      className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                        copied 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                      title="Copy UPI ID"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Supported Apps List */}
                <div>
                  <span className="text-[11px] text-slate-500 font-medium block mb-1">
                    Compatible with all UPI Apps:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {['Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'Amazon Pay'].map(app => (
                      <span
                        key={app}
                        className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-medium px-2 py-0.5 rounded"
                      >
                        {app}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Micro Steps */}
                <div className="text-[11px] text-slate-600 space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <p className="font-semibold text-slate-800">Payment Steps:</p>
                  <p>1. Scan QR code or pay to <strong className="text-slate-800">{OFFICIAL_UPI_ID}</strong></p>
                  <p>2. Complete exact payment of ₹{amount.toLocaleString('en-IN')}</p>
                  <p>3. Note down the 12-digit UTR from your UPI app receipt</p>
                </div>
              </div>
            </div>

            {/* UTR Submission Form */}
            <form onSubmit={handleSubmitUtr} className="pt-2 border-t border-slate-200 space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label htmlFor="utrInput" className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <span>Enter 12-Digit UPI Transaction Reference / UTR Number</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <span className={`text-[11px] font-mono font-bold ${utrNumber.length === 12 ? 'text-emerald-600' : 'text-slate-500'}`}>
                    {utrNumber.length}/12 digits {utrNumber.length === 12 ? '✓' : ''}
                  </span>
                </div>
                
                <input
                  id="utrInput"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  placeholder="Enter exact 12-digit UTR (e.g. 412345678901)"
                  value={utrNumber}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[^0-9]/g, '').slice(0, 12);
                    setUtrNumber(clean);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 font-mono text-sm tracking-wider text-slate-900 bg-white placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-400"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Must be strictly 12 digits found in your Google Pay / PhonePe / Paytm / BHIM receipt.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Security Banner */}
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-900 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Verification Policy:</strong> UTR submission initiates administrator verification. Payments are only approved after genuine credit is verified in the college bank account. Fake or duplicate UTRs are rejected.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || utrNumber.length !== 12}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                >
                  {isSubmitting ? (
                    <span>Submitting UTR...</span>
                  ) : (
                    <>
                      <span>Submit 12-Digit UTR</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
