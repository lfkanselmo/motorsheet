import { renderHook } from "@testing-library/react-native";

import { useServices } from "./services-context";

describe("useServices", () => {
  it("throws when used outside ServicesProvider", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await expect(renderHook(() => useServices())).rejects.toThrow(
      "useServices must be used within ServicesProvider",
    );

    consoleError.mockRestore();
  });
});
