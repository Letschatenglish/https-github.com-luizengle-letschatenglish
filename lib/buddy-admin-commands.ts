export type BuddyAdminIntent =
  | { kind: "preview"; key: "activityDelayMs" | "voiceRelayRounds"; value: number }
  | { kind: "settings" }
  | { kind: "analytics"; metric: "visitorsToday" | "visitorsLast7Days" | "totalDevices" | "totalSessions" }
  | { kind: "help"; message: string };

export function parseBuddyAdminCommand(input: string): BuddyAdminIntent | null {
  const numbers: Record<string, string> = { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", twenty: "20", "five hundred": "500" };
  const text = input.toLowerCase().replace(/\b(five hundred|zero|one|two|three|four|five|six|seven|eight|nine|ten|twenty)\b/g, word => numbers[word]).trim().replace(/[.!?]+$/, "").replace(/^(?:(?:hey|okay|ok)\s+)?(?:lce\s+)?buddy[,\s]+/, "").replace(/^please\s+/, "");
  if (/\bactivity[ -]delay\b/.test(text)) {
    if (/^(?:what(?:'s| is)|show|read|tell me|check)\b/.test(text)) return { kind: "settings" };
    if (/^(?:turn (?:the )?activity[ -]delay off|(?:disable|remove) (?:the )?activity[ -]delay)$/.test(text)) return { kind: "preview", key: "activityDelayMs", value: 0 };
    const match = text.match(/^(?:set|change) (?:the )?activity[ -]delay (?:to )?(-?\d+(?:\.\d+)?)\s*(milliseconds?|ms|seconds?|secs?|s)$/);
    if (match) {
      const value = Number(match[1]) * (/^(?:milli|ms)/.test(match[2]) ? 1 : 1000);
      if (Number.isInteger(value) && value >= 0 && value <= 10000) return { kind: "preview", key: "activityDelayMs", value };
    }
    return { kind: "help", message: "Use a delay from 0 to 10 seconds, for example: Set activity delay to 500 milliseconds. Changes need Preview, then Confirm change." };
  }
  const relay = text.match(/^(?:change|set)\s+(?:the\s+)?voice\s+relay(?:\s+rounds?)?\s+(?:to\s+)?(\d+)$/);
  if (relay) return { kind: "preview", key: "voiceRelayRounds", value: Number(relay[1]) };
  if (/(?:how many|number of|count|show|analytics|what).*(?:visitors?|visits?|sessions?|devices?)/.test(text)) {
    if (/yesterday|last month|this month|last year|this year|\d{4}|\b(?:[1-689]\d*|7\d+) days\b/.test(text)) return { kind: "help", message: "Available analytics: active devices today or over the last 7 days, total known devices, and total recorded sessions." };
    if (/session/.test(text)) {
      if (/today|week|days|daily/.test(text)) return { kind: "help", message: "Daily session counts are unavailable: the tracker stores cumulative session counts per device. Ask for total recorded sessions." };
      return { kind: "analytics", metric: "totalSessions" };
    }
    return { kind: "analytics", metric: /week|7 days|seven days/.test(text) ? "visitorsLast7Days" : /total|all time|ever|device/.test(text) && !/today/.test(text) ? "totalDevices" : "visitorsToday" };
  }
  return null;
}

export function formatBuddyAdminAnalytics(metric: string, analytics: Record<string, unknown>): string {
  const value = analytics[metric];
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new Error("Analytics are unavailable.");
  switch (metric) {
    case "totalSessions": return `There are ${value} total recorded sessions across known devices. These are cumulative tracker records, not unique people.`;
    case "totalDevices": return `There are ${value} known devices in the site analytics. Devices are not unique people.`;
    case "visitorsLast7Days": return `${value} known devices were active during the last 7 calendar days, including today, in São Paulo time.`;
    default: return `${value} known devices were active today in São Paulo time. Devices are not unique people.`;
  }
}
