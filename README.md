# LOWERLIGHTHOUSE WEB ACADEMY: Foundation (v0.1)

## What is built
Public home, registration, login and password reset; Firebase Auth; Firestore student profiles (no passwords stored);
protected student dashboard (shows enrollment status) and admin dashboard (admin-claim only); brand stylesheet;
hardened Firestore and Storage rules covering every collection in the spec.

## Not built yet (next phases, in this order)
1. Payments (Paystack and Flutterwave) 2. Courses, classroom, YouTube and uploaded video manager
3. PDF library 4. Live Zoom class manager 5. Attendance register and CSV export
6. Assignments 7. Progress 8. Certificates 9. Remaining admin pages (students, payments, settings).
Empty folders (css/, js/, assets/) are reserved for these.

## Styles
Edit `style.css`, `css/student.css` or `css/admin.css`, then run `python3 sync-styles.py` to refresh the embedded fallback copy in every page.

## Setup
1. Create a Firebase project; enable Authentication (Email/Password) and Firestore.
2. Paste your web config into `firebase.js`.
3. Deploy `security/firestore.rules` and `security/storage.rules`.
4. Run locally: `npx serve .` (ES modules need http, not file://). Add `localhost` under Auth > Authorized domains.
5. Make an admin: with the Firebase Admin SDK run `admin.auth().setCustomUserClaims(uid,{admin:true})` locally (a one-off Node script with a service-account key kept private). Sign out and in again.

## Needs Blaze or paid services
- Payment verification (webhooks and Paystack/Flutterwave secret keys) needs Cloud Functions, which requires Blaze. A free alternative is a separate server host. Only that backend may set `enrollmentStatus` to `active` and write `payments`.
- Video uploads need a video host (e.g. Cloudflare Stream, Mux, Bunny); Spark storage is not suited to video.
- Zoom: initial version uses pasted links. Auto-creation needs a Zoom Server-to-Server OAuth app (credentials yours).
- Firebase Storage for PDFs may require Blaze depending on region and current Firebase terms; PDF links work without it.
