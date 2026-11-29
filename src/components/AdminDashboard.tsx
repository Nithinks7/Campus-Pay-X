import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  RotateCcw, 
  Download, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Users, 
  CreditCard, 
  Wallet, 
  Eye, 
  Edit3, 
  Trash2, 
  Calendar, 
  FileSpreadsheet, 
  AlertTriangle,
  FileCheck,
  Check,
  X,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { 
  Student, 
  PaymentRecord, 
  Branch, 
  Semester, 
  AdmissionYear, 
  AdmissionType, 
  StudentStatus, 
  Gender, 
  Section, 
  PaymentStatus 
} from '../types';
import { StudentFormModal } from './StudentFormModal';
import { StudentProfileModal } from './StudentProfileModal';
import { generatePdfReceipt } from '../lib/receiptGenerator';
import { CollegeLogo } from './CollegeLogo';

export const AdminDashboard: React.FC = () => {
  const { 
    students, 
    payments, 
    receipts, 
    installmentRequests, 
    approvePayment, 
    rejectPayment, 
    deleteStudent,
    reviewInstallmentRequest,
    currentUser 
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'verification' | 'students' | 'installments' | 'reports'>('verification');

  // Search & Filters for Verification Section
  const [utrSearch, setUtrSearch] = useState('');
  const [utrStatusFilter, setUtrStatusFilter] = useState<string>('All');
  const [utrBranchFilter, setUtrBranchFilter] = useState<string>('All');
  const [utrSemesterFilter, setUtrSemesterFilter] = useState<string>('All');

  // Search & Filters for Student Management Section
  const [studentSearch, setStudentSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState<string>('All');
  const [semesterFilter, setSemesterFilter] = useState<string>('All');
  const [admissionYearFilter, setAdmissionYearFilter] = useState<string>('All');
  const [admissionTypeFilter, setAdmissionTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [genderFilter, setGenderFilter] = useState<string>('All');
  const [sectionFilter, setSectionFilter] = useState<string>('All');

  // Modals state
  const [isStudentFormOpen, setIsStudentFormOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);
  const [selectedStudentForProfile, setSelectedStudentForProfile] = useState<Student | null>(null);

  // Rejection Remarks Modal
  const [rejectModalPayment, setRejectModalPayment] = useState<PaymentRecord | null>(null);
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [actionFeedback, setActionFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Flash action notification
  const notify = (message: string, type: 'success' | 'error' = 'success') => {
    setActionFeedback({ message, type });
    setTimeout(() => setActionFeedback(null), 4000);
  };

  // Metrics
  const totalStudents = students.length;
  const totalFeesExpected = students.reduce((acc, s) => acc + s.totalFees, 0);
  const totalFeesCollected = students.reduce((acc, s) => acc + s.feesPaid, 0);
  const totalPendingFees = students.reduce((acc, s) => acc + s.pendingFees, 0);
  const pendingVerificationsCount = payments.filter(p => p.status === 'Pending Verification' || p.status === 'UTR Submitted').length;
  const verifiedPaymentsCount = payments.filter(p => p.status === 'Verified').length;
  const pendingInstallmentsCount = installmentRequests.filter(i => i.status === 'Pending').length;

  // Filtered Payments for Payment Verification Tab
  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const matchSearch = utrSearch.trim() === '' || 
        p.studentName.toLowerCase().includes(utrSearch.toLowerCase()) ||
        p.studentUsn.toLowerCase().includes(utrSearch.toLowerCase()) ||
        p.utrNumber.toLowerCase().includes(utrSearch.toLowerCase()) ||
        p.paymentRef.toLowerCase().includes(utrSearch.toLowerCase());

      const matchStatus = utrStatusFilter === 'All' || p.status === utrStatusFilter;
      const matchBranch = utrBranchFilter === 'All' || p.branch === utrBranchFilter;
      const matchSemester = utrSemesterFilter === 'All' || p.semester === utrSemesterFilter;

      return matchSearch && matchStatus && matchBranch && matchSemester;
    });
  }, [payments, utrSearch, utrStatusFilter, utrBranchFilter, utrSemesterFilter]);

  // Filtered Students for Student Management Tab
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchSearch = studentSearch.trim() === '' || 
        s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
        s.usn.toLowerCase().includes(studentSearch.toLowerCase());

      const matchBranch = branchFilter === 'All' || s.branch === branchFilter;
      const matchSemester = semesterFilter === 'All' || s.semester === semesterFilter;
      const matchYear = admissionYearFilter === 'All' || s.admissionYear === admissionYearFilter;
      const matchType = admissionTypeFilter === 'All' || s.admissionType === admissionTypeFilter;
      const matchStatus = statusFilter === 'All' || s.status === statusFilter;
      const matchGender = genderFilter === 'All' || s.gender === genderFilter;
      const matchSection = sectionFilter === 'All' || s.section === sectionFilter;

      return matchSearch && matchBranch && matchSemester && matchYear && matchType && matchStatus && matchGender && matchSection;
    });
  }, [
    students, 
    studentSearch, 
    branchFilter, 
    semesterFilter, 
    admissionYearFilter, 
    admissionTypeFilter, 
    statusFilter, 
    genderFilter, 
    sectionFilter
  ]);

  const handleResetStudentFilters = () => {
    setStudentSearch('');
    setBranchFilter('All');
    setSemesterFilter('All');
    setAdmissionYearFilter('All');
    setAdmissionTypeFilter('All');
    setStatusFilter('All');
    setGenderFilter('All');
    setSectionFilter('All');
  };

  const handleResetUtrFilters = () => {
    setUtrSearch('');
    setUtrStatusFilter('All');
    setUtrBranchFilter('All');
    setUtrSemesterFilter('All');
  };

  // Export to CSV
  const handleExportCsv = () => {
    const headers = [
      'USN',
      'Name',
      'Branch',
      'Semester',
      'Admission Year',
      'Quota',
      'Section',
      'Gender',
      'Status',
      'Total Fees (INR)',
      'Fees Paid (INR)',
      'Pending Fees (INR)',
      'Due Date'
    ];

    const rows = filteredStudents.map(s => [
      s.usn,
      `"${s.name}"`,
      s.branch,
      s.semester,
      s.admissionYear,
      s.admissionType,
      s.section,
      s.gender,
      s.status,
      s.totalFees,
      s.feesPaid,
      s.pendingFees,
      s.dueDate
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `RIT_Student_Fee_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Approve payment
  const handleApprove = async (paymentId: string) => {
    const res = await approvePayment(paymentId);
    if (res.success) {
      notify(res.message, 'success');
    } else {
      notify(res.message, 'error');
    }
  };

  // Reject payment modal confirm
  const handleConfirmReject = async () => {
    if (!rejectModalPayment) return;
    if (!rejectRemarks.trim()) {
      notify('Please enter a remark explaining the rejection reason.', 'error');
      return;
    }
    const res = await rejectPayment(rejectModalPayment.id, rejectRemarks.trim());
    if (res.success) {
      notify(res.message, 'success');
      setRejectModalPayment(null);
      setRejectRemarks('');
    } else {
      notify(res.message, 'error');
    }
  };

  const handleDownloadReceipt = (receiptNo?: string) => {
    if (!receiptNo) return;
    const rc = receipts.find(r => r.receiptNo === receiptNo);
    if (rc) generatePdfReceipt(rc);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Action Notification Toast */}
      {actionFeedback && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg border transition-all ${
          actionFeedback.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-red-50 text-red-800 border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {actionFeedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-600" />
            )}
            <span>{actionFeedback.message}</span>
          </div>
          <button onClick={() => setActionFeedback(null)} className="p-1 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Admin Summary Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-7 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <CollegeLogo size="xl" className="ring-3 ring-amber-400 shadow-xl shadow-blue-950/60 hidden sm:inline-flex" />
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  Accounts Department
                </span>
                <span className="bg-amber-400/20 text-amber-300 text-xs font-bold px-2 py-0.5 rounded border border-amber-400/30">
                  RIT Hassan
                </span>
                <span className="text-slate-400 text-xs hidden md:inline">Rajeev Institute of Technology</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black mt-1">
                Admin Fee Management & Verification Console
              </h2>
              <p className="text-xs text-blue-200 mt-0.5">
                Logged in as: <strong className="text-white">{currentUser?.displayName}</strong> ({currentUser?.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pendingVerificationsCount > 0 && (
              <button
                onClick={() => {
                  setActiveTab('verification');
                  setUtrStatusFilter('Pending Verification');
                }}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition-all cursor-pointer animate-bounce"
              >
                <Clock className="w-4 h-4" />
                <span>{pendingVerificationsCount} UTRs Pending Verification</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Enrolled Students</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{totalStudents}</p>
          <p className="text-[11px] text-slate-500 mt-1">Across 6 engineering branches</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Fees Collected</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600 mt-2">
            ₹{totalFeesCollected.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500 mt-1 font-mono">
            Direct UPI to KUSHALSHETTY302@YBL
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Outstanding Dues</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600 mt-2">
            ₹{totalPendingFees.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Total Expected: ₹{totalFeesExpected.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Verification Queue</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-2xl font-bold text-slate-900">{pendingVerificationsCount}</span>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
              Pending
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {verifiedPaymentsCount} verified & issued receipts
          </p>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-2 sm:space-x-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('verification')}
            className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'verification'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Payment Verification Center</span>
            {pendingVerificationsCount > 0 && (
              <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                {pendingVerificationsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('students')}
            className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'students'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Student Management & Fee Ledger</span>
            <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
              {totalStudents}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('installments')}
            className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'installments'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Installment Requests</span>
            {pendingInstallmentsCount > 0 && (
              <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                {pendingInstallmentsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`py-3 px-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'reports'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Audit Trail & Reports</span>
          </button>
        </nav>
      </div>

      {/* TAB 1: DEDICATED PAYMENT VERIFICATION CENTER */}
      {activeTab === 'verification' && (
        <div className="space-y-4">
          
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Verify Student Direct UPI Transactions</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Verify genuine credits received at <strong className="text-slate-800">KUSHALSHETTY302@YBL</strong> before approval.
                </p>
              </div>

              <button
                onClick={handleResetUtrFilters}
                className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search Name, USN, UTR..."
                  value={utrSearch}
                  onChange={(e) => setUtrSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={utrStatusFilter}
                  onChange={(e) => setUtrStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
                >
                  <option value="All">All Payment Statuses</option>
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Verified">Verified & Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              {/* Branch Filter */}
              <div>
                <select
                  value={utrBranchFilter}
                  onChange={(e) => setUtrBranchFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
                >
                  <option value="All">All Branches</option>
                  <option value="AIML">AIML (CI)</option>
                  <option value="AIDS">AIDS (AD)</option>
                  <option value="CSE">CSE (CS)</option>
                  <option value="ISE">ISE (IS)</option>
                  <option value="ECE">ECE (EC)</option>
                  <option value="EEE">EEE (EE)</option>
                  <option value="Mechanical">Mechanical (ME)</option>
                  <option value="Civil">Civil</option>
                </select>
              </div>

              {/* Semester Filter */}
              <div>
                <select
                  value={utrSemesterFilter}
                  onChange={(e) => setUtrSemesterFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
                >
                  <option value="All">All Semesters</option>
                  {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => (
                    <option key={s} value={s}>{s} Sem</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Verification Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {filteredPayments.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs">
                No payment verification records matched the specified filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3.5">Submission Date</th>
                      <th className="py-3 px-3.5">Student / USN</th>
                      <th className="py-3 px-3.5">Branch / Sem</th>
                      <th className="py-3 px-3.5">Fee Category</th>
                      <th className="py-3 px-3.5">Submitted UTR</th>
                      <th className="py-3 px-3.5 text-right">Amount Claimed</th>
                      <th className="py-3 px-3.5 text-center">Status</th>
                      <th className="py-3 px-3.5 text-center">Admin Verification Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((p) => {
                      const isPending = p.status === 'Pending Verification' || p.status === 'UTR Submitted';
                      const isVerified = p.status === 'Verified';
                      const isRejected = p.status === 'Rejected';

                      return (
                        <tr key={p.id} className={isPending ? 'bg-amber-50/30 hover:bg-amber-50/50' : 'hover:bg-slate-50/50'}>
                          <td className="py-3 px-3.5 text-slate-500 whitespace-nowrap">
                            <span className="font-medium text-slate-800">{p.createdAt}</span>
                            <div className="font-mono text-[10px] text-slate-400">{p.paymentRef}</div>
                          </td>

                          <td className="py-3 px-3.5">
                            <div className="font-bold text-slate-900">{p.studentName}</div>
                            <div className="font-mono text-blue-700 font-semibold text-[11px]">{p.studentUsn}</div>
                          </td>

                          <td className="py-3 px-3.5 whitespace-nowrap">
                            <span className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded text-[10px]">
                              {p.branch}
                            </span>
                            <span className="ml-1 text-slate-500">{p.semester} Sem</span>
                          </td>

                          <td className="py-3 px-3.5 text-slate-800">
                            {p.feeType}
                          </td>

                          <td className="py-3 px-3.5">
                            <span className="font-mono font-bold text-blue-800 bg-blue-50 px-2 py-1 rounded border border-blue-200 select-all">
                              {p.utrNumber}
                            </span>
                          </td>

                          <td className="py-3 px-3.5 text-right font-mono font-bold text-slate-900 text-sm whitespace-nowrap">
                            ₹{p.amount.toLocaleString('en-IN')}.00
                          </td>

                          <td className="py-3 px-3.5 text-center whitespace-nowrap">
                            {isVerified && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Verified
                              </span>
                            )}
                            {isPending && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                                <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                                Pending
                              </span>
                            )}
                            {isRejected && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-800 bg-red-100 px-2.5 py-0.5 rounded-full border border-red-300">
                                <XCircle className="w-3.5 h-3.5 text-red-600" />
                                Rejected
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-3.5 text-center">
                            {isPending ? (
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => handleApprove(p.id)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-[11px] flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                                  title="Confirm Bank Credit & Approve Payment"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Approve</span>
                                </button>

                                <button
                                  onClick={() => {
                                    setRejectModalPayment(p);
                                    setRejectRemarks('');
                                  }}
                                  className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold px-2.5 py-1.5 rounded-lg text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                                  title="Reject Payment Claim"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              </div>
                            ) : isVerified ? (
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleDownloadReceipt(p.receiptId)}
                                  className="text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 hover:underline text-[11px]"
                                  title="Download Official PDF Receipt"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Receipt ({p.receiptId})</span>
                                </button>
                              </div>
                            ) : (
                              <div className="text-[10px] text-red-600 max-w-xs truncate" title={p.adminRemarks}>
                                {p.adminRemarks || 'Rejected by Accounts'}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: STUDENT MANAGEMENT & FILTERING */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          
          {/* Header & Controls */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>College Student Fee Directory</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Filter students simultaneously across branch, semester, admission quota, status, and gender.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCsv}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>

                <button
                  onClick={() => {
                    setStudentToEdit(null);
                    setIsStudentFormOpen(true);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Student</span>
                </button>

                <button
                  onClick={handleResetStudentFilters}
                  className="text-xs text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 ml-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Complete Filtering Matrix as specified */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs pt-1">
              {/* Search */}
              <div className="col-span-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search Name or USN..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-slate-300 focus:border-blue-500 text-xs"
                  />
                </div>
              </div>

              {/* Branch Filter */}
              <div>
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-xs truncate"
                >
                  <option value="All">Branch: All</option>
                  <option value="AIML">AIML (CI)</option>
                  <option value="AIDS">AIDS (AD)</option>
                  <option value="CSE">CSE (CS)</option>
                  <option value="ISE">ISE (IS)</option>
                  <option value="ECE">ECE (EC)</option>
                  <option value="EEE">EEE (EE)</option>
                  <option value="Mechanical">Mechanical (ME)</option>
                  <option value="Civil">Civil</option>
                </select>
              </div>

              {/* Semester Filter */}
              <div>
                <select
                  value={semesterFilter}
                  onChange={(e) => setSemesterFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                >
                  <option value="All">Sem: All</option>
                  {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => (
                    <option key={s} value={s}>{s} Sem</option>
                  ))}
                </select>
              </div>

              {/* Admission Year Filter */}
              <div>
                <select
                  value={admissionYearFilter}
                  onChange={(e) => setAdmissionYearFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                >
                  <option value="All">Year: All</option>
                  <option value="2023">2023</option>
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                </select>
              </div>

              {/* Admission Type Filter */}
              <div>
                <select
                  value={admissionTypeFilter}
                  onChange={(e) => setAdmissionTypeFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                >
                  <option value="All">Quota: All</option>
                  <option value="KCET">KCET</option>
                  <option value="COMEDK">COMEDK</option>
                  <option value="Management">Management</option>
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                >
                  <option value="All">Status: All</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>

              {/* Section / Gender */}
              <div>
                <select
                  value={sectionFilter}
                  onChange={(e) => setSectionFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                >
                  <option value="All">Sec: All</option>
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>
            </div>
          </div>

          {/* Students Ledger Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {filteredStudents.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs">
                No student records matched the active filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-3">USN / Name</th>
                      <th className="py-3 px-3">Branch & Sem</th>
                      <th className="py-3 px-3">Admission Quota</th>
                      <th className="py-3 px-3">Section</th>
                      <th className="py-3 px-3 text-right">Total Fees</th>
                      <th className="py-3 px-3 text-right">Fees Paid</th>
                      <th className="py-3 px-3 text-right">Pending Balance</th>
                      <th className="py-3 px-3 text-center">Status</th>
                      <th className="py-3 px-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900">{s.name}</div>
                          <div className="font-mono text-blue-700 font-semibold text-[11px]">{s.usn}</div>
                        </td>

                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="font-semibold text-slate-800">{s.branch}</span>
                          <span className="text-slate-500 ml-1">({s.semester} Sem)</span>
                        </td>

                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            s.admissionType === 'KCET' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                            s.admissionType === 'COMEDK' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                            'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}>
                            {s.admissionType}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-slate-700">
                          Sec {s.section}
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                          ₹{s.totalFees.toLocaleString('en-IN')}
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-emerald-600">
                          ₹{s.feesPaid.toLocaleString('en-IN')}
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-amber-600">
                          ₹{s.pendingFees.toLocaleString('en-IN')}
                        </td>

                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === 'Active' ? 'bg-emerald-100 text-emerald-800' :
                            s.status === 'Inactive' ? 'bg-red-100 text-red-800' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {s.status}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedStudentForProfile(s)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                              title="View Student Profile & Ledger"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => {
                                setStudentToEdit(s);
                                setIsStudentFormOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                              title="Edit Student Fee Structure"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => {
                                if (window.confirm(`Delete record for ${s.name} (${s.usn})?`)) {
                                  deleteStudent(s.id);
                                  notify(`Student ${s.name} removed.`, 'success');
                                }
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete Record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: INSTALLMENT REQUESTS */}
      {activeTab === 'installments' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              Fee Installment Applications (&gt; ₹1,00,000 Threshold)
            </h3>
            <p className="text-xs text-slate-500">
              Review and grant installment schedule approvals for eligible engineering students.
            </p>
          </div>

          {installmentRequests.length === 0 ? (
            <div className="py-10 text-center text-slate-500 text-xs">
              No installment applications submitted.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Student Name</th>
                    <th className="py-3 px-3">USN</th>
                    <th className="py-3 px-3 text-right">Total Annual Fee</th>
                    <th className="py-3 px-3 text-center">Requested Installments</th>
                    <th className="py-3 px-3">Student Reason</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {installmentRequests.map((req) => (
                    <tr key={req.id}>
                      <td className="py-3 px-3 text-slate-500">{req.requestedAt}</td>
                      <td className="py-3 px-3 font-bold text-slate-900">{req.studentName}</td>
                      <td className="py-3 px-3 font-mono text-blue-700 font-semibold">{req.studentUsn}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        ₹{req.totalFee.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-center font-semibold">
                        {req.numberOfInstallments} Installments (~₹{Math.round(req.totalFee / req.numberOfInstallments).toLocaleString('en-IN')} each)
                      </td>
                      <td className="py-3 px-3 text-slate-700 max-w-xs">{req.reason}</td>
                      <td className="py-3 px-3 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          req.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                          req.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        {req.status === 'Pending' ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                reviewInstallmentRequest(req.id, 'Approved', `Approved for ${req.numberOfInstallments} equal installments.`);
                                notify(`Installment scheme approved for ${req.studentName}`, 'success');
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-lg text-[11px]"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                reviewInstallmentRequest(req.id, 'Rejected', 'Reason does not meet standard policy criteria.');
                                notify(`Installment request rejected for ${req.studentName}`, 'error');
                              }}
                              className="bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 px-2 py-1 rounded-lg text-[11px]"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500">{req.adminRemarks || 'Processed'}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: AUDIT TRAIL & REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Official Digital Receipts Repository
                </h3>
                <p className="text-xs text-slate-500">
                  Complete ledger of generated receipts and verified UPI payments
                </p>
              </div>

              <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                Total Receipts Issued: {receipts.length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Receipt No</th>
                    <th className="py-2.5 px-3">Issue Date</th>
                    <th className="py-2.5 px-3">Student (USN)</th>
                    <th className="py-2.5 px-3">Branch & Sem</th>
                    <th className="py-2.5 px-3">Verified UTR</th>
                    <th className="py-2.5 px-3 text-right">Amount Paid</th>
                    <th className="py-2.5 px-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {receipts.map(rc => (
                    <tr key={rc.receiptNo} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 font-mono font-bold text-blue-800">
                        {rc.receiptNo}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{rc.paymentDate}</td>
                      <td className="py-2.5 px-3">
                        <span className="font-bold text-slate-900">{rc.studentName}</span>
                        <span className="font-mono text-slate-500 ml-1">({rc.studentUsn})</span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">{rc.branch} • {rc.semester} Sem</td>
                      <td className="py-2.5 px-3 font-mono font-semibold text-emerald-700">
                        {rc.utrNumber}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                        ₹{rc.amountPaid.toLocaleString('en-IN')}.00
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => generatePdfReceipt(rc)}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 mx-auto transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Reject Remarks Modal */}
      {rejectModalPayment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>Reject Payment Verification</span>
              </h3>
              <button onClick={() => setRejectModalPayment(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <p>Student: <strong>{rejectModalPayment.studentName}</strong> ({rejectModalPayment.studentUsn})</p>
              <p>Submitted UTR: <span className="font-mono font-bold text-blue-800">{rejectModalPayment.utrNumber}</span></p>
              <p>Amount Claimed: <strong className="font-mono">₹{rejectModalPayment.amount.toLocaleString('en-IN')}</strong></p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Reason for Rejection <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. UTR reference not found in college YBL bank statement; amount mismatch..."
                value={rejectRemarks}
                onChange={(e) => setRejectRemarks(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-red-500 focus:ring-1 focus:ring-red-500"
              ></textarea>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalPayment(null)}
                className="px-3.5 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-700 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-1.5 rounded-xl text-xs transition-colors"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Form Modal */}
      <StudentFormModal
        isOpen={isStudentFormOpen}
        onClose={() => {
          setIsStudentFormOpen(false);
          setStudentToEdit(null);
        }}
        studentToEdit={studentToEdit}
      />

      {/* Student Profile Modal */}
      <StudentProfileModal
        isOpen={!!selectedStudentForProfile}
        onClose={() => setSelectedStudentForProfile(null)}
        student={selectedStudentForProfile}
        payments={payments}
        receipts={receipts}
      />
    </div>
  );
};
