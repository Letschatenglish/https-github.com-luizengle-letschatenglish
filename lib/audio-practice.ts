export const LISTENING_SLUG = "listening-real-world";
export const PRONUNCIATION_SLUG = "pronunciation-confidence";

export const LISTENING_ITEMS = [
  { id: "listen-reschedule", speech: "Could we move the meeting to Thursday afternoon?", prompt: "What does the speaker want to do?", options: ["Cancel the meeting", "Move the meeting", "Shorten the meeting", "Invite another person"], correct: 1, explanation: "“Move the meeting” means reschedule it for a different time." },
  { id: "listen-deadline", speech: "I should have the final report ready by the end of the day.", prompt: "When will the report probably be ready?", options: ["By the end of today", "Tomorrow morning", "At the end of the week", "Next month"], correct: 0, explanation: "“By the end of the day” means before today finishes." },
  { id: "listen-clarify", speech: "Sorry, I didn't quite catch the last part. Could you say it again?", prompt: "Why does the speaker ask for repetition?", options: ["The call ended", "The speaker disagrees", "The speaker did not hear or understand everything", "The speaker wants to leave"], correct: 2, explanation: "“I didn’t quite catch…” is a polite way to say you did not hear or understand something." },
  { id: "listen-small-talk", speech: "How has your week been so far?", prompt: "What kind of question is this?", options: ["A friendly conversation opener", "A formal complaint", "A deadline reminder", "A technical instruction"], correct: 0, explanation: "This is a friendly, open-ended small-talk question." },
  { id: "listen-action", speech: "Let's follow up with the client after they review the proposal.", prompt: "What should happen after the client reviews the proposal?", options: ["Delete the proposal", "Contact the client again", "Change the client", "End the project"], correct: 1, explanation: "To “follow up” means to contact or check with someone again." },
] as const;

const PRONUNCIATION_GROUPS = [
  {
    id: "clarify",
    frames: ["Could you clarify the {item}?", "Would you explain the {item} again?", "Can we review the {item} together?", "I want to confirm the {item}.", "Let me check that I understood the {item}."],
    items: ["last point", "delivery date", "payment terms", "next step", "main concern", "final requirement"],
    focus: "Keep the grammar words light and stress the important noun phrase.",
    tip: "Connect the words smoothly, but make the final content words clear.",
  },
  {
    id: "meeting",
    frames: ["Let's discuss the {item}.", "We need to review the {item}.", "Could we start with the {item}?", "I'd like to revisit the {item}.", "When should we finalize the {item}?"],
    items: ["project timeline", "weekly priorities", "client feedback", "budget proposal", "training plan", "launch strategy"],
    focus: "Stress the action verb and the key meeting topic.",
    tip: "Use a small pause before the final topic so the main message stands out.",
  },
  {
    id: "schedule",
    frames: ["Are you available {item}?", "Could we meet {item}?", "Let's schedule the call for {item}.", "Would {item} work for you?", "I can make time {item}."],
    items: ["Monday morning", "Tuesday afternoon", "Wednesday morning", "Thursday afternoon", "Friday morning", "Saturday afternoon"],
    focus: "Stress the day and time; keep helper words short.",
    tip: "Say the day as one clear beat and let your voice fall at the end of a statement.",
  },
  {
    id: "service",
    frames: ["I have a question about my {item}.", "Could you check the {item} for me?", "There seems to be a problem with the {item}.", "I'd like to update the {item}.", "When will the {item} be ready?"],
    items: ["order", "reservation", "account", "delivery", "invoice", "subscription"],
    focus: "Emphasize the service item and the word that explains your purpose.",
    tip: "Use polite rhythm: begin lightly, then make the important request words stronger.",
  },
  {
    id: "workplace",
    frames: ["Please remember to {item}.", "Could you help me {item}?", "I need to {item} before lunch.", "Let's {item} this afternoon.", "Did you have time to {item}?"],
    items: ["send the report", "update the spreadsheet", "call the supplier", "check the figures", "contact the manager", "prepare the slides"],
    focus: "Stress the main action and the object receiving that action.",
    tip: "Link “to” to the following verb instead of giving it a separate heavy beat.",
  },
  {
    id: "directions",
    frames: ["How do I get to the {item}?", "Is the {item} within walking distance?", "Could you show me where the {item} is?", "What is the fastest way to the {item}?", "I'll meet you outside the {item}."],
    items: ["train station", "airport terminal", "hotel lobby", "conference center", "downtown office", "main entrance"],
    focus: "Stress the destination and the word that expresses direction or distance.",
    tip: "Keep “to the” quick and connect it directly to the destination.",
  },
  {
    id: "conversation",
    frames: ["How was your {item}?", "Tell me more about your {item}.", "What did you enjoy about your {item}?", "Was everything ready for your {item}?", "I hope your {item} went well."],
    items: ["weekend", "first day at work", "recent trip", "English class", "team meeting", "presentation"],
    focus: "Use friendly intonation and stress the event you are asking about.",
    tip: "Let yes-or-no questions rise slightly; let open questions fall naturally at the end.",
  },
  {
    id: "problem",
    frames: ["We need to fix the {item}.", "Have you noticed the {item}?", "What caused the {item}?", "Let's find a solution to the {item}.", "Who can help us with the {item}?"],
    items: ["internet connection", "missing document", "late shipment", "incorrect total", "software update", "schedule conflict"],
    focus: "Stress the problem word and the verb that shows what must happen.",
    tip: "Keep consonants at the ends of words clear, especially before a short pause.",
  },
  {
    id: "presentation",
    frames: ["Let me summarize the {item}.", "I'd like to highlight the {item}.", "The next slide shows the {item}.", "Could we discuss the {item}?", "I'll finish by reviewing the {item}."],
    items: ["latest results", "final recommendations", "key findings", "next steps", "main risks", "expected benefits"],
    focus: "Give the presentation verb a clear beat and emphasize the final topic.",
    tip: "Pause briefly between idea groups so listeners can follow your message.",
  },
  {
    id: "everyday",
    frames: ["I need to pick up the {item}.", "Did you remember the {item}?", "Could you bring the {item}?", "Where did you put the {item}?", "Let's get the {item} after work."],
    items: ["coffee", "groceries", "dinner", "tickets", "medicine", "package"],
    focus: "Stress the everyday item and the main action word.",
    tip: "Reduce small words such as “the” and “to” so the sentence sounds natural.",
  },
] as const;

const LIGHT_WORDS = new Set(["a", "an", "and", "are", "be", "can", "did", "do", "for", "have", "how", "i", "is", "it", "me", "my", "of", "the", "to", "we", "what", "when", "where", "who", "will", "with", "you", "your"]);

function stressGuide(phrase: string) {
  return phrase.split(/(\s+)/).map((token) => {
    const plain = token.toLowerCase().replace(/[^a-z]/g, "");
    return plain.length > 3 && !LIGHT_WORDS.has(plain) ? token.toUpperCase() : token.toLowerCase();
  }).join("");
}

export const PRONUNCIATION_PROMPTS = PRONUNCIATION_GROUPS.flatMap((group) =>
  group.frames.flatMap((frame, frameIndex) => group.items.map((item, itemIndex) => {
    const phrase = frame.replace("{item}", item);
    return {
      id: `pron-${group.id}-${frameIndex + 1}-${itemIndex + 1}`,
      phrase,
      guide: stressGuide(phrase),
      focus: group.focus,
      tip: group.tip,
    };
  })),
);

export function selectPronunciationPrompts<T extends { id: string }>(pool: readonly T[], previousIds: readonly string[], count = 5) {
  const validIds = new Set(pool.map((item) => item.id));
  let history = previousIds.filter((id) => validIds.has(id));
  const used = new Set(history);
  const shuffle = (items: readonly T[]) => [...items].sort(() => Math.random() - 0.5);
  const fresh = shuffle(pool.filter((item) => !used.has(item.id)));
  let selected = fresh.slice(0, count);

  if (selected.length < count) {
    const selectedIds = new Set(selected.map((item) => item.id));
    const refill = shuffle(pool.filter((item) => !selectedIds.has(item.id))).slice(0, count - selected.length);
    selected = [...selected, ...refill];
    history = selected.map((item) => item.id);
  } else {
    history = [...history, ...selected.map((item) => item.id)];
  }

  return { selected, history, remaining: Math.max(0, pool.length - history.length) };
}
