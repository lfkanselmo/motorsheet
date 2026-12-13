import { obligationStatus } from "./obligation-status";

describe("obligationStatus", () => {
  it("is overdue when the due date has passed", () => {
    const status = obligationStatus({
      dueDate: "2026-12-12",
      today: "2026-12-13",
    });

    expect(status).toBe("overdue");
  });

  it("is due soon on the due date itself", () => {
    const status = obligationStatus({
      dueDate: "2026-12-13",
      today: "2026-12-13",
    });

    expect(status).toBe("dueSoon");
  });

  it("is due soon when exactly 30 days remain", () => {
    const status = obligationStatus({
      dueDate: "2027-01-12",
      today: "2026-12-13",
    });

    expect(status).toBe("dueSoon");
  });

  it("is up to date when more than 30 days remain", () => {
    const status = obligationStatus({
      dueDate: "2027-01-13",
      today: "2026-12-13",
    });

    expect(status).toBe("upToDate");
  });

  it("counts days by calendar across a daylight saving change", () => {
    const status = obligationStatus({
      dueDate: "2027-04-09",
      today: "2027-03-10",
    });

    expect(status).toBe("dueSoon");
  });
});
