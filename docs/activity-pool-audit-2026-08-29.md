# Student Activity Pool and Rotation Audit — 2026-08-29

This is a source audit of the authoritative Let’s Chat English checkout. Counts are exact where the source declares or guards a bank size; `~` means a discoverable approximation. “Session only” means a page shuffles within one run but can repeat early after restart. “Cycle” means unseen material is persisted across runs until the bank is exhausted. No deployment was performed.

## Main activity library

| Activity | Discoverable pool or variation | Repeat behavior after this update | Audit note |
|---|---:|---|---|
| 300 Irregular Verbs | 300 verbs | Session only | Large content bank; cross-session cycle would still help. |
| American Phrasal Verbs Quiz | 30 | Fixed/full run | Full 30-item practice; ordering is not the main weakness. |
| Build the Sentence A0–A2 | 30 | Session only | Adequate starter bank; add a persisted cycle later. |
| Business English Simulator | 500 | Cycle | Robust existing unseen-first rotation; left alone. |
| Conversation Roulette | 20 | **Shared cycle + mistake review** | Upgraded without changing its badge or scoring. |
| English at the Store A1–A2 | 8 scenes / 24 turns | Session only | Useful Learn/Practice/Feedback flow, but scene bank needs expansion. |
| English Detective | 15 | **Shared cycle + mistake review** | Upgraded; pool still needs expansion. |
| English Escape Room | 15 | **Shared cycle + mistake review** | Upgraded; pool still needs expansion. |
| English Idioms Challenge | 100 questions | Session only | Strong pool, but persistent cross-session history is still desirable. |
| English Word Wheel | Generative wheel | Cycle | Existing history/variation safeguards retained. |
| ESL Millionaire | 100 | Session only | Strong pool and accepted design retained; persistent no-repeat remains future work. |
| ESL Movie Challenge | Video-driven set | Session only | Content depends on its video bank; no blind rewrite. |
| Everyday Vocabulary A0–A2 | 95 words | Session only | Large study bank; 10-question quiz can repeat after restart. |
| First Conversations A0–A1 | 11 scenes / 33 turns | Session only | Good staged feedback; add persisted scene history later. |
| Grammar Speed Challenge | 20 | **Shared cycle + mistake review** | Upgraded without changing timer, badge, or win rules. |
| How to Disagree Politely | Guided scenarios | Existing history | Learning sequence and saved state retained. |
| International Trade Simulator | 24 | Existing no-repeat session | Adequate simulator bank; left alone. |
| Irregular Verbs A1–A2 | 50 verbs / 16 session items | Session only | Good bank; add cross-session cycle later. |
| IT Meeting Simulator | 24 standard + 300 Data Scientist | Existing unique session selection | Robust specialist bank; left alone. |
| Job Interview Speaking Practice | 300 | Cycle | Robust existing cycle; left alone. |
| Listen & Tap A0–A1 | 29 | Session only | Clearly repetitive across restarts; candidate for next cycle pass. |
| Logistics English Interactive | ~35 mixed items | Session only | Multiple modes use separate pools; needs mode-by-mode history rather than a blanket rewrite. |
| Make or Do? | 10 | Fixed/tiny | Needs a larger content pool before rotation work has much value. |
| Medical English Clinical History Simulator | Generated clinical pool | Existing unseen selection | Existing state and mistake saving retained. |
| Medical Terms and Meanings | 30 | Session only + saved mistakes | Already has Study → Practice → Feedback → Review; cross-session cycle remains useful. |
| My Vocabulary Flashcards | Student-owned | Not applicable | Study/review tool, not a fixed question pool. |
| Match My Vocabulary | Student-owned, 4–12 per round | Session only | Pool grows with each student’s saved vocabulary; no hard-coded expansion needed. |
| Number Speaking Lab | Generative numbers | Procedural variation | Effectively large variation; no fixed pool rewrite needed. |
| Patient History Taking | 30 guided prompts/cases | Avoids immediate case repeat | Strong guided learning structure; longer-term case history could improve it. |
| Phrasal Verb Word Search | Generated grids from phrase bank | Existing history | Existing game variation retained. |
| Picture English A0–A1 | 45 | Existing history signal | Adequate picture bank; left alone. |
| Portuguese Spirits Voice Lab | 12 | Session only | Small specialist pool; needs more sales scenarios. |
| Practice My Mistakes | Student-owned | Mistake queue | Already dedicated mistake review; not a fixed bank. |
| Reading Lab A0–C2 | 400 readings (external bank) | Cycle by level/topic | Robust existing cycle; left alone. |
| Real-Life Phone Calls | 31 scenarios | Existing history | Existing unseen behavior retained. |
| Restaurant English A1–A2 | 8 scenes / 24 turns | Session only | Good learning flow; scene bank needs expansion. |
| Speaking Arena | 15 | **Shared cycle + mistake review** | Upgraded; pool still needs expansion. |
| TOEFL Interactive Practice | 300 | Cycle | Robust full-bank cycle and last-session protection; left alone. |
| TOEFL Reading Practice | 1 passage / 10 questions | Fixed/tiny | Highest-priority content expansion: add multiple passages before randomization. |
| TOEFL Speaking Practice | 5 prompts | Fixed/tiny | Needs a substantially larger prompt bank. |
| U.S. Visa Interview Practice | 50 | Session only | Healthy bank; cross-session history is a later improvement. |
| Vocabulary Battle | 20 | **Shared cycle + mistake review** | Upgraded without changing badge or win progress. |

`index.html` is navigation, not a learning pool, and was audited only to confirm it is not incorrectly treated as a quiz.

## Built-in React Practice activities

Business Meetings, Grammar Foundations, Real-World Listening, and Pronunciation Confidence draw from the shared 700-question practice bank. They already persist shared question history, show unseen five-question sets, save mistakes, and expose progress. They were intentionally left alone.

## Beginner Starter Path

The 12 lessons — Alphabet & Spelling, Basic Questions, Everyday Words, Hello & Goodbye, I Am / You Are, Introduce Yourself, Like / Want / Need / Have, Listen & Choose, Mini Conversations, Numbers / Age / Phone, Ready for Class, and Time & Routine — are guided micro-lessons rather than random quiz banks. Their Learn → Practice → Feedback sequence is appropriate for A0 learners. They were not forced into randomized cycles; future work should expand examples inside each lesson while retaining the guided order.

## Priority content work still needed

1. TOEFL Reading Practice: expand from one passage to a multi-passage bank.
2. TOEFL Speaking Practice: expand from five prompts.
3. Make or Do?: expand beyond ten items.
4. Speaking Arena, English Detective, and English Escape Room: expand beyond 15 items each.
5. English at the Store and Restaurant English: add more than eight scenes each.
6. Portuguese Spirits Voice Lab: add more than 12 specialist scenarios.
7. Add persisted cross-session cycles to the healthy but session-only 29–100 item banks in a later targeted pass.

The coordinated update deliberately changes rotation only where the shared pattern is compatible. It does not replace specialist generators, student-owned flashcard pools, the 700-question shared Practice bank, or the large 300–500 item activities that already protect against repeats.
