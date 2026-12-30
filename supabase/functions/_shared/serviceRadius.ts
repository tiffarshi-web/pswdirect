/**
 * The matching radius the office saved (app_settings.active_service_radius).
 * Returns null when it cannot be read after three tries. Callers must not
 * substitute a number: a guess could reach caregivers the office excluded.
 */
// deno-lint-ignore no-explicit-any
export const readServiceRadiusKm = async (supabase: any): Promise<number | null> => {
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
    try {
      const { data, error } = await supabase
        .from("app_settings").select("setting_value").eq("setting_key", "active_service_radius").maybeSingle();
      const radius = Number(data?.setting_value);
      if (!error && Number.isFinite(radius) && radius > 0) return radius;
    } catch { /* try again */ }
  }
  return null;
};
