import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync, appendFileSync } from "node:fs";

const file = ".env.local";
if (existsSync(file) && /MAI_ADMIN_HASH=/.test(readFileSync(file, "utf8"))) {
  console.error("Admin credentials already exist. No changes were made.");
  process.exit(1);
}
const password = randomBytes(18).toString("base64url");
const salt = randomBytes(16).toString("hex");
const secret = randomBytes(32).toString("hex");
appendFileSync(file, "\nMAI_ADMIN_SALT=" + salt + "\nMAI_ADMIN_HASH=" + scryptSync(password, salt, 64).toString("hex") + "\nMAI_ADMIN_SECRET=" + secret + "\n");
console.log("Local admin password (save securely): " + password);
