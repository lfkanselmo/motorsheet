import type { VehicleInput } from "@/domain/vehicle";

import { registerVehicle } from "./register-vehicle";
import { createInMemoryVehicleRepository } from "./testing/in-memory-vehicle-repository";

const TODAY = "2026-12-13";

const validInput: VehicleInput = {
  plate: "abc 123",
  type: "car",
  make: "Mazda",
  model: "2",
  modelYear: 2020,
  registrationDate: "2020-03-15",
  odometerKm: 45000,
};

function setup(vehicles = createInMemoryVehicleRepository()) {
  const register = registerVehicle({
    vehicles,
    clock: { today: () => TODAY },
    newId: () => "generated-id",
  });
  return { register, vehicles };
}

describe("registerVehicle", () => {
  it("saves and returns the vehicle with a generated id", async () => {
    const { register, vehicles } = setup();

    const result = await register(validInput);

    const expected = { ...validInput, id: "generated-id", plate: "ABC123" };
    expect(result).toEqual({ ok: true, value: expected });
    expect(await vehicles.list()).toEqual([expected]);
  });

  it("returns validation errors without saving", async () => {
    const { register, vehicles } = setup();

    const result = await register({
      ...validInput,
      make: "",
      registrationDate: "2026-12-14",
    });

    expect(result).toEqual({
      ok: false,
      error: ["missingMake", "futureRegistrationDate"],
    });
    expect(await vehicles.list()).toEqual([]);
  });

  it("rejects a plate already registered after normalization without saving", async () => {
    const { register, vehicles } = setup();
    await register({ ...validInput, plate: "ABC123" });

    const result = await register({
      ...validInput,
      plate: "abc 123",
      make: "Renault",
    });

    expect(result).toEqual({ ok: false, error: ["duplicatePlate"] });
    expect(await vehicles.list()).toHaveLength(1);
  });

  it("propagates repository failures", async () => {
    const failure = new Error("storage unavailable");
    const vehicles = createInMemoryVehicleRepository();
    vehicles.save = () => Promise.reject(failure);
    const { register } = setup(vehicles);

    await expect(register(validInput)).rejects.toBe(failure);
  });

  it("saves only one vehicle when the same plate is registered twice at the same time", async () => {
    const { register, vehicles } = setup();

    const results = await Promise.all([
      register(validInput),
      register({ ...validInput, plate: "ABC-123" }),
    ]);

    expect(results.map((result) => result.ok)).toEqual([true, false]);
    expect(results[1]).toEqual({ ok: false, error: ["duplicatePlate"] });
    expect(await vehicles.list()).toHaveLength(1);
  });

  it("saves both vehicles when different plates are registered at the same time", async () => {
    let createdCount = 0;
    const vehicles = createInMemoryVehicleRepository();
    const register = registerVehicle({
      vehicles,
      clock: { today: () => TODAY },
      newId: () => `vehicle-${++createdCount}`,
    });

    await Promise.all([
      register(validInput),
      register({ ...validInput, plate: "XYZ987" }),
    ]);

    expect(await vehicles.list()).toHaveLength(2);
  });

  it("keeps registering after a repository failure", async () => {
    const vehicles = createInMemoryVehicleRepository();
    const save = vehicles.save;
    vehicles.save = jest
      .fn()
      .mockRejectedValueOnce(new Error("storage unavailable"))
      .mockImplementation(save);
    const { register } = setup(vehicles);

    const failed = register(validInput);
    const retried = register(validInput);

    await expect(failed).rejects.toThrow("storage unavailable");
    expect(await retried).toMatchObject({ ok: true });
  });

  it("checks duplicates against the plate normalized from unusual whitespace", async () => {
    const { register } = setup();
    await register(validInput);

    const result = await register({ ...validInput, plate: "a b c\u00a01 2 3" });

    expect(result).toEqual({ ok: false, error: ["duplicatePlate"] });
  });
});
