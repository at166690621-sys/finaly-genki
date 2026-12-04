export const validRequestId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value);
export const consentPath = (requestId: string) => `/oauth/consent?request_id=${encodeURIComponent(requestId)}`;
