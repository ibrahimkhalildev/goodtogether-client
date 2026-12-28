import { toNextJsHandler } from "better-auth/next-js";
import { getAuth, isAuthDatabaseConfigured } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(async (request) => {
  if (!isAuthDatabaseConfigured()) {
    const pathname = new URL(request.url).pathname;

    // Return an unauthenticated null session on passive session checks
    // until MONGODB_URI is configured in .env.
    if (request.method === "GET" && pathname.endsWith("/get-session")) {
      return Response.json(null, { status: 200 });
    }

    return Response.json(
      {
        code: "DATABASE_NOT_CONFIGURED",
        message:
          "MongoDB is not configured yet. Add MONGODB_URI in .env and restart the dev server.",
      },
      { status: 503 },
    );
  }

  const auth = getAuth();
  return auth.handler(request);
});
