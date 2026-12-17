import { createClient } from "@supabase/supabase-js";

const fallbackUrl = "https://ewxztvkmopicdyvhclmp.supabase.co";
const fallbackKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV3eHp0dmttb3BpY2R5dmhjbG1wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI2MzcwMzUsImV4cCI6MjA4ODIxMzAzNX0.YCmkz9iUasfU3yE0rFDahoNvyn2GJnktJwLObUw3nwc";

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const matchedUrl = rawUrl.match(/https:\/\/[a-zA-Z0-9-]+\.supabase\.co/)?.[0];

const rawKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "")
  .replace("NEXT_PUBLIC_SUPABASE_ANON_KEY=", "")
  .replace(/['"]/g, "")
  .trim();

const supabaseUrl = matchedUrl || fallbackUrl;
const supabaseAnonKey = rawKey.startsWith("eyJ") ? rawKey : fallbackKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);