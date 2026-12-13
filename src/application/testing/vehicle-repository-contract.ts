import type { Vehicle } from "@/domain/vehicle";

import type { VehicleRepository } from "../ports";

const mazda: Vehicle = {
  id: "vehicle-1",
  plate: "ABC123",
  type: "car",
  make: "Mazda",
  model: "2",
  modelYear: 2020,
  registrationDate: "2020-03-15",
  odometerKm: 45000,
};

const pulsar: Vehicle = {
  id: "vehicle-2",
  plate: "XYZ12A",
  type: "motorcycle",
  make: "Bajaj",
  model: "Pulsar NS 200",
  modelYear: 2023,
  registrationDate: "2023-06-01",
  odometerKm: 8000,
};

function vehicleNumber(index: number): Vehicle {
  return { ...mazda, id: `vehicle-${index}`, plate: `ABC${100 + index}` };
}

const CONCURRENT_SAVES = 5;

export function describeVehicleRepositoryContract(
  name: string,
  createRepository: () => VehicleRepository,
) {
  describe(`${name} (VehicleRepository contract)`, () => {
    it("lists nothing before any vehicle is saved", async () => {
      const repository = createRepository();

      expect(await repository.list()).toEqual([]);
    });

    it("lists a saved vehicle with all its fields", async () => {
      const repository = createRepository();

      await repository.save(mazda);

      expect(await repository.list()).toEqual([mazda]);
    });

    it("keeps accents, eñes and emojis in the saved text", async () => {
      const repository = createRepository();
      const citroen = { ...mazda, make: "Citroën", model: "Año Ñandú 🚗" };

      await repository.save(citroen);

      expect(await repository.list()).toEqual([citroen]);
    });

    it("keeps the largest safe integer odometer exact", async () => {
      const repository = createRepository();
      const highMileage = { ...mazda, odometerKm: Number.MAX_SAFE_INTEGER };

      await repository.save(highMileage);

      expect(await repository.list()).toEqual([highMileage]);
    });

    it("replaces the vehicle when saving one with the same id", async () => {
      const repository = createRepository();
      await repository.save(mazda);

      await repository.save({ ...mazda, odometerKm: 50000 });

      expect(await repository.list()).toEqual([
        { ...mazda, odometerKm: 50000 },
      ]);
    });

    it("keeps the other vehicles when saving", async () => {
      const repository = createRepository();
      await repository.save(mazda);

      await repository.save(pulsar);

      expect(await repository.list()).toEqual(
        expect.arrayContaining([mazda, pulsar]),
      );
      expect(await repository.list()).toHaveLength(2);
    });

    it("keeps every vehicle when several are saved at the same time", async () => {
      const repository = createRepository();
      const vehicles = Array.from({ length: CONCURRENT_SAVES }, (_, index) =>
        vehicleNumber(index),
      );

      await Promise.all(vehicles.map((vehicle) => repository.save(vehicle)));

      expect(await repository.list()).toEqual(expect.arrayContaining(vehicles));
      expect(await repository.list()).toHaveLength(CONCURRENT_SAVES);
    });

    it("is not altered when the caller modifies the listed array", async () => {
      const repository = createRepository();
      await repository.save(mazda);

      const listed = await repository.list();
      listed.push(pulsar);

      expect(await repository.list()).toEqual([mazda]);
    });
  });
}
