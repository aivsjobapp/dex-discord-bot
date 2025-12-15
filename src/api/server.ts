import { Hono } from "hono";
import { deserialize, serialize } from "superjson";
import { handleRpc } from "typed-rpc/server";
import { serve } from "@hono/node-server";
import {
  initializeServerEnvironment,
  runWithContext,
} from "@adaptive-ai/sdk/server";
import { env } from "@/lib/env";
import { inspect } from "util";

const transcoder = { serialize, deserialize };

initializeServerEnvironment({
  baseUrl: env.VITE_BASE_URL,
  realtimeDomain: env.VITE_REALTIME_DOMAIN,
  guestServicesUrl: env.GUEST_SERVICES_URL,
});

// Import procedures after initializing the environment
const { procedures } = await import("@/api");

const app = new Hono();

app.use("*", async (c, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  const requestId = c.req.header("x-request-id");
  if (requestId) {
    console.log(`[${requestId}] ${c.req.method} ${c.req.url} - ${ms}ms`);
  } else {
    console.log(`${c.req.method} ${c.req.url} - ${ms}ms`);
  }
});

app.post("/_logger", async (c) => {
  const log = await c.req.text();

  console.log("[browser]", log);

  return c.json({ status: "ok" });
});

app.post("/api/*", async (c) => {
  const body = await c.req.json();

  const requestId = c.req.header("x-request-id");
  const channelId = c.req.header("x-channel-id");

  if (!requestId) {
    console.warn(
      "Request is missing x-request-id header. Adaptive AI SDK relies on this for request context.",
    );
  }

  console.log(`[${requestId}] Starting request ${c.req.method} ${c.req.url}`);

  if (channelId) {
    console.log(`[${requestId}] Channel ID: ${channelId}`);
  }

  // Create the request context
  const context = {
    requestId: requestId ?? "unknown-request-id",
    channelId,
    hasTasks: false,
  };

  // Run the rest of the request handling within the async context
  const result = await runWithContext(context, async () => {
    return await handleRpc(body, procedures, { transcoder });
  });

  console.log(
    `[${requestId}] Response:`,
    inspect(result, { depth: 3, colors: true }),
  );

  return c.json(result);
});

serve({
  fetch: app.fetch,
  port: Number(env.PORT) + 1,
});
