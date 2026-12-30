// Service Radius Management
// Global active_service_radius persisted in Supabase app_settings

import { supabase } from "@/integrations/supabase/client";
import { getServiceRadiusForBooking } from "@/lib/nearbyPSWs";

export const MIN_SERVICE_RADIUS_KM = 5;
export const MAX_SERVICE_RADIUS_KM = 75;
export const RADIUS_INCREMENT_KM = 5;

/**
 * The radius the office saved. Returns null when it cannot be read: there is
 * deliberately no default, because a guess could be wider than the office chose.
 */
export const fetchActiveServiceRadius = (): Promise<number | null> => getServiceRadiusForBooking();

// Update the active service radius in the database
export const updateActiveServiceRadius = async (radiusKm: number): Promise<boolean> => {
  try {
    // Validate input
    if (radiusKm < MIN_SERVICE_RADIUS_KM || radiusKm > MAX_SERVICE_RADIUS_KM) {
      console.error("Invalid radius value:", radiusKm);
      return false;
    }
    
    // Round to nearest increment
    const roundedRadius = Math.round(radiusKm / RADIUS_INCREMENT_KM) * RADIUS_INCREMENT_KM;
    
    console.log("Updating active_service_radius to:", roundedRadius);
    
    const { data, error } = await supabase
      .from("app_settings")
      .upsert({
        setting_key: "active_service_radius",
        setting_value: roundedRadius.toString(),
        updated_at: new Date().toISOString(),
      }, {
        onConflict: "setting_key"
      })
      .select();
    
    if (error) {
      console.error("Error updating active_service_radius:", error.message, error.details, error.hint);
      return false;
    }
    
    console.log("Successfully updated active_service_radius:", data);
    
    return true;
  } catch (err) {
    console.error("Error updating active_service_radius:", err);
    return false;
  }
};

// Haversine formula to calculate distance between two coordinates in km
export const calculateHaversineDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};
