import { describe, expect, it } from "vitest";

import { checkImageUpload, MAX_UPLOAD_BYTES, safeFileName } from "../upload-rules";

describe("checkImageUpload", () => {
  it("accepts small images", () => {
    expect(checkImageUpload({ type: "image/png", size: 1024 })).toEqual({ ok: true });
  });

  it("rejects other file types with 415", () => {
    expect(checkImageUpload({ type: "application/pdf", size: 10 })).toMatchObject({ ok: false, status: 415 });
    expect(checkImageUpload({ type: "image/svg+xml", size: 10 })).toMatchObject({ ok: false, status: 415 });
  });

  it("rejects large files with 413", () => {
    expect(checkImageUpload({ type: "image/jpeg", size: MAX_UPLOAD_BYTES + 1 })).toMatchObject({
      ok: false,
      status: 413,
    });
  });
});

describe("safeFileName", () => {
  it("strips path tricks and odd characters", () => {
    expect(safeFileName("../../etc/passwd")).toBe("etc_passwd");
    expect(safeFileName("my photo (1).png")).toBe("my_photo_1_.png");
    expect(safeFileName(undefined)).toBe("upload");
  });
});
