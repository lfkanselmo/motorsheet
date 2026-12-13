import type { Result } from "@/domain/result";
import {
  createVehicle,
  type Vehicle,
  type VehicleInput,
  type VehicleValidationError,
} from "@/domain/vehicle";

import type { Clock, VehicleRepository } from "./ports";

export type RegisterVehicleError = VehicleValidationError | "duplicatePlate";

type RegisterVehicleResult = Result<Vehicle, RegisterVehicleError[]>;

export function registerVehicle(deps: {
  vehicles: VehicleRepository;
  clock: Clock;
  newId: () => string;
}) {
  const register = async (
    input: VehicleInput,
  ): Promise<RegisterVehicleResult> => {
    const created = createVehicle(input, {
      id: deps.newId(),
      today: deps.clock.today(),
    });
    if (!created.ok) return created;

    const existing = await deps.vehicles.list();
    if (existing.some((vehicle) => vehicle.plate === created.value.plate)) {
      return { ok: false, error: ["duplicatePlate"] };
    }

    await deps.vehicles.save(created.value);
    return created;
  };

  // The duplicate check and the save must not interleave between two
  // registrations, or both would pass the check with the same plate.
  let previousRegistration: Promise<unknown> = Promise.resolve();

  return (input: VehicleInput): Promise<RegisterVehicleResult> => {
    const registration = previousRegistration.then(() => register(input));
    previousRegistration = registration.catch(() => undefined);
    return registration;
  };
}
