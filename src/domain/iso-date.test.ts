import { isValidIsoDate } from "./iso-date";

describe("isValidIsoDate", () => {
  it("accepts a valid calendar date", () => {
    expect(isValidIsoDate("2026-12-13")).toBe(true);
  });

  it("accepts February 29 in a leap year", () => {
    expect(isValidIsoDate("2028-02-29")).toBe(true);
  });

  it("rejects February 29 in a non-leap year", () => {
    expect(isValidIsoDate("2027-02-29")).toBe(false);
  });

  it("rejects a day that does not exist in the month", () => {
    expect(isValidIsoDate("2027-04-31")).toBe(false);
  });

  it.each(["2027-00-10", "2027-13-10"])(
    "rejects month out of range in %s",
    (value) => {
      expect(isValidIsoDate(value)).toBe(false);
    },
  );

  it("rejects a date without zero padding", () => {
    expect(isValidIsoDate("2027-1-5")).toBe(false);
  });

  it("rejects a value that includes a time", () => {
    expect(isValidIsoDate("2027-01-05T10:00:00")).toBe(false);
  });

  it("rejects an empty value", () => {
    expect(isValidIsoDate("")).toBe(false);
  });

  it("accepts a valid date in a year below 100", () => {
    expect(isValidIsoDate("0050-03-15")).toBe(true);
  });

  it("rejects February 29 in year 0100, which is not a leap year", () => {
    expect(isValidIsoDate("0100-02-29")).toBe(false);
  });

  it.each(["2027-01-05 ", "+2027-01-05", "2027-01-0５"])(
    "rejects %p with extra or non-ASCII characters",
    (value) => {
      expect(isValidIsoDate(value)).toBe(false);
    },
  );
});
