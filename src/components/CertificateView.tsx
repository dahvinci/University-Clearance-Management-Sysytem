import React, { useState } from 'react';
import { motion } from 'motion/react';
import { jsPDF } from 'jspdf';
import { 
  FileCheck, 
  Download, 
  ShieldCheck, 
  ChevronLeft, 
  Printer, 
  Share2, 
  Award 
} from 'lucide-react';
import { Certificate, User } from '../types';
import { JadeDB } from '../lib/db';

interface CertificateViewProps {
  student: User;
  onBackToDashboard: () => void;
}

export default function CertificateView({ student, onBackToDashboard }: CertificateViewProps) {
  const [downloading, setDownloading] = useState(false);
  
  // Find certificate
  const certs = JadeDB.getCertificates();
  const cert = certs.find(c => c.studentId === student.id);

  if (!cert) {
    return (
      <div className="max-w-md mx-auto p-8 text-center bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-950/40 rounded-2xl space-y-4">
        <ShieldCheck className="h-10 w-10 text-rose-500 mx-auto" />
        <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white">Certificate Restrict Access</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          No fully signed clearance certificate was found for your student profile in our database. Ensure all 5 departments have cleared your records.
        </p>
        <button
          type="button"
          onClick={onBackToDashboard}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
        >
          Go Back
        </button>
      </div>
    );
  }

  // Pure jsPDF Vector Landscape Renderer
  const handleDownloadPDF = () => {
    setDownloading(true);
    
    // Add brief audit log entry
    JadeDB.addLog(student.id, student.name, 'student', `Downloaded official clearance certificate. Hash: ${cert.hash}`);

    setTimeout(() => {
      try {
        const doc = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4'
        });

        const w = 297; // A4 Landscape dimensions
        const h = 210;

        // 1. Draw Outer Elegant Jade Border
        doc.setDrawColor(6, 95, 70); // Emerald 800
        doc.setLineWidth(2.5);
        doc.rect(8, 8, w - 16, h - 16); // 281 x 194

        // 2. Draw Inner Thin Accent Gold Border
        doc.setDrawColor(217, 119, 6); // Amber 600
        doc.setLineWidth(0.8);
        doc.rect(11, 11, w - 22, h - 22); // 275 x 188

        // 3. Draw Corner Ornament Accents
        doc.setFillColor(6, 95, 70);
        doc.rect(7, 7, 5, 5, 'F');
        doc.rect(w - 12, 7, 5, 5, 'F');
        doc.rect(7, h - 12, 5, 5, 'F');
        doc.rect(w - 12, h - 12, 5, 5, 'F');

        // 4. Set Header text
        doc.setTextColor(6, 95, 70); // Emerald 800
        doc.setFont('times', 'bold');
        doc.setFontSize(28);
        doc.text("JADE UNIVERSITY", w / 2, 28, { align: 'center' });

        // Subtitle
        doc.setTextColor(30, 41, 59); // Slate 800
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text("OFFICE OF THE REGISTRAR & GRADUATION COMMITTEE", w / 2, 34, { align: 'center' });

        // Certificate Title
        doc.setTextColor(217, 119, 6); // Gold / Amber
        doc.setFont('times', 'bolditalic');
        doc.setFontSize(20);
        doc.text("Official Clearance Certificate", w / 2, 48, { align: 'center' });

        // Divider
        doc.setDrawColor(226, 232, 240); // Slate 200
        doc.setLineWidth(0.5);
        doc.line(80, 54, w - 80, 54);

        // Standard Text
        doc.setTextColor(71, 85, 105); // Slate 600
        doc.setFont('times', 'normal');
        doc.setFontSize(13);
        doc.text("This document is awarded to verify that", w / 2, 65, { align: 'center' });

        // Student's Name (Huge)
        doc.setTextColor(15, 23, 42); // Slate 900
        doc.setFont('times', 'bold');
        doc.setFontSize(24);
        doc.text(cert.studentName.toUpperCase(), w / 2, 78, { align: 'center' });

        // Reg details
        doc.setTextColor(100, 116, 139); // Slate 500
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(`REGISTRATION NUMBER: ${cert.studentReg}`, w / 2, 86, { align: 'center' });

        // Course details
        doc.setTextColor(51, 65, 85); // Slate 700
        doc.setFont('times', 'italic');
        doc.setFontSize(14);
        doc.text(`having successfully pursued and cleared all institutional coursework for`, w / 2, 98, { align: 'center' });

        doc.setTextColor(15, 23, 42); // Slate 900
        doc.setFont('times', 'bold');
        doc.setFontSize(16);
        doc.text(cert.studentCourse, w / 2, 106, { align: 'center' });

        // Declaration text
        doc.setTextColor(71, 85, 105); // Slate 600
        doc.setFont('times', 'normal');
        doc.setFontSize(11);
        const description1 = "and having returned all borrowed university materials, settled all accommodation fixtures, and fully liquidated";
        const description2 = "all tuition fees and financial dues across all academic and administrative divisions, is hereby declared";
        const description3 = "FULLY CLEARED and officially authorized for graduation and issuance of formal academic awards.";
        doc.text(description1, w / 2, 118, { align: 'center' });
        doc.text(description2, w / 2, 124, { align: 'center' });
        doc.text(description3, w / 2, 130, { align: 'center' });

        // Divider
        doc.setDrawColor(241, 245, 249);
        doc.line(40, 140, w - 40, 140);

        // Signatures (Academic Registrar)
        doc.setTextColor(51, 65, 85);
        doc.setFont('times', 'italic');
        doc.setFontSize(12);
        doc.text("Prof. Arthur Pendelton", 50, 158);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text("ACADEMIC REGISTRAR", 50, 162);
        doc.line(50, 154, 110, 154); // signature line

        // Signatures (Dean of Students)
        doc.setTextColor(51, 65, 85);
        doc.setFont('times', 'italic');
        doc.setFontSize(12);
        doc.text("Dr. Catherine Vance", w - 110, 158);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text("VICE CHANCELLOR & DEAN", w - 110, 162);
        doc.line(w - 110, 154, w - 50, 154); // signature line

        // Issue date
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.text(`DATE OF ISSUANCE: ${cert.issueDate}`, w / 2, 162, { align: 'center' });

        // Decorative seal seal/verification block at bottom center
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.rect((w / 2) - 50, 175, 100, 18, 'FD');

        // Validation seal text
        doc.setTextColor(6, 95, 70); // Emerald
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text("OFFICIALLY VERIFIED & SECURED", w / 2, 181, { align: 'center' });

        doc.setTextColor(148, 163, 184); // Gray
        doc.setFont('courier', 'normal');
        doc.setFontSize(7.5);
        doc.text(cert.hash, w / 2, 187, { align: 'center' });

        // Save PDF trigger
        doc.save(`Jade_University_Clearance_Certificate_${cert.studentReg.replace(/\//g, '_')}.pdf`);
      } catch (err) {
        console.error('PDF Generation failed: ', err);
        alert('An issue occurred during PDF compilation. Please retry.');
      } finally {
        setDownloading(false);
      }
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-600 font-medium transition-all cursor-pointer mb-2"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Return to Student Portal</span>
          </button>
          <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-white">Your Official Clearance Docket</h2>
          <p className="text-xs text-slate-400 dark:text-slate-500">Your clearance request is 100% completed and verified.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-800/60 text-white font-semibold rounded-lg text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{downloading ? 'Compiling PDF File...' : 'Download Official PDF'}</span>
          </button>
        </div>
      </div>

      {/* Visual representation of the Certificate */}
      <div className="bg-slate-100 dark:bg-slate-950 p-4 sm:p-8 rounded-3xl border border-slate-200/50 dark:border-slate-800/80 shadow-inner overflow-x-auto">
        
        {/* Landscape Frame Aspect Ratio wrapper */}
        <div className="min-w-[700px] aspect-[1.414/1] bg-white dark:bg-slate-900 border-8 border-emerald-800 dark:border-emerald-950 rounded-2xl p-8 relative flex flex-col justify-between text-center select-none shadow-xl">
          
          {/* Accent Gold double border inside */}
          <div className="absolute inset-2 border-2 border-amber-500/40 rounded-lg pointer-events-none"></div>

          {/* Corner elements decoration */}
          <div className="absolute top-1 left-1 h-3.5 w-3.5 bg-emerald-800 dark:bg-emerald-950"></div>
          <div className="absolute top-1 right-1 h-3.5 w-3.5 bg-emerald-800 dark:bg-emerald-950"></div>
          <div className="absolute bottom-1 left-1 h-3.5 w-3.5 bg-emerald-800 dark:bg-emerald-950"></div>
          <div className="absolute bottom-1 right-1 h-3.5 w-3.5 bg-emerald-800 dark:bg-emerald-950"></div>

          {/* Header Block */}
          <div className="space-y-1 relative z-10 pt-2">
            <div className="flex items-center justify-center gap-1.5 mb-1.5 text-emerald-800 dark:text-emerald-400">
              <Award className="h-6 w-6" />
              <span className="font-sans font-black text-2xl tracking-widest">JADE UNIVERSITY</span>
            </div>
            <div className="text-[10px] font-sans font-bold tracking-widest text-slate-500 dark:text-slate-400">
              OFFICE OF THE ACADEMIC REGISTRAR &amp; SENATE VERIFICATION COMMITTEE
            </div>
            <div className="text-amber-600 dark:text-amber-500 font-serif italic text-lg font-medium pt-3.5">
              Clearance Certificate of Excellence
            </div>
            <div className="w-32 h-0.5 bg-slate-200 dark:bg-slate-800 mx-auto mt-2.5"></div>
          </div>

          {/* Certificate Body Text */}
          <div className="space-y-4 my-6 relative z-10">
            <div className="text-xs text-slate-500 dark:text-slate-400 italic">This document is awarded to verify that</div>
            
            <div className="text-2xl font-serif font-bold text-slate-900 dark:text-white uppercase tracking-wide">
              {cert.studentName}
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tracking-wide">
              REGISTRATION NUMBER: <strong className="font-semibold text-slate-700 dark:text-slate-300">{cert.studentReg}</strong>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 pt-1 leading-relaxed max-w-xl mx-auto">
              having pursued the program of study and cleared all required responsibilities in <br />
              <strong className="text-sm text-slate-800 dark:text-slate-200 font-serif font-semibold">{cert.studentCourse}</strong> <br />
              and having returned all library resources, surrendered room credentials, returned athletic items, and settled all outstanding financial ledgers, is hereby declared
            </div>

            <div className="text-emerald-700 dark:text-emerald-400 font-serif font-black text-base tracking-wider uppercase">
              Fully Cleared for Graduation
            </div>
          </div>

          {/* Footer Signature Block */}
          <div className="relative z-10 flex justify-between items-end px-12 pb-2">
            
            {/* Signature Left */}
            <div className="text-left space-y-1 w-44">
              <div className="border-b border-slate-300 dark:border-slate-700 pb-1 text-center font-serif italic text-sm text-slate-600 dark:text-slate-300">
                P. Arthur Pendelton
              </div>
              <div className="text-[9px] text-center font-bold text-slate-400 uppercase tracking-wider">
                Academic Registrar
              </div>
            </div>

            {/* Middle Stamp Block */}
            <div className="flex flex-col items-center justify-center p-2.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 shadow-sm w-64">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-800 dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                <span>OFFICIALLY VERIFIED</span>
              </div>
              <div className="text-[9px] text-slate-400 font-mono tracking-tight mt-1 truncate w-full text-center">
                {cert.hash}
              </div>
              <div className="text-[8px] text-slate-400 mt-0.5">
                Issued Date: {cert.issueDate}
              </div>
            </div>

            {/* Signature Right */}
            <div className="text-right space-y-1 w-44">
              <div className="border-b border-slate-300 dark:border-slate-700 pb-1 text-center font-serif italic text-sm text-slate-600 dark:text-slate-300">
                Catherine Vance
              </div>
              <div className="text-[9px] text-center font-bold text-slate-400 uppercase tracking-wider">
                Vice Chancellor
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Security notice block */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-xl text-xs text-slate-500 dark:text-slate-400 flex items-start gap-2.5 leading-relaxed">
        <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-800 dark:text-slate-200">Cryptographic Integrity Stamp:</span> Each Clearance Certificate generated is watermarked with an exclusive digital serial hash containing student details and system stamps. This ensures that downloaded dockets are authenticated and cannot be altered or falsified.
        </div>
      </div>

    </div>
  );
}
