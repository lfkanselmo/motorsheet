import AsyncStorage from "@react-native-async-storage/async-storage";

import { describeVehicleRepositoryContract } from "@/application/testing/vehicle-repository-contract";
import type { Vehicle } from "@/domain/vehicle";

import {
  createAsyncStorageVehicleRepository,
  VEHICLES_STORAGE_KEY,
} from "./async-storage-vehicle-repository";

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

describe("AsyncStorage vehicle repository", () => {
  it("lists nothing when nothing is stored", async () => {
    const repository = createAsyncStorageVehicleRepository();

    expect(await repository.list()).toEqual([]);
  });

  it("lets a new instance list the previously saved vehicles", async () => {
    await createAsyncStorageVehicleRepository().save(mazda);

    const vehicles = await createAsyncStorageVehicleRepository().list();

    expect(vehicles).toEqual([mazda]);
  });

  it("replaces the vehicle when saving one with the same id", async () => {
    const repository = createAsyncStorageVehicleRepository();
    await repository.save(mazda);

    await repository.save({ ...mazda, odometerKm: 50000 });

    expect(await repository.list()).toEqual([{ ...mazda, odometerKm: 50000 }]);
  });

  it("keeps the other vehicles when saving", async () => {
    const repository = createAsyncStorageVehicleRepository();
    await repository.save(mazda);

    await repository.save(pulsar);

    expect(await repository.list()).toEqual([mazda, pulsar]);
  });

  it("fails when the stored data is corrupt", async () => {
    await AsyncStorage.setItem(VEHICLES_STORAGE_KEY, "{not json");

    await expect(createAsyncStorageVehicleRepository().list()).rejects.toThrow(
      SyntaxError,
    );
  });

  it("fails when the stored data is not a list", async () => {
    await AsyncStorage.setItem(VEHICLES_STORAGE_KEY, "{}");

    await expect(createAsyncStorageVehicleRepository().list()).rejects.toThrow(
      "Stored vehicles are not a list",
    );
  });
});

describe("AsyncStorage vehicle repository after a failed save", () => {
  it("still saves the next vehicle", async () => {
    const repository = createAsyncStorageVehicleRepository();
    jest
      .mocked(AsyncStorage.setItem)
      .mockRejectedValueOnce(new Error("disk full"));

    const failedSave = repository.save(mazda);
    const nextSave = repository.save(pulsar);

    await expect(failedSave).rejects.toThrow("disk full");
    await nextSave;
    expect(await repository.list()).toEqual([pulsar]);
  });
});

describeVehicleRepositoryContract(
  "AsyncStorage vehicle repository",
  createAsyncStorageVehicleRepository,
);

describe("AsyncStorage vehicle repository across instances", () => {
  it("keeps the vehicles saved at the same time from two instances", async () => {
    const first = createAsyncStorageVehicleRepository();
    const second = createAsyncStorageVehicleRepository();

    await Promise.all([first.save(mazda), second.save(pulsar)]);

    const vehicles = await createAsyncStorageVehicleRepository().list();
    expect(vehicles).toEqual(expect.arrayContaining([mazda, pulsar]));
    expect(vehicles).toHaveLength(2);
  });
});
