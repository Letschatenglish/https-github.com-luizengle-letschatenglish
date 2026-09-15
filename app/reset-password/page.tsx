import type { Metadata } from "next";
import AuthPanel from "../account/AuthPanel";
import { PageBackButton } from "../page-back-button";

export const metadata: Metadata = {
  title: "Reset Student Password | Let's Chat English",
  description: "Choose a new password using a short-lived, one-time reset link.",
};

export default function ResetPasswordPage() {
  return (
    <>
      <PageBackButton label="Previous page" />
      <AuthPanel mode="reset" />
    </>
  );
}
