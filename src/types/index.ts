export type Branch = 'AIML' | 'AIDS' | 'CSE' | 'ISE' | 'ECE' | 'EEE' | 'Mechanical' | 'Civil';
export type AdmissionYear = '2022' | '2023' | '2024' | '2025' | '2026';
export type AdmissionType = 'KCET' | 'COMEDK' | 'Management';
export type StudentStatus = 'Active' | 'Inactive' | 'Graduated';
export type Gender = 'Male' | 'Female' | 'Other';
export type Section = 'A' | 'B' | 'C';
export type Semester = '1st' | '2nd' | '3rd' | '4th' | '5th' | '6th' | '7th' | '8th';

export type PaymentStatus = 
  | 'Payment Initiated' 
  | 'UTR Submitted' 
  | 'Pending Verification' 
  | 'Verified' 
  | 'Rejected' 
  | 'Failed';

export interface FeeStructure {
  id?: string;
  studentUsn: string;
  tuitionFee: number;
  examFee: number;
  universityFee: number;
  labFee: number;
  libraryFee: number;
  otherFee: number;
  totalAmount: number;
  academicYear: string;
  updatedAt?: string;
}

export interface Student {
  id: string; // usually USN or doc id
  usn: string; // e.g., 4RA23CS001
  name: string;
  email: string;
  phone: string;
  branch: Branch;
  semester: Semester;
  admissionYear: AdmissionYear;
  admissionType: AdmissionType;
  section: Section;
  gender: Gender;
  status: StudentStatus;
  totalFees: number;
  feesPaid: number;
  pendingFees: number;
  dueDate: string;
  assignedPassword?: string;
  feeStructure?: FeeStructure;
  updatedAt?: string;
}

export interface PaymentRecord {
  id: string;
  paymentRef: string;
  studentUsn: string;
  studentName: string;
  branch: string;
  semester: string;
  feeType: string; // e.g. "College Fees", "Installment 1 of 3", "Tuition Fee"
  installmentNumber?: number;
  amount: number;
  upiId: string; // KUSHALSHETTY302@YBL
  utrNumber: string; // 12-digit UTR
  status: PaymentStatus;
  createdAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  adminRemarks?: string;
  receiptId?: string;
}

export interface InstallmentScheduleItem {
  installmentNumber: number;
  amount: number;
  dueDate: string;
  status: 'Pending' | 'Paid' | 'Pending Verification';
  utrNumber?: string;
  paymentId?: string;
}

export interface InstallmentRequest {
  id: string;
  studentUsn: string;
  studentName: string;
  totalFee: number;
  numberOfInstallments: number; // 2, 3, or 4
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  requestedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  adminRemarks?: string;
}

export interface InstallmentPlan {
  id: string;
  studentUsn: string;
  totalAmount: number;
  installmentsCount: number;
  schedule: InstallmentScheduleItem[];
  status: 'Active' | 'Completed';
  createdAt: string;
  approvedBy?: string;
}

export interface Receipt {
  receiptNo: string;
  paymentId: string;
  studentUsn: string;
  studentName: string;
  branch: string;
  semester: string;
  amountPaid: number;
  feeType: string;
  paymentMethod: string; // UPI
  utrNumber: string;
  remainingBalance: number;
  paymentDate: string;
  verifiedBy: string;
  status: 'Verified';
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'student';
  usn?: string;
}
