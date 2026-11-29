export interface AdminAccount {
  adminId: string;
  email: string;
  displayName: string;
  designation: string;
}

interface StoredAdminCredential extends AdminAccount {
  password: string;
}

const AUTHORIZED_ADMINS: StoredAdminCredential[] = [
  {
    adminId: 'RIT-ADMIN-01',
    email: 'kushalshetty302@gmail.com',
    displayName: 'Kushal Shetty (Accounts Admin)',
    designation: 'Chief Accounts Administrator',
    password: 'RIT@Admin2026',
  },
];

export const AUTHORIZED_ADMIN_EMAILS = AUTHORIZED_ADMINS.map((a) =>
  a.email.toLowerCase()
);

export function verifyAdminCredentials(
  adminId: string,
  password: string
): { valid: boolean; account?: AdminAccount; message?: string } {
  const cleanId = adminId.trim().toUpperCase();

  if (!cleanId) {
    return {
      valid: false,
      message: 'Please enter your Administrator ID.',
    };
  }

  if (!password) {
    return {
      valid: false,
      message: 'Please enter your Administrator Password.',
    };
  }

  const matchedAdmin = AUTHORIZED_ADMINS.find(
    (admin) =>
      admin.adminId.toUpperCase() === cleanId ||
      admin.email.toUpperCase() === cleanId
  );

  if (!matchedAdmin || matchedAdmin.password !== password) {
    return {
      valid: false,
      message:
        'Invalid Admin ID or Password. Only authorized RIT Accounts personnel may sign in.',
    };
  }

  return {
    valid: true,
    account: {
      adminId: matchedAdmin.adminId,
      email: matchedAdmin.email,
      displayName: matchedAdmin.displayName,
      designation: matchedAdmin.designation,
    },
  };
}
