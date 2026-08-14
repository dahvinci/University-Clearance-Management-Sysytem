import { User, Department, ClearanceRequest, Certificate, AuditLog, ClearanceStatus } from '../types';

// Storage keys
const USERS_KEY = 'jade_users';
const DEPTS_KEY = 'jade_departments';
const CLEARANCES_KEY = 'jade_clearances';
const CERTS_KEY = 'jade_certificates';
const LOGS_KEY = 'jade_audit_logs';

const DEFAULT_DEPTS: Department[] = [
  {
    id: 'library',
    name: 'Library Department',
    description: 'Verifies return of all borrowed books, journals, and pays off late return penalties.',
    requirements: ['Return all borrowed library books', 'Clear any outstanding late-return fines']
  },
  {
    id: 'finance',
    name: 'Finance & Accounts',
    description: 'Checks and reconciles tuition fees, exam fees, hostel charges, and other university dues.',
    requirements: ['Clear all pending tuition and registration fees', 'Settle any outstanding department fines']
  },
  {
    id: 'hostel',
    name: 'Hostel & Accommodation',
    description: 'Inspects room conditions, unreturned linens or keys, and verifies room damage assessments.',
    requirements: ['Hand in hostel room keys', 'Inspect and sign off room damage report', 'Settle accommodation charges']
  },
  {
    id: 'sports',
    name: 'Sports & Games',
    description: 'Validates that any issued sports equipment, kits, or university jerseys are returned.',
    requirements: ['Return sports jerseys, equipment, or gear', 'Clear any sports-related penalties']
  },
  {
    id: 'registrar',
    name: 'Academic Registrar',
    description: 'Verifies academic status, graduation eligibility, and collects student ID cards.',
    requirements: ['Surrender Student Identification Card', 'Confirm graduation checklist eligibility']
  }
];

const DEFAULT_USERS: (User & { password?: string })[] = [
  // Admin
  {
    id: 'admin-01',
    name: 'Dr. Catherine Vance',
    email: 'admin@jade.edu',
    role: 'admin',
    password: 'admin123'
  },
  // Department Staff
  {
    id: 'staff-lib',
    name: 'Mr. Samuel Kago',
    email: 'library@jade.edu',
    role: 'staff',
    departmentId: 'library',
    password: 'library123'
  },
  {
    id: 'staff-fin',
    name: 'Ms. Sarah Jenkins',
    email: 'finance@jade.edu',
    role: 'staff',
    departmentId: 'finance',
    password: 'finance123'
  },
  {
    id: 'staff-hos',
    name: 'Mr. David Miller',
    email: 'hostel@jade.edu',
    role: 'staff',
    departmentId: 'hostel',
    password: 'hostel123'
  },
  {
    id: 'staff-spo',
    name: 'Coach Robert Okello',
    email: 'sports@jade.edu',
    role: 'staff',
    departmentId: 'sports',
    password: 'sports123'
  },
  {
    id: 'staff-reg',
    name: 'Prof. Arthur Pendelton',
    email: 'registrar@jade.edu',
    role: 'staff',
    departmentId: 'registrar',
    password: 'registrar123'
  },
  // Students
  {
    id: 'std-dervick',
    name: 'Dervick Mukuria',
    email: '1012785@jade.edu',
    role: 'student',
    password: 'dervick123',
    studentDetails: {
      regNumber: '1012785',
      course: 'B.Sc. Computer Science',
      graduationYear: '2026',
      phoneNumber: '+254 712 345 678'
    }
  },
  {
    id: 'std-jane',
    name: 'Jane Doe',
    email: '1012786@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012786',
      course: 'B.Sc. Information Technology',
      graduationYear: '2026',
      phoneNumber: '+254 722 987 654'
    }
  },
  {
    id: 'std-mike',
    name: 'Michael Vance',
    email: '1012787@jade.edu',
    role: 'student',
    password: 'mike123',
    studentDetails: {
      regNumber: '1012787',
      course: 'Bachelor of Commerce',
      graduationYear: '2026',
      phoneNumber: '+254 733 111 222'
    }
  },
  {
    id: 'std-1012788',
    name: 'Alice Wanjiku',
    email: '1012788@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012788',
      course: 'B.Sc. Computer Science',
      graduationYear: '2026',
      phoneNumber: '+254 700 111 222'
    }
  },
  {
    id: 'std-1012789',
    name: 'Brian Otieno',
    email: '1012789@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012789',
      course: 'B.Sc. Information Technology',
      graduationYear: '2026',
      phoneNumber: '+254 701 222 333'
    }
  },
  {
    id: 'std-1012790',
    name: 'Caroline Akinyi',
    email: '1012790@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012790',
      course: 'Bachelor of Commerce',
      graduationYear: '2026',
      phoneNumber: '+254 702 333 444'
    }
  },
  {
    id: 'std-1012791',
    name: 'Daniel Kimani',
    email: '1012791@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012791',
      course: 'B.Sc. Electrical Engineering',
      graduationYear: '2026',
      phoneNumber: '+254 703 444 555'
    }
  },
  {
    id: 'std-1012792',
    name: 'Esther Njeri',
    email: '1012792@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012792',
      course: 'Bachelor of Laws (LLB)',
      graduationYear: '2026',
      phoneNumber: '+254 704 555 666'
    }
  },
  {
    id: 'std-1012793',
    name: 'Frank Mugo',
    email: '1012793@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012793',
      course: 'Bachelor of Medicine',
      graduationYear: '2026',
      phoneNumber: '+254 705 666 777'
    }
  },
  {
    id: 'std-1012794',
    name: 'Grace Mwangi',
    email: '1012794@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012794',
      course: 'B.Sc. Computer Science',
      graduationYear: '2026',
      phoneNumber: '+254 706 777 888'
    }
  },
  {
    id: 'std-1012795',
    name: 'Hassan Noor',
    email: '1012795@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012795',
      course: 'B.Sc. Information Technology',
      graduationYear: '2026',
      phoneNumber: '+254 707 888 999'
    }
  },
  {
    id: 'std-1012796',
    name: 'Irene Mutua',
    email: '1012796@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012796',
      course: 'Bachelor of Commerce',
      graduationYear: '2026',
      phoneNumber: '+254 708 999 000'
    }
  },
  {
    id: 'std-1012797',
    name: 'Josephine Kibet',
    email: '1012797@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012797',
      course: 'B.Sc. Electrical Engineering',
      graduationYear: '2026',
      phoneNumber: '+254 709 000 111'
    }
  },
  {
    id: 'std-1012798',
    name: 'Kevin Omondi',
    email: '1012798@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012798',
      course: 'Bachelor of Laws (LLB)',
      graduationYear: '2026',
      phoneNumber: '+254 710 111 222'
    }
  },
  {
    id: 'std-1012799',
    name: 'Lilian Adhiambo',
    email: '1012799@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012799',
      course: 'Bachelor of Medicine',
      graduationYear: '2026',
      phoneNumber: '+254 711 222 333'
    }
  },
  {
    id: 'std-1012800',
    name: 'Moses Njuguna',
    email: '1012800@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012800',
      course: 'B.Sc. Computer Science',
      graduationYear: '2026',
      phoneNumber: '+254 712 333 444'
    }
  },
  {
    id: 'std-1012801',
    name: 'Nancy Chebet',
    email: '1012801@jade.edu',
    role: 'student',
    password: 'student123',
    studentDetails: {
      regNumber: '1012801',
      course: 'B.Sc. Information Technology',
      graduationYear: '2026',
      phoneNumber: '+254 713 444 555'
    }
  }
];

const DEFAULT_CLEARANCES: ClearanceRequest[] = [
  // Dervick Mukuria: Pre-cleared by ALL departments for immediate certificate demonstration!
  {
    id: 'clr-dervick-lib',
    studentId: 'std-dervick',
    studentName: 'Dervick Mukuria',
    studentReg: 'CS/0042/23',
    studentCourse: 'B.Sc. Computer Science',
    departmentId: 'library',
    status: 'cleared',
    remarks: 'No borrowed books. Library card surrendered.',
    updatedAt: '2026-07-01T10:15:00Z'
  },
  {
    id: 'clr-dervick-fin',
    studentId: 'std-dervick',
    studentName: 'Dervick Mukuria',
    studentReg: 'CS/0042/23',
    studentCourse: 'B.Sc. Computer Science',
    departmentId: 'finance',
    status: 'cleared',
    remarks: 'All tuition fees settled. Zero outstanding balance.',
    updatedAt: '2026-07-02T11:20:00Z'
  },
  {
    id: 'clr-dervick-hos',
    studentId: 'std-dervick',
    studentName: 'Dervick Mukuria',
    studentReg: 'CS/0042/23',
    studentCourse: 'B.Sc. Computer Science',
    departmentId: 'hostel',
    status: 'cleared',
    remarks: 'Hostel room keys returned. Room 304B inspected and cleared.',
    updatedAt: '2026-07-03T14:45:00Z'
  },
  {
    id: 'clr-dervick-spo',
    studentId: 'std-dervick',
    studentName: 'Dervick Mukuria',
    studentReg: 'CS/0042/23',
    studentCourse: 'B.Sc. Computer Science',
    departmentId: 'sports',
    status: 'cleared',
    remarks: 'All issued basketball uniforms returned.',
    updatedAt: '2026-07-04T09:05:00Z'
  },
  {
    id: 'clr-dervick-reg',
    studentId: 'std-dervick',
    studentName: 'Dervick Mukuria',
    studentReg: 'CS/0042/23',
    studentCourse: 'B.Sc. Computer Science',
    departmentId: 'registrar',
    status: 'cleared',
    remarks: 'ID card collected. Eligible for 2026 Graduation list.',
    updatedAt: '2026-07-05T16:30:00Z'
  },

  // Jane Doe: Mixed statuses
  {
    id: 'clr-jane-lib',
    studentId: 'std-jane',
    studentName: 'Jane Doe',
    studentReg: 'CS/0015/23',
    studentCourse: 'B.Sc. Information Technology',
    departmentId: 'library',
    status: 'cleared',
    remarks: 'Books returned. Fines paid.',
    updatedAt: '2026-07-04T12:00:00Z'
  },
  {
    id: 'clr-jane-fin',
    studentId: 'std-jane',
    studentName: 'Jane Doe',
    studentReg: 'CS/0015/23',
    studentCourse: 'B.Sc. Information Technology',
    departmentId: 'finance',
    status: 'pending',
    remarks: 'Pending assessment of graduation fees ($100).',
    updatedAt: '2026-07-05T10:00:00Z'
  },
  {
    id: 'clr-jane-hos',
    studentId: 'std-jane',
    studentName: 'Jane Doe',
    studentReg: 'CS/0015/23',
    studentCourse: 'B.Sc. Information Technology',
    departmentId: 'hostel',
    status: 'declined',
    remarks: 'Broken room window pane assessment pending ($35 damage fee).',
    updatedAt: '2026-07-06T09:12:00Z'
  },

  // Michael Vance: Has not applied for library/sports/registrar yet, finance is pending
  {
    id: 'clr-mike-fin',
    studentId: 'std-mike',
    studentName: 'Michael Vance',
    studentReg: 'BB/0112/23',
    studentCourse: 'Bachelor of Commerce',
    departmentId: 'finance',
    status: 'pending',
    remarks: 'Awaiting fee receipt clearance.',
    updatedAt: '2026-07-06T11:00:00Z'
  }
];

const DEFAULT_CERTS: Certificate[] = [
  {
    id: 'cert-dervick',
    studentId: 'std-dervick',
    studentName: 'Dervick Mukuria',
    studentReg: 'CS/0042/23',
    studentCourse: 'B.Sc. Computer Science',
    issueDate: '2026-07-05',
    hash: 'JADE-CERT-42A9B8F2-CS0042'
  }
];

const DEFAULT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    actorId: 'std-dervick',
    actorName: 'Dervick Mukuria',
    actorRole: 'student',
    action: 'Submitted clearance application to Library, Finance, Hostel, Sports, and Registrar.',
    timestamp: '2026-07-01T09:00:00Z'
  },
  {
    id: 'log-2',
    actorId: 'staff-lib',
    actorName: 'Mr. Samuel Kago',
    actorRole: 'staff',
    action: 'Approved Library clearance for Dervick Mukuria (CS/0042/23).',
    timestamp: '2026-07-01T10:15:00Z'
  },
  {
    id: 'log-3',
    actorId: 'staff-fin',
    actorName: 'Ms. Sarah Jenkins',
    actorRole: 'staff',
    action: 'Approved Finance clearance for Dervick Mukuria (CS/0042/23).',
    timestamp: '2026-07-02T11:20:00Z'
  },
  {
    id: 'log-4',
    actorId: 'staff-hos',
    actorName: 'Mr. David Miller',
    actorRole: 'staff',
    action: 'Approved Hostel clearance for Dervick Mukuria (CS/0042/23).',
    timestamp: '2026-07-03T14:45:00Z'
  },
  {
    id: 'log-5',
    actorId: 'staff-spo',
    actorName: 'Coach Robert Okello',
    actorRole: 'staff',
    action: 'Approved Sports clearance for Dervick Mukuria (CS/0042/23).',
    timestamp: '2026-07-04T09:05:00Z'
  },
  {
    id: 'log-6',
    actorId: 'staff-reg',
    actorName: 'Prof. Arthur Pendelton',
    actorRole: 'staff',
    action: 'Approved Registrar clearance for Dervick Mukuria (CS/0042/23).',
    timestamp: '2026-07-05T16:30:00Z'
  },
  {
    id: 'log-7',
    actorId: 'system',
    actorName: 'Jade System',
    actorRole: 'system',
    action: 'Automatically generated Clearance Certificate for Dervick Mukuria (CS/0042/23).',
    timestamp: '2026-07-05T16:30:05Z'
  }
];

const API_BASE_URL = (import.meta.env?.VITE_API_URL as string | undefined) || 'http://localhost:3001';

export class JadeDB {
  private static seedLocalStorage() {
    if (typeof window === 'undefined') return;

    if (!localStorage.getItem(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem(DEPTS_KEY)) {
      localStorage.setItem(DEPTS_KEY, JSON.stringify(DEFAULT_DEPTS));
    }
    if (!localStorage.getItem(CLEARANCES_KEY)) {
      localStorage.setItem(CLEARANCES_KEY, JSON.stringify(DEFAULT_CLEARANCES));
    }
    if (!localStorage.getItem(CERTS_KEY)) {
      localStorage.setItem(CERTS_KEY, JSON.stringify(DEFAULT_CERTS));
    }
    if (!localStorage.getItem(LOGS_KEY)) {
      localStorage.setItem(LOGS_KEY, JSON.stringify(DEFAULT_LOGS));
    }
  }

  private static persistToServer() {
    if (typeof window === 'undefined') return;

    const payload = {
      users: this.getUsers(),
      departments: this.getDepartments(),
      clearances: this.getClearanceRequests(),
      certificates: this.getCertificates(),
      logs: this.getAuditLogs()
    };

    fetch(`${API_BASE_URL}/api/db`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(() => {
      // Ignore server sync failures and keep local data intact.
    });
  }

  private static loadFromServer() {
    if (typeof window === 'undefined') return;

    fetch(`${API_BASE_URL}/api/db`)
      .then(async (response) => {
        if (!response.ok) throw new Error('Database unavailable');
        const payload = await response.json();

        if (payload?.users) {
          localStorage.setItem(USERS_KEY, JSON.stringify(payload.users));
          localStorage.setItem(DEPTS_KEY, JSON.stringify(payload.departments || []));
          localStorage.setItem(CLEARANCES_KEY, JSON.stringify(payload.clearances || []));
          localStorage.setItem(CERTS_KEY, JSON.stringify(payload.certificates || []));
          localStorage.setItem(LOGS_KEY, JSON.stringify(payload.logs || []));
        }
      })
      .catch(() => {
        this.seedLocalStorage();
      });
  }
  static init() {
    if (typeof window === 'undefined') return;

    this.seedLocalStorage();
    this.loadFromServer();
  }

  static clearCache() {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem(USERS_KEY);
    localStorage.removeItem(DEPTS_KEY);
    localStorage.removeItem(CLEARANCES_KEY);
    localStorage.removeItem(CERTS_KEY);
    localStorage.removeItem(LOGS_KEY);
    this.seedLocalStorage();
    this.loadFromServer();
  }

  static reset() {
    localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
    localStorage.setItem(DEPTS_KEY, JSON.stringify(DEFAULT_DEPTS));
    localStorage.setItem(CLEARANCES_KEY, JSON.stringify(DEFAULT_CLEARANCES));
    localStorage.setItem(CERTS_KEY, JSON.stringify(DEFAULT_CERTS));
    localStorage.setItem(LOGS_KEY, JSON.stringify(DEFAULT_LOGS));
    this.persistToServer();
    window.location.reload();
  }

  // --- Users ---
  static getUsers(): (User & { password?: string })[] {
    this.init();
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  }

  static saveUsers(users: any[]) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    this.persistToServer();
  }

  static findUserByEmail(email: string): (User & { password?: string }) | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  static registerStudent(name: string, email: string, passwordHash: string, regNumber: string, course: string, phone: string): User {
    const users = this.getUsers();
    
    // Check if reg or email exists
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase() || u.studentDetails?.regNumber === regNumber);
    if (exists) {
      throw new Error('User with this email or registration number already exists.');
    }

    const newUser: User & { password?: string } = {
      id: 'std-' + Math.random().toString(36).substr(2, 9),
      name,
      email,
      role: 'student',
      password: passwordHash,
      studentDetails: {
        regNumber,
        course,
        graduationYear: '2026',
        phoneNumber: phone
      }
    };

    users.push(newUser);
    this.saveUsers(users);
    
    this.addLog(newUser.id, name, 'student', `Registered as a student with Reg No. ${regNumber}`);
    const { password, ...safeUser } = newUser;
    return safeUser;
  }

  static addStaffOrAdmin(name: string, email: string, role: 'staff' | 'admin', departmentId?: string, password = 'password123'): User {
    const users = this.getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('A user with this email already exists.');
    }

    const newUser: User & { password?: string } = {
      id: (role === 'admin' ? 'admin-' : 'staff-') + Math.random().toString(36).substr(2, 9),
      name,
      email,
      role,
      departmentId,
      password
    };

    users.push(newUser);
    this.saveUsers(users);

    const desc = role === 'admin' ? 'Administrator' : `Staff for ${departmentId}`;
    this.addLog('admin-session', 'Admin Dashboard', 'admin', `Created new ${desc} account: ${name} (${email})`);
    return newUser;
  }

  static deleteUser(userId: string) {
    const users = this.getUsers();
    const updated = users.filter(u => u.id !== userId);
    this.saveUsers(updated);
    this.addLog('admin-session', 'Admin Dashboard', 'admin', `Deleted user account ID: ${userId}`);
  }

  // --- Departments ---
  static getDepartments(): Department[] {
    this.init();
    return JSON.parse(localStorage.getItem(DEPTS_KEY) || '[]');
  }

  static saveDepartments(depts: Department[]) {
    localStorage.setItem(DEPTS_KEY, JSON.stringify(depts));
    this.persistToServer();
  }

  static createDepartment(name: string, description: string, requirements: string[]) {
    const depts = this.getDepartments();
    const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    if (depts.some(d => d.id === id)) {
      throw new Error('A department with a similar name already exists.');
    }
    const newDept: Department = { id, name, description, requirements };
    depts.push(newDept);
    this.saveDepartments(depts);
    this.addLog('admin-session', 'Admin Dashboard', 'admin', `Created new department: ${name}`);
    return newDept;
  }

  static deleteDepartment(deptId: string) {
    const depts = this.getDepartments();
    const filtered = depts.filter(d => d.id !== deptId);
    this.saveDepartments(filtered);

    // Also remove any clearance requests associated
    const clearances = this.getClearanceRequests();
    const filteredClearances = clearances.filter(c => c.departmentId !== deptId);
    localStorage.setItem(CLEARANCES_KEY, JSON.stringify(filteredClearances));

    this.addLog('admin-session', 'Admin Dashboard', 'admin', `Deleted department ID: ${deptId}`);
  }

  // --- Clearance Requests ---
  static getClearanceRequests(): ClearanceRequest[] {
    this.init();
    return JSON.parse(localStorage.getItem(CLEARANCES_KEY) || '[]');
  }

  static saveClearances(clearances: ClearanceRequest[]) {
    localStorage.setItem(CLEARANCES_KEY, JSON.stringify(clearances));
    this.persistToServer();
  }

  static submitClearanceRequest(studentId: string, departmentId: string, documentUrl?: string, documentName?: string): ClearanceRequest {
    const clearances = this.getClearanceRequests();
    const students = this.getUsers();
    const student = students.find(s => s.id === studentId);
    
    if (!student) throw new Error('Student not found');
    if (!student.studentDetails) throw new Error('Not a valid student profile');

    // Check if already exists
    const existingReq = clearances.find(c => c.studentId === studentId && c.departmentId === departmentId);
    if (existingReq) {
      if (existingReq.status === 'cleared') {
        throw new Error('You are already cleared by this department.');
      }
      // Overwrite/update if it was pending or declined
      existingReq.status = 'pending';
      existingReq.remarks = 'Re-applied with updated documentation.';
      if (documentUrl) {
        existingReq.documentUrl = documentUrl;
        existingReq.documentName = documentName;
      }
      existingReq.updatedAt = new Date().toISOString();
      this.saveClearances(clearances);
      this.addLog(studentId, student.name, 'student', `Re-applied for clearance in ${departmentId} department`);
      return existingReq;
    }

    const newReq: ClearanceRequest = {
      id: 'clr-' + Math.random().toString(36).substr(2, 9),
      studentId,
      studentName: student.name,
      studentReg: student.studentDetails.regNumber,
      studentCourse: student.studentDetails.course,
      departmentId,
      status: 'pending',
      remarks: 'Awaiting review.',
      documentUrl,
      documentName,
      updatedAt: new Date().toISOString()
    };

    clearances.push(newReq);
    this.saveClearances(clearances);
    this.addLog(studentId, student.name, 'student', `Applied for clearance in ${departmentId} department`);
    return newReq;
  }

  static updateClearanceStatus(requestId: string, staffId: string, staffName: string, status: ClearanceStatus, remarks: string) {
    const clearances = this.getClearanceRequests();
    const req = clearances.find(c => c.id === requestId);
    if (!req) throw new Error('Request not found');

    const previousStatus = req.status;
    req.status = status;
    req.remarks = remarks;
    req.updatedAt = new Date().toISOString();
    
    this.saveClearances(clearances);

    this.addLog(
      staffId, 
      staffName, 
      'staff', 
      `${status === 'cleared' ? 'Approved' : 'Declined'} clearance for ${req.studentName} (${req.studentReg}) in ${req.departmentId}. Remarks: "${remarks}"`
    );

    // Check if student is now fully cleared across ALL departments
    this.checkAndGenerateCertificate(req.studentId);
  }

  static checkAndGenerateCertificate(studentId: string) {
    const clearances = this.getClearanceRequests();
    const depts = this.getDepartments();
    const students = this.getUsers();
    const student = students.find(s => s.id === studentId);

    if (!student || !student.studentDetails) return;

    // Check if there is a cleared request for EVERY department
    const studentReqs = clearances.filter(c => c.studentId === studentId);
    const allCleared = depts.every(dept => {
      const match = studentReqs.find(r => r.departmentId === dept.id);
      return match && match.status === 'cleared';
    });

    if (allCleared) {
      // Check if certificate already exists
      const certs = this.getCertificates();
      const exists = certs.some(c => c.studentId === studentId);
      
      if (!exists) {
        const newCert: Certificate = {
          id: 'cert-' + Math.random().toString(36).substr(2, 9),
          studentId,
          studentName: student.name,
          studentReg: student.studentDetails.regNumber,
          studentCourse: student.studentDetails.course,
          issueDate: new Date().toISOString().split('T')[0],
          hash: `JADE-CERT-${Math.random().toString(36).substr(2, 8).toUpperCase()}-${student.studentDetails.regNumber.replace(/[^A-Z0-9]/ig, '')}`
        };

        certs.push(newCert);
        this.saveCertificates(certs);

        this.addLog(
          'system', 
          'Jade System', 
          'system', 
          `All departments cleared. Automatically generated Clearance Certificate for ${student.name} (${student.studentDetails.regNumber}).`
        );
      }
    } else {
      // If student was fully cleared but now a status changed to pending/declined, revoke certificate
      const certs = this.getCertificates();
      const updatedCerts = certs.filter(c => c.studentId !== studentId);
      if (certs.length !== updatedCerts.length) {
        this.saveCertificates(updatedCerts);
        this.addLog(
          'system',
          'Jade System',
          'system',
          `Revoked Clearance Certificate for ${student.name} (${student.studentDetails.regNumber}) due to department clearance status updates.`
        );
      }
    }
  }

  // --- Certificates ---
  static getCertificates(): Certificate[] {
    this.init();
    return JSON.parse(localStorage.getItem(CERTS_KEY) || '[]');
  }

  static saveCertificates(certificates: Certificate[]) {
    localStorage.setItem(CERTS_KEY, JSON.stringify(certificates));
    this.persistToServer();
  }

  // --- Audit Logs ---
  static getAuditLogs(): AuditLog[] {
    this.init();
    return JSON.parse(localStorage.getItem(LOGS_KEY) || '[]');
  }

  static addLog(actorId: string, actorName: string, actorRole: string, action: string) {
    const logs = this.getAuditLogs();
    const newLog: AuditLog = {
      id: 'log-' + Math.random().toString(36).substr(2, 9),
      actorId,
      actorName,
      actorRole,
      action,
      timestamp: new Date().toISOString()
    };
    logs.unshift(newLog); // Put latest at top
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(0, 300))); // Keep last 300 logs
    this.persistToServer();
  }
}
