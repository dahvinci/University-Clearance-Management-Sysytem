import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const departments = [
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

const staffUsers = [
  { id: 'admin-01', name: 'Dr. Catherine Vance', email: 'admin@jade.edu', role: 'admin', password: 'admin123' },
  { id: 'staff-lib', name: 'Mr. Samuel Kago', email: 'library@jade.edu', role: 'staff', departmentId: 'library', password: 'library123' },
  { id: 'staff-fin', name: 'Ms. Sarah Jenkins', email: 'finance@jade.edu', role: 'staff', departmentId: 'finance', password: 'finance123' },
  { id: 'staff-hos', name: 'Mr. David Miller', email: 'hostel@jade.edu', role: 'staff', departmentId: 'hostel', password: 'hostel123' },
  { id: 'staff-spo', name: 'Coach Robert Okello', email: 'sports@jade.edu', role: 'staff', departmentId: 'sports', password: 'sports123' },
  { id: 'staff-reg', name: 'Prof. Arthur Pendelton', email: 'registrar@jade.edu', role: 'staff', departmentId: 'registrar', password: 'registrar123' }
];

const students = [
  { name: 'Amina Njeri', email: 'amina@jade.edu', password: 'Amina123!', regNumber: 'CS/001/25', course: 'B.Sc. Computer Science', phone: '254700111001' },
  { name: 'Brian Otieno', email: 'brian@jade.edu', password: 'Brian123!', regNumber: 'CS/002/25', course: 'B.Sc. Computer Science', phone: '254700111002' },
  { name: 'Caroline Mugo', email: 'caroline@jade.edu', password: 'Caroline123!', regNumber: 'CS/003/25', course: 'B.Sc. Information Technology', phone: '254700111003' },
  { name: 'Daniel Kiprotich', email: 'daniel@jade.edu', password: 'Daniel123!', regNumber: 'CS/004/25', course: 'B.Sc. Electrical Engineering', phone: '254700111004' },
  { name: 'Esther Wanjiku', email: 'esther@jade.edu', password: 'Esther123!', regNumber: 'CS/005/25', course: 'B.Sc. Computer Science', phone: '254700111005' },
  { name: 'Felix Mwangi', email: 'felix@jade.edu', password: 'Felix123!', regNumber: 'CS/006/25', course: 'Bachelor of Commerce', phone: '254700111006' },
  { name: 'Grace Akinyi', email: 'grace@jade.edu', password: 'Grace123!', regNumber: 'CS/007/25', course: 'B.Sc. Information Technology', phone: '254700111007' },
  { name: 'Henry Kamau', email: 'henry@jade.edu', password: 'Henry123!', regNumber: 'CS/008/25', course: 'Bachelor of Laws (LLB)', phone: '254700111008' },
  { name: 'Irene Chebet', email: 'irene@jade.edu', password: 'Irene123!', regNumber: 'CS/009/25', course: 'B.Sc. Computer Science', phone: '254700111009' },
  { name: 'Josephat Kiplagat', email: 'josephat@jade.edu', password: 'Josephat123!', regNumber: 'CS/010/25', course: 'Bachelor of Commerce', phone: '254700111010' },
  { name: 'Kelvin Odhiambo', email: 'kelvin@jade.edu', password: 'Kelvin123!', regNumber: 'CS/011/25', course: 'B.Sc. Electrical Engineering', phone: '254700111011' },
  { name: 'Linda Nyambura', email: 'linda@jade.edu', password: 'Linda123!', regNumber: 'CS/012/25', course: 'Bachelor of Medicine', phone: '254700111012' },
  { name: 'Martin Ochieng', email: 'martin@jade.edu', password: 'Martin123!', regNumber: 'CS/013/25', course: 'B.Sc. Information Technology', phone: '254700111013' },
  { name: 'Nancy Wairimu', email: 'nancy@jade.edu', password: 'Nancy123!', regNumber: 'CS/014/25', course: 'Bachelor of Laws (LLB)', phone: '254700111014' },
  { name: 'Peter Mutua', email: 'peter@jade.edu', password: 'Peter123!', regNumber: 'CS/015/25', course: 'B.Sc. Computer Science', phone: '254700111015' }
];

function statusFor(index, depIndex) {
  if (index < 5) return 'cleared';
  if (index < 10) {
    const pattern = [['cleared', 'cleared', 'cleared', 'pending', 'declined'], ['cleared', 'cleared', 'pending', 'cleared', 'declined'], ['cleared', 'pending', 'cleared', 'cleared', 'declined']][depIndex % 3];
    return pattern[depIndex % 5];
  }
  return 'pending';
}

const users = [
  ...staffUsers,
  ...students.map((student, index) => ({
    id: `std-${String(index + 1).padStart(2, '0')}`,
    name: student.name,
    email: student.email,
    role: 'student',
    password: student.password,
    studentDetails: {
      regNumber: student.regNumber,
      course: student.course,
      graduationYear: '2026',
      phoneNumber: student.phone
    }
  }))
];

const clearances = [];
const certificates = [];

students.forEach((student, index) => {
  departments.forEach((dept, depIndex) => {
    const status = statusFor(index, depIndex);
    clearances.push({
      id: `clr-${index + 1}-${dept.id}`,
      studentId: `std-${String(index + 1).padStart(2, '0')}`,
      studentName: student.name,
      studentReg: student.regNumber,
      studentCourse: student.course,
      departmentId: dept.id,
      status,
      remarks: status === 'cleared' ? `Cleared by ${dept.name}` : status === 'declined' ? `Needs follow-up for ${dept.name}` : 'Awaiting review',
      updatedAt: new Date().toISOString()
    });
  });

  const allCleared = departments.every((dept) => clearances.filter((req) => req.studentId === `std-${String(index + 1).padStart(2, '0')}`).find((req) => req.departmentId === dept.id)?.status === 'cleared');
  if (allCleared) {
    certificates.push({
      id: `cert-${String(index + 1).padStart(2, '0')}`,
      studentId: `std-${String(index + 1).padStart(2, '0')}`,
      studentName: student.name,
      studentReg: student.regNumber,
      studentCourse: student.course,
      issueDate: '2026-07-13',
      hash: `JADE-${String(index + 1).padStart(2, '0')}`
    });
  }
});

const logs = [
  { id: 'log-demo-1', actorId: 'admin-01', actorName: 'Dr. Catherine Vance', actorRole: 'admin', action: 'Seeded 15 students and department workflows to MySQL.', timestamp: new Date().toISOString() }
];

const payload = {
  users,
  departments,
  clearances,
  certificates,
  logs
};

async function seedDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3307,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'clearance_db'
    });

    console.log('Connected to MySQL database.');

    // Clear existing data
    await connection.execute('DELETE FROM app_state');
    console.log('Cleared existing app_state records.');

    // Insert seed data
    const query = 'INSERT INTO app_state (entity, payload) VALUES (?, ?)';
    await connection.execute(query, ['app_state', JSON.stringify(payload)]);
    console.log('✓ Seeded database with 15 students, 5 departments, and clearance records.');
    console.log(`  - Users: ${users.length} (${staffUsers.length} staff + ${students.length} students)`);
    console.log(`  - Clearances: ${clearances.length}`);
    console.log(`  - Certificates: ${certificates.length}`);
    console.log(`  - Activity logs: ${logs.length}`);

    await connection.end();
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
}

seedDatabase();
