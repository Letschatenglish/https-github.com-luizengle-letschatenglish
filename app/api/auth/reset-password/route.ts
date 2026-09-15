import { completePasswordReset } from "../../../../lib/password-reset";
import { clearSessionCookie, json } from "../_lib";
import { passwordResetStore } from "../_password-reset-store";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const result = await completePasswordReset(
      {
        token: (body as any).token,
        newPassword: (body as any).newPassword,
      },
      passwordResetStore,
    );
    if (!result.ok) return json(result, result.status);

    return json(
      {
        ok: true,
        recoveryCode: result.recoveryCode,
        message: "Password changed. Your old recovery code and signed-in sessions were replaced.",
      },
      200,
      { "set-cookie": clearSessionCookie() },
    );
  } catch (error) {
    console.error("reset password error", error);
    return json({ ok: false, error: "Could not reset the password. Please try again." }, 500);
  }
}
