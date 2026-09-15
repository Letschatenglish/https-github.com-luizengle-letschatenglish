import { requestPasswordReset } from "../../../../lib/password-reset";
import { json } from "../_lib";
import { passwordResetStore } from "../_password-reset-store";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const result = await requestPasswordReset(
      {
        username: (body as any).username,
        recoveryCode: (body as any).recoveryCode,
      },
      passwordResetStore,
    );
    if (!result.ok) return json(result, result.status);

    const resetUrl = new URL("/reset-password", request.url);
    resetUrl.searchParams.set("token", result.token);
    const returnTo = typeof (body as any).returnTo === "string"
      ? (body as any).returnTo
      : "";
    if (returnTo.startsWith("/") && !returnTo.startsWith("//")) {
      resetUrl.searchParams.set("returnTo", returnTo);
    }

    return json({
      ok: true,
      resetUrl: `${resetUrl.pathname}${resetUrl.search}`,
      expiresAt: result.expiresAt,
      message: "Your secure reset link is ready and expires in 15 minutes.",
    });
  } catch (error) {
    console.error("request password reset error", error);
    return json({ ok: false, error: "Could not start password reset. Please try again." }, 500);
  }
}
