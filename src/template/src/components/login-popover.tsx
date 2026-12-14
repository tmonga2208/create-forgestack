"use client";

import { useState, type FormEvent } from "react";

import { GoogleIcon } from "./google-icon";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { handleGoogleAuth, handleResetPassword, handleSignIn, handleSignUp } from "../hooks/useAuth";
import { addData } from "../hooks/useDB";
import { storage, uploadFile } from "../hooks/useStorage";
import { checkImageUpload } from "../lib/upload-rules";

type Status = { kind: "error" | "info"; text: string } | null;

function StatusMessage({ status }: { status: Status }) {
  if (!status) return null;
  return (
    <p
      role={status.kind === "error" ? "alert" : "status"}
      className={status.kind === "error" ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
    >
      {status.text}
    </p>
  );
}

function Divider() {
  return (
    <div className="relative my-4">
      <div className="absolute inset-0 flex items-center">
        <span className="w-full border-t" />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
      </div>
    </div>
  );
}

export default function AuthDialog() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [name, setName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);

  const passwordsMatch = !signupConfirmPassword || signupPassword === signupConfirmPassword;

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setStatus(null);
  };

  const onLogin = async (e: FormEvent) => {
    e.preventDefault();
    setPending(true);
    setStatus(null);
    const result = await handleSignIn(loginEmail, loginPassword);
    setPending(false);
    if (!result.success) return setStatus({ kind: "error", text: result.message });
    setOpen(false);
  };

  const onGoogle = async () => {
    setPending(true);
    setStatus(null);
    const result = await handleGoogleAuth();
    setPending(false);
    if (!result.success) return setStatus({ kind: "error", text: result.message });
    setOpen(false);
  };

  const onForgotPassword = async () => {
    if (!loginEmail.trim()) {
      return setStatus({ kind: "error", text: "Enter your email above, then choose Forgot password." });
    }
    setPending(true);
    const result = await handleResetPassword(loginEmail);
    setPending(false);
    setStatus(
      result.success
        ? { kind: "info", text: "If that email has an account, a reset link is on its way." }
        : { kind: "error", text: result.message },
    );
  };

  const onSignup = async (e: FormEvent) => {
    e.preventDefault();
    if (!passwordsMatch) return;
    if (photo) {
      const check = checkImageUpload(photo);
      if (!check.ok) return setStatus({ kind: "error", text: check.message });
    }

    setPending(true);
    setStatus(null);
    const result = await handleSignUp(signupEmail, signupPassword, name);
    if (!result.success) {
      setPending(false);
      return setStatus({ kind: "error", text: result.message });
    }

    const user = result.data;
    let photoURL = "";
    if (photo) {
      const upload = await uploadFile(storage, `users/${user.uid}/avatar`, photo);
      photoURL = upload.data ?? "";
    }

    const profile = await addData(`users/${user.uid}`, {
      createdAt: new Date(),
      uid: user.uid,
      email: user.email,
      displayName: name.trim(),
      photoURL,
    });
    setPending(false);

    if (!profile.success || (photo && !photoURL)) {
      // The account exists; only the extra profile details failed. Keep the dialog open to say so.
      return setStatus({
        kind: "error",
        text: "Your account was created, but your profile details couldn't be saved. You can update them later.",
      });
    }
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">Login</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-[425px]">
        <DialogHeader className="items-center">
          <DialogTitle className="text-2xl font-bold">ForgeStack</DialogTitle>
          <DialogDescription>Sign in or create an account to continue.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="login" className="w-full" onValueChange={() => setStatus(null)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4 py-4">
            <form onSubmit={onLogin} className="space-y-4" aria-busy={pending}>
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="your@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
              <StatusMessage status={status} />
              <Button type="submit" className="w-full" disabled={pending}>
                {pending ? "Signing in…" : "Sign In"}
              </Button>

              <Divider />

              <Button type="button" variant="outline" className="w-full" onClick={onGoogle} disabled={pending}>
                <GoogleIcon className="mr-2 h-4 w-4" />
                Sign in with Google
              </Button>

              <div className="text-center text-sm">
                <Button
                  type="button"
                  variant="link"
                  className="h-auto p-0 font-normal"
                  onClick={onForgotPassword}
                  disabled={pending}
                >
                  Forgot password?
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="space-y-4 py-4">
            <form onSubmit={onSignup} className="space-y-4" aria-busy={pending}>
              <div className="space-y-2">
                <Label htmlFor="signup-name">Name</Label>
                <Input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="your@email.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-confirm-password">Confirm Password</Label>
                <Input
                  id="signup-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  aria-invalid={!passwordsMatch}
                  aria-describedby={!passwordsMatch ? "signup-password-mismatch" : undefined}
                  required
                />
                {!passwordsMatch && (
                  <p id="signup-password-mismatch" className="text-sm text-destructive">
                    Passwords do not match
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-photo">Profile picture (optional)</Label>
                <Input
                  id="signup-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                />
              </div>
              <StatusMessage status={status} />
              <Button type="submit" className="w-full" disabled={pending || !passwordsMatch}>
                {pending ? "Creating account…" : "Create Account"}
              </Button>

              <Divider />

              <Button type="button" variant="outline" className="w-full" onClick={onGoogle} disabled={pending}>
                <GoogleIcon className="mr-2 h-4 w-4" />
                Sign up with Google
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
