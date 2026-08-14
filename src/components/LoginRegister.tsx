import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Shield, BookOpen, GraduationCap, ArrowRight, UserCheck, AlertCircle, RefreshCw } from 'lucide-react';
import { JadeDB } from '../lib/db';
import { validateStudentRegistrationInput } from '../lib/validation';
import { User } from '../types';

interface LoginRegisterProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginRegister({ onLoginSuccess }: LoginRegisterProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [isStaffMode, setIsStaffMode] = useState(false);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [course, setCourse] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const courses = [
    'B.Sc. Computer Science',
    'B.Sc. Information Technology',
    'Bachelor of Commerce',
    'B.Sc. Electrical Engineering',
    'Bachelor of Laws (LLB)',
    'Bachelor of Medicine'
  ];

  // Handle student or staff login and validate the email format for the student portal.
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError('Please enter your email.');
      return;
    }

    if (!isStaffMode && !/^[0-9]+@jade\.edu$/i.test(normalizedEmail)) {
      setError('Only emails starting with your admission number and ending with @jade.edu are accepted for student login.');
      return;
    }

    try {
      const user = JadeDB.findUserByEmail(email);
      if (!user) {
        setError('No account found with this email.');
        return;
      }

      // Simple password check
      if (user.password !== password) {
        setError('Incorrect password.');
        return;
      }

      // Safe user without password
      const safeUser: User = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        departmentId: user.departmentId,
        studentDetails: user.studentDetails
      };

      JadeDB.addLog(user.id, user.name, user.role, `Logged into the ${user.role} portal.`);
      onLoginSuccess(safeUser);
    } catch (err: any) {
      setError(err.message || 'An error occurred during login.');
    }
  };

  // Validate student registration details before creating a new account.
  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name || !email || !password || !regNumber || !course || !phone) {
      setError('Please fill in all fields.');
      return;
    }

    const validation = validateStudentRegistrationInput({ name, email, regNumber, phone });
    if (!validation.isValid) {
      setError(validation.error || 'Invalid registration details.');
      return;
    }

    try {
      JadeDB.registerStudent(name, email, password, regNumber, course, phone);
      setSuccess('Registration successful! Please login with your credentials.');
      setIsRegister(false);
      setEmail(email);
      setPassword(password);
    } catch (err: any) {
      setError(err.message || 'Failed to register.');
    }
  };

  const quickLogin = (personEmail: string, pass: string) => {
    setError('');
    setSuccess('');
    setEmail(personEmail);
    setPassword(pass);
    
    // Auto-login with selected
    setTimeout(() => {
      try {
        const user = JadeDB.findUserByEmail(personEmail);
        if (user && user.password === pass) {
          const safeUser: User = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            departmentId: user.departmentId,
            studentDetails: user.studentDetails
          };
          JadeDB.addLog(user.id, user.name, user.role, `Logged in via Quick Persona select.`);
          onLoginSuccess(safeUser);
        }
      } catch (err) {
        // Fallback
      }
    }, 100);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950">
      
      {/* Brand Hero Column (Left Side on Desktop) */}
      <div className="lg:col-span-5 bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-8">
            <div className="p-2.5 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
              <GraduationCap className="h-7 w-7 text-emerald-400" />
            </div>
            <span className="font-sans font-bold text-xl tracking-tight">JADE UNIVERSITY</span>
          </div>

          <div className="space-y-6 mt-12 lg:mt-24">
            <h1 className="text-3xl lg:text-4xl font-serif font-semibold tracking-tight leading-tight">
              Online Clearance &amp;<br />Certificate System
            </h1>
            <p className="text-emerald-200/80 max-w-md text-sm lg:text-base leading-relaxed">
              Verify department dues, submit proof of return, and download your authentic graduation clearance certificate instantly in a single unified dashboard.
            </p>
          </div>
        </div>

        {/* Feature List */}
        <div className="relative z-10 mt-12 lg:mt-0 space-y-4 border-t border-emerald-700/50 pt-6">
          <div className="flex items-center gap-3 text-sm text-emerald-100">
            <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
            <span>Immediate status checks across 5 core departments</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-emerald-100">
            <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
            <span>Auto-generated, secure digital certificates</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-emerald-100">
            <div className="h-2 w-2 rounded-full bg-emerald-400"></div>
            <span>Audited log tracking for total process transparency</span>
          </div>
        </div>
      </div>

      {/* Main authentication area where users switch between student and staff/admin access. */}
      <div className="lg:col-span-7 p-6 lg:p-12 flex flex-col justify-center">
        <div className="max-w-md w-full mx-auto space-y-8">
          
          {/* Header & Mode Switcher */}
          <div className="text-center lg:text-left">
            <h2 className="text-2xl font-serif font-bold text-slate-900 dark:text-white">
              {isRegister ? 'Create Student Account' : isStaffMode ? 'Staff Portal Login' : 'Student Portal Login'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {isRegister 
                ? 'Register to track and submit your clearance requests.' 
                : 'Enter your credentials to access your academic clearance records.'}
            </p>
            {!isRegister && (
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-2 font-medium">
                {isStaffMode
                  ? 'Staff and admin accounts use their department or admin email addresses.'
                  : 'Student login emails must follow the format admissionNumber@jade.edu.'}
              </p>
            )}
          </div>

          {/* Core Login/Register Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 lg:p-8 shadow-sm">
            
            {/* Tab Switches (Only if not registering) */}
            {!isRegister && (
              <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 mb-6">
                <button
                  type="button"
                  id="tab-student"
                  onClick={() => setIsStaffMode(false)}
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-all ${
                    !isStaffMode 
                      ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Student Portal
                </button>
                <button
                  type="button"
                  id="tab-staff"
                  onClick={() => setIsStaffMode(true)}
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-all ${
                    isStaffMode 
                      ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  Staff / Admin Portal
                </button>
              </div>
            )}

            {/* Notifications */}
            {error && (
              <div className="flex items-start gap-2 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 p-3 rounded-lg text-xs mb-4 border border-rose-100 dark:border-rose-900/50" id="login-error">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-start gap-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 p-3 rounded-lg text-xs mb-4 border border-emerald-100 dark:border-emerald-900/50" id="login-success">
                <UserCheck className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {/* Register Student Form */}
            {isRegister ? (
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    inputMode="text"
                    pattern="[A-Za-z ]*"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Reg Number</label>
                    <input
                      type="text"
                      required
                      value={regNumber}
                      onChange={(e) => setRegNumber(e.target.value)}
                      placeholder="e.g. 1012785"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 254712345678"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Academic Degree Course</label>
                  <select
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  >
                    <option value="">Select your course...</option>
                    {courses.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Institutional Email</label>
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. 1061999@jade.edu"
                    inputMode="email"
                    autoComplete="off"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <button
                  type="submit"
                  id="btn-register"
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </button>

                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(false);
                      setError('');
                    }}
                    className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Already have a student account? Log in
                  </button>
                </div>
              </form>
            ) : (
              // Login Form (Student, Staff, or Admin)
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isStaffMode ? "staff@jade.edu" : "student@jade.edu"}
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Password</label>
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <button
                  type="submit"
                  id="btn-login"
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  Sign In to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </button>

                {/* Back Link to register student */}
                {!isStaffMode && (
                  <div className="text-center mt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setIsRegister(true);
                        setError('');
                      }}
                      className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      New student? Register here
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>

          {/* Quick Persona Access for Testing (Examiners love this!) */}
          <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 mt-6">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
              <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Project Examiner Quick Demo Portal</span>
            </div>
            
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
              Select an account to log in instantly and verify distinct workflows.
            </p>

            <div className="grid grid-cols-2 gap-2 text-left">
              {/* Person 1: Student (Fully Cleared) */}
              <button
                type="button"
                onClick={() => quickLogin('dervick@jade.edu', 'dervick123')}
                className="p-2 bg-white dark:bg-slate-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 border border-slate-200 dark:border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
              >
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Student: Dervick</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">CS/0042/23 (Cleared)</div>
                <div className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 italic">Demo Certificate PDF</div>
              </button>

              {/* Person 2: Student (Pending) */}
              <button
                type="button"
                onClick={() => quickLogin('student@jade.edu', 'student123')}
                className="p-2 bg-white dark:bg-slate-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 border border-slate-200 dark:border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Student: Jane Doe</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">CS/0015/23 (Pending)</div>
                <div className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 italic">Demo clearance request</div>
              </button>

              {/* Person 3: Library Staff */}
              <button
                type="button"
                onClick={() => quickLogin('library@jade.edu', 'library123')}
                className="p-2 bg-white dark:bg-slate-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 border border-slate-200 dark:border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">Library Staff</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Samuel Kago</div>
                <div className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 italic">Approve student requests</div>
              </button>

              {/* Person 4: Admin */}
              <button
                type="button"
                onClick={() => quickLogin('admin@jade.edu', 'admin123')}
                className="p-2 bg-white dark:bg-slate-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 border border-slate-200 dark:border-slate-700 rounded-lg text-left transition-all group cursor-pointer"
              >
                <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">System Admin</div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Dr. Catherine Vance</div>
                <div className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 italic">Manage users & reports</div>
              </button>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 text-center">
              <button
                type="button"
                onClick={() => {
                  if (confirm('Are you sure you want to reset the database to its default pre-seeded state? This will restore all default users, requests, and certificates.')) {
                    JadeDB.reset();
                  }
                }}
                className="inline-flex items-center gap-1 text-[10px] text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Reset Demo Database to Seed State
              </button>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
