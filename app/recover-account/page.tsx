import type { Metadata } from "next";
import AuthPanel from "../account/AuthPanel";
import { PageBackButton } from "../page-back-button";

export const metadata: Metadata = {
  title: "Recover Student Account | Let's Chat English",
  description:
    "Create a short-lived password reset link using a recovery code. No email required.",
};

export default function RecoverAccountPage() {
  return (
    <>
      <PageBackButton label="Previous page" />
      <AuthPanel mode="recover" />
    </>
  );
}
