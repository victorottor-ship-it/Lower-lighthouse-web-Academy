# Lowerlighthouse Web Academy — OPay payments and student content

## Payment method
The academy uses manual OPay transfer and administrator verification. The registration and course access fee is **₦50,000**.

**OPay account**
- Account number: 8061793658
- Account name: Victor Emeka Ottoh
- Bank/wallet: OPay

Student workflow:
1. Register and sign in with Firebase Authentication.
2. Open `payment.html` and transfer exactly ₦50,000 to the OPay account above.
3. Submit the transaction reference and receipt image/PDF (maximum 8 MB).
4. The website uploads the receipt to the private Supabase Storage bucket `academy-payment-receipts` and creates the payment record in the Supabase `public.payment_submissions` table through the `academy-receipts` Edge Function.
5. The administrator reviews pending submissions in `admin/payments.html`, opens a short-lived signed receipt URL, and checks the actual incoming credit in OPay.
6. On approval, the admin page changes the student's Firebase `users/{uid}.enrollmentStatus` to `active` and records the approval in Supabase. This existing Firebase profile field continues to control access to the protected library, lessons and Zoom classroom.

A receipt upload is only a claim, not proof of payment. Always confirm the money has arrived in the OPay account before approving. Never ask students for their OPay PIN or OTP.

## Backend architecture
- Firebase Authentication remains responsible for student and administrator sign-in.
- Firebase Firestore remains responsible for student profile and enrollment status used by existing course-access rules.
- Supabase Postgres stores payment submissions and review metadata.
- Supabase Storage stores private receipt files; receipts are never made public.
- The Supabase `academy-receipts` Edge Function verifies Firebase ID tokens, enforces the Firebase `admin: true` custom claim for admin actions, and performs privileged database/storage operations server-side.
- The `payment_submissions` table has RLS enabled and no direct client policies. Only the Edge Function's server-side service role can access it. Never expose the Supabase service-role key in browser code.
- The deployed Edge Function source is tracked at `supabase/functions/academy-receipts/index.ts`; the schema migration is tracked under `supabase/migrations/`.

## Admin setup
- Admin pages: `admin/dashboard.html`, `admin/payments.html`, and `admin/content.html`.
- Admin accounts must have the Firebase custom claim `admin: true`. Set this securely using the Firebase Admin SDK from a trusted server; never allow a browser form to grant itself admin privileges.
- The administrator must sign in with that custom claim to review payments or publish content.
- Firebase Firestore rules still protect student profiles and the learning-content collections. Do not make Firestore or Supabase tables public to work around permission errors.

## Content publishing
An administrator can use `admin/content.html` to publish:
- PDF/library resource URLs to `pdfResources`
- Video links to `lessons`
- Zoom meeting URLs and class dates to `liveClasses`

For Zoom, create the meeting in the academy's Zoom account and paste its Join URL and date/time. Students use the Join Zoom class link on `classroom.html`. Use trusted HTTPS hosts for learning materials and videos.

## Security notes
- Payment records are no longer written to Firebase Firestore by the current student payment page or admin review page.
- Existing historical documents in the old Firestore `paymentSubmissions` collection are not automatically copied into Supabase; retain them until they are reviewed or separately migrated.
- Receipt uploads are restricted to authenticated Firebase users, image/PDF MIME types, and files no larger than 8 MB.
- The receipt bucket is private. Only an authenticated admin can request a 10-minute signed receipt URL.
- Firestore rules continue to control enrollment status and protected learning content.
- UI redirects are not the security boundary; backend authorization and database/storage rules enforce access.
- The old Paystack Worker source is not used by this OPay flow. Do not deploy it as the payment path.

## Main student pages
- `register.html`
- `login.html`
- `student/dashboard.html`
- `payment.html`
- `library.html`
- `videos.html`
- `classroom.html`
