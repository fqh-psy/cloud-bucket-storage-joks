import { supabase } from "./supabase";

export async function testSupabase() {
  const { data, error } = await supabase.from("app_buckets").select("*");

  if (error) {
    console.error("Koneksi gagal:", error.message);
    return;
  }

  console.log("Koneksi berhasil!");
  console.log("Data bucket:", data);
}
