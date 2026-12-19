import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";

export async function requireProfile(): Promise<{ profile: Profile; supabase: Awaited<ReturnType<typeof createClient>> }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", auth.user.id)
    .single<Profile>();

  if (!profile) redirect("/login");
  return { profile, supabase };
}

export async function requireVerified() {
  const result = await requireProfile();
  if (result.profile.status !== "verified") redirect("/pending");
  return result;
}

export async function requireAdmin() {
  const result = await requireVerified();
  if (result.profile.role !== "admin") redirect("/");
  return result;
}
