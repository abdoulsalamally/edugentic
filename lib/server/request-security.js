import "server-only";

export function isSameOriginRequest(request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return false;
  }

  const allowedOrigins = new Set();
  try {
    allowedOrigins.add(new URL(request.url).origin);
  } catch {
    return false;
  }

  const configuredOrigin = process.env.APP_ORIGIN;
  if (configuredOrigin) {
    let parsedOrigin;
    try {
      parsedOrigin = new URL(configuredOrigin);
    } catch {
      throw new Error("APP_ORIGIN must be a valid HTTP(S) origin.");
    }

    if (
      !["http:", "https:"].includes(parsedOrigin.protocol) ||
      parsedOrigin.pathname !== "/" ||
      parsedOrigin.search ||
      parsedOrigin.hash ||
      parsedOrigin.username ||
      parsedOrigin.password
    ) {
      throw new Error("APP_ORIGIN must be a valid HTTP(S) origin.");
    }

    allowedOrigins.add(parsedOrigin.origin);
  }

  try {
    return allowedOrigins.has(new URL(origin).origin);
  } catch {
    return false;
  }
}
