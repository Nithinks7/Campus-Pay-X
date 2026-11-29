import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Student, 
  PaymentRecord, 
  InstallmentRequest, 
  Receipt, 
  UserProfile, 
  PaymentStatus 
} from '../types';
import { 
  INITIAL_STUDENTS, 
  INITIAL_PAYMENTS, 
  INITIAL_INSTALLMENT_REQUESTS, 
  INITIAL_RECEIPTS 
} from '../lib/initialData';
import { 
  auth, 
  googleProvider, 
  testConnection 
} from '../lib/firebase';
import { 
  signInWithPopup, 
  signOut as fbSignOut, 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { validateUsnFormat } from '../lib/usn';
import {
  verifyAdminCredentials,
  AUTHORIZED_ADMIN_EMAILS,
} from '../lib/adminCredentials';

interface AuthContextType {
  currentUser: UserProfile | null;
  fbUser: FirebaseUser | null;
  currentStudent: Student | null;
  students: Student[];
  payments: PaymentRecord[];
  installmentRequests: InstallmentRequest[];
  receipts: Receipt[];
  isLoading: boolean;
  loginAsAdmin: (adminId: string, password: string) => Promise<{ success: boolean; message?: string }>;
  loginAsStudent: (usn: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  
  // Payment operations
  submitUpiPayment: (data: {
    studentUsn: string;
    studentName: string;
    branch: string;
    semester: string;
    feeType: string;
    amount: number;
    utrNumber: string;
    installmentNumber?: number;
  }) => Promise<{ success: boolean; message: string; payment?: PaymentRecord }>;

  approvePayment: (paymentId: string, remarks?: string) => Promise<{ success: boolean; message: string; receipt?: Receipt }>;
  rejectPayment: (paymentId: string, remarks: string) => Promise<{ success: boolean; message: string }>;

  // Student management
  addStudent: (student: Omit<Student, 'id' | 'pendingFees'>) => Promise<{ success: boolean; message: string }>;
  updateStudent: (student: Student) => Promise<{ success: boolean; message: string }>;
  deleteStudent: (studentId: string) => Promise<{ success: boolean; message: string }>;

  // Installment operations
  submitInstallmentRequest: (data: {
    studentUsn: string;
    studentName: string;
    totalFee: number;
    numberOfInstallments: number;
    reason: string;
  }) => Promise<{ success: boolean; message: string }>;

  reviewInstallmentRequest: (requestId: string, status: 'Approved' | 'Rejected', remarks?: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: 'campuspayx_user_v3',
  STUDENTS: 'campuspayx_students_v3',
  PAYMENTS: 'campuspayx_payments_v3',
  INSTALLMENTS: 'campuspayx_installments_v3',
  RECEIPTS: 'campuspayx_receipts_v3',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
    } catch {
      return INITIAL_STUDENTS;
    }
  });

  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
      return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
    } catch {
      return INITIAL_PAYMENTS;
    }
  });

  const [installmentRequests, setInstallmentRequests] = useState<InstallmentRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INSTALLMENTS);
      return saved ? JSON.parse(saved) : INITIAL_INSTALLMENT_REQUESTS;
    } catch {
      return INITIAL_INSTALLMENT_REQUESTS;
    }
  });

  const [receipts, setReceipts] = useState<Receipt[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECEIPTS);
      return saved ? JSON.parse(saved) : INITIAL_RECEIPTS;
    } catch {
      return INITIAL_RECEIPTS;
    }
  });

  const [isLoading, setIsLoading] = useState(true);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch (e) {
      console.error(e);
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
    } catch (e) {
      console.error(e);
    }
  }, [payments]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INSTALLMENTS, JSON.stringify(installmentRequests));
    } catch (e) {
      console.error(e);
    }
  }, [installmentRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(receipts));
    } catch (e) {
      console.error(e);
    }
  }, [receipts]);

  // Initial connection test & restore session
  useEffect(() => {
    testConnection().catch(console.warn);

    try {
      const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      } else {
        setCurrentUser(null);
      }
    } catch (e) {
      console.error(e);
      setCurrentUser(null);
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      if (user) {
        const email = user.email?.toLowerCase() || '';
        const isAdmin = AUTHORIZED_ADMIN_EMAILS.includes(email);
        if (isAdmin) {
          const userProfile: UserProfile = {
            uid: user.uid,
            email: user.email || 'kushalshetty302@gmail.com',
            displayName: user.displayName || 'Kushal Shetty (Accounts Admin)',
            role: 'admin',
          };
          setCurrentUser(userProfile);
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userProfile));
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const currentStudent = currentUser?.role === 'student' && currentUser.usn
    ? students.find(s => s.usn.toLowerCase() === currentUser.usn?.toLowerCase()) || null
    : null;

  const loginAsAdmin = async (
    adminId: string,
    password: string
  ): Promise<{ success: boolean; message?: string }> => {
    const check = verifyAdminCredentials(adminId, password);
    if (!check.valid || !check.account) {
      return {
        success: false,
        message: check.message || 'Invalid Admin ID or Password.',
      };
    }

    const adminUser: UserProfile = {
      uid: check.account.adminId,
      email: check.account.email,
      displayName: check.account.displayName,
      role: 'admin',
    };
    setCurrentUser(adminUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(adminUser));
    return { success: true };
  };

  const loginAsStudent = async (usn: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    const cleanUsn = usn.trim().toUpperCase();
    const usnCheck = validateUsnFormat(cleanUsn);
    if (!usnCheck.isValid) {
      return {
        success: false,
        message: usnCheck.message,
      };
    }

    const student = students.find(s => s.usn.toUpperCase() === cleanUsn);

    if (!student) {
      return { 
        success: false, 
        message: `Student with USN "${cleanUsn}" not found. Please verify your USN or contact the Accounts Department.` 
      };
    }

    if (password && student.assignedPassword && password !== student.assignedPassword && password !== 'Password@123') {
      return {
        success: false,
        message: 'Invalid password. Please check your assigned password or use default (Password@123).'
      };
    }

    const studentUser: UserProfile = {
      uid: student.usn,
      email: student.email,
      displayName: student.name,
      role: 'student',
      usn: student.usn,
    };
    setCurrentUser(studentUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(studentUser));
    return { success: true };
  };

  const loginWithGoogle = async (): Promise<{ success: boolean; message?: string }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const email = cred.user.email?.toLowerCase() || '';
      if (!AUTHORIZED_ADMIN_EMAILS.includes(email)) {
        await fbSignOut(auth);
        setCurrentUser(null);
        localStorage.removeItem(STORAGE_KEYS.USER);
        return {
          success: false,
          message: `Google account (${cred.user.email || 'unknown'}) is not authorized for RIT Admin access. Please sign in using your Admin ID and Password.`,
        };
      }
      return { success: true };
    } catch (error: unknown) {
      console.error('Google Sign-in error:', error);
      const msg = error instanceof Error ? error.message : 'Google Sign-in failed or was cancelled.';
      return {
        success: false,
        message: `${msg} Please use your Admin ID and Password.`,
      };
    }
  };

  const logout = () => {
    try {
      fbSignOut(auth);
    } catch (e) {
      console.warn(e);
    }
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEYS.USER);
  };

  // Submit payment: STRICTLY creates a "Pending Verification" transaction
  const submitUpiPayment = async (data: {
    studentUsn: string;
    studentName: string;
    branch: string;
    semester: string;
    feeType: string;
    amount: number;
    utrNumber: string;
    installmentNumber?: number;
  }): Promise<{ success: boolean; message: string; payment?: PaymentRecord }> => {
    const cleanUtr = data.utrNumber.trim();

    // 1. Validate strictly 12-digit UTR
    if (!/^\d{12}$/.test(cleanUtr)) {
      return {
        success: false,
        message: 'Invalid UTR format. UTR number must be exactly 12 numeric digits from your UPI payment application.'
      };
    }

    // 2. Anti-fraud: Check for duplicate UTR among verified or pending payments
    const existingPaymentWithSameUtr = payments.find(p => 
      p.utrNumber.trim() === cleanUtr && p.status !== 'Rejected'
    );

    if (existingPaymentWithSameUtr) {
      return {
        success: false,
        message: `Security Warning: UTR "${cleanUtr}" is already registered in the system (Status: ${existingPaymentWithSameUtr.status}). Duplicate payment claims are rejected.`
      };
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const newPayment: PaymentRecord = {
      id: `pay_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      paymentRef: `PAYX-${data.studentUsn.replace(/[^a-zA-Z0-9]/g, '')}-${Date.now().toString().slice(-6)}`,
      studentUsn: data.studentUsn,
      studentName: data.studentName,
      branch: data.branch,
      semester: data.semester,
      feeType: data.feeType,
      installmentNumber: data.installmentNumber,
      amount: data.amount,
      upiId: 'KUSHALSHETTY302@YBL',
      utrNumber: cleanUtr,
      status: 'Pending Verification', // Critical: Never auto-approves!
      createdAt: formattedDate,
      adminRemarks: 'Payment submitted by student via Direct UPI. Pending administrator bank credit verification.',
    };

    setPayments(prev => [newPayment, ...prev]);

    return {
      success: true,
      message: 'UTR submitted successfully! Your payment is now in "Pending Verification" status. The Accounts Department will verify the bank receipt and issue your digital receipt.',
      payment: newPayment,
    };
  };

  // Administrator payment approval
  const approvePayment = async (paymentId: string, remarks?: string): Promise<{ success: boolean; message: string; receipt?: Receipt }> => {
    if (currentUser?.role !== 'admin') {
      return { success: false, message: 'Unauthorized. Only administrators can approve fee payments.' };
    }

    const targetPayment = payments.find(p => p.id === paymentId);
    if (!targetPayment) {
      return { success: false, message: 'Payment record not found.' };
    }

    if (targetPayment.status === 'Verified') {
      return { success: false, message: 'This payment has already been verified and receipt issued.' };
    }

    // Double check UTR reuse
    const verifiedDuplicate = payments.find(p => 
      p.id !== paymentId && 
      p.utrNumber.trim() === targetPayment.utrNumber.trim() && 
      p.status === 'Verified'
    );
    if (verifiedDuplicate) {
      return {
        success: false,
        message: `Approval Blocked: UTR "${targetPayment.utrNumber}" has already been approved for another transaction (${verifiedDuplicate.paymentRef}). Reusing UTRs is strictly prohibited.`
      };
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    const receiptNo = `RIT-PAYX-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    // Update target student fees
    let studentRemainingBalance = 0;
    setStudents(prev => prev.map(s => {
      if (s.usn.toLowerCase() === targetPayment.studentUsn.toLowerCase()) {
        const newPaid = s.feesPaid + targetPayment.amount;
        const newPending = Math.max(0, s.totalFees - newPaid);
        studentRemainingBalance = newPending;
        return {
          ...s,
          feesPaid: newPaid,
          pendingFees: newPending,
          updatedAt: formattedDate,
        };
      }
      return s;
    }));

    // Update payment record
    const updatedPayment: PaymentRecord = {
      ...targetPayment,
      status: 'Verified',
      verifiedAt: formattedDate,
      verifiedBy: currentUser.displayName || 'Chief Accounts Administrator',
      adminRemarks: remarks || 'Payment verified with bank statement. Approved.',
      receiptId: receiptNo,
    };

    setPayments(prev => prev.map(p => p.id === paymentId ? updatedPayment : p));

    // Create official digital receipt
    const newReceipt: Receipt = {
      receiptNo,
      paymentId: targetPayment.id,
      studentUsn: targetPayment.studentUsn,
      studentName: targetPayment.studentName,
      branch: targetPayment.branch,
      semester: targetPayment.semester,
      amountPaid: targetPayment.amount,
      feeType: targetPayment.feeType,
      paymentMethod: 'Direct UPI (KUSHALSHETTY302@YBL)',
      utrNumber: targetPayment.utrNumber,
      remainingBalance: studentRemainingBalance,
      paymentDate: formattedDate,
      verifiedBy: currentUser.displayName || 'Accounts Officer (RIT Admin)',
      status: 'Verified',
    };

    setReceipts(prev => [newReceipt, ...prev]);

    return {
      success: true,
      message: `Payment of ₹${targetPayment.amount.toLocaleString('en-IN')} approved successfully. Receipt ${receiptNo} generated.`,
      receipt: newReceipt,
    };
  };

  // Administrator payment rejection
  const rejectPayment = async (paymentId: string, remarks: string): Promise<{ success: boolean; message: string }> => {
    if (currentUser?.role !== 'admin') {
      return { success: false, message: 'Unauthorized. Only administrators can reject fee payments.' };
    }

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    setPayments(prev => prev.map(p => {
      if (p.id === paymentId) {
        return {
          ...p,
          status: 'Rejected',
          verifiedAt: formattedDate,
          verifiedBy: currentUser.displayName || 'Accounts Officer (RIT Admin)',
          adminRemarks: remarks || 'Payment rejected: UTR could not be verified in college bank account.',
        };
      }
      return p;
    }));

    return {
      success: true,
      message: 'Payment rejected. Remarks updated for student view.',
    };
  };

  // Add student
  const addStudent = async (data: Omit<Student, 'id' | 'pendingFees'>): Promise<{ success: boolean; message: string }> => {
    if (currentUser?.role !== 'admin') {
      return { success: false, message: 'Unauthorized action.' };
    }

    const cleanUsn = data.usn.trim().toUpperCase();
    const usnCheck = validateUsnFormat(cleanUsn);
    if (!usnCheck.isValid) {
      return { success: false, message: usnCheck.message || 'Invalid USN format.' };
    }
    if (students.some(s => s.usn.toUpperCase() === cleanUsn)) {
      return { success: false, message: `Student with USN ${cleanUsn} already exists.` };
    }

    const pendingFees = Math.max(0, data.totalFees - (data.feesPaid || 0));
    const newStudent: Student = {
      ...data,
      id: cleanUsn,
      usn: cleanUsn,
      pendingFees,
      assignedPassword: data.assignedPassword || 'Password@123',
    };

    setStudents(prev => [newStudent, ...prev]);
    return { success: true, message: `Student ${data.name} (${cleanUsn}) added successfully.` };
  };

  // Update student
  const updateStudent = async (data: Student): Promise<{ success: boolean; message: string }> => {
    if (currentUser?.role !== 'admin') {
      return { success: false, message: 'Unauthorized action.' };
    }

    const pendingFees = Math.max(0, data.totalFees - data.feesPaid);
    const updated: Student = {
      ...data,
      pendingFees,
    };

    setStudents(prev => prev.map(s => s.id === data.id || s.usn === data.usn ? updated : s));
    return { success: true, message: `Student record for ${data.name} updated.` };
  };

  // Delete student
  const deleteStudent = async (studentId: string): Promise<{ success: boolean; message: string }> => {
    if (currentUser?.role !== 'admin') {
      return { success: false, message: 'Unauthorized action.' };
    }

    setStudents(prev => prev.filter(s => s.id !== studentId && s.usn !== studentId));
    return { success: true, message: 'Student record removed.' };
  };

  // Submit installment request
  const submitInstallmentRequest = async (data: {
    studentUsn: string;
    studentName: string;
    totalFee: number;
    numberOfInstallments: number;
    reason: string;
  }): Promise<{ success: boolean; message: string }> => {
    if (data.totalFee <= 100000) {
      return {
        success: false,
        message: 'Installment schemes are only eligible for students whose total fees exceed ₹1,00,000.',
      };
    }

    const newReq: InstallmentRequest = {
      id: `inst_${Date.now()}`,
      studentUsn: data.studentUsn,
      studentName: data.studentName,
      totalFee: data.totalFee,
      numberOfInstallments: data.numberOfInstallments,
      reason: data.reason,
      status: 'Pending',
      requestedAt: new Date().toLocaleDateString('en-GB'),
    };

    setInstallmentRequests(prev => [newReq, ...prev]);
    return {
      success: true,
      message: `Installment request for ${data.numberOfInstallments} payments submitted. Accounts department will review your application.`,
    };
  };

  // Review installment request
  const reviewInstallmentRequest = async (
    requestId: string,
    status: 'Approved' | 'Rejected',
    remarks?: string
  ): Promise<{ success: boolean; message: string }> => {
    if (currentUser?.role !== 'admin') {
      return { success: false, message: 'Unauthorized.' };
    }

    const now = new Date().toLocaleDateString('en-GB');
    setInstallmentRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return {
          ...r,
          status,
          reviewedAt: now,
          reviewedBy: currentUser.displayName || 'Accounts Admin',
          adminRemarks: remarks || (status === 'Approved' ? 'Installment plan approved.' : 'Request declined.'),
        };
      }
      return r;
    }));

    return {
      success: true,
      message: `Installment request marked as ${status}.`,
    };
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        fbUser,
        currentStudent,
        students,
        payments,
        installmentRequests,
        receipts,
        isLoading,
        loginAsAdmin,
        loginAsStudent,
        loginWithGoogle,
        logout,
        submitUpiPayment,
        approvePayment,
        rejectPayment,
        addStudent,
        updateStudent,
        deleteStudent,
        submitInstallmentRequest,
        reviewInstallmentRequest,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
