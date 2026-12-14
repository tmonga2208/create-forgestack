import { describe, expect, it } from "vitest";

import { imageKitUrlEndpoint, missingFirebaseEnv, normalizeSiteUrl } from "../env";

describe("missingFirebaseEnv", () => {
  it("lists every required variable when nothing is set", () => {
    expect(missingFirebaseEnv({})).toEqual([
      "NEXT_PUBLIC_FIREBASE_API_KEY",
      "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
      "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
      "NEXT_PUBLIC_FIREBASE_APP_ID",
    ]);
  });

  it("treats blank values as missing", () => {
    const missing = missingFirebaseEnv({ apiKey: "  ", authDomain: "a", projectId: "p", appId: "x" });
    expect(missing).toEqual(["NEXT_PUBLIC_FIREBASE_API_KEY"]);
  });

  it("is empty when the required values are set", () => {
    expect(missingFirebaseEnv({ apiKey: "k", authDomain: "a", projectId: "p", appId: "x" })).toEqual([]);
  });
});

describe("normalizeSiteUrl", () => {
  it("falls back to localhost and trims trailing slashes", () => {
    expect(normalizeSiteUrl(undefined)).toBe("http://localhost:3000");
    expect(normalizeSiteUrl("https://example.com/")).toBe("https://example.com");
  });
});

describe("imageKitUrlEndpoint", () => {
  it("accepts an ImageKit ID or a full URL", () => {
    expect(imageKitUrlEndpoint("demo")).toBe("https://ik.imagekit.io/demo");
    expect(imageKitUrlEndpoint("https://ik.imagekit.io/demo/")).toBe("https://ik.imagekit.io/demo");
    expect(imageKitUrlEndpoint("")).toBeUndefined();
  });
});
