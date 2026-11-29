import React, { useState, useEffect } from 'react';
import { 
  X, 
  GraduationCap, 
  ShieldCheck, 
  LogIn, 
  Lock, 
  AlertCircle, 
  ArrowRight,
  UserCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CollegeLogo } from './CollegeLogo';
import { validateUsnFormat } from '../lib/usn';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'student' | 'admin';
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, initialTab = 'student' }) => {
  const { loginAsStudent, loginAsAdmin, loginWithGoogle, students } = useAuth();
  const [tab, setTab] = useState<'student' | 'admin'>(initialTab);
  const [usn, setUsn] = useState('4RA23CS001');
  const [password, setPassword] = useState('Password@123');
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setErrorMsg('');
      setAdminId('');
      setAdminPassword('');
      setShowAdminPassword(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const usnCheck = validateUsnFormat(usn);
    if (!usnCheck.isValid) {
      setErrorMsg(usnCheck.message || 'Invalid USN format.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await loginAsStudent(usn, password);
      if (!res.success) {
        setErrorMsg(res.message || 'Login failed. Please check USN and password.');
      } else {
        onClose();
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Login error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await loginAsAdmin(adminId, adminPassword);
      if (!res.success) {
        setErrorMsg(res.message || 'Invalid Admin ID or Password.');
      } else {
        setAdminId('');
        setAdminPassword('');
        onClose();
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Admin login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminGoogleSignIn = async () => {
    setErrorMsg('');
    setIsLoading(true);
    try {
      const res = await loginWithGoogle();
      if (!res.success) {
        setErrorMsg(res.message || 'Google Sign-in failed.');
      } else {
        onClose();
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden my-6">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-800 to-indigo-900 text-white p-5 text-center relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer"
            aria-label="Close login modal"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex justify-center mb-2.5">
            <CollegeLogo size="lg" className="ring-3 ring-amber-400 shadow-xl shadow-blue-950/40" />
          </div>
          <h2 className="font-extrabold text-lg tracking-tight">CAMPUS PAY-X</h2>
          <p className="text-xs text-blue-200">Rajeev Institute of Technology Fee Portal</p>

          {/* Tab Switcher */}
          <div className="flex bg-black/20 p-1 rounded-xl mt-4 max-w-xs mx-auto">
            <button
              type="button"
              onClick={() => {
                setTab('student');
                setErrorMsg('');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === 'student' ? 'bg-white text-blue-900 shadow-xs' : 'text-blue-100 hover:text-white'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Student Portal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('admin');
                setErrorMsg('');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                tab === 'admin' ? 'bg-white text-blue-900 shadow-xs' : 'text-blue-100 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin / Staff</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {tab === 'student' ? (
            <form onSubmit={handleStudentSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  University Seat Number (USN)
                </label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  placeholder="4RA23CS001"
                  value={usn}
                  onChange={(e) => {
                    setUsn(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10));
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono uppercase text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
                <p className="text-[11px] text-slate-500 mt-1 font-mono">
                  Format: 4RA + XX (Year) + CI/AD/ME/EC/CS/EE/IS + XXX (Roll No)
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Assigned Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-blue-500 focus:outline-none"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Default: <span className="font-mono text-slate-600">Password@123</span>
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>{isLoading ? 'Verifying...' : 'Sign In as Student'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Demo Quick Logins */}
              <div className="pt-3 border-t border-slate-100">
                <span className="text-[11px] text-slate-500 block mb-2 font-medium">
                  Quick Demo Student Accounts:
                </span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  {students.slice(0, 4).map(s => (
                    <button
                      key={s.usn}
                      type="button"
                      onClick={() => {
                        setUsn(s.usn);
                        setPassword('Password@123');
                        loginAsStudent(s.usn);
                        onClose();
                      }}
                      className="p-2 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 text-left text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
                    >
                      <span className="font-mono font-bold block">{s.usn}</span>
                      <span className="truncate block text-slate-500">{s.name} ({s.branch})</span>
                    </button>
                  ))}
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Authorized Accounts Administration</span>
                </p>
                <p className="text-blue-700 leading-relaxed">
                  Enter your official RIT Administrator ID and password to verify UTR transactions and manage student fee records.
                </p>
              </div>

              <form onSubmit={handleAdminSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="adminIdInput"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Administrator ID
                  </label>
                  <div className="relative">
                    <input
                      id="adminIdInput"
                      type="text"
                      required
                      autoComplete="username"
                      placeholder="Enter Admin ID"
                      value={adminId}
                      onChange={(e) => {
                        setAdminId(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 font-mono text-sm text-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                    />
                    <UserCheck className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="adminPasswordInput"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Admin Password
                  </label>
                  <div className="relative">
                    <input
                      id="adminPasswordInput"
                      type={showAdminPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      placeholder="Enter Admin Password"
                      value={adminPassword}
                      onChange={(e) => {
                        setAdminPassword(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword((prev) => !prev)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                      aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                    >
                      {showAdminPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>{isLoading ? 'Verifying Credentials...' : 'Sign In as Administrator'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-slate-400 text-[10px]">Or</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isLoading}
                onClick={handleAdminGoogleSignIn}
                className="w-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Sign in with Authorized Google Account</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
