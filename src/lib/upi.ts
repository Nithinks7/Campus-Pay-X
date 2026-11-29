import QRCode from 'qrcode';

export const OFFICIAL_UPI_ID = 'KUSHALSHETTY302@YBL';
export const COLLEGE_PAYEE_NAME = 'Rajeev Institute of Technology';

export interface UpiPaymentParams {
  amount: number;
  studentUsn: string;
  studentName?: string;
  feeType: string;
  transactionRef?: string;
}

/**
 * Builds standard UPI deep-link URL:
 * upi://pay?pa=KUSHALSHETTY302@YBL&pn=Rajeev%20Institute%20of%20Technology&am=...&cu=INR&tn=...&tr=...
 */
export function buildUpiLink(params: UpiPaymentParams): string {
  const { amount, studentUsn, feeType, transactionRef } = params;
  const ref = transactionRef || `PAYX-${studentUsn.replace(/[^a-zA-Z0-9]/g, '')}-${Date.now().toString().slice(-6)}`;
  const cleanNote = `${studentUsn} ${feeType}`.slice(0, 48);

  const query = new URLSearchParams({
    pa: OFFICIAL_UPI_ID,
    pn: COLLEGE_PAYEE_NAME,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: cleanNote,
    tr: ref,
  });

  return `upi://pay?${query.toString()}`;
}

/**
 * Generates a high-resolution QR code data URL from the UPI payment parameters.
 */
export async function generateUpiQrCodeDataUrl(params: UpiPaymentParams): Promise<string> {
  const upiUrl = buildUpiLink(params);
  return QRCode.toDataURL(upiUrl, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 320,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
}

/**
 * Validates UTR format (UPI Transaction Reference / UTR Number).
 * Standard UPI UTR / Ref numbers are strictly 12 digits.
 */
export function validateUtrFormat(utr: string): { isValid: boolean; message?: string } {
  const trimmed = utr.trim();
  if (!trimmed) {
    return { isValid: false, message: 'Please enter the 12-digit UPI UTR number from your payment app.' };
  }
  const isTwelveDigits = /^\d{12}$/.test(trimmed);
  if (!isTwelveDigits) {
    return { isValid: false, message: 'UTR number must be exactly 12 digits (0–9).' };
  }
  return { isValid: true };
}
