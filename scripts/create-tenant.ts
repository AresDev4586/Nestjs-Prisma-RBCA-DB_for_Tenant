import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const tenantName = process.argv[2];
if (!tenantName) {
  console.error("❌ Debes especificar el nombre del tenant. Ej: npm run create-tenant BuenCerdo");
  process.exit(1);
}

const tenantDbPath = path.join(__dirname, `../prisma/tenants/${tenantName}.db`);

// Crear carpeta si no existe
const dir = path.dirname(tenantDbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Ejecutar migración
const command = `npx cross-env DATABASE_URL="file:${tenantDbPath}" npx prisma migrate deploy`;
console.log(`🚀 Creando tenant '${tenantName}'...`);
execSync(command, { stdio: "inherit" });

console.log(`✅ Tenant '${tenantName}' creado en ${tenantDbPath}`);
