# Lowerlighthouse Web Academy — OPay payments and student content

## Payment method
The academy uses manual OPay transfer and administrator verification. The registration and course access fee is **₦50,000**.

**OPay account**
- Account number: 8061793658
- Account name: Victor Emeka Ottoh
- Bank/wallet: OPay

Student workflow:
1. Register and sign in.
2. Open `payment.html` and transfer exactly ₦50,000 to the OPay account above.
3. Submit the transaction reference and receipt image/PDF (maximum 8 MB).
4. The submission appears in the admin payment review dashboard.
5. The administrator checks the actual incoming credit in OPay, then approves or rejects the submission.
6. Approval changes the student's Firestore `enrollmentStatus` to `active`; this unlocks the protected library, lessons and Zoom classroom.

A receipt upload is only a claim, not proof of payment. Always confirm the money has arrived in the OPay account before approving. Never ask students for their OPay PIN or OTP.

## Admin setup

The repository includes `firebase.json` and `.firebaserc` for the correct Firebase project. From the repository root, after installing Firebase CLI and signing in with a project-owner/admin account, deploy the security rules with `firebase deploy --only firestore:rules,storage`. Review the rules before deploying them to production.
- Admin pages: `admin/dashboard.html`, `admin/payments.html`, and `admin/content.html`.
- Admin accounts must have the Firebase custom claim `admin: true`. Set this securely using the Firebase Admin SDK from a trusted server; never allow a browser form to grant itself admin privileges.
- Deploy the updated `firestore.rules` and `storage.rules` to the Firebase project.
- The administrator's browser must be signed in with the custom claim before payment approvals or content publishing will work.

## Content publishing
An administrator can use `admin/content.html` to publish:
- PDF/library resource URLs to `pdfResources`
- Video links to `lessons`
- Zoom meeting URLs and class dates to `liveClasses`

For Zoom, create the meeting in the academy's Zoom account and paste its Join URL and date/time. Students use the Join Zoom class link on `classroom.html`. Use trusted HTTPS hosts for learning materials and videos.

## Security notes
- Firestore rules restrict payment submissions to the signed-in student's own UID and only allow the admin claim to approve/reject them.
- Storage rules restrict receipt uploads to the student's own folder and allow image/PDF files smaller than 8 MB.
- Firestore rules restrict library, lessons and live-class records to active students and administrators.
- UI redirects are not the security boundary; Firebase Security Rules enforce access.
- The old Paystack Worker source is not used by this OPay flow. Do not deploy it as the payment path.

## Main student pages
- `register.html`
- `login.html`
- `student/dashboard.html`
- `payment.html`
- `library.html`
- `videos.html`
- `classroom.html`
