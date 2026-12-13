import AsyncStorage from "@react-native-async-storage/async-storage";

import type { VehicleRepository } from "@/application/ports";
import type { Vehicle } from "@/domain/vehicle";

export const VEHICLES_STORAGE_KEY = "motorsheet:vehicles:v1";

// Saves read, modify and rewrite the whole list, so concurrent saves would
// overwrite each other. The queue is module-wide because every repository
// instance shares the same storage key.
let pendingWrites: Promise<unknown> = Promise.resolve();

function enqueueWrite(write: () => Promise<void>): Promise<void> {
  const queued = pendingWrites.then(write);
  pendingWrites = queued.catch(() => undefined);
  return queued;
}

async function readVehicles(): Promise<Vehicle[]> {
  const stored = await AsyncStorage.getItem(VEHICLES_STORAGE_KEY);
  if (stored === null) return [];
  const vehicles: unknown = JSON.parse(stored);
  if (!Array.isArray(vehicles))
    throw new Error("Stored vehicles are not a list");
  return vehicles as Vehicle[];
}

async function writeVehicle(vehicle: Vehicle): Promise<void> {
  const others = (await readVehicles()).filter(({ id }) => id !== vehicle.id);
  await AsyncStorage.setItem(
    VEHICLES_STORAGE_KEY,
    JSON.stringify([...others, vehicle]),
  );
}

export function createAsyncStorageVehicleRepository(): VehicleRepository {
  return {
    list: readVehicles,
    save: (vehicle) => enqueueWrite(() => writeVehicle(vehicle)),
  };
}
