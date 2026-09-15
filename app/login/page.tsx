import type { Metadata } from "next";
import AuthPanel from "../account/AuthPanel";
import { PageBackButton } from "../page-back-button";

export const metadata: Metadata = {
  title: "Student Login | Let's Chat English",
  description: "Privacy-first student login used only to save learning progress.",
};

export default function LoginPage() {
  return (
    <>
      <PageBackButton label="Previous page" />
      <AuthPanel mode="login" />
    </>
  );
}
