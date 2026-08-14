export type UserRole = 'student' | 'staff' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId?: string; // only applicable for staff
  studentDetails?: {
    regNumber: string;
    course: string;
    graduationYear: string;
    phoneNumber?: string;
  };
}

export interface Department {
  id: string;
  name: string;
  description: string;
  requirements: string[];
}

export type ClearanceStatus = 'pending' | 'cleared' | 'declined';

export interface ClearanceRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentReg: string;
  studentCourse: string;
  departmentId: string;
  status: ClearanceStatus;
  remarks: string;
  documentUrl?: string; // Base64 or mock URL
  documentName?: string;
  updatedAt: string;
}

export interface Certificate {
  id: string;
  studentId: string;
  studentName: string;
  studentReg: string;
  studentCourse: string;
  issueDate: string;
  hash: string; // Unique cryptographic-like hash for validation
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: string;
  timestamp: string;
}
