import type { Vehicle } from "@/domain/vehicle";

import { listVehicles } from "./list-vehicles";
import { createInMemoryVehicleRepository } from "./testing/in-memory-vehicle-repository";

function vehicleWithPlate(plate: string): Vehicle {
  return {
    id: `id-${plate}`,
    plate,
    type: "car",
    make: "Mazda",
    model: "2",
    modelYear: 2020,
    registrationDate: "2020-03-15",
    odometerKm: 45000,
  };
}

describe("listVehicles", () => {
  it("returns an empty list when there are no vehicles", async () => {
    const list = listVehicles({ vehicles: createInMemoryVehicleRepository() });

    expect(await list()).toEqual([]);
  });

  it("returns the vehicles sorted by plate", async () => {
    const vehicles = createInMemoryVehicleRepository(
      ["XYZ987", "ABC123", "MNO45P"].map(vehicleWithPlate),
    );
    const list = listVehicles({ vehicles });

    const plates = (await list()).map((vehicle) => vehicle.plate);

    expect(plates).toEqual(["ABC123", "MNO45P", "XYZ987"]);
  });
});
