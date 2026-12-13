import { isValidIsoDate, type IsoDate } from "./iso-date";
import { parsePlate } from "./plate";
import type { Result } from "./result";

export type VehicleType = "car" | "motorcycle";

export const MIN_MODEL_YEAR = 1900;

const MAX_MODEL_YEARS_AHEAD = 1;

const EARLIEST_REGISTRATION_DATE: IsoDate = `${MIN_MODEL_YEAR}-01-01`;

export type Vehicle = Readonly<{
  id: string;
  plate: string;
  type: VehicleType;
  make: string;
  model: string;
  modelYear: number;
  registrationDate: IsoDate;
  odometerKm: number;
}>;

export type VehicleInput = Omit<Vehicle, "id">;

export type VehicleValidationError =
  | "invalidPlate"
  | "missingMake"
  | "missingModel"
  | "invalidModelYear"
  | "invalidRegistrationDate"
  | "futureRegistrationDate"
  | "invalidOdometer";

export function createVehicle(
  input: VehicleInput,
  context: { id: string; today: IsoDate },
): Result<Vehicle, VehicleValidationError[]> {
  const plate = parsePlate(input.plate, input.type);
  const make = input.make.trim();
  const model = input.model.trim();

  const errors: VehicleValidationError[] = [];
  if (plate === null) errors.push("invalidPlate");
  if (make === "") errors.push("missingMake");
  if (model === "") errors.push("missingModel");
  if (!isValidModelYear(input.modelYear, context.today))
    errors.push("invalidModelYear");
  const registrationError = validateRegistrationDate(
    input.registrationDate,
    context.today,
  );
  if (registrationError) errors.push(registrationError);
  if (!isValidOdometer(input.odometerKm)) errors.push("invalidOdometer");

  if (plate === null || errors.length > 0) return { ok: false, error: errors };

  return { ok: true, value: { ...input, id: context.id, plate, make, model } };
}

function isValidModelYear(modelYear: number, today: IsoDate): boolean {
  const latestModelYear = yearOf(today) + MAX_MODEL_YEARS_AHEAD;
  return (
    Number.isInteger(modelYear) &&
    modelYear >= MIN_MODEL_YEAR &&
    modelYear <= latestModelYear
  );
}

function validateRegistrationDate(
  registrationDate: IsoDate,
  today: IsoDate,
): VehicleValidationError | null {
  if (
    !isValidIsoDate(registrationDate) ||
    registrationDate < EARLIEST_REGISTRATION_DATE
  )
    return "invalidRegistrationDate";
  if (registrationDate > today) return "futureRegistrationDate";
  return null;
}

function isValidOdometer(odometerKm: number): boolean {
  return Number.isSafeInteger(odometerKm) && odometerKm >= 0;
}

function yearOf(date: IsoDate): number {
  return Number(date.slice(0, 4));
}
