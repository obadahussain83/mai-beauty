import {NextRequest,NextResponse} from "next/server";
import {supabaseServer} from "@/lib/admin-auth";
import type {EmailOtpType} from "@supabase/supabase-js";
export async function GET(req:NextRequest){
 const client=await supabaseServer();
 const code=req.nextUrl.searchParams.get("code");
 const hash=req.nextUrl.searchParams.get("token_hash");
 const type=req.nextUrl.searchParams.get("type");
 if(code){const {error}=await client.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL("/account",req.url));}
 if(hash&&(type==="signup"||type==="email")){const {error}=await client.auth.verifyOtp({token_hash:hash,type:type as EmailOtpType});if(!error)return NextResponse.redirect(new URL("/account",req.url));}
 return NextResponse.redirect(new URL("/login?confirmation=failed",req.url));
}
