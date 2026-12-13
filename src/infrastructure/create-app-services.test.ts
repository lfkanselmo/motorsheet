import { createAppServices } from "./create-app-services";

const GENERATED_ID = "4b3f1c2e-8d7a-4f60-9b1e-2c5d6e7f8a90";

jest.mock("expo-crypto", () => ({ randomUUID: () => GENERATED_ID }));

describe("createAppServices", () => {
  it("registers a vehicle and lists it back through AsyncStorage", async () => {
    const vehicle = {
      plate: "abc123",
      type: "car" as const,
      make: "Mazda",
      model: "2",
      modelYear: 2020,
      registrationDate: "2020-03-15",
      odometerKm: 45000,
    };

    await createAppServices().registerVehicle(vehicle);
    const vehicles = await createAppServices().listVehicles();

    expect(vehicles).toEqual([
      { ...vehicle, id: GENERATED_ID, plate: "ABC123" },
    ]);
  });
});
