import { describe, expect, it } from "vitest";
import { isRewardActive, loyaltyProgress, normalizePhone } from "@/lib/loyalty";

describe("loyalty card rules", () => {
  it("gives 10% off on every 5th visit of a round", () => {
    expect(loyaltyProgress(5).discount).toBe(10);
    expect(loyaltyProgress(15).discount).toBe(10);
  });

  it("gives 20% off on every 10th visit", () => {
    expect(loyaltyProgress(10).discount).toBe(20);
    expect(loyaltyProgress(20).discount).toBe(20);
  });

  it("gives no discount on the other visits", () => {
    for (const visits of [0, 1, 2, 3, 4, 6, 7, 8, 9, 11, 14, 16]) {
      expect(loyaltyProgress(visits).discount).toBe(0);
    }
  });

  it("starts a new round after the 10th visit", () => {
    expect(loyaltyProgress(10).position).toBe(10);
    expect(loyaltyProgress(11)).toMatchObject({ position: 1, round: 2, nextRewardIn: 4, nextDiscount: 10 });
  });

  it("counts the visits left until the next discount", () => {
    expect(loyaltyProgress(3)).toMatchObject({ nextRewardIn: 2, nextDiscount: 10 });
    expect(loyaltyProgress(5)).toMatchObject({ nextRewardIn: 5, nextDiscount: 20 });
    expect(loyaltyProgress(10)).toMatchObject({ nextRewardIn: 5, nextDiscount: 10 });
  });

  it("shows the discount as valid only on the day of the visit", () => {
    const now = new Date("2026-12-10T18:00:00Z").getTime();
    expect(isRewardActive(5, "2026-12-10T15:00:00Z", now)).toBe(true);
    expect(isRewardActive(5, "2026-12-08T15:00:00Z", now)).toBe(false);
    expect(isRewardActive(4, "2026-12-10T15:00:00Z", now)).toBe(false);
  });
});

describe("phone numbers", () => {
  it("treats the usual Belarusian spellings as the same number", () => {
    for (const input of ["+375 (29) 123-45-67", "8 029 123 45 67", "291234567", "375291234567"]) {
      expect(normalizePhone(input)).toBe("375291234567");
    }
  });

  it("rejects text that is not a phone number", () => {
    expect(normalizePhone("12345")).toBeNull();
    expect(normalizePhone("")).toBeNull();
  });
});
