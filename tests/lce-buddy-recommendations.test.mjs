import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import {
  LCE_BUDDY_ACTIVITY_CATALOG,
  recommendBuddyActivities,
} from "../lib/lce-buddy-recommendations.ts";

test("LCE Buddy matches a stated learning need instead of choosing randomly", () => {
  const first = recommendBuddyActivities("I have trouble understanding people when they speak fast.", { audience: "adult" });
  const second = recommendBuddyActivities("I have trouble understanding people when they speak fast.", { audience: "adult" });

  assert.equal(first[0].id, "real-life-phone-calls");
  assert.deepEqual(first, second);
});

test("LCE Buddy matches English and Portuguese topic language", () => {
  assert.equal(
    recommendBuddyActivities("I want to practice phrasal verbs.", { audience: "teen" })[0].id,
    "american-phrasal-verbs",
  );
  assert.equal(
    recommendBuddyActivities("Preciso praticar para uma entrevista de emprego.", { audience: "adult" })[0].id,
    "job-interview",
  );
});

test("LCE Buddy filters activities by learner audience", () => {
  const kids = recommendBuddyActivities("I want a conversation game.", { audience: "kids" });
  const adultMedical = recommendBuddyActivities("I need medical English for patient interviews.", { audience: "adult" });

  assert.ok(kids.every((item) => item.audiences.includes("kids")));
  assert.equal(kids[0].id, "kids-adventure");
  assert.equal(adultMedical[0].id, "medical-english");
  assert.ok(adultMedical.every((item) => item.id !== "kids-adventure" && item.id !== "teen-zone"));
});

test("LCE Buddy prefers unfinished and weak-area activities", () => {
  const unfinished = recommendBuddyActivities("I want conversation practice.", {
    audience: "adult",
    progress: {
      "confident-conversation": { attempts: 2, best: 5, completed: true },
      "first-conversations-a0-a1": { attempts: 0, completed: false },
    },
  });
  assert.equal(unfinished[0].id, "first-conversations-a0-a1");

  const weak = recommendBuddyActivities("I want vocabulary practice.", {
    audience: "adult",
    progress: {
      "everyday-vocabulary-a0-a2": { attempts: 3, best: 3, openMistakes: 2, completed: true },
      "american-phrasal-verbs": { attempts: 0, completed: false },
    },
  });
  assert.equal(weak[0].id, "everyday-vocabulary-a0-a2");
});

test("every catalog recommendation has a direct internal Start link", async () => {
  assert.ok(LCE_BUDDY_ACTIVITY_CATALOG.length >= 15);
  for (const activity of LCE_BUDDY_ACTIVITY_CATALOG) {
    assert.match(activity.href, /^\/(?:activities|exercises|pronunciation-practice)/);
    assert.ok(!activity.href.includes("#"), `${activity.title} should link directly to its activity`);
    assert.ok(activity.title.length > 0);
    assert.ok(activity.reason.length > 0);

    if (activity.href.startsWith("/activities/")) {
      await access(new URL(`../public${activity.href}`, import.meta.url));
    }
  }

  const exerciseSource = await readFile(new URL("../lib/daily-challenge.ts", import.meta.url), "utf8");
  assert.match(exerciseSource, /slug: "confident-conversation"/);
  assert.match(exerciseSource, /slug: "grammar-foundations"/);
  assert.match(exerciseSource, /slug: "business-meetings"/);
  await access(new URL("../public/exercises/grammar-lab/index.html", import.meta.url));
  await access(new URL("../app/pronunciation-practice/page.tsx", import.meta.url));
});

test("signed-in Academy progress accepts the Kids learner path", async () => {
  const route = await readFile(new URL("../app/api/academy-progress/route.ts", import.meta.url), "utf8");
  assert.match(route, /new Set\(\["kids", "teen", "adult"\]\)/);
});
