// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/useAuth", () => ({
  handleSignIn: vi.fn(),
  handleSignUp: vi.fn(),
  handleGoogleAuth: vi.fn(),
  handleResetPassword: vi.fn(),
}));
vi.mock("@/hooks/useDB", () => ({ addData: vi.fn() }));
vi.mock("@/hooks/useStorage", () => ({ storage: {}, uploadFile: vi.fn() }));

import { handleResetPassword, handleSignIn } from "@/hooks/useAuth";

import AuthDialog from "../login-popover";

afterEach(cleanup);

function openDialog() {
  render(<AuthDialog />);
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
}

describe("AuthDialog", () => {
  it("shows why sign-in failed and stays open", async () => {
    vi.mocked(handleSignIn).mockResolvedValue({
      success: false,
      error: {},
      code: "auth/invalid-credential",
      message: "That email and password don't match an account.",
    });
    openDialog();

    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("don't match an account");
    expect(handleSignIn).toHaveBeenCalledWith("a@b.co", "wrong");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("asks for an email before sending a reset link", async () => {
    openDialog();
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Enter your email");
    expect(handleResetPassword).not.toHaveBeenCalled();
  });
});
