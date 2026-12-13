import type { Vehicle } from "@/domain/vehicle";

import type { VehicleRepository } from "./ports";

export function listVehicles(deps: { vehicles: VehicleRepository }) {
  return async (): Promise<Vehicle[]> => {
    const vehicles = await deps.vehicles.list();
    return [...vehicles].sort((a, b) => a.plate.localeCompare(b.plate));
  };
}
