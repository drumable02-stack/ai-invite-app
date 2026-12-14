import { services } from "../src/data/services";
import { readFileSync } from "node:fs";
export const sql =
  readFileSync("supabase/schema.sql", "utf8") +
  "\ninsert into public.providers values\n" +
  services
    .map((s) => `('${s.id}','{${s.domains?.join(",") ?? ""}}')`)
    .join(",\n") +
  ";";
