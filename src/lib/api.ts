/** Small helpers for consistent JSON responses from route handlers (server only). */

export function jsonError(status: number, error: string, details?: unknown): Response {
  return Response.json(details === undefined ? { error } : { error, details }, { status });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

/** Map validation issues to `{ fieldName: [messages] }`, using the last path segment (e.g. customer.phone → phone). */
export function fieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = String(issue.path.find((p) => p === "items") ?? issue.path[issue.path.length - 1] ?? "form");
    (out[key] ??= []).push(issue.message);
  }
  return out;
}
