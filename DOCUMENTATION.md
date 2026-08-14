# Clearance Management System Documentation

## 1. Project Overview
The Clearance Management System is a web-based application for managing student clearance and certificate issuance. It allows students to track their clearance status, departmental staff to review and approve requirements, and administrators to manage users, departments, reports, and system data.

This project is designed for a university environment where each student must complete clearance requirements across several departments before graduation.

## 2. System Objectives
The system aims to:
- centralize student clearance records
- reduce paperwork and manual follow-up
- allow departments to verify student requirements quickly
- generate digital clearance certificates
- provide administrators with reporting and monitoring tools

## 3. Users of the System
### Student
A student can:
- log in to the student portal
- view clearance requirements by department
- submit proof of completed requirements
- see the status of each department clearance
- download a certificate once all departments are cleared

### Department Staff
A department staff member can:
- log in using a department-specific account
- review student clearance requests
- approve or decline requests
- add remarks explaining their decision

### System Administrator
An administrator can:
- create student, staff, and admin accounts
- create and manage departments
- view system-wide progress and reports
- reset or back up the database

## 4. Main Features
- user login and registration
- role-based access for students, staff, and admins
- department clearance workflow
- real-time clearance status tracking
- certificate generation for fully cleared students
- audit log tracking of actions
- backup and reset tools for system management

## 5. System Modules
### Authentication Module
Handles:
- login
- registration
- role-based access

### Student Dashboard
Handles:
- student profile information
- department checklists
- submitted clearance status
- certificate viewing

### Department Dashboard
Handles:
- review of student requests
- approval or rejection actions
- department remarks

### Admin Dashboard
Handles:
- user and department management
- progress reports
- audit logs
- database backup and reset

## 6. Technology Stack
- Frontend: React, TypeScript, Vite
- Styling: Tailwind CSS
- Animation: Motion
- Backend/API: Express.js
- Database: JSON-based file storage through a local server

## 7. Project Structure
- src/App.tsx – main application layout and routing logic
- src/components – user interface components for login, dashboards, and certificate view
- src/lib/db.ts – database access logic for users, departments, clearances, certificates, and logs
- server.js – simple server that stores and serves database data
- data/db.json – main database file
- data/seed.json – seed data for resetting the system

## 8. Database Design
The system uses a simple JSON database with the following main collections:
- users – student, staff, and admin accounts
- departments – offices and clearance units
- clearances – each student’s departmental clearance request and status
- certificates – generated clearance certificates
- logs – audit trail of actions performed in the system

## 9. Typical Workflow
1. A student logs in.
2. The student views department requirements.
3. The student submits required documents or proof.
4. A department staff member reviews the request.
5. The department approves, declines, or requests more information.
6. Once all departments are cleared, a certificate is generated.
7. The administrator can monitor progress and export reports.

## 10. Use Case Diagram (PlantUML)
The use case model for the system is provided in:
- assets/clearance-usecase.puml

You can render it with any PlantUML-compatible tool or extension.

## 11. How to Run the System
### Prerequisites
- Node.js installed on the system

### Steps
1. Open the project folder.
2. Install dependencies:
   npm install
3. Start the database server:
   node server.js
4. Start the app:
   npm run dev
5. Open the browser at:
   http://localhost:3000

## 12. Demo Accounts
### Admin
- Email: admin@jade.edu
- Password: admin123

### Department Staff
- Library: library@jade.edu / library123
- Finance: finance@jade.edu / finance123
- Hostel: hostel@jade.edu / hostel123
- Sports: sports@jade.edu / sports123
- Registrar: registrar@jade.edu / registrar123

### Students
- amina@jade.edu / Amina123!
- brian@jade.edu / Brian123!
- peter@jade.edu / Peter123!

## 13. Notes
- The current database setup is simple and file-based for easy local testing.
- Data can be reset through the admin dashboard or by reloading the seed data.
- The backup feature allows administrators to export the current system records as a JSON file.

## 14. Future Improvements
Possible future enhancements include:
- database migration to MySQL or PostgreSQL
- email notifications for clearance updates
- PDF certificate templates with official branding
- stronger authentication and password hashing
- reporting dashboards with charts and graphs
