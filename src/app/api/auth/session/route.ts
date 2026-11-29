import {NextRequest,NextResponse} from "next/server";
import {supabaseServer} from "@/lib/admin-auth";
import {z} from "zod";
const schema=z.object({mode:z.enum(["login","signup"]),email:z.string().trim().email(),password:z.string().min(1).max(256),name:z.string().trim().max(150).optional()});
function allowed(req:NextRequest){const origin=req.headers.get("origin");return !origin||origin===req.nextUrl.origin;}
export async function POST(req:NextRequest){
 if(!allowed(req))return NextResponse.json({error:"Invalid origin"},{status:403});
 try{
  const parsed=schema.safeParse(await req.json());
  if(!parsed.success)return NextResponse.json({error:"Please check your email and password."},{status:400});
  const {mode,email,password,name}=parsed.data;const client=await supabaseServer();
  if(mode==="signup"){
   if(password.length<8||!name||name.length<2)return NextResponse.json({error:"Enter your name and a password of at least 8 characters."},{status:400});
   const {data,error}=await client.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:req.nextUrl.origin+"/auth/confirm"}});
   if(error)return NextResponse.json({error:error.message},{status:400});
   return NextResponse.json({next:data.session?"/account":null,message:data.session?null:"Check your email to confirm your account, then sign in."});
  }
  const {error}=await client.auth.signInWithPassword({email,password});
  if(error){
   console.warn("Supabase sign-in failed:", error.code, error.status);
   const message=error.code==="email_not_confirmed"?"Your email address is not confirmed.":error.code==="invalid_credentials"?"Incorrect email or password.":error.status===429?"Too many attempts. Try again later.":"Unable to sign in. Please try again.";
   return NextResponse.json({error:message},{status:error.status===429?429:401});
  }
  return NextResponse.json({next:"/account"});
 }catch{return NextResponse.json({error:"Unable to connect to authentication."},{status:503});}
}
export async function DELETE(req:NextRequest){
 if(!allowed(req))return NextResponse.json({error:"Invalid origin"},{status:403});
 const client=await supabaseServer();
 const {error}=await client.auth.signOut({scope:"local"});
 if(error)return NextResponse.json({error:"Unable to sign out"},{status:503});
 const response=NextResponse.json({ok:true});response.cookies.delete("mai_admin");return response;
}
