import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

export function APITester() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const sendEmail = async (e: React.FormEvent) => { // FormEvent deprecated
    e.preventDefault();
    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send email");

      setStatus({ type: "success", message: data.message });
      setStep("otp");
    } catch (error: any) {
      setStatus({ type: "error", message: error.message || "Failed to send email" });
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (e: React.FormEvent) => { // FormEvent deprecated
    e.preventDefault();
    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Verification failed");

      setStatus({ type: "success", message: data.message });
    } catch (error: any) {
      setStatus({ type: "error", message: error.message || "Verification failed" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {step === "email" ? (
        <form onSubmit={sendEmail} className="flex flex-col gap-4">
          <Label htmlFor="email" className="sr-only">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            disabled={isLoading}
          />
          <Button type="submit" variant="secondary" disabled={isLoading}>
            {isLoading ? "Sending..." : "Send Verification Email"}
          </Button>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Check your email. Solve the integral. Enter the digits of the answer below.
            (They might be in the wrong order. Figure it out.)
          </p>
          <Label htmlFor="otp" className="sr-only">Verification Code</Label>
          <Input
            id="otp"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit code"
            required
            disabled={isLoading}
          />
          <Button type="submit" variant="secondary" disabled={isLoading || otp.length !== 6}>
            {isLoading ? "Verifying..." : "Verify"}
          </Button>
          <button
            type="button"
            className="text-xs text-muted-foreground underline"
            onClick={() => { setStep("email"); setStatus(null); setOtp(""); }}
          >
            Resend email
          </button>
        </form>
      )}

      {status && (
        <div className={`p-4 rounded-lg text-sm ${
          status.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}>
          {status.message}
        </div>
      )}
    </div>
  );
}
