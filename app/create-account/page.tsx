import type { Metadata } from "next";
import AuthPanel from "../account/AuthPanel";

export const metadata: Metadata = {
  title: "Create Student Account | Let's Chat English",
  description:
    "Create a privacy-first nickname account used only to save learning progress.",
};

export default function CreateAccountPage() {
  return <AuthPanel mode="register" />;
}
