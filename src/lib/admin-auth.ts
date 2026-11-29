import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
export async function supabaseServer() {
  const jar = await cookies();
  const url = process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const key = process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Missing Supabase configuration");
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(items) {
        try { items.forEach(({name,value,options}) => jar.set(name,value,options)); }
        catch { /* Read-only server component. */ }
      }
    }
  });
}
export async function identity() {
  const client = await supabaseServer();
  const {data:{user},error} = await client.auth.getUser();
  if(error || !user) return {user:null,admin:false};
  const role = await client.rpc("is_store_admin");
  return {user,admin:!role.error && role.data === true};
}
export async function isAdmin() { return (await identity()).admin; }
