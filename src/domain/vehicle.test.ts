import { createVehicle, MIN_MODEL_YEAR, type VehicleInput } from "./vehicle";

const TODAY = "2026-12-13";
const CONTEXT = { id: "vehicle-1", today: TODAY };

const validCar: VehicleInput = {
  plate: "ABC123",
  type: "car",
  make: "Mazda",
  model: "2",
  modelYear: 2020,
  registrationDate: "2020-03-15",
  odometerKm: 45000,
};

function errorsFor(changes: Partial<VehicleInput>) {
  const result = createVehicle({ ...validCar, ...changes }, CONTEXT);
  return result.ok ? [] : result.error;
}

describe("createVehicle", () => {
  it("creates a vehicle with the normalized plate and trimmed make and model", () => {
    const result = createVehicle(
      { ...validCar, plate: "abc-123", make: "  Mazda ", model: " 2 " },
      CONTEXT,
    );

    expect(result).toEqual({
      ok: true,
      value: {
        ...validCar,
        id: "vehicle-1",
        plate: "ABC123",
        make: "Mazda",
        model: "2",
      },
    });
  });

  it("rejects a plate that does not match the vehicle type", () => {
    expect(errorsFor({ plate: "ABC12D" })).toEqual(["invalidPlate"]);
  });

  it("rejects a blank make", () => {
    expect(errorsFor({ make: "   " })).toEqual(["missingMake"]);
  });

  it("rejects a blank model", () => {
    expect(errorsFor({ model: "" })).toEqual(["missingModel"]);
  });

  it.each([2020.5, Number.NaN])("rejects model year %p", (modelYear) => {
    expect(errorsFor({ modelYear })).toEqual(["invalidModelYear"]);
  });

  it("rejects a model year below the minimum", () => {
    expect(errorsFor({ modelYear: MIN_MODEL_YEAR - 1 })).toEqual([
      "invalidModelYear",
    ]);
  });

  it("accepts the minimum model year", () => {
    expect(
      errorsFor({ modelYear: MIN_MODEL_YEAR, registrationDate: "1990-01-01" }),
    ).toEqual([]);
  });

  it("accepts next year's model", () => {
    expect(errorsFor({ modelYear: 2027, registrationDate: TODAY })).toEqual([]);
  });

  it("rejects a model year two years ahead", () => {
    expect(errorsFor({ modelYear: 2028 })).toEqual(["invalidModelYear"]);
  });

  it("rejects an invalid registration date", () => {
    expect(errorsFor({ registrationDate: "2026-02-30" })).toEqual([
      "invalidRegistrationDate",
    ]);
  });

  it("rejects a registration date in the future", () => {
    expect(errorsFor({ registrationDate: "2026-12-14" })).toEqual([
      "futureRegistrationDate",
    ]);
  });

  it("accepts a registration date of today", () => {
    expect(errorsFor({ registrationDate: TODAY })).toEqual([]);
  });

  it("accepts a registration date on the first day of the minimum model year", () => {
    expect(errorsFor({ registrationDate: "1900-01-01" })).toEqual([]);
  });

  it("rejects a registration date before the minimum model year", () => {
    expect(errorsFor({ registrationDate: "1899-12-31" })).toEqual([
      "invalidRegistrationDate",
    ]);
  });

  it.each([-1, 10.5, Number.NaN])("rejects odometer %p", (odometerKm) => {
    expect(errorsFor({ odometerKm })).toEqual(["invalidOdometer"]);
  });

  it("accepts a zero odometer", () => {
    expect(errorsFor({ odometerKm: 0 })).toEqual([]);
  });

  it("reports all errors at once", () => {
    const errors = errorsFor({
      plate: "",
      make: "",
      model: "",
      modelYear: Number.NaN,
      registrationDate: "",
      odometerKm: -5,
    });

    expect(errors).toEqual([
      "invalidPlate",
      "missingMake",
      "missingModel",
      "invalidModelYear",
      "invalidRegistrationDate",
      "invalidOdometer",
    ]);
  });

  describe("at the turn of the year", () => {
    const LAST_DAY_OF_YEAR = "2026-12-31";
    const FIRST_DAY_OF_YEAR = "2027-01-01";

    function errorsOn(today: string, changes: Partial<VehicleInput>) {
      const result = createVehicle(
        { ...validCar, ...changes },
        { id: "vehicle-1", today },
      );
      return result.ok ? [] : result.error;
    }

    it("accepts next year's model on December 31", () => {
      expect(errorsOn(LAST_DAY_OF_YEAR, { modelYear: 2027 })).toEqual([]);
    });

    it("rejects the model of two years ahead on December 31", () => {
      expect(errorsOn(LAST_DAY_OF_YEAR, { modelYear: 2028 })).toEqual([
        "invalidModelYear",
      ]);
    });

    it("accepts the new next year's model on January 1", () => {
      expect(errorsOn(FIRST_DAY_OF_YEAR, { modelYear: 2028 })).toEqual([]);
    });

    it("rejects the model of two years ahead on January 1", () => {
      expect(errorsOn(FIRST_DAY_OF_YEAR, { modelYear: 2029 })).toEqual([
        "invalidModelYear",
      ]);
    });

    it("accepts a registration date of yesterday in the previous year", () => {
      expect(
        errorsOn(FIRST_DAY_OF_YEAR, { registrationDate: LAST_DAY_OF_YEAR }),
      ).toEqual([]);
    });

    it("rejects a registration date of tomorrow in the next year", () => {
      expect(
        errorsOn(LAST_DAY_OF_YEAR, { registrationDate: FIRST_DAY_OF_YEAR }),
      ).toEqual(["futureRegistrationDate"]);
    });
  });

  it("accepts a registration date of yesterday", () => {
    expect(errorsFor({ registrationDate: "2026-12-12" })).toEqual([]);
  });

  it.each(["2026/03/15", "15-03-2026", " 2026-03-15"])(
    "rejects the registration date %p that is not in AAAA-MM-DD form",
    (registrationDate) => {
      expect(errorsFor({ registrationDate })).toEqual([
        "invalidRegistrationDate",
      ]);
    },
  );

  it.each([Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
    "rejects model year %p",
    (modelYear) => {
      expect(errorsFor({ modelYear })).toEqual(["invalidModelYear"]);
    },
  );

  it("accepts the largest safe integer as odometer", () => {
    expect(errorsFor({ odometerKm: Number.MAX_SAFE_INTEGER })).toEqual([]);
  });

  it("rejects an odometer above the largest safe integer", () => {
    expect(errorsFor({ odometerKm: Number.MAX_SAFE_INTEGER + 1 })).toEqual([
      "invalidOdometer",
    ]);
  });

  it("rejects an infinite odometer", () => {
    expect(errorsFor({ odometerKm: Number.POSITIVE_INFINITY })).toEqual([
      "invalidOdometer",
    ]);
  });

  it("keeps accents, eñes and emojis in make and model", () => {
    const result = createVehicle(
      { ...validCar, make: " Citroën ", model: "Año Ñandú 🚗" },
      CONTEXT,
    );

    expect(result).toMatchObject({
      ok: true,
      value: { make: "Citroën", model: "Año Ñandú 🚗" },
    });
  });

  it("rejects make and model made only of unicode whitespace", () => {
    expect(errorsFor({ make: "\u00a0\t", model: "\u2003" })).toEqual([
      "missingMake",
      "missingModel",
    ]);
  });

  it("reports only the plate error when the plate is lowercase with a non-ASCII letter", () => {
    expect(errorsFor({ plate: "ıbc123" })).toEqual(["invalidPlate"]);
  });
});
