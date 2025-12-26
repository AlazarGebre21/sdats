import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://vmjratmvylakrleqkjlo.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtanJhdG12eWxha3JsZXFramxvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2OTYwMzYsImV4cCI6MjA4MjI3MjAzNn0.6GCNU_FdMGQ44ZzC5TjSgfIczpvjIPG9aH5S6BsYjRc";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
