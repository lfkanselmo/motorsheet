import {
  act,
  fireEvent,
  screen,
  userEvent,
} from "@testing-library/react-native";

import { createInMemoryVehicleRepository } from "@/application/testing/in-memory-vehicle-repository";

import { createTestServices, renderApp } from "../testing/render-app";

type FormValues = {
  type: "Carro" | "Moto";
  plate: string;
  make: string;
  model: string;
  modelYear: string;
  registrationDate: string;
  odometerKm: string;
};

const validCar: FormValues = {
  type: "Carro",
  plate: "abc 123",
  make: "Mazda",
  model: "2",
  modelYear: "2020",
  registrationDate: "2020-03-15",
  odometerKm: "45000",
};

const FIELD_LABELS: Record<Exclude<keyof FormValues, "type">, string> = {
  plate: "Placa",
  make: "Marca",
  model: "Línea",
  modelYear: "Modelo (año)",
  registrationDate: "Fecha de matrícula",
  odometerKm: "Kilometraje",
};

async function fill(values: Partial<FormValues> = {}) {
  const user = userEvent.setup();
  const { type, ...fields } = { ...validCar, ...values };

  await user.press(await screen.findByRole("radio", { name: type }));
  for (const [field, label] of Object.entries(FIELD_LABELS)) {
    const text = fields[field as keyof typeof fields];
    if (text !== "") await user.type(screen.getByLabelText(label), text);
  }
}

async function fillAndSave(values: Partial<FormValues> = {}) {
  await fill(values);
  await userEvent
    .setup()
    .press(screen.getByRole("button", { name: "Guardar" }));
}

describe("NewVehicleScreen", () => {
  it("registers a car and returns to the list showing it", async () => {
    const user = userEvent.setup();
    await renderApp();
    await user.press(
      await screen.findByRole("button", { name: "Agregar vehículo" }),
    );

    await fillAndSave();

    expect(await screen.findByText("ABC123")).toBeOnTheScreen();
    expect(screen).toHavePathname("/");
    expect(screen.getByText("Mazda 2 · Modelo 2020")).toBeOnTheScreen();
  });

  it("shows the plate format error for the selected type", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await fillAndSave({ type: "Moto", plate: "ABC123" });

    expect(
      await screen.findByText(
        "La placa no es válida: los carros usan el formato ABC123 y las motos ABC12D.",
      ),
    ).toBeOnTheScreen();
    expect(screen).toHavePathname("/vehicles/new");
  });

  it("shows errors for an empty model year and an empty odometer", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await fillAndSave({ modelYear: "", odometerKm: "" });

    expect(
      await screen.findByText(
        "El modelo debe ser un año entre 1900 y el próximo año.",
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        "El kilometraje debe ser un número entero sin puntos ni comas.",
      ),
    ).toBeOnTheScreen();
  });

  it("shows an error for a registration date in the future", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await fillAndSave({ registrationDate: "2026-12-14" });

    expect(
      await screen.findByText(
        "La fecha de matrícula no puede ser posterior a hoy.",
      ),
    ).toBeOnTheScreen();
  });

  it("shows an error when the plate is already registered", async () => {
    const services = createTestServices();
    await services.registerVehicle({
      plate: "ABC123",
      type: "car",
      make: "Renault",
      model: "Logan",
      modelYear: 2018,
      registrationDate: "2018-05-20",
      odometerKm: 90000,
    });
    await renderApp({ services, initialUrl: "/vehicles/new" });

    await fillAndSave();

    expect(
      await screen.findByText("Ya tienes un vehículo con esa placa."),
    ).toBeOnTheScreen();
  });

  it("shows a generic error and keeps the entered data when saving fails", async () => {
    const vehicles = createInMemoryVehicleRepository();
    vehicles.save = () => Promise.reject(new Error("storage unavailable"));
    await renderApp({
      services: createTestServices(vehicles),
      initialUrl: "/vehicles/new",
    });

    await fillAndSave();

    expect(
      await screen.findByText(
        "No pudimos guardar el vehículo. Intenta de nuevo.",
      ),
    ).toBeOnTheScreen();
    expect(screen.getByLabelText("Placa")).toHaveDisplayValue("abc 123");
    expect(screen.getByLabelText("Kilometraje")).toHaveDisplayValue("45000");
  });

  it("registers only one vehicle when Guardar is pressed twice in a row", async () => {
    const vehicles = createInMemoryVehicleRepository();
    const services = createTestServices(vehicles);
    const registerVehicle = jest.fn(services.registerVehicle);
    await renderApp({
      services: { ...services, registerVehicle },
      initialUrl: "/vehicles/new",
    });
    await fill();
    const saveButton = screen.getByRole("button", { name: "Guardar" });

    await act(async () => {
      fireEvent.press(saveButton);
      fireEvent.press(saveButton);
    });

    expect(registerVehicle).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alert")).not.toBeOnTheScreen();
    expect(await screen.findByText("ABC123")).toBeOnTheScreen();
    expect(await vehicles.list()).toHaveLength(1);
  });

  it("lets the user save again after a failed save", async () => {
    const vehicles = createInMemoryVehicleRepository();
    const save = vehicles.save;
    vehicles.save = jest
      .fn(save)
      .mockRejectedValueOnce(new Error("storage unavailable"));
    await renderApp({
      services: createTestServices(vehicles),
      initialUrl: "/vehicles/new",
    });
    await fillAndSave();
    await screen.findByText(
      "No pudimos guardar el vehículo. Intenta de nuevo.",
    );

    await userEvent
      .setup()
      .press(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("ABC123")).toBeOnTheScreen();
    expect(await vehicles.list()).toHaveLength(1);
  });

  it("disables Guardar while the vehicle is being saved", async () => {
    const vehicles = createInMemoryVehicleRepository();
    let finishSave: () => void = () => {};
    const save = vehicles.save;
    vehicles.save = (vehicle) =>
      new Promise((resolve) => {
        finishSave = () => resolve(save(vehicle));
      });
    await renderApp({
      services: createTestServices(vehicles),
      initialUrl: "/vehicles/new",
    });

    await fillAndSave();

    expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();
    await act(async () => finishSave());
    expect(await screen.findByText("ABC123")).toBeOnTheScreen();
  });

  it("trims the spaces typed around every field", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await fillAndSave({
      plate: "  abc 123  ",
      make: "  Mazda  ",
      model: "  2  ",
      modelYear: " 2020 ",
      registrationDate: " 2020-03-15 ",
      odometerKm: " 45000 ",
    });

    expect(await screen.findByText("ABC123")).toBeOnTheScreen();
    expect(screen.getByText("Mazda 2 · Modelo 2020")).toBeOnTheScreen();
  });

  it("registers a motorcycle with its plate format", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await fillAndSave({ type: "Moto", plate: "xyz-12a" });

    expect(await screen.findByText("XYZ12A")).toBeOnTheScreen();
    expect(screen.getByText("Moto")).toBeOnTheScreen();
  });

  it("shows the plate error for a plate with an eñe", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await fillAndSave({ plate: "ÑBC123" });

    expect(
      await screen.findByText(
        "La placa no es válida: los carros usan el formato ABC123 y las motos ABC12D.",
      ),
    ).toBeOnTheScreen();
  });

  it("shows the odometer error for a mileage written with a thousands separator", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await fillAndSave({ odometerKm: "12.000" });

    expect(
      await screen.findByText(
        "El kilometraje debe ser un número entero sin puntos ni comas.",
      ),
    ).toBeOnTheScreen();
  });

  it("shows the format error for a registration date written as DD/MM/AAAA", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await fillAndSave({ registrationDate: "15/03/2020" });

    expect(
      await screen.findByText(
        "Escribe la fecha de matrícula con el formato AAAA-MM-DD.",
      ),
    ).toBeOnTheScreen();
  });

  it("shows every error in Spanish when the form is sent empty", async () => {
    await renderApp({ initialUrl: "/vehicles/new" });

    await userEvent
      .setup()
      .press(await screen.findByRole("button", { name: "Guardar" }));

    const alerts = await screen.findAllByRole("alert");
    expect(alerts.map((alert) => alert.props.children)).toEqual([
      "La placa no es válida: los carros usan el formato ABC123 y las motos ABC12D.",
      "Escribe la marca.",
      "Escribe la línea.",
      "El modelo debe ser un año entre 1900 y el próximo año.",
      "Escribe la fecha de matrícula con el formato AAAA-MM-DD.",
      "El kilometraje debe ser un número entero sin puntos ni comas.",
    ]);
  });

  it("clears the previous errors when the corrected form is saved", async () => {
    const user = userEvent.setup();
    await renderApp({ initialUrl: "/vehicles/new" });
    await fillAndSave({ make: "" });
    expect(await screen.findByText("Escribe la marca.")).toBeOnTheScreen();

    await user.type(screen.getByLabelText("Marca"), "Mazda");
    await user.press(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("ABC123")).toBeOnTheScreen();
    expect(screen.queryByText("Escribe la marca.")).not.toBeOnTheScreen();
  });
});
