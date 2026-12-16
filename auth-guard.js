// Centralized authorization guard. Admin identity is restricted to one verified Firebase email.
import {auth} from "./firebase.js";
import {onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const ADMIN_EMAIL="victorottor@gmail.com";
export function isAcademyAdmin(user){
  return !!user && user.email?.toLowerCase()===ADMIN_EMAIL && user.emailVerified===true;
}
export function guard({admin=false,loginPath="../login.html"}={}){
  return new Promise((resolve,reject)=>onAuthStateChanged(auth,async user=>{
    if(!user){location.href=loginPath;return;}
    if(admin && !isAcademyAdmin(user)){
      reject(new Error("This account does not have administrator permission."));
      location.href=loginPath;
      return;
    }
    resolve(user);
  }));
}
export const logout=path=>signOut(auth).then(()=>location.href=path||"../login.html");
