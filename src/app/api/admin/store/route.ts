import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/admin-auth";
import { getStore, updateStore } from "@/lib/store-db";
import type { StoreData } from "@/data/store-types";
export const runtime="nodejs";
const slug=z.enum(["skincare","haircare","makeup","perfumes"]);
const swatch=z.enum(["swatch-1","swatch-2","swatch-3","swatch-4","swatch-5","swatch-6"]);
const image=z.string().max(2200000).refine(v=>!v||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)||(/^https:\/\//.test(v)&&v.length<2048)||/^\/images\/[a-zA-Z0-9_.-]+$/.test(v),"Invalid image");
const product=z.object({id:z.string().min(1).max(100),name:z.string().trim().min(1).max(150),brand:z.string().trim().min(1).max(80),category:slug,type:z.string().trim().min(1).max(80),price:z.number().finite().min(0).max(1000000),swatch,badge:z.string().max(60).optional(),stock:z.number().int().min(0).max(10000000),sku:z.string().max(100),description:z.string().max(3000),image:image.optional(),salePrice:z.number().finite().min(0).max(1000000).nullable().optional(),active:z.boolean(),featured:z.boolean()}).refine(p=>p.salePrice==null||p.salePrice<=p.price,"Sale price must not exceed regular price");
const category=z.object({slug,name:z.string().trim().min(1).max(80),blurb:z.string().trim().min(1).max(150),swatch});
const settings=z.object({announcement:z.string().min(1).max(200),featuredTitle:z.string().min(1).max(100),featuredEyebrow:z.string().min(1).max(100),consultationTitle:z.string().min(1).max(150),consultationText:z.string().min(1).max(600)});
const schema=z.object({products:z.array(product).max(500),categories:z.array(category).length(4),settings}).refine(d=>new Set(d.products.map(p=>p.id)).size===d.products.length&&new Set(d.categories.map(c=>c.slug)).size===4,"Duplicate IDs or categories");
export async function GET(){if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json(await getStore());}
export async function PUT(req:NextRequest){if(!await isAdmin())return NextResponse.json({error:"Unauthorized"},{status:401});const origin=req.headers.get("origin");if(origin&&origin!==req.nextUrl.origin)return NextResponse.json({error:"Invalid origin"},{status:403});
try{const result=schema.safeParse(await req.json());if(!result.success)return NextResponse.json({error:result.error.issues[0]?.message||"Invalid data"},{status:400});await updateStore(result.data as StoreData);return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Could not save changes"},{status:400});}}
