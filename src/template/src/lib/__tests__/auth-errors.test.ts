import { describe, expect, it } from "vitest";

import { authErrorCode, authErrorMessage } from "../auth-errors";

describe("authErrorMessage", () => {
  it("explains common Firebase errors in plain words", () => {
    expect(authErrorMessage({ code: "auth/invalid-credential" })).toMatch(/don't match/);
    expect(authErrorMessage({ code: "auth/email-already-in-use" })).toMatch(/already exists/);
    expect(authErrorMessage({ code: "auth/not-configured" })).toMatch(/\.env\.local/);
  });

  it("falls back to a generic message", () => {
    expect(authErrorMessage(new Error("boom"))).toBe("Something went wrong. Please try again.");
    expect(authErrorMessage(undefined)).toBe("Something went wrong. Please try again.");
  });

  it("reads the code only when it is a string", () => {
    expect(authErrorCode({ code: "auth/x" })).toBe("auth/x");
    expect(authErrorCode({ code: 42 })).toBeUndefined();
  });
});
