import { createClient } from "@supabase/supabase-js";
import { createApp } from "./app.js";

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  throw new Error("SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont obligatoires");
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const app = createApp(supabase, process.env.CORS_ORIGIN ?? "http://localhost:3000");

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`API sur http://localhost:${port}`));
