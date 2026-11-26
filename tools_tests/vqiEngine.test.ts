import { calculateVQI } from "@/lib/vqiEngine";
import type { VQICriteria } from "@/lib/types";

const baseCriteria: VQICriteria = {
  factualAccuracy: 24,       // max 25
  sourceReliability: 19,     // max 20
  statisticalAccuracy: 14,   // max 15
  contextualAccuracy: 14,    // max 15
  biasAssessment: 9,         // max 10
  informationRecency: 5,     // max 5
  evidenceSufficiency: 9,    // max 10
};

describe("VeritasAI VQI Deterministic Scoring Engine (calculateVQI)", () => {
  test("returns Verified when totalScore >= 85 and all thresholds are met", () => {
    const result = calculateVQI(baseCriteria, "Science");
    expect(result.totalScore).toBe(94);
    expect(result.verdict).toBe("Verified");
    expect(result.overrides.find((o) => o.type === "HARD_FALSE")?.triggered).toBe(false);
    expect(result.overrides.find((o) => o.type === "HARD_UNVERIFIABLE")?.triggered).toBe(false);
  });

  test("triggers HARD_FALSE when factualAccuracy < 10 even if aggregate score >= 50", () => {
    const criteria: VQICriteria = {
      ...baseCriteria,
      factualAccuracy: 8,
    };
    const result = calculateVQI(criteria, "Technology");
    expect(result.totalScore).toBe(78);
    expect(result.verdict).toBe("False");
    expect(result.overrides.find((o) => o.type === "HARD_FALSE")?.triggered).toBe(true);
  });

  test("triggers HARD_UNVERIFIABLE when evidenceSufficiency < 4 and factualAccuracy >= 10", () => {
    const criteria: VQICriteria = {
      ...baseCriteria,
      evidenceSufficiency: 3,
    };
    const result = calculateVQI(criteria, "History");
    expect(result.verdict).toBe("Unverifiable");
    expect(result.overrides.find((o) => o.type === "HARD_UNVERIFIABLE")?.triggered).toBe(true);
  });

  test("prioritizes HARD_FALSE over HARD_UNVERIFIABLE when both conditions trigger", () => {
    const criteria: VQICriteria = {
      ...baseCriteria,
      factualAccuracy: 5,
      evidenceSufficiency: 2,
    };
    const result = calculateVQI(criteria, "Science");
    expect(result.verdict).toBe("False");
    expect(result.overrides.find((o) => o.type === "HARD_FALSE")?.triggered).toBe(true);
    expect(result.overrides.find((o) => o.type === "HARD_UNVERIFIABLE")?.triggered).toBe(true);
  });

  test("enforces HIGH_RISK_GATEWAY on Public Health when sourceReliability < 18", () => {
    const criteria: VQICriteria = {
      ...baseCriteria,
      factualAccuracy: 23,
      sourceReliability: 17,
    };
    const result = calculateVQI(criteria, "Public Health");
    expect(result.totalScore).toBeGreaterThanOrEqual(85);
    expect(result.verdict).toBe("Misleading");
    expect(result.overrides.find((o) => o.type === "HIGH_RISK_GATEWAY")?.triggered).toBe(true);
  });

  test("returns False when totalScore < 50 even if no hard override triggers", () => {
    const criteria: VQICriteria = {
      factualAccuracy: 10,
      sourceReliability: 8,
      statisticalAccuracy: 6,
      contextualAccuracy: 8,
      biasAssessment: 5,
      informationRecency: 3,
      evidenceSufficiency: 5,
    };
    const result = calculateVQI(criteria, "Business");
    expect(result.totalScore).toBe(45);
    expect(result.verdict).toBe("False");
  });

  test("returns Misleading when score is 50-84, factualAccuracy >= 12, and contextualAccuracy < 8", () => {
    const criteria: VQICriteria = {
      factualAccuracy: 18,
      sourceReliability: 15,
      statisticalAccuracy: 10,
      contextualAccuracy: 6,
      biasAssessment: 7,
      informationRecency: 4,
      evidenceSufficiency: 7,
    };
    const result = calculateVQI(criteria, "Business");
    expect(result.totalScore).toBe(67);
    expect(result.verdict).toBe("Misleading");
  });
});
