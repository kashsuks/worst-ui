import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BadgeCheck,
  Circle,
  Crown,
  Heart,
  Shield,
  Sparkles,
  Square,
  Star,
  Triangle,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

type IconName =
  | "star"
  | "circle"
  | "tirangle"
  | "square"
  | "shield"
  | "sparkles"
  | "heart"
  | "crown"
  | "zap"
  | "badge";

type Challenge = {
  id: number;
  baseKey: IconName[];
  choices: IconName[][];
};

const iconMap: Record<IconName, LucideIcon> = {
  star: Star,
  circle: Circle,
  tirangle: Triangle,
  square: Square,
  shield: Shield,
  sparkles: Sparkles,
  heart: Heart,
  crown: Crown,
  zap: Zap,
  badge: BadgeCheck,
};

const ALL_ICONS = Object.keys(iconMap) as IconName[];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const current = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = current;
  }
  return copy;
}

function makeChallenge(): Challenge {
  const baseKey = shuffle(ALL_ICONS).slice(0, 4) as IconName[];
  const seen = new Set<string>([baseKey.join("-")]);

  const choices = [baseKey];
  while (choices.length < 10) {
    const scrambled = shuffle([...baseKey]);
    const key = scrambled.join("-");
    if (!seen.has(key)) {
      seen.add(key);
      choices.push(scrambled);
    }
  }

  const randomizedChoices = shuffle(choices);

  return {
    id: Math.floor(Math.random() * 1000000),
    baseKey,
    choices: randomizedChoices,
  };
}

function makeChallengeBank(count = 10): Challenge[] {
  const bank: Challenge[] = [];
  const seenBaseKeys = new Set<string>();

  while (bank.length < count) {
    const challenge = makeChallenge();
    const key = challenge.baseKey.join("-");
    if (seenBaseKeys.has(key)) continue;

    seenBaseKeys.add(key);
    bank.push(challenge);
  }

  return bank;
}

function createRng(seed: number) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function generatePatternLayout(icons: IconName[], lineStyle: "straight" | "angled" | "wiggle", seed: number) {
  const rng = createRng(seed);
  const count = icons.length;

  return icons.map((_, index) => {
    const progress = count === 1 ? 0.5 : index / (count - 1);
    const baseX = 10 + progress * 80;
    const baseY = 50;

    if (lineStyle === "straight") {
      return {
        x: baseX,
        y: baseY,
      };
    }

    if (lineStyle === "angled") {
      const jitterX = (rng() - 0.5) * 22;
      const jitterY = (rng() - 0.5) * 26;
      return {
        x: Math.min(88, Math.max(12, baseX + jitterX)),
        y: Math.min(88, Math.max(12, baseY + jitterY + index * 4)),
      };
    }

    const wave = Math.sin((index + seed) * 1.2) * 18;
    const jitterX = (rng() - 0.5) * 14;
    const jitterY = (rng() - 0.5) * 18;
    return {
      x: Math.min(88, Math.max(12, baseX + jitterX)),
      y: Math.min(88, Math.max(12, baseY + wave + jitterY)),
    };
  });
}

function buildPath(points: { x: number; y: number }[], lineStyle: "straight" | "angled" | "wiggle") {
  if (points.length < 2) return "";

  const start = points[0];
  if (!start) return "";

  let path = `M ${start.x} ${start.y}`;

  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    const previous = points[index - 1];
    if (!point || !previous) continue;

    if (lineStyle === "straight") {
      path += ` L ${point.x} ${point.y}`;
      continue;
    }

    if (lineStyle === "angled") {
      const elbowX = (previous.x + point.x) / 2;
      path += ` L ${elbowX} ${previous.y} L ${elbowX} ${point.y} L ${point.x} ${point.y}`;
      continue;
    }

    const controlX = (previous.x + point.x) / 2;
    const controlY = (previous.y + point.y) / 2 + (index % 2 === 0 ? 18 : -18);
    path += ` Q ${controlX} ${controlY} ${point.x} ${point.y}`;
  }

  return path;
}

function ChallengePattern({
  icons,
  size = "md",
  onClick,
  isSelected = false,
  isDisabled = false,
  lineStyle = "straight",
  seed = 0,
}: {
  icons: IconName[];
  size?: "sm" | "md";
  onClick?: () => void;
  isSelected?: boolean;
  isDisabled?: boolean;
  lineStyle?: "straight" | "angled" | "wiggle";
  seed?: number;
}) {
  const box = size === "sm" ? "h-10 w-10" : "h-12 w-12";
  const text = size === "sm" ? "text-sm" : "text-base";
  const points = generatePatternLayout(icons, lineStyle, seed);
  const path = buildPath(points, lineStyle);
  const usesStraightLayout = lineStyle === "straight";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      className={`relative h-32 w-full overflow-hidden rounded-xl border p-3 text-left shadow-sm transition-colors ${
        isSelected
          ? "border-slate-800 bg-slate-100 ring-2 ring-slate-700"
          : "border-slate-200 bg-white hover:border-slate-300"
      } ${isDisabled ? "cursor-not-allowed opacity-80" : "cursor-pointer"}`}
    >
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={path} fill="none" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      </svg>

      <div className={`relative h-full w-full ${usesStraightLayout ? "flex items-center justify-between" : ""}`}>
        {icons.map((name, index) => {
          const Icon = iconMap[name];

          if (usesStraightLayout) {
            return (
              <div
                key={`${name}-${index}`}
                className={`z-10 flex shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 ${box}`}
              >
                <Icon className={`${text} text-slate-700`} />
              </div>
            );
          }

          const point = points[index]!;
          return (
            <div
              key={`${name}-${index}`}
              className={`absolute flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 ${box}`}
              style={{ left: `${point.x}%`, top: `${point.y}%`, transform: "translate(-50%, -50%)" }}
            >
              <Icon className={`${text} text-slate-700`} />
            </div>
          );
        })}
      </div>
    </button>
  );
}

function DeletionScreen({ onClose }: { onClose: () => void }) {
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const countInterval = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(countInterval);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-8 px-8"
      style={{ backgroundColor: "#f2f2f2", fontFamily: "sans-serif" }}
    >
      <div style={{ color: "#606060", fontSize: "clamp(4rem, 15vw, 9rem)", lineHeight: 1, userSelect: "none" }}>
        :(
      </div>

      <div style={{ color: "#303030", fontSize: "clamp(1.1rem, 3vw, 1.6rem)", fontWeight: 600, textAlign: "center" }}>
        Your account ran into a problem and needs to be deleted.
      </div>

      <div style={{ color: "#606060", fontSize: "0.95rem", textAlign: "center", maxWidth: 480, lineHeight: 1.6 }}>
        We're just collecting some error info, and then we'll delete your account for you.
        <br />
        <br />
        <strong>0% complete</strong>
        <br />
        <br />
        For more information about this issue and possible fixes, visit{" "}
        <span style={{ textDecoration: "line-through", color: "#909090" }}>
          https://www.notgoogling.com/account/delete/help
        </span>
      </div>

      <div
        style={{
          backgroundColor: "#e0e0e0",
          borderRadius: 4,
          padding: "12px 20px",
          fontSize: "0.85rem",
          color: "#505050",
          fontFamily: "monospace",
          textAlign: "center",
        }}
      >
        Stop code: WRONG_PASSWORD_TOO_MANY_TIMES
        <br />
        Error 0x000000{Math.floor(Math.random() * 0xFFFFFF).toString(16).toUpperCase().padStart(6, "0")}
      </div>

      <button
        type="button"
        disabled={countdown > 0}
        onClick={() => { if (countdown === 0) onClose(); }}
        style={{
          marginTop: 8,
          padding: "10px 24px",
          backgroundColor: countdown > 0 ? "#cccccc" : "#606060",
          color: countdown > 0 ? "#999999" : "#ffffff",
          border: "none",
          borderRadius: 4,
          fontSize: "0.9rem",
          cursor: countdown > 0 ? "not-allowed" : "pointer",
        }}
      >
        {countdown > 0 ? `Restart (${countdown}s)` : "Restart"}
      </button>
    </div>
  );
}

export function APITester() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"email" | "captcha" | "otp">("email");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [challengeBank, setChallengeBank] = useState<Challenge[]>(() => makeChallengeBank(10));
  const [activeChallengeIndex, setActiveChallengeIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [accountDeleted, setAccountDeleted] = useState(false);

  const activeChallenge = challengeBank[activeChallengeIndex];
  const currentChallengeKey = activeChallenge?.baseKey.join("-") ?? "";
  const correctChoiceIndex = activeChallenge?.choices.findIndex((choice) => choice.join("-") === currentChallengeKey) ?? -1;

  const resetBank = () => {
    const nextBank = makeChallengeBank(10);
    setChallengeBank(nextBank);
    setActiveChallengeIndex(0);
    setSelectedChoice(null);
    setStatus(null);
  };

  const advanceChallenge = () => {
    if (selectedChoice !== correctChoiceIndex) {
      setStatus({
        type: "error",
        message: "Complete the current pattern correctly before continuing.",
      });
      return;
    }

    if (activeChallengeIndex === challengeBank.length - 1) {
      setStep("otp");
      return;
    }

    setSelectedChoice(null);
    setStatus(null);
    setActiveChallengeIndex((index) => index + 1);
  };

  const sendEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send email");

      resetBank();
      setStatus({ type: "success", message: data.message });
      setStep("captcha");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to send email";
      setStatus({ type: "error", message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCaptchaChoice = (choiceIndex: number) => {
    if (!activeChallenge || selectedChoice !== null) return;

    setSelectedChoice(choiceIndex);

    if (choiceIndex === correctChoiceIndex) {
      const isLastChallenge = activeChallengeIndex === challengeBank.length - 1;
      setStatus({
        type: "success",
        message: isLastChallenge
          ? "All patterns matched. Enter the verification code from your email."
          : `Pattern ${activeChallengeIndex + 1} matched. Use the next pattern button to continue.`,
      });

      return;
    }

    setStatus({ type: "error", message: "That pattern does not match. Restarting the captcha." });
    window.setTimeout(() => {
      resetBank();
      setStatus(null);
    }, 900);
  };

  const verifyOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus(null);

    try {
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Verification failed");

      setStatus({ type: "success", message: data.message });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Verification failed";
      const nextAttempts = otpAttempts + 1;
      setOtpAttempts(nextAttempts);

      if (nextAttempts >= 3) {
        setAccountDeleted(true);
      } else {
        setStatus({
          type: "error",
          message: `${message} — ${3 - nextAttempts} attempt${3 - nextAttempts === 1 ? "" : "s"} remaining before your account is deleted.`,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (accountDeleted && step === "otp") {
    return <DeletionScreen onClose={() => setAccountDeleted(false)} />;
  }

  if (!activeChallenge) {
    return (
      <div className="flex flex-col gap-6">
        <p className="text-sm text-muted-foreground">Preparing challenge bank...</p>
      </div>
    );
  }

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
      ) : step === "captcha" ? (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2 text-sm font-medium text-slate-700">
              Challenge {activeChallengeIndex + 1} of {challengeBank.length}
            </p>
            <p className="mb-3 text-sm text-muted-foreground">
              Match the ordered icon pattern in the base key. Each challenge has 10 generated variants.
            </p>
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Base key</p>
                <ChallengePattern
                  icons={activeChallenge.baseKey}
                  lineStyle="straight"
                  seed={activeChallenge.id}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {activeChallenge.choices.map((choice, index) => (
                  <ChallengePattern
                    key={`${choice.join("-")}-${index}`}
                    icons={choice}
                    size="sm"
                    onClick={() => handleCaptchaChoice(index)}
                    isSelected={selectedChoice === index}
                    isDisabled={selectedChoice !== null}
                    lineStyle="wiggle"
                    seed={activeChallenge.id + index * 17}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                advanceChallenge();
              }}
            >
              {activeChallengeIndex === challengeBank.length - 1 ? "Finish challenge" : "Next pattern"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                resetBank();
              }}
            >
              Reset bank
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={verifyOtp} className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Check your email. Solve the integral. Enter the digits of the answer below.
            (They might be in the wrong order. Figure it out.)
          </p>
          {otpAttempts > 0 && (
            <div className="rounded-lg border-2 border-red-600 bg-red-50 p-3 text-sm font-bold text-red-700 text-center animate-pulse">
              WARNING: {3 - otpAttempts} attempt{3 - otpAttempts === 1 ? "" : "s"} remaining.<br />
              Failure will result in PERMANENT ACCOUNT DELETION.
            </div>
          )}
          <Label htmlFor="otp" className="sr-only">Verification Code</Label>
          <Input
            id="otp"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").split("").map((d) => String((Number(d) + 1) % 10)).join(""))}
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
            onClick={() => {
              setStep("email");
              setStatus(null);
              setOtp("");
              resetBank();
            }}
          >
            Resend email
          </button>
        </form>
      )}

      {status && (
        <div className={`rounded-lg p-4 text-sm ${
          status.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}>
          {status.message}
        </div>
      )}
    </div>
  );
}
