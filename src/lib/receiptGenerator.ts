import jsPDF from 'jspdf';
import { Receipt } from '../types';

function numberToWords(num: number): string {
  const a = [
    '', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ',
    'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  if ((num = num.toString() as unknown as number) > 9999999) return 'Overflow';
  const n = ('0000000' + num).substr(-7).match(/^(\d{2})(\d{2})(\d{2})(\d{1})$/);
  if (!n) return '';
  let str = '';
  str += (Number(n[1]) !== 0) ? (a[Number(n[1])] || b[Number(n[1][0])] + ' ' + a[Number(n[1][1])]) + 'Lakh ' : '';
  str += (Number(n[2]) !== 0) ? (a[Number(n[2])] || b[Number(n[2][0])] + ' ' + a[Number(n[2][1])]) + 'Thousand ' : '';
  str += (Number(n[3]) !== 0) ? (a[Number(n[3])] || b[Number(n[3][0])] + ' ' + a[Number(n[3][1])]) + 'Hundred ' : '';
  str += (Number(n[4]) !== 0) ? ((str !== '') ? 'and ' : '') + (a[Number(n[4])] || b[Number(n[4][0])] + ' ' + a[Number(n[4][1])]) + 'Only' : 'Only';
  return str;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

export async function generatePdfReceipt(receipt: Receipt): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Try loading official RIT logo
  try {
    const img = await loadImage('/assets/rit-logo.png');
    doc.addImage(img, 'PNG', 14, 13, 22, 22);
    doc.addImage(img, 'PNG', pageWidth - 36, 13, 22, 22);
  } catch (e) {
    // Graceful fallback seal box
    doc.setDrawColor(245, 158, 11);
    doc.setLineWidth(0.8);
    doc.roundedRect(14, 13, 22, 22, 2, 2);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 58, 138);
    doc.text('RIT', 25, 25, { align: 'center' });
  }

  // Background and borders
  doc.setDrawColor(37, 99, 235); // Blue #2563eb
  doc.setLineWidth(1);
  doc.rect(8, 8, pageWidth - 16, 281);

  doc.setDrawColor(203, 213, 225); // Slate 300 inner border
  doc.setLineWidth(0.3);
  doc.rect(10, 10, pageWidth - 20, 277);

  // Top College Header Banner
  doc.setFillColor(239, 246, 255); // Blue 50
  doc.rect(10.5, 10.5, pageWidth - 21, 38, 'F');

  // Redraw logo over banner background
  try {
    const img = await loadImage('/assets/rit-logo.png');
    doc.addImage(img, 'PNG', 15, 15, 20, 20);
    doc.addImage(img, 'PNG', pageWidth - 35, 15, 20, 20);
  } catch {}

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(30, 58, 138); // Dark blue #1e3a8a
  doc.text('RAJEEV INSTITUTE OF TECHNOLOGY', pageWidth / 2, 22, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Affiliated to Visvesvaraya Technological University (VTU), Belagavi | Approved by AICTE, New Delhi', pageWidth / 2, 28, { align: 'center' });
  doc.text('Plot No. 1-D, Growth Center, Industrial Area, B-M Bypass Road, Hassan - 573201, Karnataka', pageWidth / 2, 33, { align: 'center' });
  doc.text('CAMPUS PAY-X — OFFICIAL STUDENT FEE MANAGEMENT PORTAL', pageWidth / 2, 38, { align: 'center' });

  // Receipt Title Bar
  doc.setFillColor(37, 99, 235);
  doc.rect(10.5, 50, pageWidth - 21, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('OFFICIAL FEE PAYMENT RECEIPT', pageWidth / 2, 56.5, { align: 'center' });

  // Meta Information Bar
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Receipt No:', 16, 68);
  doc.setFont('helvetica', 'normal');
  doc.text(receipt.receiptNo, 40, 68);

  doc.setFont('helvetica', 'bold');
  doc.text('Payment Date:', pageWidth - 80, 68);
  doc.setFont('helvetica', 'normal');
  doc.text(receipt.paymentDate, pageWidth - 50, 68);

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(14, 72, pageWidth - 14, 72);

  // Student Particulars Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 76, pageWidth - 28, 42, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 76, pageWidth - 28, 42, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text('STUDENT PARTICULARS', 18, 83);

  doc.setFontSize(8.5);
  doc.text('Student Name:', 18, 91);
  doc.setFont('helvetica', 'normal');
  doc.text(receipt.studentName, 50, 91);

  doc.setFont('helvetica', 'bold');
  doc.text('University Seat No (USN):', 18, 98);
  doc.setFont('helvetica', 'normal');
  doc.text(receipt.studentUsn, 65, 98);

  doc.setFont('helvetica', 'bold');
  doc.text('Department / Branch:', 18, 105);
  doc.setFont('helvetica', 'normal');
  doc.text(receipt.branch, 58, 105);

  doc.setFont('helvetica', 'bold');
  doc.text('Current Semester:', 18, 112);
  doc.setFont('helvetica', 'normal');
  doc.text(receipt.semester + ' Semester', 52, 112);

  doc.setFont('helvetica', 'bold');
  doc.text('Academic Year:', pageWidth - 85, 91);
  doc.setFont('helvetica', 'normal');
  doc.text('2026-2027', pageWidth - 50, 91);

  doc.setFont('helvetica', 'bold');
  doc.text('Quota / Category:', pageWidth - 85, 98);
  doc.setFont('helvetica', 'normal');
  doc.text('Regular / Merit', pageWidth - 50, 98);

  // Payment Breakdown Table
  let y = 126;
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, pageWidth - 28, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Sl.', 18, y + 5.5);
  doc.text('Fee Description', 32, y + 5.5);
  doc.text('Payment Mode', 115, y + 5.5);
  doc.text('Amount Paid (INR)', pageWidth - 20, y + 5.5, { align: 'right' });

  y += 8;
  doc.setFillColor(255, 255, 255);
  doc.rect(14, y, pageWidth - 28, 12, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, y, pageWidth - 28, 12, 'S');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('1', 18, y + 7.5);
  doc.text(receipt.feeType || 'College Tuition & Development Fee', 32, y + 7.5);
  doc.text('Direct UPI QR', 115, y + 7.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`₹ ${receipt.amountPaid.toLocaleString('en-IN')}.00`, pageWidth - 20, y + 7.5, { align: 'right' });

  // Total Row
  y += 12;
  doc.setFillColor(239, 246, 255);
  doc.rect(14, y, pageWidth - 28, 9, 'F');
  doc.setDrawColor(191, 219, 254);
  doc.rect(14, y, pageWidth - 28, 9, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 58, 138);
  doc.text('TOTAL AMOUNT RECEIVED:', 32, y + 6);
  doc.text(`₹ ${receipt.amountPaid.toLocaleString('en-IN')}.00`, pageWidth - 20, y + 6, { align: 'right' });

  // Amount in words
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Amount in words: ', 16, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  const words = numberToWords(Math.round(receipt.amountPaid));
  doc.text(`Indian Rupees ${words}`, 44, y);

  // Direct UPI Verification Details Box
  y += 8;
  doc.setFillColor(240, 253, 244); // Green 50
  doc.roundedRect(14, y, pageWidth - 28, 44, 2, 2, 'F');
  doc.setDrawColor(187, 247, 208); // Green 200
  doc.roundedRect(14, y, pageWidth - 28, 44, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(22, 101, 52); // Green 800
  doc.text('DIRECT UPI TRANSACTION & VERIFICATION DETAILS', 18, y + 7);

  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);

  doc.text('Designated Payee UPI ID:', 18, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.text('KUSHALSHETTY302@YBL', 65, y + 16);

  doc.setFont('helvetica', 'bold');
  doc.text('Verified UTR / Ref No:', 18, y + 23);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(37, 99, 235);
  doc.text(receipt.utrNumber, 65, y + 23);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Verification Status:', 18, y + 30);
  doc.setTextColor(22, 101, 52);
  doc.text('VERIFIED & CREDITED TO COLLEGE ACCOUNT', 65, y + 30);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Remaining Balance Fee:', 18, y + 37);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(220, 38, 38);
  doc.text(`₹ ${receipt.remainingBalance.toLocaleString('en-IN')}.00`, 65, y + 37);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('Verified By Admin:', pageWidth - 85, y + 16);
  doc.setFont('helvetica', 'normal');
  doc.text(receipt.verifiedBy || 'Accounts Section', pageWidth - 50, y + 16);

  // Verification Seal & Signatures
  y += 54;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('CANDIDATE SIGNATURE', 24, y + 24);
  doc.text('ACCOUNTS OFFICER / CASHIER', pageWidth / 2, y + 24, { align: 'center' });
  doc.text('PRINCIPAL / DEAN', pageWidth - 24, y + 24, { align: 'right' });

  doc.setDrawColor(203, 213, 225);
  doc.line(18, y + 20, 60, y + 20);
  doc.line(pageWidth / 2 - 25, y + 20, pageWidth / 2 + 25, y + 20);
  doc.line(pageWidth - 60, y + 20, pageWidth - 18, y + 20);

  // Official Seal simulation box
  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(0.6);
  doc.roundedRect(pageWidth / 2 - 28, y - 5, 56, 18, 2, 2);
  doc.setFontSize(7.5);
  doc.setTextColor(37, 99, 235);
  doc.text('RIT ACCOUNTS SECTION', pageWidth / 2, y, { align: 'center' });
  doc.text('PAYMENT VERIFIED', pageWidth / 2, y + 4.5, { align: 'center' });
  doc.text('CAMPUS PAY-X PORTAL', pageWidth / 2, y + 9, { align: 'center' });

  // Footer Disclaimer
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Note: This is an authentic computer-generated digital receipt authenticated via Campus Pay-X.', pageWidth / 2, 280, { align: 'center' });
  doc.text('No physical signature required. Keep this document safe for VTU exam registration and semester clearance.', pageWidth / 2, 284, { align: 'center' });

  // Trigger download
  doc.save(`${receipt.receiptNo}_${receipt.studentUsn}.pdf`);
}
