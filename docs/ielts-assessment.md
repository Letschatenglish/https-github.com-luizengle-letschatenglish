# IELTS automated practice assessment

Local implementation; not deployed. The previous self-rating selectors are replaced with an explicit **Assess my response** action. Estimates are for the submitted task/response, not an official result or a complete Speaking interview.

## Configuration and real-provider verification

Set `IELTS_GEMINI_API_KEY` as a server-side Cloudflare secret before the isolated release. For local development, place it in the server's local environment configuration, never in public JavaScript or source control. The optional `IELTS_GEMINI_MODEL` setting overrides the default `gemini-3.8-flash`. Do not paste credentials into a conversation or logs. Existing Deepgram configuration is unchanged.

The endpoint is `POST /api/ielts-assessment`. It accepts JSON containing a known productive `lessonId`, `text` (maximum 16,000 characters), and optional Speaking `audio: {mimeType, data}` with base64 bytes. Lesson instructions and table data come from the server-side lesson bank, not the request. The page converts captured browser audio to 16 kHz mono PCM WAV; assessments support up to five minutes / 10 MB. Longer recordings remain downloadable. Recording itself is not capped.

Without the key, substantive answers receive a clear 503 message and no fabricated score. Empty-answer handling and the public Writing rule for 1–20-word answers are deterministic and do not need the model. Browser tests use a simulated provider and synthetic microphone input: they verify wiring, not grading accuracy.

Before any release, configure the key and verify the actual endpoint using original Task 1/Task 2 answers and actual speech recordings. Include a clear recording, accented but intelligible speech, silence, noisy audio, very short speech, and typed-only Speaking. Check that audio evidence and timestamps agree with playback. Compare representative responses against qualified examiner ratings before claiming calibration or scoring accuracy. Test physical iPad/Safari recording and audio conversion. A missing key is not a reason to deploy unverified scoring.

## Scoring rules

- Speaking: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation. Four equally weighted whole-number criterion estimates; nearest half-band display of their mean.
- Text-only Speaking: provisional lexical/grammar feedback; delivery and pronunciation remain unassessed, with no complete band. Submitted audio is the answer even if typed notes differ. Failed audio never silently falls back to notes.
- Tiny Speaking fragments (three words or fewer) are withheld as an application evidence safeguard, not presented as an official IELTS cutoff. The model also assesses evidence sufficiency for longer fragments.
- Writing Task 1: Task Achievement against the actual table, including overview and comparisons. Task 2: Task Response against its essay question. Both include Coherence and Cohesion, Lexical Resource, and Grammatical Range and Accuracy.
- Nonempty Writing responses up to 20 words receive criterion estimates of 1, following the public descriptors. Blank input is not scored. Longer underlength answers receive evidence-based assessment and a length notice, without invented automatic word deductions.
- Writing task estimates use equal criterion weights. Paired tasks w1/w5, w2/w6, w3/w7, w4/w8 can show a combined practice estimate: `(unrounded Task 1 average + 2 × unrounded Task 2 average) / 3`, rounded once. Pairs are practice groupings, not official mock tests.
- Criterion values, mapping, evidence, and provider completion are validated server-side. Invalid or incomplete responses fail closed. The server computes totals, never trusts a model-supplied total. Partial criteria never produce a complete band.
- Nearest-half rounding for practice displays is an explicit product convention. IELTS's public .25/.75 examples describe overall test results; this app does not claim access to unpublished examiner rounding procedures.

The rubric uses concise original summaries of public criteria and bands; it is not a reproduction of the full descriptor tables. AI grading remains uncalibrated against certified examiners.

## Preservation and data handling

Reading/Listening content, marking and audio are unchanged. Hidden-first Listening transcripts, assisted mode, local drafts/history, timers, optional dictation, playback/download, navigation, shared vocabulary, and theme remain. Old self-reviews remain labelled legacy and are never converted to bands. New feedback persists with the attempt. Editing, rerecording, retrying or navigating cancels/discards stale assessment results.

The UI discloses Google Gemini processing before submission. Requests are stateless (`store:false`); answers/audio are not logged or persisted by this endpoint. Provider processing remains subject to Google's service terms. Audio itself remains page-local and is not stored in browser history; the resulting feedback and assessed transcript are stored locally and included in Download my work. No credentials reach the browser.

Request/response size limits, provider timeout, same-origin browser checks, safe text rendering and strict result validation protect the new flow. Summary controls opt out of vocabulary lookup so clicks open their disclosures while feedback text retains vocabulary tools.

## Sources verified 7 September 2026

- [IELTS public scoring structure](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail)
- [IELTS Writing descriptors, updated May 2023](https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf)
- [IELTS Speaking descriptors](https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf)
- [Gemini audio understanding](https://ai.google.dev/gemini-api/docs/audio)
- [Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output)
- [Gemini Interactions API reference](https://ai.google.dev/api/interactions-api-v1)
- [Gemini storage controls](https://ai.google.dev/gemini-api/docs/interactions-overview)

## Verification commands

`npm test` runs the production build and full repository test suite.

`PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node scripts/test-ielts-browser.mjs` runs learner-flow checks in Chrome. Set `IELTS_SCREENSHOTS` to a local output folder for screenshots. `node --test tests/ielts-assessment.test.mjs` runs focused assessment regressions.

Repository-wide `tsc --noEmit --incremental false` currently includes many old backups/staged copies and reports errors outside this change. It is not a passing project gate. The production build is a separate check.
