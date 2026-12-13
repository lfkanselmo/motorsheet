import type { Vehicle } from "@/domain/vehicle";

import type { VehicleRepository } from "../ports";

export function createInMemoryVehicleRepository(
  initial: Vehicle[] = [],
): VehicleRepository {
  const vehiclesById = new Map(initial.map((vehicle) => [vehicle.id, vehicle]));

  return {
    list: async () => [...vehiclesById.values()],
    save: async (vehicle) => {
      vehiclesById.set(vehicle.id, vehicle);
    },
  };
}
