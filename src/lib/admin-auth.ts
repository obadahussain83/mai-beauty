import { createHmac, timingSafeEqual, scryptSync } from "node:crypto";
import { cookies } from "next/headers";
export const cookieName="mai_admin";
function equal(a:string,b:string){const aa=Buffer.from(a),bb=Buffer.from(b);return aa.length===bb.length&&timingSafeEqual(aa,bb);}
export function verifyPassword(password:string){
  const hash=process.env["MAI_ADMIN_HASH"],salt=process.env["MAI_ADMIN_SALT"];
  if(!hash||!salt||password.length>256)return false;
  return equal(scryptSync(password,salt,64).toString("hex"),hash);
}
function sign(value:string){const secret=process.env["MAI_ADMIN_SECRET"];if(!secret)throw new Error("Admin secret missing");return createHmac("sha256",secret).update(value).digest("hex");}
export function sessionToken(){const expires=String(Date.now()+8*60*60*1000);return expires+"."+sign(expires);}
export async function isAdmin(){const t=(await cookies()).get(cookieName)?.value;if(!t||!process.env["MAI_ADMIN_SECRET"])return false;const [expires,sig]=t.split(".");return !!expires&&!!sig&&Number(expires)>Date.now()&&equal(sig,sign(expires));}
