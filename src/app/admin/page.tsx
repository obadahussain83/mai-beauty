import {redirect} from "next/navigation";
import {identity} from "@/lib/admin-auth";
export default async function Page(){
  const {user,admin}=await identity();
  if(!user)redirect("/login");
  if(!admin)redirect("/account");
  redirect("/account");
}
