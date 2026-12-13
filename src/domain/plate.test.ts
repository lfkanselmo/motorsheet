import { parsePlate } from "./plate";

describe("parsePlate", () => {
  it("normalizes lowercase letters, spaces and hyphens", () => {
    expect(parsePlate(" abc-12 3 ", "car")).toBe("ABC123");
  });

  it("accepts a car plate with three letters and three digits", () => {
    expect(parsePlate("ABC123", "car")).toBe("ABC123");
  });

  it("rejects a motorcycle plate format for a car", () => {
    expect(parsePlate("ABC12D", "car")).toBeNull();
  });

  it("accepts a motorcycle plate with three letters, two digits and a letter", () => {
    expect(parsePlate("abc12d", "motorcycle")).toBe("ABC12D");
  });

  it("rejects a car plate format for a motorcycle", () => {
    expect(parsePlate("ABC123", "motorcycle")).toBeNull();
  });

  it.each(["AB123", "ABCD123", "ÑBC123", ""])("rejects %p", (raw) => {
    expect(parsePlate(raw, "car")).toBeNull();
  });

  it.each(["ßa123", "ıbc123", "ſbc123", "ﬀa123"])(
    "rejects %p whose non-ASCII letters only look valid after uppercasing",
    (raw) => {
      expect(parsePlate(raw, "car")).toBeNull();
    },
  );

  it("rejects a motorcycle plate whose last letter becomes ASCII only after uppercasing", () => {
    expect(parsePlate("abc12ı", "motorcycle")).toBeNull();
  });

  it.each(["ÁBC123", "AB😀123", "ＡＢＣ１２３", "ABC١٢٣"])(
    "rejects %p with accented letters, emojis or non-ASCII digits",
    (raw) => {
      expect(parsePlate(raw, "car")).toBeNull();
    },
  );

  it.each(["abc  123", "abc\t123", "abc\u00a0123", "a-b-c 1-2-3"])(
    "removes repeated or unusual whitespace and hyphens inside %p",
    (raw) => {
      expect(parsePlate(raw, "car")).toBe("ABC123");
    },
  );

  it("rejects a plate made only of separators", () => {
    expect(parsePlate(" - - ", "car")).toBeNull();
  });
});
