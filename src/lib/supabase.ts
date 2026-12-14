import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null;

export async function postFanSignal(city: string, message: string) {
  if (!supabase) return { ok: false, mode: "local" as const };
  const { error } = await supabase
    .from("s7far_fan_signals")
    .insert({ city, message });
  return { ok: !error, mode: "supabase" as const, error };
}

export async function fetchFanSignals(limit = 12) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("s7far_fan_signals")
    .select("id, city, message, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return null;
  return data;
}

export async function reserveDropItem(dropId: string, size: string, contact?: string) {
  if (!supabase) return { ok: false, mode: "local" as const };
  const { error } = await supabase
    .from("s7far_drop_reservations")
    .insert({ drop_id: dropId, size, contact: contact || null });
  return { ok: !error, mode: "supabase" as const, error };
}

export async function submitBookingInquiry(org: string, contact: string, brief: string) {
  if (!supabase) return { ok: false, mode: "local" as const };
  const { error } = await supabase
    .from("s7far_booking_inquiries")
    .insert({ organization: org, contact, brief });
  return { ok: !error, mode: "supabase" as const, error };
}
