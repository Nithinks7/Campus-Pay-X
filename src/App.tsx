/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CollegeHeader } from './components/CollegeHeader';
import { LandingPage } from './components/LandingPage';
import { StudentDashboard } from './components/StudentDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { LoginModal } from './components/LoginModal';
import { ShieldCheck, Mail, Phone, MapPin, QrCode, LogIn } from 'lucide-react';
import { OFFICIAL_UPI_ID, COLLEGE_PAYEE_NAME } from './lib/upi';
import { CollegeLogo } from './components/CollegeLogo';

const MainContent: React.FC = () => {
  const { currentUser } = useAuth();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [loginTab, setLoginTab] = useState<'student' | 'admin'>('student');

  const handleOpenLogin = (tab: 'student' | 'admin' = 'student') => {
    setLoginTab(tab);
    setIsLoginOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* College Header */}
      <CollegeHeader onOpenLogin={handleOpenLogin} />

      {/* Main View: Landing Page before login / after logout, or Role Dashboard when signed in */}
      <main className="flex-1">
        {!currentUser ? (
          <LandingPage onOpenLogin={handleOpenLogin} />
        ) : currentUser.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <StudentDashboard />
        )}
      </main>

      {/* Official College Footer */}
      <footer className="bg-slate-900 text-white border-t border-slate-800 text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Col 1: College Info */}
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-3.5">
                <CollegeLogo size="lg" className="ring-2 ring-amber-400" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base tracking-tight text-white uppercase">
                    Rajeev Institute of Technology
                  </h3>
                  <p className="text-[11px] text-blue-300">
                    Campus Pay-X · Official Student Fee Management Portal
                  </p>
                </div>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed max-w-md">
                Affiliated to Visvesvaraya Technological University (VTU), Belagavi, and approved by the All India Council for Technical Education (AICTE), New Delhi.
              </p>
              <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>
                  Plot No. 1-D, Growth Center, Industrial Area, B-M Bypass Road, Hassan - 573201, Karnataka
                </span>
              </div>
            </div>

            {/* Col 2: Direct UPI Payment Details */}
            <div className="space-y-2.5">
              <h4 className="font-bold text-xs uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5" />
                <span>Official UPI Payee</span>
              </h4>
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 space-y-1">
                <p className="text-[10px] text-slate-400 uppercase font-semibold">
                  Designated College UPI ID
                </p>
                <p className="font-mono font-bold text-emerald-400 text-sm select-all">
                  {OFFICIAL_UPI_ID}
                </p>
                <p className="text-[11px] text-slate-300">{COLLEGE_PAYEE_NAME}</p>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                Direct UPI transfers with 12-digit UTR verification. No third-party payment gateways.
              </p>
            </div>

            {/* Col 3: Accounts Helpdesk */}
            <div className="space-y-2.5">
              <h4 className="font-bold text-xs uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Accounts Section Helpdesk</span>
              </h4>
              <div className="space-y-1.5 text-slate-300 text-xs">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className="font-mono text-[11px]">accounts@rit.edu</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>+91 8172 240 600 / 601</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-400 pt-1">
                Accounts Office Hours: Mon - Sat · 9:00 AM - 5:00 PM
              </p>
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => handleOpenLogin('student')}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 hover:text-white transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Portal Login</span>
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-slate-800 mt-8 pt-6 flex flex-wrap justify-between items-center gap-3 text-slate-400 text-[11px]">
            <p>© {new Date().getFullYear()} Rajeev Institute of Technology, Hassan. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span>Campus Pay-X Student Fee System</span>
              <span>·</span>
              <span>Zero Convenience Charges</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        initialTab={loginTab}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}
