import {redirect} from "next/navigation";
import {identity} from "@/lib/admin-auth";
import {AdminDashboard} from "@/components/admin/AdminDashboard";
import {CustomerAccount} from "@/components/site/CustomerAccount";
import {StoreShell} from "@/components/site/StoreShell";
import {publicStore} from "@/lib/store-db";
export default async function Page(){
 const {user,admin}=await identity();
 if(!user)redirect("/login");
 if(admin)return <AdminDashboard/>;
 const {settings,categories}=await publicStore();
 return <StoreShell announcement={settings.announcement} categories={categories} customerAccount><CustomerAccount email={user.email??""}/></StoreShell>;
}
