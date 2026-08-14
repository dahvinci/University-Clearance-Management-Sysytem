import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  UploadCloud, 
  Download, 
  AlertCircle, 
  BookOpen, 
  DollarSign, 
  Home, 
  Dribbble, 
  UserCheck, 
  CheckSquare, 
  FileCheck, 
  Info,
  ExternalLink
} from 'lucide-react';
import { JadeDB } from '../lib/db';
import { User, Department, ClearanceRequest, Certificate } from '../types';

interface StudentDashboardProps {
  student: User;
  onLogout: () => void;
  onViewCertificate: () => void;
}

export default function StudentDashboard({ student, onLogout, onViewCertificate }: StudentDashboardProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [requests, setRequests] = useState<ClearanceRequest[]>([]);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  
  // Apply states
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [uploadFile, setUploadFile] = useState<{ name: string; base64: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchData();
  }, [student.id]);

  const fetchData = () => {
    const allDepts = JadeDB.getDepartments();
    const allReqs = JadeDB.getClearanceRequests();
    const studentReqs = allReqs.filter(r => r.studentId === student.id);
    
    setDepartments(allDepts);
    setRequests(studentReqs);

    // Check for certificate
    const certs = JadeDB.getCertificates();
    const studCert = certs.find(c => c.studentId === student.id);
    setCertificate(studCert || null);
  };

  const getStatusIcon = (status: string | undefined) => {
    switch (status) {
      case 'cleared':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'declined':
        return <XCircle className="h-5 w-5 text-rose-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-amber-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string | undefined) => {
    switch (status) {
      case 'cleared':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            Cleared
          </span>
        );
      case 'declined':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
            Declined
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/40">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
            Pending Review
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            No Request Filed
          </span>
        );
    }
  };

  const getDeptIcon = (deptId: string) => {
    switch (deptId) {
      case 'library':
        return <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
      case 'finance':
        return <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
      case 'hostel':
        return <Home className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
      case 'sports':
        return <Dribbble className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
      default:
        return <UserCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
    }
  };

  // Convert the uploaded file to a base64 string so it can be saved in the local demo storage.
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadFile({
          name: file.name,
          base64: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadFile({
          name: file.name,
          base64: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit a clearance request only when the student has chosen a department and attached proof.
  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedDeptId) {
      setError('Please select a department.');
      return;
    }

    if (!uploadFile) {
      setError('Please attach a supporting file before submitting clearance proof.');
      return;
    }

    try {
      JadeDB.submitClearanceRequest(
        student.id,
        selectedDeptId,
        uploadFile?.base64 || undefined,
        uploadFile?.name || undefined
      );

      setSuccess(`Clearance request submitted successfully to ${selectedDeptId.toUpperCase()}.`);
      setSelectedDeptId(null);
      setUploadFile(null);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to submit clearance request.');
    }
  };

  // Calculate overall progress bar
  const clearedCount = requests.filter(r => r.status === 'cleared').length;
  const totalDepts = departments.length;
  const progressPercent = totalDepts > 0 ? Math.round((clearedCount / totalDepts) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Student Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">STUDENT PROFILE</div>
          <h2 className="text-2xl font-serif font-semibold text-slate-900 dark:text-white">{student.name}</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <span>Reg Number: <strong className="font-semibold text-slate-700 dark:text-slate-200 font-mono">{student.studentDetails?.regNumber}</strong></span>
            <span>•</span>
            <span>Course: <strong className="font-semibold text-slate-700 dark:text-slate-200">{student.studentDetails?.course}</strong></span>
            <span>•</span>
            <span>Class: <strong className="font-semibold text-slate-700 dark:text-slate-200">{student.studentDetails?.graduationYear}</strong></span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-all cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* Progress & Certificate Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Progress Tracker Card */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Overall Clearance Progress</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Your clearance progress across all departments</p>
              </div>
              <span className="text-2xl font-serif font-bold text-emerald-700 dark:text-emerald-400">{progressPercent}%</span>
            </div>

            {/* Custom styled progress track */}
            <div className="relative w-full h-3.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
              <motion.div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-emerald-600 to-teal-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>

            <div className="grid grid-cols-5 text-center text-[10px] font-semibold text-slate-400 dark:text-slate-500 pt-1">
              <span>0% Applied</span>
              <span>Library</span>
              <span>Finance</span>
              <span>Hostel</span>
              <span>100% Cleared</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-emerald-500" />
              <span>Cleared: <strong>{clearedCount}</strong> of <strong>{totalDepts}</strong> Departments</span>
            </div>
            <span>Status: <strong className={progressPercent === 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
              {progressPercent === 100 ? 'Eligible for Graduation Certificate' : 'Incomplete Clearance'}
            </strong></span>
          </div>
        </div>

        {/* Certificate Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-800 to-teal-950 text-white rounded-2xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          {/* Background Decorative Rings */}
          <div className="absolute right-0 bottom-0 opacity-10 translate-x-12 translate-y-12 h-64 w-64 rounded-full border-[8px] border-white"></div>
          <div className="absolute right-0 bottom-0 opacity-10 translate-x-16 translate-y-16 h-64 w-64 rounded-full border-[2px] border-white"></div>

          <div className="relative z-10 space-y-3">
            <div className="flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-emerald-400" />
              <span className="text-[10px] font-semibold tracking-widest uppercase text-emerald-300">GRADUATION STATUS</span>
            </div>
            
            <h3 className="text-lg font-serif font-bold tracking-tight">Jade University Clearance Certificate</h3>
            
            <p className="text-xs text-emerald-100/80 leading-relaxed">
              Once you are cleared by all five departments, your official digital certificate is compiled automatically, stamped with authenticity, and available for instant download.
            </p>
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-emerald-700/50">
            {certificate ? (
              <div className="space-y-3">
                <div className="bg-emerald-700/40 border border-emerald-500/30 p-2.5 rounded-xl flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-emerald-300 tracking-wide">CERTIFICATE READY</div>
                    <div className="text-xs font-mono truncate text-emerald-50">{certificate.hash}</div>
                  </div>
                  <div className="text-[10px] text-right text-emerald-200">
                    <div>Issued:</div>
                    <div className="font-semibold">{certificate.issueDate}</div>
                  </div>
                </div>
                
                <button
                  type="button"
                  id="btn-view-certificate"
                  onClick={onViewCertificate}
                  className="w-full py-2 bg-white hover:bg-emerald-50 text-emerald-950 font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  View &amp; Save Clearance Certificate
                </button>
              </div>
            ) : (
              <div className="text-center p-4 bg-emerald-950/40 border border-emerald-800/40 rounded-xl text-xs text-emerald-300">
                <Info className="h-4.5 w-4.5 mx-auto mb-1 text-emerald-400" />
                <span>Await 100% clearance across all departments to unlock and download your certificate.</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Main Grid: Status List (Left) & Request Submission (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Department Status Checklist */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-serif font-bold text-lg text-slate-800 dark:text-white">Departmental Clearance Checklist</h3>
            <span className="text-xs text-slate-400 dark:text-slate-500">Updated in real-time</span>
          </div>

          <div className="space-y-3" id="student-clearance-checklist">
            {departments.map((dept) => {
              const req = requests.find(r => r.departmentId === dept.id);
              
              return (
                <div 
                  key={dept.id} 
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 p-4 rounded-xl shadow-xs transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                >
                  <div className="flex gap-3.5 items-start">
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700/50 mt-0.5">
                      {getDeptIcon(dept.id)}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{dept.name}</h4>
                        {getStatusBadge(req?.status)}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">{dept.description}</p>
                      
                      {/* Requirements List (small) */}
                      <div className="pt-2 text-[10px] text-slate-400 dark:text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
                        <span className="font-semibold text-slate-500 dark:text-slate-400">Requires:</span>
                        {dept.requirements.map((reqText, idx) => (
                          <span key={idx} className="bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-100 dark:border-slate-700/30">
                            {reqText}
                          </span>
                        ))}
                      </div>

                      {/* Staff Remarks */}
                      {req?.remarks && (
                        <div className="mt-2.5 text-xs bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800 flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                          <Info className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <div className="leading-relaxed">
                            <span className="font-semibold">Remarks:</span> {req.remarks}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="self-end md:self-center">
                    {(!req || req.status === 'declined') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDeptId(dept.id);
                          setError('');
                          setSuccess('');
                          // Smooth scroll to apply card on mobile
                          document.getElementById('apply-form')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="px-3.5 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-950 rounded-lg transition-all cursor-pointer"
                      >
                        {req ? 'Re-Apply' : 'Submit Proof'}
                      </button>
                    )}
                    {req?.status === 'pending' && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                        <Clock className="h-3.5 w-3.5 text-amber-500" />
                        <span>In Review</span>
                      </div>
                    )}
                    {req?.status === 'cleared' && (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                        <span>Cleared</span>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>
        </div>

        {/* Submission panel where students attach proof and send a clearance request. */}
        <div className="lg:col-span-5" id="apply-form">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm sticky top-6 space-y-6">
            
            <div>
              <h3 className="font-serif font-bold text-lg text-slate-800 dark:text-white">File Clearance Application</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Submit receipts or declarations to expedite departmental sign-off.</p>
            </div>

            {/* Application Feedback */}
            {error && (
              <div className="flex items-start gap-2 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 p-3 rounded-lg text-xs border border-rose-100 dark:border-rose-900/50">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="flex items-start gap-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 p-3 rounded-lg text-xs border border-emerald-100 dark:border-emerald-900/50">
                <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Target Department</label>
                <select
                  value={selectedDeptId || ''}
                  onChange={(e) => {
                    setSelectedDeptId(e.target.value || null);
                    setError('');
                    setSuccess('');
                  }}
                  required
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                >
                  <option value="">Select Department...</option>
                  {departments.map((d) => {
                    // Filter: show if request is not cleared
                    const req = requests.find(r => r.departmentId === d.id);
                    if (req?.status === 'cleared') return null;
                    return (
                      <option key={d.id} value={d.id}>
                        {d.name} {req ? `(Declined - Reapply)` : ''}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Upload Receipts / Document (Required if selected, otherwise helpful) */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Upload Clearance Proof <span className="text-rose-500 font-medium">(Required)</span>
                </label>
                
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                    isDragging 
                      ? 'border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/10' 
                      : 'border-slate-200 dark:border-slate-800 hover:border-emerald-500/50'
                  }`}
                  onClick={() => document.getElementById('receipt-upload')?.click()}
                >
                  <input
                    type="file"
                    id="receipt-upload"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={handleFileChange}
                  />

                  <UploadCloud className="h-8 w-8 text-slate-400 mx-auto mb-2 group-hover:text-emerald-500" />
                  
                  {uploadFile ? (
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 line-clamp-1">
                        {uploadFile.name}
                      </div>
                      <div className="text-[10px] text-slate-400">File attached successfully</div>
                    </div>
                  ) : (
                    <div className="space-y-1 text-xs">
                      <div className="text-slate-700 dark:text-slate-300 font-medium">Drag &amp; drop file, or browse</div>
                      <div className="text-slate-400 text-[10px]">Supports PDF, PNG, JPG (Max 5MB)</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Clear Attached File */}
              {uploadFile && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setUploadFile(null)}
                    className="text-[10px] text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    Remove attached file
                  </button>
                </div>
              )}

              <button
                type="submit"
                id="btn-submit-clearance"
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Submit Clearance Request
              </button>
            </form>
          </div>
        </div>

      </div>

    </div>
  );
}
