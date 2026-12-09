import { createClient } from "@supabase/supabase-js";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const rawKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// ตัดช่องว่างและเครื่องหมายคำพูดที่อาจติดมาจาก Environment Variables
const supabaseUrl =
  rawUrl.replace(/['"]/g, "").trim() || "https://ewxztvkmopicdyvhclmp.supabase.co";
const supabaseAnonKey =
  rawKey.replace(/['"]/g, "").trim() || "placeholder-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);