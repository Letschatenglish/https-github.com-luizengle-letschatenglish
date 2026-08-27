import {
  clearSessionCookie,
  deleteSession,
  json,
} from "../_lib";

export async function POST(request: Request) {
  try {
    await deleteSession(request);
  } catch (error) {
    console.error("logout error", error);
  }

  return json(
    { ok: true },
    200,
    { "set-cookie": clearSessionCookie() },
  );
}
