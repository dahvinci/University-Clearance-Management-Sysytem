import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Layers, 
  FileCheck2, 
  Clock, 
  Search, 
  UserPlus, 
  Trash2, 
  History, 
  Plus, 
  Check, 
  X, 
  TrendingUp, 
  ArrowRight,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { JadeDB } from '../lib/db';
import { User, Department, ClearanceRequest, Certificate, AuditLog } from '../types';

interface AdminDashboardProps {
  admin: User;
  onLogout: () => void;
}

export default function AdminDashboard({ admin, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'progress' | 'users' | 'depts' | 'logs'>('progress');
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [requests, setRequests] = useState<ClearanceRequest[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Forms states
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'student' as 'student' | 'staff' | 'admin',
    departmentId: '',
    regNumber: '',
    course: '',
    phoneNumber: ''
  });
  const [newDept, setNewDept] = useState({
    name: '',
    description: '',
    reqText: '' // Comma separated requirements
  });

  const availableCourses = [
    'B.Sc. Computer Science',
    'B.Sc. Information Technology',
    'Bachelor of Commerce',
    'B.Sc. Electrical Engineering',
    'Bachelor of Laws (LLB)',
    'Bachelor of Medicine'
  ];

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setUsers(JadeDB.getUsers());
    setDepartments(JadeDB.getDepartments());
    setRequests(JadeDB.getClearanceRequests());
    setCertificates(JadeDB.getCertificates());
    setLogs(JadeDB.getAuditLogs());
  };

  // Create a student, staff, or admin account from the admin control panel.
  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const { name, email, role, departmentId, regNumber, course, phoneNumber } = newUser;

    if (!name || !email) {
      setFormError('Please fill in Name and Email.');
      return;
    }

    try {
      if (role === 'student') {
        if (!regNumber || !course) {
          setFormError('Registration number and Course are required for students.');
          return;
        }
        JadeDB.registerStudent(
          name, 
          email, 
          'student123', // Default student password
          regNumber, 
          course, 
          phoneNumber || '+254 700 000000'
        );
        setFormSuccess(`Student ${name} registered successfully.`);
      } else {
        JadeDB.addStaffOrAdmin(
          name, 
          email, 
          role, 
          role === 'staff' ? departmentId : undefined,
          role === 'admin' ? 'admin123' : 'staff123'
        );
        setFormSuccess(`${role === 'admin' ? 'Administrator' : 'Staff'} ${name} created successfully.`);
      }

      // Reset form
      setNewUser({
        name: '',
        email: '',
        role: 'student',
        departmentId: '',
        regNumber: '',
        course: '',
        phoneNumber: ''
      });
      fetchData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create user account.');
    }
  };

  const handleDeleteUser = (id: string) => {
    if (confirm('Are you sure you want to delete this account? This action is irreversible.')) {
      try {
        JadeDB.deleteUser(id);
        fetchData();
      } catch (err: any) {
        alert(err.message || 'Failed to delete user.');
      }
    }
  };

  // Create a new department and its required clearance steps from the admin dashboard.
  const handleCreateDept = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    const { name, description, reqText } = newDept;
    if (!name || !description) {
      setFormError('Please enter Name and Description for the department.');
      return;
    }

    const requirements = reqText
      .split(',')
      .map(r => r.trim())
      .filter(r => r.length > 0);

    try {
      JadeDB.createDepartment(name, description, requirements);
      setFormSuccess(`Department "${name}" created successfully.`);
      setNewDept({
        name: '',
        description: '',
        reqText: ''
      });
      fetchData();
    } catch (err: any) {
      setFormError(err.message || 'Failed to create department.');
    }
  };

  const handleDeleteDept = (id: string) => {
    if (confirm('Delete this department? Warning: This will also delete any associated student clearance requests and revoke certificate statuses.')) {
      try {
        JadeDB.deleteDepartment(id);
        fetchData();
      } catch (err: any) {
        alert(err.message || 'Failed to delete department.');
      }
    }
  };

  // Filtering progress list
  const students = users.filter(u => u.role === 'student');
  const filteredStudents = students.filter(std => {
    const term = searchQuery.toLowerCase();
    return (
      std.name.toLowerCase().includes(term) ||
      std.studentDetails?.regNumber.toLowerCase().includes(term) ||
      std.studentDetails?.course.toLowerCase().includes(term)
    );
  });

  // Calculate stats
  const totalStudents = students.length;
  const fullyCleared = certificates.length;
  const pendingClearance = totalStudents - fullyCleared;

  // Render tiny badge dots for department progress monitoring
  const getDeptBadgeStatus = (studentId: string, deptId: string) => {
    const req = requests.find(r => r.studentId === studentId && r.departmentId === deptId);
    if (!req) {
      return (
        <span className="inline-flex items-center justify-center h-5 px-1.5 rounded-md text-[9px] font-medium bg-slate-50 dark:bg-slate-800 text-slate-400 border border-slate-200/50 dark:border-slate-700/50" title="No request submitted yet">
          None
        </span>
      );
    }
    if (req.status === 'cleared') {
      return (
        <span className="inline-flex items-center justify-center h-5 px-1.5 rounded-md text-[9px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30" title={`Cleared! ${req.remarks}`}>
          Cleared
        </span>
      );
    }
    if (req.status === 'declined') {
      return (
        <span className="inline-flex items-center justify-center h-5 px-1.5 rounded-md text-[9px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30" title={`Declined! Remarks: ${req.remarks}`}>
          Declined
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center h-5 px-1.5 rounded-md text-[9px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30" title={`Pending Review. remarks: ${req.remarks}`}>
        Pending
      </span>
    );
  };

  // Generate printable CSV clearance report
  const handleExportReport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Student Name,Reg Number,Course,Clearance Percentage,Certificate Issued,Issue Date\n";
    
    students.forEach(std => {
      const studentReqs = requests.filter(r => r.studentId === std.id);
      const clearedCount = studentReqs.filter(r => r.status === 'cleared').length;
      const progressPercent = departments.length > 0 ? Math.round((clearedCount / departments.length) * 100) : 0;
      
      const cert = certificates.find(c => c.studentId === std.id);
      const isIssued = cert ? "Yes" : "No";
      const issueDate = cert ? cert.issueDate : "N/A";

      csvContent += `"${std.name}","${std.studentDetails?.regNumber}","${std.studentDetails?.course}","${progressPercent}%","${isIssued}","${issueDate}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Jade_University_Clearance_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      users: JadeDB.getUsers(),
      departments: JadeDB.getDepartments(),
      clearances: JadeDB.getClearanceRequests(),
      certificates: JadeDB.getCertificates(),
      logs: JadeDB.getAuditLogs()
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `clearance-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Admin Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">SYSTEM CONTROL PANEL</div>
          <h2 className="text-2xl font-serif font-semibold text-slate-900 dark:text-white">University Administration</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Welcome back, <strong className="font-semibold text-slate-700 dark:text-slate-200">{admin.name}</strong> • System Admin
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (confirm('Are you sure you want to reset the database? All custom modifications will be returned to seed state.')) {
                JadeDB.reset();
              }
            }}
            className="px-3.5 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 border border-rose-200/50 hover:bg-rose-50/50 dark:border-rose-900/50 dark:hover:bg-rose-950/20 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1"
          >
            <RefreshCw className="h-3 w-3" />
            Reset DB
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-all cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* Core Admin System Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="admin-stats-counters">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Total Students</span>
          </div>
          <div className="text-2xl font-serif font-bold text-slate-900 dark:text-white mt-1">{totalStudents}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Departments</span>
          </div>
          <div className="text-2xl font-serif font-bold text-slate-900 dark:text-white mt-1">{departments.length}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs border-l-4 border-l-emerald-500">
          <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <FileCheck2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Certificates Issued</span>
          </div>
          <div className="text-2xl font-serif font-bold text-emerald-600 dark:text-emerald-400 mt-1">{fullyCleared}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs border-l-4 border-l-amber-500">
          <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-amber-500" />
            <span>Pending Clearance</span>
          </div>
          <div className="text-2xl font-serif font-bold text-amber-600 dark:text-amber-400 mt-1">{pendingClearance}</div>
        </div>
      </div>

      {/* Main Admin Tab Switches */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="flex gap-6 -mb-px">
          {[
            { id: 'progress', label: 'Monitor Progress & Reports', icon: TrendingUp },
            { id: 'users', label: 'Student & Staff Accounts', icon: Users },
            { id: 'depts', label: 'Academic Departments', icon: Layers },
            { id: 'logs', label: 'System Audit Logs', icon: History }
          ].map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                id={`admin-tab-${tab.id}`}
                onClick={() => {
                  setActiveTab(tab.id as any);
                  setFormError('');
                  setFormSuccess('');
                }}
                className={`pb-4 px-1 border-b-2 font-medium text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800'
                }`}
              >
                <IconComponent className="h-4.5 w-4.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Dynamic Tabs Body */}
      <div>
        
        {/* TAB 1: PROGRESS & REPORTS */}
        {activeTab === 'progress' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-lg text-slate-800 dark:text-white">Active Clearance Queue</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Review real-time departmental clear statuses for each registered student.</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  id="btn-export-csv"
                  onClick={handleExportReport}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-950 font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <FileCheck2 className="h-3.5 w-3.5" />
                  <span>Download CSV Progress Report</span>
                </button>
                <button
                  type="button"
                  id="btn-export-backup"
                  onClick={handleExportBackup}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Download Backup</span>
                </button>
              </div>
            </div>

            {/* Search filter bar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter student name, course or reg number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Clearance Progress Grid Matrix Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Student Info</th>
                      <th className="p-4">Graduation Course</th>
                      {departments.map(d => (
                        <th key={d.id} className="p-4 text-center">{d.name.replace(' Department', '')}</th>
                      ))}
                      <th className="p-4 text-right">Progress</th>
                      <th className="p-4 text-right">Certificate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((std) => {
                        const studentReqs = requests.filter(r => r.studentId === std.id);
                        const clearedCount = studentReqs.filter(r => r.status === 'cleared').length;
                        const progressPercent = departments.length > 0 ? Math.round((clearedCount / departments.length) * 100) : 0;
                        const isCertIssued = certificates.some(c => c.studentId === std.id);

                        return (
                          <tr key={std.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-slate-700 dark:text-slate-300">
                            <td className="p-4">
                              <div className="font-semibold text-slate-950 dark:text-white text-sm">{std.name}</div>
                              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{std.studentDetails?.regNumber}</div>
                            </td>
                            <td className="p-4 font-medium">{std.studentDetails?.course}</td>
                            {departments.map(dept => (
                              <td key={dept.id} className="p-4 text-center">
                                {getDeptBadgeStatus(std.id, dept.id)}
                              </td>
                            ))}
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <span className="font-mono font-bold text-slate-900 dark:text-white">{progressPercent}%</span>
                                <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/30">
                                  <div className="h-full bg-emerald-500" style={{ width: `${progressPercent}%` }}></div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-right">
                              {isCertIssued ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-100/30">
                                  Issued
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                                  Pending
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={5 + departments.length} className="p-8 text-center text-slate-500 dark:text-slate-400">
                          No student academic profiles match your query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab for managing users, staff accounts, and student registrations. */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Create User Form */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5 h-fit">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">Register New Account</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Provision students, department staff, or system admins.</p>
              </div>

              {formError && (
                <div className="flex items-start gap-2 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 p-3 rounded-lg text-xs border border-rose-100 dark:border-rose-900/50">
                  <X className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}
              {formSuccess && (
                <div className="flex items-start gap-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 p-3 rounded-lg text-xs border border-emerald-100 dark:border-emerald-900/50">
                  <Check className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">User Role</label>
                  <select
                    value={newUser.role}
                    onChange={(e) => {
                      setNewUser({
                        ...newUser,
                        role: e.target.value as any,
                        departmentId: e.target.value === 'staff' ? departments[0]?.id || '' : ''
                      });
                      setFormError('');
                      setFormSuccess('');
                    }}
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  >
                    <option value="student">Student</option>
                    <option value="staff">Department Staff</option>
                    <option value="admin">System Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    placeholder="e.g. Prof. Arthur Pendelton"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Email Address</label>
                  <input
                    type="text"
                    required
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="e.g. 1061999@jade.edu"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                  <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                    {newUser.role === 'student'
                      ? 'Student email must use the format admissionNumber@jade.edu.'
                      : 'Use the staff or admin email address for this account.'}
                  </p>
                </div>

                {/* Conditional Fields for Staff */}
                {newUser.role === 'staff' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Assigned Department</label>
                    <select
                      value={newUser.departmentId}
                      onChange={(e) => setNewUser({ ...newUser, departmentId: e.target.value })}
                      required
                      className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                    >
                      <option value="">Select Department...</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Conditional Fields for Student */}
                {newUser.role === 'student' && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Reg Number</label>
                        <input
                          type="text"
                          required
                          value={newUser.regNumber}
                          onChange={(e) => setNewUser({ ...newUser, regNumber: e.target.value })}
                          placeholder="e.g. 1061999"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                        />
                        <p className="mt-1 text-[10px] text-slate-500 dark:text-slate-400">Use a numeric admission number between 1012785 and 1069999.</p>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Phone</label>
                        <input
                          type="text"
                          value={newUser.phoneNumber}
                          onChange={(e) => setNewUser({ ...newUser, phoneNumber: e.target.value })}
                          placeholder="+254 7..."
                          className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Course</label>
                      <select
                        value={newUser.course}
                        onChange={(e) => setNewUser({ ...newUser, course: e.target.value })}
                        required
                        className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                      >
                        <option value="">Select a course...</option>
                        {availableCourses.map((course) => (
                          <option key={course} value={course}>{course}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  id="btn-admin-add-user"
                  className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-1"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Provision Account</span>
                </button>
              </form>
            </div>

            {/* Users List Table */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Name &amp; ID</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role/Department</th>
                      <th className="p-4 text-center">Status Info</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {users.map((u) => {
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-slate-700 dark:text-slate-300">
                          <td className="p-4">
                            <div className="font-semibold text-slate-950 dark:text-white">{u.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {u.id}</div>
                          </td>
                          <td className="p-4 font-mono">{u.email}</td>
                          <td className="p-4 font-medium capitalize">
                            <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold border ${
                              u.role === 'admin' 
                                ? 'bg-indigo-50 border-indigo-200/50 text-indigo-700 dark:bg-indigo-950/20 dark:border-indigo-900/30 dark:text-indigo-400'
                                : u.role === 'staff'
                                  ? 'bg-amber-50 border-amber-200/50 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400'
                                  : 'bg-emerald-50 border-emerald-200/50 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400'
                            }`}>
                              {u.role === 'staff' ? `Staff: ${u.departmentId}` : u.role}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            {u.role === 'student' ? (
                              <span className="text-[10px] font-mono text-slate-500">
                                Reg: {u.studentDetails?.regNumber}
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-medium">University Officer</span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            {u.id !== admin.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded transition-all cursor-pointer"
                                title="Delete user"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic font-medium px-2">Active</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: DEPARTMENT MANAGEMENT */}
        {activeTab === 'depts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Create Department Form */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5 h-fit">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">Register Department</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Add new verification pillars to the student clearance checklist.</p>
              </div>

              {formError && (
                <div className="flex items-start gap-2 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 p-3 rounded-lg text-xs border border-rose-100 dark:border-rose-900/50">
                  <X className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}
              {formSuccess && (
                <div className="flex items-start gap-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 p-3 rounded-lg text-xs border border-emerald-100 dark:border-emerald-900/50">
                  <Check className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <form onSubmit={handleCreateDept} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Department Name</label>
                  <input
                    type="text"
                    required
                    value={newDept.name}
                    onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                    placeholder="e.g. Alumni Association"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Description</label>
                  <textarea
                    required
                    rows={2}
                    value={newDept.description}
                    onChange={(e) => setNewDept({ ...newDept, description: e.target.value })}
                    placeholder="Briefly state what this office clears..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Clearance Conditions <span className="text-slate-400 font-normal">(Comma separated list of rules)</span>
                  </label>
                  <input
                    type="text"
                    value={newDept.reqText}
                    onChange={(e) => setNewDept({ ...newDept, reqText: e.target.value })}
                    placeholder="e.g. Pay Alumni fee of $20, Complete alumni survey"
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <button
                  type="submit"
                  id="btn-admin-add-dept"
                  className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Register Department</span>
                </button>
              </form>
            </div>

            {/* Departments List Grid */}
            <div className="lg:col-span-7 space-y-3">
              {departments.map((dept) => {
                return (
                  <div 
                    key={dept.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs flex justify-between items-start gap-4"
                  >
                    <div className="space-y-2">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-950 dark:text-white capitalize">{dept.name}</h4>
                        <span className="text-[10px] font-mono text-slate-400 uppercase">SYS ID: {dept.id}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{dept.description}</p>
                      
                      {/* Requirements Tags */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {dept.requirements.map((r, idx) => (
                          <span key={idx} className="text-[9px] bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200/50 dark:border-slate-700/30 text-slate-500 font-medium">
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteDept(dept.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 rounded transition-all cursor-pointer shrink-0"
                      title="Delete department"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>

          </div>
        )}

        {/* TAB 4: SYSTEM AUDIT LOGS */}
        {activeTab === 'logs' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-lg text-slate-800 dark:text-white">Active Security &amp; Operations Logs</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Chronological list of administrative actions and automated processes.</p>
            </div>

            <div className="bg-slate-900 dark:bg-black border border-slate-950 p-5 rounded-2xl max-h-[500px] overflow-y-auto font-mono text-xs text-slate-300 space-y-3.5 shadow-inner">
              {logs.length > 0 ? (
                logs.map((log) => {
                  return (
                    <div key={log.id} className="border-b border-slate-800 pb-2.5 last:border-0 last:pb-0 leading-relaxed flex items-start gap-2.5">
                      <span className="text-emerald-500 shrink-0 font-bold">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                      <div>
                        <span className="text-teal-400 font-semibold">{log.actorName}</span>
                        <span className="text-slate-500 text-[10px] mx-1 capitalize">({log.actorRole})</span>
                        <span className="text-slate-300">{log.action}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-slate-500">
                  No active logs found in buffer.
                </div>
              )}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
