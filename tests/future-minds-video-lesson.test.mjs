import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const activityUrl = new URL("../public/activities/future-minds-video-lesson.html", import.meta.url);

test("Future Minds keeps the six requested YouTube sources in order with exact timed ranges", async () => {
  const html = await readFile(activityUrl, "utf8");
  const clips = [...html.matchAll(/\{id:"([^"]+)",title:"[^"]+",range:"[^"]+",start:(\d+),end:(null|\d+)/g)]
    .map((match) => ({ id: match[1], start: Number(match[2]), end: match[3] === "null" ? null : Number(match[3]) }));

  assert.deepEqual(clips, [
    { id: "9tl6mGbObXc", start: 40, end: 417 },
    { id: "8TX-HhtDD2U", start: 0, end: null },
    { id: "78m32VSOMBk", start: 0, end: null },
    { id: "NQ9BEqYxLR4", start: 260, end: 350 },
    { id: "E3yARIfDJrY", start: 102, end: 220 },
    { id: "7Dlo-VB0-HI", start: 0, end: null },
  ]);

  assert.match(html, /https:\/\/www\.youtube\.com\/iframe_api/);
  assert.match(html, /host:"https:\/\/www\.youtube-nocookie\.com"/);
  assert.match(html, /player\.loadVideoById\(\{videoId:c\.id,startSeconds:c\.start\|\|0,endSeconds:c\.end\|\|undefined\}\)/);
  assert.match(html, /player\.getCurrentTime\(\)>=c\.end-\.2/);
  assert.doesNotMatch(html, /youtube-dl|yt-dlp|downloadVideo|re-upload/i);
});

test("Future Minds provides a continuous accessible learning flow", async () => {
  const html = await readFile(activityUrl, "utf8");

  assert.match(html, /Clip 1 of 6/);
  assert.match(html, /role="progressbar"/);
  assert.match(html, /Continue to questions/);
  assert.match(html, /Next clip/);
  assert.match(html, /Answer both questions to continue/);
  assert.match(html, /12 correct/);
  assert.equal((html.match(/questions:\[\{q:/g) || []).length, 6);
  assert.equal((html.match(/vocab:\[\[/g) || []).length, 6);
  assert.equal((html.match(/discussion:"/g) || []).length, 6);
  assert.match(html, /<details><summary>Reveal listening support<\/summary>/);
  assert.doesNotMatch(html, /<details\s+open/);
  assert.match(html, /lceFutureMindsVideoLessonV1/);
  assert.match(html, /vocabulary-highlighter\.js\?v=20260910-hubs-1/);
  assert.match(html, /activity-back\.js/);
  assert.match(html, /app-device-tracker\.js/);
  assert.match(html, /lets-chat-english-logo\.jpg/);
  assert.match(html, /@media\(max-width:760px\)/);
  assert.match(html, /Content note:/);
  assert.match(html, /localStorage\.getItem\("lce-theme-v1"\)/);
  assert.match(html, /html\[data-theme="dark"\]/);
  assert.match(html, /id="themeToggle"[^>]+aria-label="Turn on dark mode"[^>]+aria-pressed="false"/);
  assert.match(html, /\.topbar\{position:sticky;top:0;z-index:40/);
  assert.match(html, /\.progress-card\{position:sticky;top:72px/);
  assert.match(html, /@media\(max-width:760px\)\{[\s\S]*?\.progress-card\{top:64px\}/);
  assert.match(html, /document\.documentElement\.dataset\.theme=next/);
  assert.match(html, /localStorage\.setItem\(THEME_KEY,next\)/);
});

test("Future Minds is listed in Practice, Academy, and the Academy PWA cache", async () => {
  const practice = await readFile(new URL("../app/exercises/page.tsx", import.meta.url), "utf8");
  const academy = await readFile(new URL("../public/academy/index.html", import.meta.url), "utf8");
  const serviceWorker = await readFile(new URL("../public/academy/sw.js", import.meta.url), "utf8");

  assert.match(practice, /title: "Future Minds: Interactive Video Lesson"/);
  assert.match(practice, /href: "\/activities\/future-minds-video-lesson\.html"/);
  assert.match(practice, /title\.includes\("Future Minds"\)/);
  assert.match(academy, /title:'Future Minds Video Lesson',href:'\/activities\/future-minds-video-lesson\.html'/);
  assert.match(serviceWorker, /const CACHE = 'lce-academy-v15-hubs'/);
  assert.match(serviceWorker, /'\/activities\/future-minds-video-lesson\.html'/);
});

test("Future Minds keeps the updated teacher questions and leaves Video 3 unchanged", async () => {
  const html = await readFile(activityUrl, "utf8");

  // Video 1
  assert.match(html, /How many Optimus robots does Elon Musk say Tesla could make each year\?/);
  assert.match(html, /About 11 million/);
  assert.match(html, /Will you be able to transfer memories to Optimus\?/);

  // Video 2
  assert.match(html, /What is Neuralink\?/);
  assert.match(html, /How can Neuralink help people\?/);

  // Video 3 must remain unchanged
  assert.match(html, /What does the implant decode in real time\?/);
  assert.match(html, /How is the powered wheelchair controlled in the demonstration\?/);

  // Video 4
  assert.match(html, /Will you be able to send a raw file to another person with Neuralink\?/);
  assert.match(html, /Would you want to have a Neuralink implant\?/);

  // Demolition Man
  assert.match(html, /What year was this movie made\?/);
  assert.match(html, /Does the headgear remind you of Neuralink\?/);

  // I, Robot
  assert.match(html, /Do the robots in this movie remind you of Optimus\?/);
  assert.match(html, /When was this movie made\?/);

  // Opinion questions must not affect the comprehension score.
  assert.match(html, /opinion:true/);
  assert.match(html, /const GRADED_TOTAL=/);
  assert.match(html, /q\.opinion===true/);
  assert.match(html, /Thanks for sharing your opinion/);
});
