import {auth,db} from "./firebase.js";
import {createUserWithEmailAndPassword,updateProfile,signInWithEmailAndPassword,sendPasswordResetEmail} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {doc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const $=id=>document.getElementById(id),show=(t,ok)=>{const m=$("msg");m.textContent=t;m.className="msg "+(ok?"ok":"err")};
const friendly=e=>({"auth/email-already-in-use":"That email is already registered.","auth/invalid-credential":"Incorrect email or password.","auth/weak-password":"Password must be at least 8 characters."}[e.code]||e.message);
$("registerForm")?.addEventListener("submit",async e=>{e.preventDefault();
  const name=$("name").value.trim(),phone=$("phone").value.trim(),email=$("email").value.trim(),pw=$("password").value;
  if(name.length<3)return show("Enter your full name.");
  if(!/^\+?[0-9]{10,15}$/.test(phone))return show("Enter a valid phone number.");
  if(pw.length<8)return show("Password must be at least 8 characters.");
  try{const c=await createUserWithEmailAndPassword(auth,email,pw);await updateProfile(c.user,{displayName:name});
    // Role and payment state are fixed here and re-validated by Firestore rules; only a trusted backend can change them.
    await setDoc(doc(db,"users",c.user.uid),{fullName:name,email,phone,role:"student",enrollmentStatus:"pending_payment",createdAt:serverTimestamp()});
    location.href="student/dashboard.html"}catch(x){show(friendly(x))}});
$("loginForm")?.addEventListener("submit",async e=>{e.preventDefault();
  try{await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value);
    const t=await auth.currentUser.getIdTokenResult();location.href=t.claims.admin?"admin/dashboard.html":"student/dashboard.html"}catch(x){show(friendly(x))}});
$("resetLink")?.addEventListener("click",async e=>{e.preventDefault();const m=$("email").value.trim();if(!m)return show("Enter your email first.");
  try{await sendPasswordResetEmail(auth,m);show("Password reset email sent.",true)}catch(x){show(friendly(x))}});
