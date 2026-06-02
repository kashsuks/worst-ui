import { serve } from "bun";
import index from "./index.html";

console.log("RESEND_API_KEY from env:", process.env.RESEND_API_KEY ? "SET" : "NOT SET");

const otpStore = new Map<string, string>();


function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/** 
 * Uses Fisher-Yates shuffle to guarantee the result differes from the original
 * @param {String} otp The actual otp code that needs to be shuffled
 * @returns {String} String of the shuffled digits ensuring doesn't match with original
*/
function shuffleDigits(otp: string): string {
  const digits = otp.split("");
  let shuffled: string[];
  do {
    shuffled = [...digits];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
    }
  } while (shuffled.join("") === otp);
  return shuffled.join("");
}

/**
 * Responsible for creating the embed for the verification integral
 * @param {number} J The shuffled digits being called from server component
 * @returns {String} Final HTML embed of the react component with auth
 */
function buildIntegralEmail(J: number): string {
  const twoJ = 2 * J;
  const latex = `\\int_0^{\\sqrt{${twoJ}}} x \\, dx`;
  const encodedLatex = encodeURIComponent(`\\dpi{150} ${latex}`);
  const integralImageUrl = `https://latex.codecogs.com/png.latex?${encodedLatex}`;

  return `
    <div style="font-family: monospace; max-width: 600px; margin: 0 auto; padding: 24px; background: #fff;">
      <h1 style="font-size: 22px; margin-bottom: 8px;">Your Verification Code</h1>
      <p style="color: #444;">To log in, evaluate the following integral:</p>

      <div style="text-align: center; background: #f8f8f8; border: 1px solid #ddd;
                  border-radius: 6px; padding: 32px; margin: 24px 0;">
        <img src="${integralImageUrl}" alt="Integral equation" style="max-width: 100%;" />
      </div>

      <p style="font-size: 15px;">
        <strong>The answer to this integral is your 6-digit verification code.</strong>
      </p>
      <p style="font-size: 13px; color: #888;">
        Note: the digits of the answer have been shuffled into a random order.
        Your actual code uses those same digits — just not in that order. Good luck!
      </p>
    </div>
  `;
}

const server = serve({
  routes: {
    "/api/flags": {
      GET() {
        return Response.json({ noAds: process.env.NO_ADS === "true" });
      },
    },

    "/*": index,

    "/api/send-email": {
      async POST(req) {
        try {
          const { email } = await req.json();

          const { Resend } = await import("resend");

          if (!process.env.RESEND_API_KEY) {
            throw new Error("RESEND_API_KEY is not set in environment variables");
          }

          const resend = new Resend(process.env.RESEND_API_KEY);

          const otp = generateOtp();
          const shuffled = shuffleDigits(otp);
          const J = parseInt(shuffled, 10);

          otpStore.set(email, otp);
          console.log(`OTP for ${email}: ${otp} (shuffled integral answer: ${shuffled})`);

          await resend.emails.send({
            from: "onboarding@resend.dev",
            to: email,
            subject: "Your Verification Code",
            html: buildIntegralEmail(J),
          });

          return Response.json({ success: true, message: "Verification email sent! Check your inbox." });
        } catch (error: any) {
          console.error("Error sending email:", error);
          return Response.json(
            { success: false, message: error.message || "Failed to send email" },
            { status: 500 }
          );
        }
      },
    },

    "/api/verify-otp": {
      async POST(req) {
        try {
          const { email, otp } = await req.json();
          const stored = otpStore.get(email);

          if (!stored) {
            return Response.json(
              { success: false, message: "No OTP found for this email. Request a new one." },
              { status: 400 }
            );
          }

          if (stored !== otp) {
            return Response.json(
              { success: false, message: "Incorrect code. (Hint: same digits, different order.)" },
              { status: 401 }
            );
          }

          otpStore.delete(email);
          return Response.json({ success: true, message: "Verified! Welcome." });
        } catch (error: any) {
          return Response.json(
            { success: false, message: error.message || "Verification failed" },
            { status: 500 }
          );
        }
      },
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    hmr: true, // hot-reloading
    console: true, // echo logs
  },
});

console.log(`🚀 Server running at ${server.url}`);
