import { NextRequest, NextResponse } from "next/server";
import { cookieName, isAdmin, sessionToken, verifyPassword } from "@/lib/admin-auth";
export const runtime="nodejs";
const attempts=new Map<string,{count:number;until:number}>();
export async function GET(){return NextResponse.json({authenticated:await isAdmin()});}
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin");if(origin&&origin!==req.nextUrl.origin)return NextResponse.json({error:"Invalid origin"},{status:403});
 const key="local";const now=Date.now();let a=attempts.get(key);if(!a||a.until<now){a={count:0,until:now+60000};attempts.set(key,a);}
 if(a.count>=8)return NextResponse.json({error:"Too many attempts. Try again in a minute."},{status:429});
 let password:unknown;try{password=(await req.json()).password;}catch{return NextResponse.json({error:"Invalid request"},{status:400});}
 if(typeof password!=="string"||!verifyPassword(password)){a.count++;return NextResponse.json({error:"Incorrect admin password"},{status:401});}
 attempts.delete(key);
 const response=NextResponse.json({authenticated:true});response.cookies.set(cookieName,sessionToken(),{httpOnly:true,sameSite:"strict",secure:req.nextUrl.protocol==="https:",path:"/",maxAge:28800});return response;
}
export async function DELETE(req:NextRequest){const origin=req.headers.get("origin");if(origin&&origin!==req.nextUrl.origin)return NextResponse.json({error:"Invalid origin"},{status:403});const r=NextResponse.json({authenticated:false});r.cookies.delete(cookieName);return r;}
