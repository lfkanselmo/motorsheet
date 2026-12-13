import { screen, userEvent } from "@testing-library/react-native";

import { createInMemoryVehicleRepository } from "@/application/testing/in-memory-vehicle-repository";

import { createTestServices, renderApp } from "../testing/render-app";

describe("VehiclesScreen", () => {
  it("shows an empty state with a button to add a vehicle", async () => {
    await renderApp();

    expect(
      await screen.findByText("Aún no tienes vehículos registrados."),
    ).toBeOnTheScreen();
    expect(
      screen.getByRole("button", { name: "Agregar vehículo" }),
    ).toBeOnTheScreen();
  });

  it("lists each vehicle with plate, make, model, year and type", async () => {
    const vehicles = createInMemoryVehicleRepository([
      {
        id: "1",
        plate: "XYZ12A",
        type: "motorcycle",
        make: "Bajaj",
        model: "Pulsar NS 200",
        modelYear: 2023,
        registrationDate: "2023-06-01",
        odometerKm: 8000,
      },
      {
        id: "2",
        plate: "ABC123",
        type: "car",
        make: "Mazda",
        model: "2",
        modelYear: 2020,
        registrationDate: "2020-03-15",
        odometerKm: 45000,
      },
    ]);

    await renderApp({ services: createTestServices(vehicles) });

    expect(await screen.findByText("ABC123")).toBeOnTheScreen();
    expect(screen.getByText("Mazda 2 · Modelo 2020")).toBeOnTheScreen();
    expect(screen.getByText("Carro")).toBeOnTheScreen();
    expect(screen.getByText("XYZ12A")).toBeOnTheScreen();
    expect(
      screen.getByText("Bajaj Pulsar NS 200 · Modelo 2023"),
    ).toBeOnTheScreen();
    expect(screen.getByText("Moto")).toBeOnTheScreen();
  });

  it("navigates to the form when pressing the add button", async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.press(
      await screen.findByRole("button", { name: "Agregar vehículo" }),
    );

    expect(screen).toHavePathname("/vehicles/new");
  });

  it("shows an error message when the vehicles cannot be loaded", async () => {
    const vehicles = createInMemoryVehicleRepository();
    vehicles.list = () => Promise.reject(new Error("storage unavailable"));

    await renderApp({ services: createTestServices(vehicles) });

    expect(
      await screen.findByText(
        "No pudimos cargar tus vehículos. Intenta de nuevo.",
      ),
    ).toBeOnTheScreen();
  });
});
