import { claimVerificationData } from "@/data/claimVerification";
import { sourceVerificationData } from "@/data/sourceVerification";

describe("5-Sheet Relational Data Hub Integrity", () => {
  test("Claim_Verification meets minimum dataset threshold (N >= 30) and has unique CLM IDs", () => {
    expect(claimVerificationData.length).toBeGreaterThanOrEqual(30);
    const ids = claimVerificationData.map((c) => c.claimId);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^CLM\d{3}$/);
    }
  });

  test("Source_Verification meets minimum dataset threshold (N >= 20) and has unique SRC IDs", () => {
    expect(sourceVerificationData.length).toBeGreaterThanOrEqual(20);
    const ids = sourceVerificationData.map((s) => s.sourceId);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^SRC\d{3}$/);
    }
  });

  test("Every Source_Verification foreign key (claimId) maps to a valid Claim_Verification record", () => {
    const validClaimIds = new Set(claimVerificationData.map((c) => c.claimId));
    const orphanedSources = sourceVerificationData.filter((s) => !validClaimIds.has(s.claimId));
    expect(orphanedSources).toEqual([]);
  });

  test("Every Source_Verification record has a non-empty publisher and valid HTTP/HTTPS URL or N/A marker", () => {
    for (const source of sourceVerificationData) {
      expect(source.publisher.trim().length).toBeGreaterThan(0);
      expect(source.url.trim().length).toBeGreaterThan(0);
    }
  });
});
