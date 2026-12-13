import type { RegisterVehicleError } from "@/application/register-vehicle";

import { REGISTER_VEHICLE_ERROR_MESSAGES, toInteger } from "./vehicle-form";

describe("toInteger", () => {
  it("returns NaN for an empty text", () => {
    expect(toInteger("")).toBeNaN();
  });

  it.each(["10.5", "12a", "abc", "45.000"])("returns NaN for %p", (text) => {
    expect(toInteger(text)).toBeNaN();
  });

  it.each(["１２３", "١٢٣", "-5", "+5", "1e3", "0x10", "12 000", "12,000"])(
    "returns NaN for %p that is not made only of ASCII digits",
    (text) => {
      expect(toInteger(text)).toBeNaN();
    },
  );

  it("parses leading zeros as a decimal number", () => {
    expect(toInteger("007")).toBe(7);
  });

  it("trims tabs and line breaks around the digits", () => {
    expect(toInteger("\t2020\n")).toBe(2020);
  });

  it("parses a text made of digits", () => {
    expect(toInteger(" 45000 ")).toBe(45000);
  });
});

describe("REGISTER_VEHICLE_ERROR_MESSAGES", () => {
  const errors: RegisterVehicleError[] = [
    "invalidPlate",
    "missingMake",
    "missingModel",
    "invalidModelYear",
    "invalidRegistrationDate",
    "futureRegistrationDate",
    "invalidOdometer",
    "duplicatePlate",
  ];

  it.each(errors)("has a message for %s", (error) => {
    expect(REGISTER_VEHICLE_ERROR_MESSAGES[error]).toMatch(/\S/);
  });
});
