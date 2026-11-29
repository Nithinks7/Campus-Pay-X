export const USN_REGEX = /^4RA\d{2}(CI|AD|ME|EC|CS|EE|IS)\d{3}$/;

export const BRANCH_CODE_MAP: Record<string, string> = {
  CI: 'AIML',
  AD: 'AIDS',
  ME: 'Mechanical',
  EC: 'ECE',
  CS: 'CSE',
  EE: 'EEE',
  IS: 'ISE',
};

export const BRANCH_TO_CODE_MAP: Record<string, string> = {
  AIML: 'CI',
  AIDS: 'AD',
  Mechanical: 'ME',
  ECE: 'EC',
  CSE: 'CS',
  EEE: 'EE',
  ISE: 'IS',
};

export const VALID_BRANCH_CODES = ['CI', 'AD', 'ME', 'EC', 'CS', 'EE', 'IS'] as const;

export function validateUsnFormat(usn: string): { isValid: boolean; message?: string } {
  const clean = usn.trim().toUpperCase();
  if (!clean) {
    return {
      isValid: false,
      message: 'Please enter a valid USN in format 4RAxx(CI/AD/ME/EC/CS/EE/IS)xxx.',
    };
  }
  if (!USN_REGEX.test(clean)) {
    return {
      isValid: false,
      message:
        'Invalid USN format. Use 4RA + 2-digit admission year + branch code (CI/AD/ME/EC/CS/EE/IS) + 3-digit roll number (e.g., 4RA23CS001).',
    };
  }
  return { isValid: true };
}

export function parseUsnDetails(usn: string): {
  isValid: boolean;
  admissionYearShort?: string;
  admissionYearFull?: string;
  branchCode?: string;
  branchName?: string;
  rollNumber?: string;
} {
  const clean = usn.trim().toUpperCase();
  const match = clean.match(/^4RA(\d{2})(CI|AD|ME|EC|CS|EE|IS)(\d{3})$/);
  if (!match) {
    return { isValid: false };
  }
  const [, yearShort, branchCode, rollNumber] = match;
  return {
    isValid: true,
    admissionYearShort: yearShort,
    admissionYearFull: `20${yearShort}`,
    branchCode,
    branchName: BRANCH_CODE_MAP[branchCode],
    rollNumber,
  };
}
