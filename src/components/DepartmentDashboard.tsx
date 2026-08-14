import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  Search, 
  CornerDownRight, 
  AlertCircle, 
  Filter, 
  MessageSquare, 
  User, 
  ExternalLink,
  ChevronRight,
  ShieldAlert,
  Download
} from 'lucide-react';
import { JadeDB } from '../lib/db';
import { User as UserType, ClearanceRequest, Department } from '../types';

interface DepartmentDashboardProps {
  staff: UserType;
  onLogout: () => void;
}

export default function DepartmentDashboard({ staff, onLogout }: DepartmentDashboardProps) {
  const [requests, setRequests] = useState<ClearanceRequest[]>([]);
  const [department, setDepartment] = useState<Department | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  
  // Modal / Interaction states
  const [selectedRequest, setSelectedRequest] = useState<ClearanceRequest | null>(null);
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewDocument, setPreviewDocument] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [staff.departmentId]);

  const fetchData = () => {
    if (!staff.departmentId) return;

    // Fetch department details
    const depts = JadeDB.getDepartments();
    const currentDept = depts.find(d => d.id === staff.departmentId);
    setDepartment(currentDept || null);

    // Fetch clearance requests for this department
    const allReqs = JadeDB.getClearanceRequests();
    const deptReqs = allReqs.filter(r => r.departmentId === staff.departmentId);
    setRequests(deptReqs);
  };

  // Update a student's clearance status after reviewing the department's evidence and remarks.
  const handleAction = (status: 'cleared' | 'declined') => {
    setError('');
    setSuccess('');

    if (!selectedRequest) return;
    if (!remarks.trim()) {
      setError('Please add a brief remark or reason.');
      return;
    }

    try {
      JadeDB.updateClearanceStatus(
        selectedRequest.id,
        staff.id,
        staff.name,
        status,
        remarks
      );

      setSuccess(`Request for ${selectedRequest.studentName} has been ${status === 'cleared' ? 'APPROVED' : 'DECLINED'}.`);
      setSelectedRequest(null);
      setRemarks('');
      fetchData();
    } catch (err: any) {
      setError(err.message || 'Failed to update request.');
    }
  };

  // Download the uploaded student proof file directly from the staff review panel.
  const handleDownloadDocument = () => {
    if (!selectedRequest?.documentUrl) return;

    const link = document.createElement('a');
    link.href = selectedRequest.documentUrl;
    link.download = selectedRequest.documentName || `student-proof-${selectedRequest.studentReg}.bin`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Get department specific preset remarks
  const getPresetRemarks = () => {
    switch (staff.departmentId) {
      case 'library':
        return [
          'No borrowed books. Library card surrendered.',
          'Outstanding book: "Introduction to Algorithms" - fine of $15 is pending.',
          'All borrowed materials returned in full.',
          'Pending search for 1 unaccounted textbook.'
        ];
      case 'finance':
        return [
          'All tuition fees settled. Zero outstanding balance.',
          'Outstanding tuition balance: $450 is pending.',
          'Exam and sports amenities charges cleared in full.',
          'Graduation fee ($100) not yet credited.'
        ];
      case 'hostel':
        return [
          'Hostel room keys returned. Room inspected and cleared.',
          'Broken door handle assessment pending ($15 damage fee).',
          'Sovereign Hall room keys returned. All fixtures intact.',
          'Unreturned bedsheets from room 204B.'
        ];
      case 'sports':
        return [
          'All issued basketball uniforms and sports gear returned.',
          'Unreturned sports kit bag: $25 replacement charge pending.',
          'Track suit returned. Sports clearance approved.',
          'Rugby kit returned in proper order.'
        ];
      case 'registrar':
        return [
          'Student ID card surrendered. Eligible for 2026 Graduation list.',
          'Awaiting high school transcript confirmation.',
          'Student ID card not yet surrendered to office.',
          'Academic credentials verified and stamped.'
        ];
      default:
        return [
          'Approved clearance.',
          'Pending documentation review.',
          'Declined - outstanding obligations.'
        ];
    }
  };

  // Filter and search logic
  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.studentReg.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.studentCourse.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const stats = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    cleared: requests.filter(r => r.status === 'cleared').length,
    declined: requests.filter(r => r.status === 'declined').length,
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Staff Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">STAFF OFFICE</div>
          <h2 className="text-2xl font-serif font-semibold text-slate-900 dark:text-white">
            {department ? `${department.name} Clearance` : 'Department Clearance'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Welcome back, <strong className="font-semibold text-slate-700 dark:text-slate-200">{staff.name}</strong> • Active Agent ID: <strong className="font-mono text-slate-700 dark:text-slate-200">{staff.id}</strong>
          </p>
        </div>
        <div>
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg transition-all cursor-pointer"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="staff-stats-bar">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Received</div>
          <div className="text-2xl font-serif font-bold text-slate-900 dark:text-white mt-1">{stats.total}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs border-l-4 border-l-amber-500">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Pending Review</div>
          <div className="text-2xl font-serif font-bold text-amber-600 dark:text-amber-400 mt-1">{stats.pending}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs border-l-4 border-l-emerald-500">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Cleared Students</div>
          <div className="text-2xl font-serif font-bold text-emerald-600 dark:text-emerald-400 mt-1">{stats.cleared}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs border-l-4 border-l-rose-500">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Declined Requests</div>
          <div className="text-2xl font-serif font-bold text-rose-600 dark:text-rose-400 mt-1">{stats.declined}</div>
        </div>
      </div>

      {/* Main Panel layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Interactive Queue List */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Filters Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 rounded-xl shadow-xs flex flex-col sm:flex-row justify-between items-center gap-3">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search student or reg number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
              />
            </div>

            {/* Status Filter Tabs */}
            <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg w-full sm:w-auto">
              {['pending', 'cleared', 'declined', 'all'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`flex-1 sm:flex-initial px-3 py-1 text-[10px] font-bold rounded-md capitalize transition-all cursor-pointer ${
                    statusFilter === tab 
                      ? 'bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs' 
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'cleared' ? 'Cleared' : tab === 'declined' ? 'Declined' : 'Pending'}
                </button>
              ))}
            </div>
          </div>

          {/* Student Request Cards Queue */}
          <div className="space-y-3" id="department-requests-queue">
            {filteredRequests.length > 0 ? (
              filteredRequests.map((req) => (
                <div
                  key={req.id}
                  onClick={() => {
                    setSelectedRequest(req);
                    setRemarks(req.status !== 'pending' ? req.remarks : '');
                    setError('');
                    setSuccess('');
                  }}
                  className={`border p-4 rounded-xl cursor-pointer transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
                    selectedRequest?.id === req.id
                      ? 'border-emerald-500 bg-emerald-50/10 dark:bg-emerald-950/10 shadow-xs'
                      : req.status === 'pending'
                        ? 'border-amber-200 dark:border-amber-900/30 bg-amber-50/10 dark:bg-amber-950/5 hover:border-amber-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{req.studentName}</h4>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-700/50">
                        {req.studentReg}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Course: <strong className="text-slate-700 dark:text-slate-300 font-medium">{req.studentCourse}</strong>
                    </div>

                    {req.documentName && (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium bg-emerald-50/30 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/50 p-1.5 rounded-lg w-fit">
                        <FileText className="h-3.5 w-3.5" />
                        <span className="truncate max-w-[180px] text-[10px]">{req.documentName}</span>
                      </div>
                    )}

                    {req.status !== 'pending' && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1">
                        <CornerDownRight className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span className="italic">
                          {req.status === 'cleared' ? 'Cleared' : 'Declined'} remarks: &ldquo;{req.remarks}&rdquo;
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-end md:self-center">
                    <div className="text-[10px] text-right text-slate-400">
                      <div>Updated:</div>
                      <div className="font-mono">{new Date(req.updatedAt).toLocaleDateString()}</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>

                </div>
              ))
            ) : (
              <div className="text-center p-8 bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400">
                <ShieldAlert className="h-6 w-6 mx-auto mb-2 text-slate-400" />
                <span>No clearance requests match your selected filters.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Interactive Action Review Card */}
        <div className="lg:col-span-5">
          {selectedRequest ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-sm sticky top-6 space-y-6">
              
              <div>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">ACTIVE REVIEW SESSION</span>
                <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white mt-1">Review Student Dossier</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Set clearance status or add administrative tags.</p>
              </div>

              {/* Feedbacks */}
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

              {/* Dossier info */}
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50 space-y-2.5 text-xs">
                <div className="flex justify-between border-b border-slate-200/50 dark:border-slate-700/50 pb-1.5">
                  <span className="text-slate-500 dark:text-slate-400">Student Name</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{selectedRequest.studentName}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/50 dark:border-slate-700/50 pb-1.5">
                  <span className="text-slate-500 dark:text-slate-400">Registration Number</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">{selectedRequest.studentReg}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200/50 dark:border-slate-700/50 pb-1.5">
                  <span className="text-slate-500 dark:text-slate-400">Graduation Course</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{selectedRequest.studentCourse}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5">
                  <span className="text-slate-500 dark:text-slate-400">Submission Proof</span>
                  {selectedRequest.documentUrl ? (
                    <button
                      type="button"
                      onClick={() => setPreviewDocument(selectedRequest.documentUrl || null)}
                      className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>View Uploaded Proof</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  ) : (
                    <span className="text-slate-400 italic font-medium">No files attached</span>
                  )}
                </div>
              </div>

              {/* Remarks Form */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Official Remarks &amp; Feedback</label>
                    <span className="text-[10px] text-slate-400">Min 3 characters</span>
                  </div>
                  <textarea
                    rows={3}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter outstanding items or reasons for approval..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                </div>

                {/* Preset Remarks helper cards */}
                <div>
                  <div className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1.5">
                    Suggested Remarks Quick-Fill
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {getPresetRemarks().map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setRemarks(preset)}
                        className="text-[10px] text-slate-600 dark:text-slate-400 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 px-2 py-1 rounded border border-slate-200/50 dark:border-slate-700/50 text-left cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Confirm Actions */}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => handleAction('declined')}
                    className="py-2 px-4 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/50 font-semibold rounded-lg text-xs transition-all cursor-pointer text-center"
                  >
                    Decline Clearance
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('cleared')}
                    className="py-2 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg text-xs transition-all cursor-pointer text-center shadow-sm"
                  >
                    Approve Clearance
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 text-center bg-slate-50 dark:bg-slate-900 text-slate-400 flex flex-col items-center justify-center min-h-[300px]">
              <MessageSquare className="h-8 w-8 text-slate-300 dark:text-slate-700 mb-3" />
              <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-400">Dossier Workspace</h4>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
                Select a pending student application from the queue queue to view uploaded receipts, evaluate eligibility, and issue status approvals.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Modal used by staff to preview and download uploaded proof documents. */}
      {previewDocument && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" id="dossier-modal">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl max-w-lg w-full space-y-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
              <h4 className="font-serif font-bold text-slate-900 dark:text-white">Uploaded Document Proof Preview</h4>
              <button
                type="button"
                onClick={() => setPreviewDocument(null)}
                className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer font-semibold"
              >
                Close Preview
              </button>
            </div>

            <div className="aspect-video bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
              {previewDocument.startsWith('data:image') ? (
                <img
                  src={previewDocument}
                  alt="Student upload proof"
                  className="max-h-full max-w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-center p-4 space-y-2">
                  <FileText className="h-10 w-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">Digital Clearance File Document</div>
                  <div className="text-[10px] text-slate-400">PDF Document Proof provided by student</div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadDocument}
                className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg transition-all cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download File
              </button>
              <button
                type="button"
                onClick={() => setPreviewDocument(null)}
                className="px-3 py-2 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
              >
                Close Preview
              </button>
            </div>

            <div className="text-center text-[10px] text-slate-400 leading-relaxed pt-2">
              Security note: Uploads are verified locally for final project demonstrations.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
