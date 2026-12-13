import { randomUUID } from "expo-crypto";

import type { AppServices } from "@/application/app-services";
import { listVehicles } from "@/application/list-vehicles";
import { registerVehicle } from "@/application/register-vehicle";

import { createAsyncStorageVehicleRepository } from "./async-storage-vehicle-repository";
import { systemClock } from "./system-clock";

export function createAppServices(): AppServices {
  const vehicles = createAsyncStorageVehicleRepository();

  return {
    registerVehicle: registerVehicle({
      vehicles,
      clock: systemClock,
      newId: randomUUID,
    }),
    listVehicles: listVehicles({ vehicles }),
  };
}
