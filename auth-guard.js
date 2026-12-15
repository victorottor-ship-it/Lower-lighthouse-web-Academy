// UX-only redirect. Real protection is enforced by security/firestore.rules and storage.rules.
import {auth} from "./firebase.js";
import {onAuthStateChanged,signOut} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export function guard({admin=false,loginPath="../login.html"}={}){
  return new Promise(res=>onAuthStateChanged(auth,async u=>{
    if(!u){location.href=loginPath;return}
    if(admin){const t=await u.getIdTokenResult(true);if(!t.claims.admin){location.href=loginPath;return}}
    res(u)}));
}
export const logout=p=>signOut(auth).then(()=>location.href=p||"../login.html");
