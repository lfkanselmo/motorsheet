import { systemClock } from "./system-clock";

describe("systemClock", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("returns the local calendar date zero-padded", () => {
    jest.useFakeTimers({ now: new Date("2027-03-07T15:00:00-05:00") });

    expect(systemClock.today()).toBe("2027-03-07");
  });

  it("uses the local date instead of UTC near midnight", () => {
    jest.useFakeTimers({ now: new Date("2027-01-04T23:30:00-05:00") });

    expect(systemClock.today()).toBe("2027-01-04");
  });
});
