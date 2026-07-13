import { describe, it, expect } from "vitest";
import {
  parseBudgetNumber,
  calculateBudgetPercentages,
  calculateDurationDays,
  formatDate
} from "../utils/math";

describe("Travel Math Utilities Test Suite", () => {
  describe("parseBudgetNumber", () => {
    it("should correctly extract numerical values from dirty currency strings", () => {
      expect(parseBudgetNumber("$150/night")).toBe(150);
      expect(parseBudgetNumber("€2,500 total")).toBe(2500);
      expect(parseBudgetNumber("Approx. $500.50 USD")).toBe(500.5);
      expect(parseBudgetNumber(undefined)).toBe(0);
      expect(parseBudgetNumber("")).toBe(0);
      expect(parseBudgetNumber("No cost")).toBe(0);
    });
  });

  describe("calculateBudgetPercentages", () => {
    it("should compute exact rounded percentage allocations of a total budget", () => {
      const breakdown = {
        accommodation: 500,
        food: 250,
        activities: 150,
        transportation: 100,
        misc: 0
      };

      const percentages = calculateBudgetPercentages(breakdown);

      expect(percentages.accommodation).toBe(50);
      expect(percentages.food).toBe(25);
      expect(percentages.activities).toBe(15);
      expect(percentages.transportation).toBe(10);
      expect(percentages.misc).toBe(0);
    });

    it("should return zeros safely if total budget outlay is zero", () => {
      const emptyBreakdown = {
        accommodation: 0,
        food: 0,
        activities: 0,
        transportation: 0,
        misc: 0
      };

      const percentages = calculateBudgetPercentages(emptyBreakdown);
      expect(percentages.accommodation).toBe(0);
      expect(percentages.food).toBe(0);
    });
  });

  describe("calculateDurationDays", () => {
    it("should accurately count day intervals between calendar date structures", () => {
      expect(calculateDurationDays("2026-07-01", "2026-07-08")).toBe(7);
      expect(calculateDurationDays("2026-12-25", "2026-12-26")).toBe(1);
      expect(calculateDurationDays("2026-05-10", "2026-05-10")).toBe(1); // default fallback
    });

    it("should handle invalid date parameters gracefully", () => {
      expect(calculateDurationDays("corrupt-date", "2026-07-08")).toBe(1);
    });
  });

  describe("formatDate", () => {
    it("should format ISO dates to custom readable output format", () => {
      const formatted = formatDate("2026-07-13");
      expect(formatted).toContain("Jul");
      expect(formatted).toContain("13");
      expect(formatted).toContain("2026");
    });

    it("should return original value safely when input is non-date", () => {
      expect(formatDate("Flexible dates")).toBe("Flexible dates");
    });
  });
});
