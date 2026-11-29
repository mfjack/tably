import { describe, expect, it } from "vitest";
import { getTabGuestName } from "./tab-guest-name";

describe("getTabGuestName", () => {
  it("keeps the name of a tab without table", () => {
    expect(getTabGuestName({ customerName: "João", tableNumber: null })).toBe(
      "João",
    );
  });

  it("removes the table prefix", () => {
    expect(
      getTabGuestName({ customerName: "Mesa 7 · João", tableNumber: 7 }),
    ).toBe("João");
  });

  it("returns null when the tab only has the table", () => {
    expect(
      getTabGuestName({ customerName: "Mesa 7", tableNumber: 7 }),
    ).toBeNull();
  });
});
