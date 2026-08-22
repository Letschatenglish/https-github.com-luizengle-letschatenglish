export const LISTENING_SLUG = "listening-real-world";
export const PRONUNCIATION_SLUG = "pronunciation-confidence";

export const LISTENING_ITEMS = [
  { id: "listen-reschedule", speech: "Could we move the meeting to Thursday afternoon?", prompt: "What does the speaker want to do?", options: ["Cancel the meeting", "Move the meeting", "Shorten the meeting", "Invite another person"], correct: 1, explanation: "“Move the meeting” means reschedule it for a different time." },
  { id: "listen-deadline", speech: "I should have the final report ready by the end of the day.", prompt: "When will the report probably be ready?", options: ["By the end of today", "Tomorrow morning", "At the end of the week", "Next month"], correct: 0, explanation: "“By the end of the day” means before today finishes." },
  { id: "listen-clarify", speech: "Sorry, I didn't quite catch the last part. Could you say it again?", prompt: "Why does the speaker ask for repetition?", options: ["The call ended", "The speaker disagrees", "The speaker did not hear or understand everything", "The speaker wants to leave"], correct: 2, explanation: "“I didn’t quite catch…” is a polite way to say you did not hear or understand something." },
  { id: "listen-small-talk", speech: "How has your week been so far?", prompt: "What kind of question is this?", options: ["A friendly conversation opener", "A formal complaint", "A deadline reminder", "A technical instruction"], correct: 0, explanation: "This is a friendly, open-ended small-talk question." },
  { id: "listen-action", speech: "Let's follow up with the client after they review the proposal.", prompt: "What should happen after the client reviews the proposal?", options: ["Delete the proposal", "Contact the client again", "Change the client", "End the project"], correct: 1, explanation: "To “follow up” means to contact or check with someone again." },
] as const;

export const PRONUNCIATION_PROMPTS = [
  { id: "pron-clear", phrase: "Could you clarify that?", guide: "could you CLAR-i-fy that", focus: "Keep “could you” light and stress CLAR.", tip: "Link “could you” smoothly: it often sounds like “could-ja” in natural American English." },
  { id: "pron-deadline", phrase: "We need to meet the deadline.", guide: "we NEED to MEET the DEAD-line", focus: "Stress NEED, MEET, and DEAD.", tip: "Make the final sound in “meet” clear before moving into “the.”" },
  { id: "pron-comfortable", phrase: "Are you comfortable with this option?", guide: "are you COMF-ter-bul with this OP-tion", focus: "“Comfortable” usually has three clear beats.", tip: "Avoid pronouncing every written vowel. Try COMF-ter-bul." },
  { id: "pron-schedule", phrase: "Let's check the schedule.", guide: "let's CHECK the SKED-jool", focus: "Use the common American sound SKED-jool.", tip: "Stress CHECK and the first syllable of SCHEDULE." },
  { id: "pron-follow", phrase: "I'll follow up tomorrow.", guide: "I'll FOL-low UP to-MOR-row", focus: "Stress UP and MOR for the main message.", tip: "Connect “follow up” without a long pause between the words." },
] as const;
