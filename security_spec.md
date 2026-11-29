# Campus Pay-X Security Specification (ABAC & Zero-Trust)

## 1. System Invariants
- Admin Identity: User with UID in `/admins/{uid}` or authenticated with verified email `kushalshetty302@gmail.com`.
- Role Isolation: Students can only view their own academic record, fee details, installment plans, and receipts.
- Payment Terminal Integrity: Students can submit payments with `Payment Initiated` or `Pending Verification` with their own USN. They are strictly forbidden from approving or marking their own payments as `Verified`.
- Verification Gate: Only authorized administrators can transition a payment from `Pending Verification` to `Verified` or `Rejected`.
- Immutable Audit Trail: Verified payments and generated receipts are immutable. Once a UTR is verified, it cannot be claimed or overwritten.
- Fee Balance Protection: Only administrators or atomic approval processes can adjust `feesPaid` and `pendingFees`.

## 2. The Dirty Dozen Attack Payloads
1. Student sets status to "Verified" upon UTR submission -> BLOCKED (Requires admin identity).
2. Student alters `pendingFees` or `totalFees` in `/students/{studentId}` -> BLOCKED (Read-only for students).
3. Student reads fee structure of a peer -> BLOCKED (Must match authenticated student's USN or be Admin).
4. Unauthenticated actor attempts to query `/payments` -> BLOCKED (Requires valid authentication).
5. Student attempts to update `verifiedBy` or `verifiedAt` -> BLOCKED (Only Admin can verify).
6. Student attempts to inject `role: 'admin'` in `/users/{userId}` -> BLOCKED (Role assignment restricted).
7. Student updates `amount` on an existing pending payment -> BLOCKED (Amount immutable once initiated).
8. Replay attack: Submitting a previously verified UTR -> BLOCKED by verification workflow check.
9. Malicious path parameter injection (e.g. 2KB string in studentId) -> BLOCKED by `isValidId()`.
10. Anonymous user trying to write to `/installmentRequests` -> BLOCKED (Requires verified student account).
11. Student attempting to delete fee records -> BLOCKED (Delete restricted to Admin).
12. Email spoofing attempt for `kushalshetty302@gmail.com` with `email_verified: false` -> BLOCKED.
