import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
export const metadata:Metadata={title:"Store administration | MAI BEAUTY",robots:{index:false,follow:false}};
export default function Page(){return <AdminDashboard/>;}
