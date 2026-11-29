import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  LogIn,
  ShieldCheck,
  QrCode,
  FileCheck,
  Calendar,
  ArrowRight,
  Copy,
  Check,
  GraduationCap,
  CheckCircle2,
  Building2,
  Mail,
  Phone,
  Clock,
  Lock,
  Landmark,
} from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';
import { OFFICIAL_UPI_ID, COLLEGE_PAYEE_NAME } from '../lib/upi';
import { parseUsnDetails, BRANCH_CODE_MAP } from '../lib/usn';

interface LandingPageProps {
  onOpenLogin: (tab?: 'student' | 'admin') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenLogin }) => {
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [sampleUsn, setSampleUsn] = useState('4RA23CS001');

  const parsedUsn = parseUsnDetails(sampleUsn);

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(OFFICIAL_UPI_ID);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* HERO SECTION */}
      <section
        id="overview"
        className="relative overflow-hidden bg-gradient-to-b from-blue-50/90 via-white to-white border-b border-slate-200"
      >
        {/* Subtle institutional architectural grid pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Content Column */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 flex flex-col justify-center space-y-6"
            >
              <div className="text-xs sm:text-sm font-semibold text-blue-800 flex flex-wrap items-center gap-2">
                <span>Rajeev Institute of Technology</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-slate-600 font-medium">Hassan, Karnataka</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-amber-700 font-semibold">Campus Pay-X</span>
              </div>

              <h1
                className="font-extrabold tracking-tight text-slate-950 leading-[1.08] max-w-2xl"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.6rem)', textWrap: 'balance' }}
              >
                Official College Fee Management &amp; Direct UPI Portal
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Pay tuition, VTU university, examination, and laboratory fees directly into the official college bank account via UPI with zero gateway surcharges. Every 12-digit UTR submission is verified by the Accounts Department before issuing your digital PDF receipt.
              </p>

              {/* Primary CTA Row */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenLogin('student')}
                  className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-3.5 rounded-xl text-sm shadow-md shadow-blue-700/20 hover:shadow-lg hover:shadow-blue-700/25 transition-all flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Student Portal Login</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onOpenLogin('admin')}
                  className="bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-semibold px-5 py-3.5 rounded-xl text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  <span>Admin / Accounts Login</span>
                </button>
              </div>

              {/* Clean Institutional Trust Line */}
              <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 font-medium">
                <span>Affiliated to VTU Belagavi</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>Approved by AICTE, New Delhi</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>Zero Convenience Charges</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>Verified Digital PDF Receipts</span>
              </div>
            </motion.div>

            {/* Right Column: Prominent Big RIT College Crest Showcase Card */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex"
            >
              <div className="w-full relative rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-6 sm:p-8 text-white shadow-2xl shadow-blue-950/20 border border-blue-900/50 flex flex-col justify-between items-center text-center overflow-hidden">
                {/* Soft ambient light behind the big college logo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl"
                />

                {/* Top Institution Title */}
                <div className="relative z-10 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
                    Official Institutional Crest
                  </p>
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white uppercase">
                    {COLLEGE_PAYEE_NAME}
                  </h2>
                </div>

                {/* BIG & ATTRACTIVE COLLEGE LOGO CENTERPIECE */}
                <div className="relative z-10 my-6 flex flex-col items-center">
                  <div className="p-2.5 rounded-[28px] bg-gradient-to-b from-amber-300/30 via-amber-400/15 to-blue-400/10 border border-amber-300/40 shadow-2xl shadow-amber-500/10">
                    <CollegeLogo
                      size="hero"
                      className="ring-3 ring-amber-400 shadow-2xl shadow-slate-950/60"
                    />
                  </div>
                  <p className="mt-3 text-xs text-blue-200 font-medium">
                    Campus Pay-X · Direct Fee Settlement Desk
                  </p>
                </div>

                {/* Official Direct UPI Bar + Quick Login */}
                <div className="relative z-10 w-full space-y-3">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/15 text-left space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-blue-200 font-medium">Official College UPI ID</span>
                      <span className="font-mono text-emerald-300 font-semibold">Direct Bank Credit</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 bg-slate-950/70 rounded-xl px-3 py-2 border border-white/10">
                      <span className="font-mono font-bold text-xs sm:text-sm text-white tracking-wide select-all truncate">
                        {OFFICIAL_UPI_ID}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
                      >
                        {copiedUpi ? (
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

                  <button
                    type="button"
                    onClick={() => onOpenLogin('student')}
                    className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Sign In to View Dues &amp; Pay Fees</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 4-Column Institutional Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-200">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">Payment Channel</span>
                <Landmark className="w-4 h-4 text-blue-700" />
              </div>
              <p className="text-base font-bold text-slate-900 mt-2 font-mono tabular-nums">
                Direct UPI Only
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Supports GPay, PhonePe, Paytm &amp; BHIM
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">UTR Verification</span>
                <Lock className="w-4 h-4 text-blue-700" />
              </div>
              <p className="text-base font-bold text-slate-900 mt-2 font-mono tabular-nums">
                12-Digit Reference
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Verified by Accounts before approval
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">Installment Facility</span>
                <Calendar className="w-4 h-4 text-blue-700" />
              </div>
              <p className="text-base font-bold text-slate-900 mt-2 font-mono tabular-nums">
                &gt; ₹1,00,000 Fees
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Eligible for 2, 3, or 4 installments
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-semibold">USN Standard</span>
                <GraduationCap className="w-4 h-4 text-blue-700" />
              </div>
              <p className="text-base font-bold text-slate-900 mt-2 font-mono tabular-nums">
                4RAxx[Branch]xxx
              </p>
              <p className="text-xs text-slate-600 mt-1">
                CI · AD · ME · EC · CS · EE · IS
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: HOW PAYMENT & 12-DIGIT UTR VERIFICATION WORKS */}
      <section id="workflow" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="max-w-2xl mb-9">
          <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">
            Payment &amp; Verification Workflow
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
            Four steps from UPI scan to official receipt
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Payments are never auto-approved on submission. Submitted 12-digit UTR numbers remain in Pending Verification until confirmed against college bank credits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3 hover:border-blue-300 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-mono font-bold text-sm flex items-center justify-center border border-blue-100">
              01
            </div>
            <h3 className="text-base font-bold text-slate-900">Sign In with RIT USN</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Log in using your official University Seat Number (e.g., <span className="font-mono font-semibold text-slate-800">4RA23CS001</span>) and assigned password to check your pending dues.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3 hover:border-blue-300 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-mono font-bold text-sm flex items-center justify-center border border-blue-100">
              02
            </div>
            <h3 className="text-base font-bold text-slate-900">Scan Dynamic UPI QR</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Generate a scannable QR code pre-filled with <span className="font-mono font-semibold text-slate-800">{OFFICIAL_UPI_ID}</span>, your USN, and the exact payable fee amount.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3 hover:border-blue-300 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-mono font-bold text-sm flex items-center justify-center border border-blue-100">
              03
            </div>
            <h3 className="text-base font-bold text-slate-900">Submit 12-Digit UTR</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter the 12-digit UTR from your UPI receipt. Duplicate or reused UTR claims are automatically blocked to protect student records.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-3 hover:border-blue-300 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 font-mono font-bold text-sm flex items-center justify-center border border-blue-100">
              04
            </div>
            <h3 className="text-base font-bold text-slate-900">Verification &amp; Receipt</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Once the Accounts Administrator confirms bank credit, your fee balance updates immediately and an official PDF receipt is generated.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 3: PORTAL CAPABILITIES & INTERACTIVE USN FORMAT DECODER */}
      <section id="services" className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Portal Services */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                  Portal Capabilities
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
                  Designed for students and the Accounts Section
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                      <QrCode className="w-4 h-4" />
                    </div>
                    <span>Individual Fee Structures</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Detailed breakdown for Tuition, VTU University, Examination, Laboratory, Library, and Campus Facility fees.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <span>Installment Management</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Students with annual fees exceeding ₹1,00,000 can request 2, 3, or 4 approved installment schedules.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span>Admin UTR Audit Desk</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Accounts officers filter submitted 12-digit UTRs by branch, semester, and status with remark-backed approval or rejection.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2.5 text-slate-900 font-bold text-sm">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                      <FileCheck className="w-4 h-4" />
                    </div>
                    <span>Official Digital Receipts</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Instant PDF receipts bearing the RIT emblem, verified 12-digit UTR, remaining balance, and Accounts seal.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Interactive USN Format Guide */}
            <div className="lg:col-span-5 bg-gradient-to-br from-blue-50 to-slate-50 rounded-2xl p-6 border border-blue-200 space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-700" />
                  <span>Official USN Format Guide</span>
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Pattern: <span className="font-mono font-bold text-blue-900">4RAxx(CI/AD/ME/EC/CS/EE/IS)xxx</span>
                </p>
              </div>

              {/* Format Breakdown */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-blue-100">
                  <span className="font-mono font-bold text-blue-800 block text-sm">4RA</span>
                  <span className="text-[11px] text-slate-500">RIT Code</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-blue-100">
                  <span className="font-mono font-bold text-blue-800 block text-sm">XX</span>
                  <span className="text-[11px] text-slate-500">Adm. Year</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-blue-100">
                  <span className="font-mono font-bold text-blue-800 block text-sm">BRANCH</span>
                  <span className="text-[11px] text-slate-500">Dept Code</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-blue-100">
                  <span className="font-mono font-bold text-blue-800 block text-sm">XXX</span>
                  <span className="text-[11px] text-slate-500">Roll No.</span>
                </div>
              </div>

              {/* Interactive USN Tester */}
              <div className="space-y-2 pt-1">
                <label htmlFor="usnPreviewInput" className="block text-xs font-semibold text-slate-700">
                  Test or preview your RIT USN
                </label>
                <div className="flex gap-2">
                  <input
                    id="usnPreviewInput"
                    type="text"
                    maxLength={10}
                    value={sampleUsn}
                    onChange={(e) => setSampleUsn(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))}
                    placeholder="4RA23CS001"
                    className="flex-1 px-3 py-2 rounded-xl border border-blue-200 bg-white font-mono text-sm uppercase text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onOpenLogin('student')}
                    className="bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login</span>
                  </button>
                </div>

                {parsedUsn.isValid ? (
                  <div className="text-xs bg-white rounded-xl p-3 border border-emerald-200 text-slate-700 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-emerald-800">Valid RIT USN</span>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Year: <span className="font-mono font-semibold">{parsedUsn.admissionYearFull}</span> · Branch:{' '}
                        <span className="font-mono font-semibold">{parsedUsn.branchCode} ({parsedUsn.branchName})</span> · Roll:{' '}
                        <span className="font-mono font-semibold">{parsedUsn.rollNumber}</span>
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    Enter 10 characters: 4RA + 2-digit year + CI/AD/ME/EC/CS/EE/IS + 3-digit roll number.
                  </p>
                )}
              </div>

              {/* Branch Code Directory */}
              <div className="pt-2 border-t border-blue-200/70">
                <p className="text-[11px] font-semibold text-slate-600 mb-1.5">Supported Branch Codes:</p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] text-slate-700">
                  {Object.entries(BRANCH_CODE_MAP).map(([code, name]) => (
                    <div key={code} className="flex items-center justify-between">
                      <span className="font-mono font-bold text-blue-800">{code}</span>
                      <span className="text-slate-600">{name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: HELPDESK & SIGN-IN CALLOUT */}
      <section id="helpdesk" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-wrap justify-between items-center gap-6">
          <div className="flex items-center gap-5 max-w-2xl">
            <CollegeLogo size="xl" className="ring-2 ring-amber-400 hidden sm:inline-flex" />
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <Building2 className="w-4 h-4" />
                <span>Accounts Section · Rajeev Institute of Technology</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                Need help with fee dues, UTR verification, or portal access?
              </h2>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-blue-100 pt-1">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-300" />
                  <span className="font-mono">accounts@rit.edu</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-amber-300" />
                  <span>+91 8172 240 600 / 601</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>Mon – Sat · 9:00 AM – 5:00 PM</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenLogin('student')}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-md"
            >
              <LogIn className="w-4 h-4" />
              <span>Student Login</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenLogin('admin')}
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>Admin Login</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
