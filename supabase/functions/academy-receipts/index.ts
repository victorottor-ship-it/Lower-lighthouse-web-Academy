import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5";
const PROJECT_ID="lowerlighthouse-web-academy", BUCKET="academy-payment-receipts";
const jwks=createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,content-type,x-file-name,x-action,x-transaction-reference","Access-Control-Allow-Methods":"POST,OPTIONS"};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json"}});
async function identity(req:Request){
 const h=req.headers.get("Authorization")||"", token=h.startsWith("Bearer ")?h.slice(7):"";
 if(!token)throw new Error("Sign in is required.");
 const {payload}=await jwtVerify(token,jwks,{issuer:"https://securetoken.google.com/"+PROJECT_ID,audience:PROJECT_ID});
 if(!payload.sub||payload.firebase?.sign_in_provider==="anonymous")throw new Error("A valid academy account is required.");
 return payload;
}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed."},405);
 try{
  const u=await identity(req), action=req.headers.get("x-action")||"upload", admin=u.admin===true;
  if(action==="list-pending"){
   if(!admin)return reply({error:"Administrator access is required."},403);
   const {data,error}=await db.from("payment_submissions").select("id,uid,email,amount,currency,method,transaction_reference,receipt_path,receipt_provider,status,submitted_at").eq("status","pending").order("submitted_at");
   if(error)throw error;return reply({submissions:data||[]});
  }
  if(action==="signed-url"){
   if(!admin)return reply({error:"Administrator access is required."},403);
   const {path=""}=await req.json();
   if(typeof path!=="string"||path.includes("..")||!/^[A-Za-z0-9_-]{1,128}\/[A-Za-z0-9-]{36}\.[a-z0-9]{1,8}$/.test(path))return reply({error:"Invalid receipt path."},400);
   const {data,error}=await db.storage.from(BUCKET).createSignedUrl(path,600);if(error)throw error;return reply({url:data.signedUrl});
  }
  if(action==="review"){
   if(!admin)return reply({error:"Administrator access is required."},403);
   const body=await req.json(), status=String(body.status||""), id=String(body.id||""), note=String(body.adminNote||"").trim().slice(0,500);
   if(!/^[0-9a-f-]{36}$/i.test(id)||!["approved","rejected"].includes(status)||(status==="rejected"&&!note))return reply({error:"Invalid review request."},400);
   const {data,error}=await db.from("payment_submissions").update({status,admin_note:status==="rejected"?note:null,reviewed_at:new Date().toISOString(),reviewed_by:String(u.sub)}).eq("id",id).eq("status","pending").select("id,status").maybeSingle();
   if(error)throw error;if(!data)return reply({error:"Payment already reviewed or not found."},409);return reply({success:true,submission:data});
  }
  if(action!=="upload")return reply({error:"Unsupported action."},400);
  const reference=(req.headers.get("x-transaction-reference")||"").trim();
  if(reference.length<5||reference.length>100)return reply({error:"Enter a valid OPay transaction reference."},400);
  const type=(req.headers.get("Content-Type")||"").split(";")[0].toLowerCase();
  if(!["image/jpeg","image/png","image/webp","image/gif","application/pdf"].includes(type))return reply({error:"Only JPG, PNG, WEBP, GIF or PDF receipts are accepted."},415);
  const bytes=new Uint8Array(await req.arrayBuffer());if(!bytes.length||bytes.length>8*1024*1024)return reply({error:"Receipt must be 8 MB or smaller."},413);
  const raw=req.headers.get("x-file-name")||"receipt", ext=(raw.split(".").pop()||"file").toLowerCase().replace(/[^a-z0-9]/g,"").slice(0,8)||"file";
  const path=String(u.sub)+"/"+crypto.randomUUID()+"."+ext;
  const uploaded=await db.storage.from(BUCKET).upload(path,bytes,{contentType:type,cacheControl:"3600",upsert:false});
  if(uploaded.error)throw uploaded.error;
  const inserted=await db.from("payment_submissions").insert({uid:String(u.sub),email:typeof u.email==="string"?u.email:"",amount:50000,currency:"NGN",method:"OPay",account_number:"8061793658",account_name:"Victor Emeka Ottoh",transaction_reference:reference,receipt_path:path,receipt_provider:"supabase",status:"pending"}).select("id,status,submitted_at").single();
  if(inserted.error){await db.storage.from(BUCKET).remove([path]);throw inserted.error;}
  return reply({path,submission:inserted.data});
 }catch(e){const m=e instanceof Error?e.message:"Request failed.";return reply({error:m},/token|sign in|valid academy/i.test(m)?401:400);}
});