import type { IsoDate } from "@/domain/iso-date";
import type { Vehicle } from "@/domain/vehicle";

export type VehicleRepository = {
  list(): Promise<Vehicle[]>;
  save(vehicle: Vehicle): Promise<void>;
};

export type Clock = { today(): IsoDate };
