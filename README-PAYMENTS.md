# Lowerlighthouse payments and student content

## What this change adds
- Student payment page for the ₦50,000 one-time fee.
- Protected library page reading published `pdfResources`.
- Protected video lesson page reading published `lessons`.
- Protected Zoom classroom page reading published `liveClasses`.
- Admin-only content publisher at `admin/content.html`.
- Paystack Worker API source at `worker/payment-worker.js`.

## Payment activation is not live until configured
The browser calls `/api/payment/initialize`; after Paystack returns to the callback page, the browser must call `/api/payment/verify` with the reference and Firebase ID token. The Worker verifies the transaction with Paystack and changes the student's Firestore enrollment status using a service account. Never expose these secrets in HTML, JavaScript, GitHub, or a public repository.

Configure Worker secrets/vars:
- `PAYSTACK_SECRET_KEY` (secret)
- `FIREBASE_WEB_API_KEY` (Firebase web API key)
- `FIREBASE_SERVICE_ACCOUNT_JSON` (secret JSON for a service account with Firestore access)
- `FIREBASE_PROJECT_ID` = `lowerlighthouse-web-academy`
- `PAYMENT_CALLBACK_URL` = `https://YOUR-SITE/payment-return.html` (replace with the real deployed site URL)

The payment Worker must be deployed behind the same origin at `/api/payment/*` or the frontend fetch URLs must be changed to its API URL. Configure the callback page to call the verify endpoint; do not manually mark students active. A production deployment should also add Paystack webhook signature verification and idempotency before public launch.

## Content publishing
An administrator with the Firebase custom claim `admin: true` can open `admin/content.html` and publish:
- PDF/library resource URLs to `pdfResources`
- Video links to `lessons`
- Zoom meeting URLs and class dates to `liveClasses`

Use trusted HTTPS file/video hosts. For Zoom, create the meeting in your Zoom account and paste the Join URL into the class form. Students use the Join Zoom class link on `classroom.html`.

## Student links
- `payment.html`
- `library.html`
- `videos.html`
- `classroom.html`

The current student dashboard should link to these pages. Firestore/Storage rules remain the final access-control layer; UI redirects alone are not security.
