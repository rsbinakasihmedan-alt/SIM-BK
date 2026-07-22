import "dotenv/config";
import { defineConfig } from "prisma/config";

// Provide a fallback so TypeScript knows the value is always a string
const databaseUrl: string =
  process.env["DATABASE_URL"] ??
  "postgresql://fleetuser:fleetpassword@localhost:5432/simbk_fleet?schema=public";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: databaseUrl,
  },
});
