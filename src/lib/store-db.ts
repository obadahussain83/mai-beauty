import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { categories, featuredProducts, type Product, type Category } from "@/data/catalog";
import { defaultSettings, type StoreData, type StoreSettings } from "@/data/store-types";

let db: DatabaseSync | undefined;
function database() {
  if (db) return db;
  const dir = join(process.cwd(), ".store-data");
  mkdirSync(dir, { recursive: true });
  const instance = new DatabaseSync(join(dir, "catalog.sqlite"));
  instance.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS store (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL)");
  const seed: StoreData = { products: featuredProducts.map(p=>({...p,stock:0,sku:p.id.toUpperCase(),description:"",active:true,featured:true})), categories, settings:defaultSettings };
  instance.prepare("INSERT OR IGNORE INTO store(id,data) VALUES(1,?)").run(JSON.stringify(seed));
  db = instance;
  return db;
}
export function getStore(): StoreData {
  const row=database().prepare("SELECT data FROM store WHERE id=1").get() as { data: string };
  return JSON.parse(row.data) as StoreData;
}
export function updateStore(next: StoreData) {
  database().prepare("UPDATE store SET data=? WHERE id=1").run(JSON.stringify(next));
}
export function publicStore() {
  const data=getStore();
  return {...data,products:data.products.filter(p=>p.active!==false)};
}
