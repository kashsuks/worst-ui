import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

export function APITester() {
  const [email, setEmail] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    setStatus(null);

    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to send email");
      }

      setStatus({ type: "success", message: data.message || "Email sent successfully!" });
    } catch (error: any) {
      setStatus({ type: "error", message: error.message || "Failed to send email" });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={sendEmail} className="flex flex-col gap-4">
        <Label htmlFor="email" className="sr-only">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter recipient email"
          required
          disabled={isSending}
        />
        <Button type="submit" variant="secondary" disabled={isSending}>
          {isSending ? "Sending..." : "Send Email"}
        </Button>
      </form>
      {status && (
        <div className={`p-4 rounded-lg ${
          status.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}>
          {status.message}
        </div>
      )}
    </div>
  );
}
