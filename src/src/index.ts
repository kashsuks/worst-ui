import { serve } from "bun";
import index from "./index.html";

console.log("RESEND_API_KEY from env:", process.env.RESEND_API_KEY ? "SET" : "NOT SET");

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async req => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },

    "/api/send-email": async req => {
      try {
        const { email } = await req.json();
        
        // Import resend
        const { Resend } = await import("resend");
        
        if (!process.env.RESEND_API_KEY) {
          throw new Error("RESEND_API_KEY is not set in environment variables");
        }
        
        const resend = new Resend(process.env.RESEND_API_KEY);

        await resend.emails.send({
          from: "onboarding@resend.dev",
          to: email,
          subject: "Hello from Worst UI",
          html: "<p>Congrats on sending your <strong>first email</strong>!</p>",
        });

        return Response.json({ success: true, message: "Email sent successfully!" });
      } catch (error: any) {
        console.error("Error sending email:", error);
        return Response.json(
          { success: false, message: error.message || "Failed to send email" },
          { status: 500 }
        );
      }
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
