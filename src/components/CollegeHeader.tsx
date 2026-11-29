import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck,
  GraduationCap,
  LogOut,
  LogIn,
} from 'lucide-react';
import { CollegeLogo } from './CollegeLogo';

interface CollegeHeaderProps {
  onOpenLogin: (tab?: 'student' | 'admin') => void;
}

export const CollegeHeader: React.FC<CollegeHeaderProps> = ({ onOpenLogin }) => {
  const { currentUser, logout } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Title & Official College Logo */}
        <a
          href="#overview"
          onClick={(e) => {
            if (currentUser) e.preventDefault();
          }}
          className="flex items-center gap-3 shrink-0"
        >
          <CollegeLogo size="md" className="ring-2 ring-amber-400 shadow-sm" />
          <div className="leading-tight">
            <span className="block text-sm sm:text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
              Rajeev Institute of Technology
            </span>
            <span className="block text-xs font-semibold text-blue-700 whitespace-nowrap">
              Campus Pay-X
            </span>
          </div>
        </a>

        {/* Zone 2: Navigation Links (shown on main website interface before login) */}
        {!currentUser && (
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#overview"
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#workflow"
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Payment Flow
            </a>
            <a
              href="#services"
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Fee Services
            </a>
            <a
              href="#helpdesk"
              className="hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Helpdesk
            </a>
          </nav>
        )}

        {/* Zone 3: Login / Authenticated Account Action */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                {currentUser.role === 'admin' ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                ) : (
                  <GraduationCap className="w-4 h-4 text-blue-600" />
                )}
              </div>

              <div className="text-left hidden sm:block max-w-[180px]">
                <p className="text-xs font-semibold text-slate-800 leading-tight truncate">
                  {currentUser.displayName}
                </p>
                <p className="text-[11px] text-slate-500 font-medium truncate">
                  {currentUser.role === 'admin' ? 'Accounts Administrator' : `USN: ${currentUser.usn}`}
                </p>
              </div>

              <div className="h-5 w-px bg-slate-200"></div>

              <button
                type="button"
                onClick={logout}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-red-700 hover:bg-red-50 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                title="Logout and return to main website"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenLogin('student')}
              className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              aria-label="Login to Campus Pay-X"
            >
              <LogIn className="w-4 h-4" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
