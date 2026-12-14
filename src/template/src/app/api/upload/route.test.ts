import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/server/auth", () => ({ getRequestUser: vi.fn() }));

import { getRequestUser } from "@/lib/server/auth";

import { POST } from "./route";

const signedIn = vi.mocked(getRequestUser);

function uploadRequest(file?: File) {
  const form = new FormData();
  if (file) form.append("file", file);
  return new Request("http://localhost/api/upload", { method: "POST", body: form });
}

describe("POST /api/upload", () => {
  beforeEach(() => {
    process.env.IMAGEKIT_PRIVATE_KEY = "private_test";
    signedIn.mockResolvedValue({ uid: "user-1" });
  });

  it("refuses requests without a signed-in user", async () => {
    signedIn.mockResolvedValue(null);
    const res = await POST(uploadRequest(new File(["x"], "a.png", { type: "image/png" })));
    expect(res.status).toBe(401);
  });

  it("says clearly when ImageKit isn't configured", async () => {
    delete process.env.IMAGEKIT_PRIVATE_KEY;
    const res = await POST(uploadRequest(new File(["x"], "a.png", { type: "image/png" })));
    expect(res.status).toBe(503);
    expect((await res.json()).error).toMatch(/IMAGEKIT_PRIVATE_KEY/);
  });

  it("rejects files that aren't images", async () => {
    const res = await POST(uploadRequest(new File(["x"], "a.pdf", { type: "application/pdf" })));
    expect(res.status).toBe(415);
  });

  it("uploads into the user's own folder without exposing the key", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ fileId: "f1", name: "a.png", url: "https://ik.imagekit.io/x/a.png" }));

    const res = await POST(uploadRequest(new File(["x"], "my photo.png", { type: "image/png" })));
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ success: true, data: { fileId: "f1" } });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://upload.imagekit.io/api/v1/files/upload");
    const body = init?.body as FormData;
    expect(body.get("folder")).toBe("/users/user-1");
    expect(body.get("fileName")).toBe("my_photo.png");
    expect(new Headers(init?.headers).get("authorization")).toMatch(/^Basic /);
  });

  it("hides ImageKit's own errors from the client", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ message: "Your account is over quota" }, { status: 403 }),
    );
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await POST(uploadRequest(new File(["x"], "a.png", { type: "image/png" })));
    expect(res.status).toBe(502);
    expect(JSON.stringify(await res.json())).not.toMatch(/quota/);
  });
});
