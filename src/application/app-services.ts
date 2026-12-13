import type { listVehicles } from "./list-vehicles";
import type { registerVehicle } from "./register-vehicle";

export type AppServices = {
  registerVehicle: ReturnType<typeof registerVehicle>;
  listVehicles: ReturnType<typeof listVehicles>;
};
