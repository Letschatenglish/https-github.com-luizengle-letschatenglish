"use client";

import { usePathname } from "next/navigation";
import VoiceAssistant from "./VoiceAssistant";

export default function GlobalVoiceAssistant() {
  const pathname = usePathname();
  if (pathname === "/voice-assistant") return null;
  return <VoiceAssistant />;
}
