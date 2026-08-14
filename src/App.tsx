import { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Sun, 
  Moon, 
  LogOut, 
  FileCheck, 
  Award,
  Shield,
  HelpCircle,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { JadeDB } from './lib/db';
import { User } from './types';

// Component imports
import LoginRegister from './components/LoginRegister';
import StudentDashboard from './components/StudentDashboard';
import DepartmentDashboard from './components/DepartmentDashboard';
import AdminDashboard from './components/AdminDashboard';
import CertificateView from './components/CertificateView';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [viewCertificate, setViewCertificate] = useState<boolean>(false);
  const [showSupportModal, setShowSupportModal] = useState<boolean>(false);

  // Restore the user's saved theme choice so the interface feels consistent across reloads.
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      return savedTheme === 'dark';
    }
    return false;
  });

  // Initialize the local database and restore the signed-in user when the app is reloaded.
  useEffect(() => {
    // Force clear cache and load fresh data from server on every app load
    JadeDB.clearCache();
    
    const savedUser = localStorage.getItem('jade_current_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (err) {
        localStorage.removeItem('jade_current_user');
      }
    }
  }, []);

  // Apply the current theme to the document root so the whole interface updates together.
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Store the active user in state and persist the session for later visits.
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('jade_current_user', JSON.stringify(user));
    setViewCertificate(false);
  };

  // Clear the active session and log the sign-out action for audit tracking.
  const handleLogout = () => {
    if (currentUser) {
      JadeDB.addLog(currentUser.id, currentUser.name, currentUser.role, `Logged out from portal.`);
    }
    setCurrentUser(null);
    setViewCertificate(false);
    localStorage.removeItem('jade_current_user');
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 flex flex-col transition-colors duration-300">
      
      {/* Top navigation bar with branding, theme controls, and quick help access. */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-emerald-700 rounded-lg text-white">
              <GraduationCap className="h-5.5 w-5.5" />
            </div>
            <div className="leading-tight">
              <div className="font-sans font-black text-sm tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Clearance Management System</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30 rounded-md">
                  CMS
                </span>
              </div>
              <div className="text-[10px] text-slate-400 font-medium hidden sm:block">Jade University Clearance Portal</div>
            </div>
          </div>

          {/* Center Navigation Info (Only when logged in) */}
          {currentUser && (
            <div className="hidden md:flex items-center gap-4">
              <span className="text-xs text-slate-400">Welcome,</span>
              <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200/50 dark:border-slate-700/50">
                <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{currentUser.name}</span>
                <span className="text-[9px] font-bold uppercase bg-emerald-700 text-white px-1.5 py-0.2 rounded-md">
                  {currentUser.role}
                </span>
              </div>
            </div>
          )}

          {/* Actions & Utilities */}
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span>DB Connected</span>
            </div>
            
            {/* Quick Manual / Help button */}
            <button
              type="button"
              id="btn-help-modal"
              onClick={() => setShowSupportModal(true)}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
              title="System Documentation & Handbook"
            >
              <HelpCircle className="h-4.5 w-4.5" />
            </button>

            {/* Dark Mode Toggler */}
            <button
              type="button"
              id="btn-toggle-theme"
              onClick={toggleTheme}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Log Out button (Mobile Header indicator) */}
            {currentUser && (
              <button
                type="button"
                id="btn-header-logout"
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                title="Log Out"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            )}

          </div>

        </div>
      </header>

      {/* Main Core Content Area */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {!currentUser ? (
            <motion.div
              key="auth"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <LoginRegister onLoginSuccess={handleLoginSuccess} />
            </motion.div>
          ) : viewCertificate && currentUser.role === 'student' ? (
            <motion.div
              key="cert"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <CertificateView 
                student={currentUser} 
                onBackToDashboard={() => setViewCertificate(false)} 
              />
            </motion.div>
          ) : currentUser.role === 'student' ? (
            <motion.div
              key="student"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <StudentDashboard 
                student={currentUser} 
                onLogout={handleLogout}
                onViewCertificate={() => setViewCertificate(true)}
              />
            </motion.div>
          ) : currentUser.role === 'staff' ? (
            <motion.div
              key="staff"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <DepartmentDashboard 
                staff={currentUser} 
                onLogout={handleLogout}
              />
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <AdminDashboard 
                admin={currentUser} 
                onLogout={handleLogout}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Corporate Academic Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 py-6 text-center text-xs text-slate-400 select-none">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <div>
            &copy; 2026 <strong className="font-semibold text-slate-500 dark:text-slate-300">Jade University</strong>. All institutional rights reserved.
          </div>
          <div className="flex justify-center gap-x-4 text-[10px] text-slate-400">
            <span>Student Graduation Docket Registry</span>
            <span>•</span>
            <span>Final Year CS Project Proposal</span>
            <span>•</span>
            <span>Secured Admin Gateway</span>
          </div>
        </div>
      </footer>

      {/* Support Handbook Modal */}
      {showSupportModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" id="help-modal">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl max-w-lg w-full space-y-4 shadow-xl">
            
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400">
                <Database className="h-5 w-5" />
                <h4 className="font-serif font-bold text-base text-slate-900 dark:text-white">CMS Project Handbook &amp; Flow</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm cursor-pointer font-semibold"
              >
                Close Handbook
              </button>
            </div>

            <div className="space-y-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-h-[350px] overflow-y-auto pr-1">
              
              <div className="space-y-1">
                <div className="font-bold text-slate-800 dark:text-slate-100">1. How to Demo Certificate PDF Downloads:</div>
                <p>
                  To make your final year demonstration incredibly smooth, log in as student <strong className="text-emerald-600 dark:text-emerald-400">Dervick Mukuria</strong> (using the quick-select card or typing <span className="font-mono">dervick@jade.edu</span> and password <span className="font-mono">dervick123</span>). Since Dervick is already fully cleared, the system will display a ready-to-print digital certificate immediately. Click "View Certificate" followed by "Download Official PDF" to generate a stunning, high-fidelity landscape vector certificate!
                </p>
              </div>

              <div className="space-y-1">
                <div className="font-bold text-slate-800 dark:text-slate-100">2. How to Test the Multi-Role Workflow:</div>
                <p>
                  Log in as student <strong className="text-slate-800 dark:text-slate-100">Jane Doe</strong> (<span className="font-mono">student@jade.edu</span> / <span className="font-mono">student123</span>). You will see she is still pending and declined in multiple areas. In her portal, click "Re-Apply" next to the Hostel department and upload a receipt image. Log out, then click the "Library Staff" or "System Admin" quick logins to approve or decline the new request with remarks. Once all 5 departments mark Jane as Cleared, her certificate unlocks automatically!
                </p>
              </div>

              <div className="space-y-1">
                <div className="font-bold text-slate-800 dark:text-slate-100">3. System Security &amp; Audit Logs:</div>
                <p>
                  Log in as <strong className="text-slate-800 dark:text-slate-100">Admin</strong> (<span className="font-mono">admin@jade.edu</span> / <span className="font-mono">admin123</span>) and navigate to the "System Audit Logs" tab. This page records every action taken across the entire network, documenting student registrations, staff clearances, file submissions, and auto-generated certificates in a tamper-proof stream.
                </p>
              </div>

              <div className="space-y-1">
                <div className="font-bold text-slate-800 dark:text-slate-100">4. Database Architecture:</div>
                <p>
                  The system runs on a client-side relational storage system simulating the requested schema (<span className="font-mono">users</span>, <span className="font-mono">departments</span>, <span className="font-mono">clearances</span>, <span className="font-mono">certificates</span>, <span className="font-mono">audit_logs</span>) in `localStorage`. You can reset the entire database to its pristine pre-seeded values at any time using the "Reset DB" button.
                </p>
              </div>

            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-[10px] text-center text-slate-400">
              Created for final year project presentation, June 2026.
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
