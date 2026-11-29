import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import { supabaseServer } from "@/lib/admin-auth";
import { defaultSettings, type StoreData } from "@/data/store-types";
import type { Product, Category } from "@/data/catalog";

function publicClient(){
 const url=process.env["NEXT_PUBLIC_SUPABASE_URL"],key=process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];
 if(!url||!key)throw new Error("Supabase configuration missing");
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}});
}
function productFromRow(p:Record<string,unknown>):Product {
 return {id:String(p["id"]),name:String(p["name"]),brand:String(p["brand"]),category:p["category"] as Product["category"],type:String(p["type"]??""),price:Number(p["price"]),swatch:p["swatch"] as Product["swatch"],badge:String(p["badge"]??""),stock:Number(p["stock"]??0),sku:String(p["sku"]??""),description:String(p["description"]??""),image:String(p["image"]??""),salePrice:p["sale_price"]==null?null:Number(p["sale_price"]),active:p["active"]===true,featured:p["featured"]===true};
}
function productRow(p:Product){return {id:p.id,name:p.name,brand:p.brand,category:p.category,type:p.type,price:p.price,swatch:p.swatch,badge:p.badge||null,stock:p.stock??0,sku:p.sku||null,description:p.description??"",image:p.image||null,sale_price:p.salePrice??null,active:p.active!==false,featured:p.featured===true};}
async function load(client:SupabaseClient,onlyActive:boolean):Promise<StoreData>{
 let query=client.from("products").select("*").order("id");
 if(onlyActive)query=query.eq("active",true);
 const [p,c,s]=await Promise.all([query,client.from("categories").select("slug,name,blurb,swatch"),client.from("settings").select("data").eq("id",1).single()]);
 if(p.error||c.error||s.error)throw new Error(p.error?.message||c.error?.message||s.error?.message||"Store read failed");
 const order=["skincare","haircare","makeup","perfumes"];
 const categories=(c.data as Category[]).sort((a,b)=>order.indexOf(a.slug)-order.indexOf(b.slug));
 return {products:p.data.map(productFromRow),categories,settings:{...defaultSettings,...s.data.data}};
}
export const publicStore=cache(async()=>load(publicClient(),true));
export async function getStore(){return load(await supabaseServer(),false);}
export async function updateStore(next:StoreData){
 const client=await supabaseServer();
 const current=await load(client,false);
 const changedCategories=next.categories.filter(c=>JSON.stringify(c)!==JSON.stringify(current.categories.find(x=>x.slug===c.slug)));
 const changedProducts=next.products.map(productRow).filter(p=>{const old=current.products.find(x=>x.id===p.id);return !old||JSON.stringify(p)!==JSON.stringify(productRow(old));});
 const removed=current.products.filter(p=>!next.products.some(x=>x.id===p.id)).map(p=>p.id);
 if(changedCategories.length){const {error}=await client.from("categories").upsert(changedCategories);if(error)throw error;}
 if(changedProducts.length){const {error}=await client.from("products").upsert(changedProducts);if(error)throw error;}
 if(JSON.stringify(current.settings)!==JSON.stringify(next.settings)){const {error}=await client.from("settings").upsert({id:1,data:next.settings});if(error)throw error;}
 if(removed.length){const {error}=await client.from("products").delete().in("id",removed);if(error)throw error;}
}
