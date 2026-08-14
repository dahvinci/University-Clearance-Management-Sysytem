import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const newStudents = [
  { id: '1045823', name: 'Alice Mwangi' },
  { id: '1051994', name: 'Brian Otieno' },
  { id: '1023478', name: 'Cynthia Wairimu' },
  { id: '1060456', name: 'Daniel Kiptoo' },
  { id: '1038762', name: 'Esther Njeri' },
  { id: '1057321', name: 'Felix Ochieng' },
  { id: '1029845', name: 'Grace Akinyi' },
  { id: '1041129', name: 'Henry Mutua' },
  { id: '1061987', name: 'Irene Chebet' },
  { id: '1034520', name: 'James Kariuki' },
  { id: '1058764', name: 'Kevin Omondi' },
  { id: '1025632', name: 'Linda Wambui' },
  { id: '1049981', name: 'Martin Njenga' },
  { id: '1037654', name: 'Naomi Cherono' },
  { id: '1053217', name: 'Oscar Onyango' },
  { id: '1028459', name: 'Patricia Nduta' },
  { id: '1045678', name: 'Quincy Barasa' },
  { id: '1060345', name: 'Ruth Wanjiru' },
  { id: '1039821', name: 'Samuel Kiplangat' },
  { id: '1054789', name: 'Terry Achieng' }
];

const courses = [
  'B.Sc. Computer Science',
  'B.Sc. Information Technology',
  'B.Sc. Electrical Engineering',
  'Bachelor of Commerce',
  'Bachelor of Laws (LLB)',
  'Bachelor of Medicine',
  'B.Sc. Civil Engineering',
  'Bachelor of Arts'
];

function generatePassword(firstName) {
  return `${firstName}123`;
}

function generateEmail(studentId) {
  return `${studentId}@jade.edu`;
}

function generatePhone(index) {
  const lastFourDigits = String(200000 + index).slice(-4);
  return `254701${lastFourDigits}`;
}

async function addStudents() {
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

    // Fetch current app_state
    const [rows] = await connection.execute('SELECT payload FROM app_state WHERE entity = ?', ['app_state']);
    
    if (rows.length === 0) {
      console.error('No app_state found in database.');
      await connection.end();
      process.exit(1);
    }

    const currentPayload = typeof rows[0].payload === 'string' ? JSON.parse(rows[0].payload) : rows[0].payload;
    const existingUsers = currentPayload.users || [];
    const existingClearances = currentPayload.clearances || [];
    const departments = currentPayload.departments || [];

    // Generate new users and clearances
    const newUsers = newStudents.map((student, index) => {
      const firstName = student.name.split(' ')[0];
      return {
        id: `std-new-${student.id}`,
        name: student.name,
        email: generateEmail(student.id),
        role: 'student',
        password: generatePassword(firstName),
        studentDetails: {
          regNumber: `STU/${student.id}/26`,
          course: courses[index % courses.length],
          graduationYear: '2027',
          phoneNumber: generatePhone(index)
        }
      };
    });

    // Generate clearances for new students
    const newClearances = [];
    newStudents.forEach((student, studentIndex) => {
      departments.forEach((dept, depIndex) => {
        const statuses = ['cleared', 'pending', 'declined'];
        const status = statuses[(studentIndex + depIndex) % 3];
        
        newClearances.push({
          id: `clr-new-${student.id}-${dept.id}`,
          studentId: `std-new-${student.id}`,
          studentName: student.name,
          studentReg: `STU/${student.id}/26`,
          studentCourse: newUsers[studentIndex].studentDetails.course,
          departmentId: dept.id,
          status,
          remarks: status === 'cleared' ? `Cleared by ${dept.name}` : status === 'declined' ? `Needs follow-up for ${dept.name}` : 'Awaiting review',
          updatedAt: new Date().toISOString()
        });
      });
    });

    const updatedPayload = {
      ...currentPayload,
      users: [...existingUsers, ...newUsers],
      clearances: [...existingClearances, ...newClearances],
      logs: [
        ...(currentPayload.logs || []),
        {
          id: `log-${Date.now()}`,
          actorId: 'admin-01',
          actorName: 'System',
          actorRole: 'admin',
          action: `Added 20 new students to the system.`,
          timestamp: new Date().toISOString()
        }
      ]
    };

    // Update app_state
    await connection.execute(
      'UPDATE app_state SET payload = ? WHERE entity = ?',
      [JSON.stringify(updatedPayload), 'app_state']
    );

    console.log('✓ Successfully added 20 new students');
    console.log('  - New users: 20');
    console.log('  - New clearances: ' + newClearances.length);
    console.log('\n📋 New Students:');
    newStudents.forEach((student, idx) => {
      const firstName = student.name.split(' ')[0];
      const email = generateEmail(student.id);
      const password = generatePassword(firstName);
      console.log(`  ${idx + 1}. ${student.name}`);
      console.log(`     Email: ${email}`);
      console.log(`     Password: ${password}`);
      console.log(`     Reg Number: STU/${student.id}/26`);
    });

    await connection.end();
  } catch (error) {
    console.error('Error adding students:', error.message);
    process.exit(1);
  }
}

addStudents();
