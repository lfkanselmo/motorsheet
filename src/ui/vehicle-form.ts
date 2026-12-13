import type { RegisterVehicleError } from "@/application/register-vehicle";
import {
  MIN_MODEL_YEAR,
  type VehicleInput,
  type VehicleType,
} from "@/domain/vehicle";

const DIGITS_ONLY = /^\d+$/;

export function toInteger(text: string): number {
  const trimmed = text.trim();
  return DIGITS_ONLY.test(trimmed) ? Number(trimmed) : Number.NaN;
}

export const REGISTER_VEHICLE_ERROR_MESSAGES: Record<
  RegisterVehicleError,
  string
> = {
  invalidPlate:
    "La placa no es válida: los carros usan el formato ABC123 y las motos ABC12D.",
  missingMake: "Escribe la marca.",
  missingModel: "Escribe la línea.",
  invalidModelYear: `El modelo debe ser un año entre ${MIN_MODEL_YEAR} y el próximo año.`,
  invalidRegistrationDate:
    "Escribe la fecha de matrícula con el formato AAAA-MM-DD.",
  futureRegistrationDate: "La fecha de matrícula no puede ser posterior a hoy.",
  invalidOdometer:
    "El kilometraje debe ser un número entero sin puntos ni comas.",
  duplicatePlate: "Ya tienes un vehículo con esa placa.",
};

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  car: "Carro",
  motorcycle: "Moto",
};

export type VehicleFormValues = {
  type: VehicleType;
  plate: string;
  make: string;
  model: string;
  modelYear: string;
  registrationDate: string;
  odometerKm: string;
};

export const EMPTY_VEHICLE_FORM: VehicleFormValues = {
  type: "car",
  plate: "",
  make: "",
  model: "",
  modelYear: "",
  registrationDate: "",
  odometerKm: "",
};

export function toVehicleInput(form: VehicleFormValues): VehicleInput {
  return {
    ...form,
    registrationDate: form.registrationDate.trim(),
    modelYear: toInteger(form.modelYear),
    odometerKm: toInteger(form.odometerKm),
  };
}
