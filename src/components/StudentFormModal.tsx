import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, AlertCircle } from 'lucide-react';
import { 
  Student, 
  Branch, 
  Semester, 
  AdmissionYear, 
  AdmissionType, 
  Section, 
  Gender, 
  StudentStatus 
} from '../types';
import { useAuth } from '../context/AuthContext';
import { CollegeLogo } from './CollegeLogo';
import { validateUsnFormat, parseUsnDetails } from '../lib/usn';

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentToEdit?: Student | null;
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  studentToEdit,
}) => {
  const { addStudent, updateStudent } = useAuth();

  const [usn, setUsn] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [branch, setBranch] = useState<Branch>('CSE');
  const [semester, setSemester] = useState<Semester>('1st');
  const [admissionYear, setAdmissionYear] = useState<AdmissionYear>('2024');
  const [admissionType, setAdmissionType] = useState<AdmissionType>('KCET');
  const [section, setSection] = useState<Section>('A');
  const [gender, setGender] = useState<Gender>('Male');
  const [status, setStatus] = useState<StudentStatus>('Active');
  const [totalFees, setTotalFees] = useState(125000);
  const [feesPaid, setFeesPaid] = useState(0);
  const [dueDate, setDueDate] = useState('2026-12-31');
  const [assignedPassword, setAssignedPassword] = useState('Password@123');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (studentToEdit) {
      setUsn(studentToEdit.usn);
      setName(studentToEdit.name);
      setEmail(studentToEdit.email);
      setPhone(studentToEdit.phone || '');
      setBranch(studentToEdit.branch);
      setSemester(studentToEdit.semester);
      setAdmissionYear(studentToEdit.admissionYear);
      setAdmissionType(studentToEdit.admissionType);
      setSection(studentToEdit.section);
      setGender(studentToEdit.gender);
      setStatus(studentToEdit.status);
      setTotalFees(studentToEdit.totalFees);
      setFeesPaid(studentToEdit.feesPaid);
      setDueDate(studentToEdit.dueDate);
      setAssignedPassword(studentToEdit.assignedPassword || 'Password@123');
    } else {
      setUsn('');
      setName('');
      setEmail('');
      setPhone('');
      setBranch('CSE');
      setSemester('1st');
      setAdmissionYear('2024');
      setAdmissionType('KCET');
      setSection('A');
      setGender('Male');
      setStatus('Active');
      setTotalFees(125000);
      setFeesPaid(0);
      setDueDate('2026-12-31');
      setAssignedPassword('Password@123');
    }
    setErrorMsg('');
  }, [studentToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!usn.trim() || !name.trim()) {
      setErrorMsg('USN and Student Full Name are required.');
      return;
    }

    const usnCheck = validateUsnFormat(usn);
    if (!usnCheck.isValid) {
      setErrorMsg(usnCheck.message || 'Invalid USN format.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (studentToEdit) {
        const res = await updateStudent({
          ...studentToEdit,
          usn: usn.trim().toUpperCase(),
          name: name.trim(),
          email: email.trim() || `${usn.trim().toLowerCase()}@rit.edu`,
          phone: phone.trim(),
          branch,
          semester,
          admissionYear,
          admissionType,
          section,
          gender,
          status,
          totalFees: Number(totalFees),
          feesPaid: Number(feesPaid),
          dueDate,
          assignedPassword: assignedPassword.trim(),
        });
        if (!res.success) {
          setErrorMsg(res.message);
          setIsSubmitting(false);
          return;
        }
      } else {
        const res = await addStudent({
          usn: usn.trim().toUpperCase(),
          name: name.trim(),
          email: email.trim() || `${usn.trim().toLowerCase()}@rit.edu`,
          phone: phone.trim(),
          branch,
          semester,
          admissionYear,
          admissionType,
          section,
          gender,
          status,
          totalFees: Number(totalFees),
          feesPaid: Number(feesPaid),
          dueDate,
          assignedPassword: assignedPassword.trim(),
          feeStructure: {
            studentUsn: usn.trim().toUpperCase(),
            tuitionFee: Math.round(Number(totalFees) * 0.7),
            examFee: 5000,
            universityFee: Math.round(Number(totalFees) * 0.1),
            labFee: Math.round(Number(totalFees) * 0.1),
            libraryFee: 5000,
            otherFee: Math.round(Number(totalFees) * 0.05),
            totalAmount: Number(totalFees),
            academicYear: '2026-2027',
          },
        });
        if (!res.success) {
          setErrorMsg(res.message);
          setIsSubmitting(false);
          return;
        }
      }
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-100 overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white px-5 py-3.5 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <CollegeLogo size="md" className="ring-2 ring-amber-400" />
            <div>
              <h2 className="font-bold text-base">
                {studentToEdit ? 'Edit Student Details & Fee Assignment' : 'Add New Student Record'}
              </h2>
              <p className="text-xs text-blue-100">Rajeev Institute of Technology Student Database</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                USN / Registration Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={10}
                disabled={!!studentToEdit}
                placeholder="4RA24CS021"
                value={usn}
                onChange={(e) => {
                  const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
                  setUsn(val);
                  const parsed = parseUsnDetails(val);
                  if (parsed.isValid) {
                    if (parsed.branchName) setBranch(parsed.branchName as Branch);
                    if (parsed.admissionYearFull && ['2022', '2023', '2024', '2025', '2026'].includes(parsed.admissionYearFull)) {
                      setAdmissionYear(parsed.admissionYearFull as AdmissionYear);
                    }
                  }
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono uppercase focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:bg-slate-100"
              />
              <p className="text-[10px] text-slate-500 mt-1 font-mono">
                Format: 4RA + XX (Year) + CI/AD/ME/EC/CS/EE/IS + XXX (Roll No)
              </p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Student full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                placeholder="student@rit.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Contact Phone</label>
              <input
                type="text"
                placeholder="+91 9845X XXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Engineering Branch</label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value as Branch)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
              >
                <option value="AIML">AIML — CSE (AI & ML) [CI]</option>
                <option value="AIDS">AIDS — AI & Data Science [AD]</option>
                <option value="CSE">CSE — Computer Science [CS]</option>
                <option value="ISE">ISE — Information Science [IS]</option>
                <option value="ECE">ECE — Electronics & Comm. [EC]</option>
                <option value="EEE">EEE — Electrical & Electronics [EE]</option>
                <option value="Mechanical">Mechanical Engineering [ME]</option>
                <option value="Civil">Civil Engineering</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Semester</label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value as Semester)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
              >
                {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(s => (
                  <option key={s} value={s}>{s} Semester</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Admission Year</label>
              <select
                value={admissionYear}
                onChange={(e) => setAdmissionYear(e.target.value as AdmissionYear)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
              >
                <option value="2022">2022</option>
                <option value="2023">2023</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Admission Quota / Type</label>
              <select
                value={admissionType}
                onChange={(e) => setAdmissionType(e.target.value as AdmissionType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
              >
                <option value="KCET">KCET (Govt. Quota)</option>
                <option value="COMEDK">COMEDK</option>
                <option value="Management">Management Quota</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Section</label>
              <select
                value={section}
                onChange={(e) => setSection(e.target.value as Section)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Academic Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as StudentStatus)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500 bg-white"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Graduated">Graduated</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Assigned Student Portal Password <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={assignedPassword}
                onChange={(e) => setAssignedPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs focus:border-blue-500"
              />
            </div>
          </div>

          {/* Fee Assignment Section */}
          <div className="pt-3 border-t border-slate-200">
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider mb-2">
              Assigned College Fee Structure
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Total Annual Fees (INR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1000}
                  step={1000}
                  required
                  value={totalFees}
                  onChange={(e) => setTotalFees(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Initial Fees Paid (INR)</label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={feesPaid}
                  onChange={(e) => setFeesPaid(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-slate-900 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Fee Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>{studentToEdit ? 'Save Changes' : 'Create Student Record'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
