import type { Metadata } from "next";
import AuthPanel from "../account/AuthPanel";

export const metadata: Metadata = {
  title: "Recover Student Account | Let's Chat English",
  description:
    "Reset a student account password using a recovery code. No email required.",
};

export default function RecoverAccountPage() {
  return <AuthPanel mode="recover" />;
}
