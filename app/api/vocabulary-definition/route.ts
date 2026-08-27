import { env } from "cloudflare:workers";
function clean(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^[^a-z'-]+|[^a-z'-]+$/g, "");
}

function plainText(value: string) {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function shorten(value: string) {
  let text = plainText(value);

  const semicolon = text.indexOf(";");
  if (semicolon > 25 && semicolon < 170) {
    text = text.slice(0, semicolon);
  }

  if (text.length > 190) {
    const period = text.indexOf(".", 50);
    if (period > 0 && period < 190) {
      text = text.slice(0, period + 1);
    } else {
      text = text.slice(0, 187) + "...";
    }
  }

  return text;
}


const LEARNER_MEANINGS: Record<string, {
  meaning: string;
  phonics?: string;
  partOfSpeech?: string;
}> = {
  practice: {
    meaning: "Repeated activity that helps you improve a skill.",
    phonics: "PRAK-tis",
    partOfSpeech: "Noun"
  },

  meaning: {
    meaning: "What a word, phrase, sentence, or action expresses.",
    phonics: "MEE-ning",
    partOfSpeech: "Noun"
  },
  mean: {
    meaning: "To express, represent, or intend something.",
    phonics: "MEEN",
    partOfSpeech: "Verb"
  },
  build: {
    meaning: "To make, create, or develop something.",
    phonics: "BILD",
    partOfSpeech: "Verb"
  },
  homework: {
    meaning: "School work a teacher gives you to do outside class.",
    phonics: "HOHM-wurk",
    partOfSpeech: "Noun"
  },
  housework: {
    meaning: "Work such as cleaning, washing, and tidying a home.",
    phonics: "HOWS-wurk",
    partOfSpeech: "Noun"
  },
  warmer: {
    meaning: "Having a higher temperature; less cold.",
    phonics: "WAWR-mur",
    partOfSpeech: "Adjective"
  },
  warm: {
    meaning: "Having a comfortable or fairly high temperature.",
    phonics: "WAWRM",
    partOfSpeech: "Adjective"
  },
  growing: {
    meaning: "Increasing or becoming greater.",
    phonics: "GROH-ing",
    partOfSpeech: "Verb"
  },
  slowly: {
    meaning: "At a slow pace; not quickly.",
    phonics: "SLOH-lee",
    partOfSpeech: "Adverb"
  },
  urban: {
    meaning: "Related to a city or city life.",
    phonics: "UR-buhn",
    partOfSpeech: "Adjective"
  },
  rural: {
    meaning: "Related to the countryside or areas outside cities.",
    phonics: "ROOR-uhl",
    partOfSpeech: "Adjective"
  },
  sunlight: {
    meaning: "Light that comes from the sun.",
    phonics: "SUN-light",
    partOfSpeech: "Noun"
  }
};

function preferredPartOfSpeech(word: string, context: string) {
  const w = word.toLowerCase();
  const c = context.toLowerCase();
  const i = c.indexOf(w);

  if (w.endsWith("ly")) return "adverb";

  if (i >= 0) {
    const before = c.slice(0, i);
    const after = c.slice(i + w.length);

    if (/\b(a|an|the|this|that|my|your|his|her|our|their)\s+$/.test(before)) {
      return "noun";
    }

    if (/\b(to|can|could|will|would|should|must|may|might)\s+$/.test(before)) {
      return "verb";
    }

    if (
      i === 0 &&
      /^(build|learn|practice|review|choose|answer|find|save|open|create|use|read|write|speak|listen|complete|select|start|improve)\b/.test(c)
    ) {
      return "verb";
    }

    if (/^\s+(confidence|skills|knowledge|vocabulary|experience|ability)\b/.test(after)) {
      return "verb";
    }
  }

  return "";
}

function baseForms(word: string) {
  const forms = [word];

  if (word.endsWith("ies") && word.length > 4) {
    forms.push(word.slice(0, -3) + "y");
  }

  if (word.endsWith("ly") && word.length > 4) {
    forms.push(word.slice(0, -2));
  }

  if (word.endsWith("ing") && word.length > 5) {
    forms.push(word.slice(0, -3));

    const base = word.slice(0, -3);
    if (
      base.length > 2 &&
      base[base.length - 1] === base[base.length - 2]
    ) {
      forms.push(base.slice(0, -1));
    }
  }

  if (word.endsWith("ed") && word.length > 4) {
    forms.push(word.slice(0, -2));
    forms.push(word.slice(0, -1));
  }

  if (word.endsWith("er") && word.length > 4) {
    forms.push(word.slice(0, -2));
  }

  if (word.endsWith("est") && word.length > 5) {
    forms.push(word.slice(0, -3));
  }

  if (word.endsWith("es") && word.length > 4) {
    forms.push(word.slice(0, -2));
  }

  if (
    word.endsWith("s") &&
    !word.endsWith("ss") &&
    word.length > 3
  ) {
    forms.push(word.slice(0, -1));
  }

  return [...new Set(forms.filter(Boolean))];
}


function isGrammarDefinition(value: string) {
  const text = value.toLowerCase().trim();

  return (
    text.includes("present participle") ||
    text.includes("past participle") ||
    text.includes("simple past") ||
    text.startsWith("plural of ") ||
    text.startsWith("comparative of ") ||
    text.startsWith("superlative of ") ||
    text.startsWith("third-person singular")
  );
}

function contextualFormMeaning(original: string, base: string, meaning: string) {
  const cleanMeaning = meaning.trim();

  if (original.endsWith("ly")) {
    if (base === "slow") return "At a slow pace; not quickly.";
    return cleanMeaning;
  }

  if (original.endsWith("ing")) {
    if (base === "grow") {
      return "Increasing or becoming greater.";
    }

    if (base === "increase") {
      return "Becoming greater in amount, size, or intensity.";
    }

    if (/^to become /i.test(cleanMeaning)) {
      return cleanMeaning
        .replace(/^to become /i, "Becoming ")
        .replace(/\.$/, "") + ".";
    }

    if (/^to /i.test(cleanMeaning)) {
      return cleanMeaning.replace(/^to /i, "") + (/[.!?]$/.test(cleanMeaning) ? "" : ".");
    }
  }

  return cleanMeaning;
}


type MerriamResult = {
  meaning: string;
  partOfSpeech: string;
};

function cleanMerriamText(value: unknown) {
  if (typeof value !== "string") return "";

  return value
    .replace(/\{bc\}/g, "")
    .replace(/\{\/?(?:it|wi|b|sc|inf|sup)\}/g, "")
    .replace(/\{sx\|([^|}]+)(?:\|[^}]*)*\}/g, "$1")
    .replace(/\{(?:a_link|d_link|i_link|et_link|mat)\|([^|}]+)(?:\|[^}]*)*\}/g, "$1")
    .replace(/\{[^}]+\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function merriamDefinitions(entry: any) {
  const definitions: string[] = [];

  function walk(value: any) {
    if (!value) return;

    if (Array.isArray(value)) {
      if (
        value.length >= 2 &&
        value[0] === "text" &&
        typeof value[1] === "string"
      ) {
        const cleaned = cleanMerriamText(value[1]);

        if (cleaned && cleaned.length >= 3) {
          definitions.push(cleaned);
        }

        return;
      }

      for (const item of value) walk(item);
      return;
    }

    if (typeof value === "object") {
      for (const child of Object.values(value)) {
        walk(child);
      }
    }
  }

  walk(entry?.def);

  return [...new Set(definitions)];
}

function scoreMerriamDefinition(
  definition: string,
  partOfSpeech: string,
  preferredPOS: string
) {
  let score = 0;

  const words = definition.split(/\s+/).length;

  // Short, clear meanings are better for ESL students.
  if (words <= 12) score += 5;
  else if (words <= 20) score += 3;
  else if (words > 35) score -= 4;

  if (
    preferredPOS &&
    partOfSpeech.toLowerCase().includes(preferredPOS.toLowerCase())
  ) {
    score += 12;
  }

  // Avoid dictionary definitions that merely send the student elsewhere.
  if (/^(see|compare|variant of|chiefly|archaic|obsolete)\b/i.test(definition)) {
    score -= 15;
  }

  return score;
}

async function merriamDictionary(
  word: string,
  preferredPOS: string,
  reference: "sd3" | "sd2",
  key: string
): Promise<MerriamResult | null> {
  if (!key) return null;

  try {
    const url =
      `https://www.dictionaryapi.com/api/v3/references/${reference}/json/` +
      `${encodeURIComponent(word)}?key=${encodeURIComponent(key)}`;

    const response = await fetch(url, {
      headers: {
        "Accept": "application/json"
      },
      signal: AbortSignal.timeout(2500)
    });

    if (!response.ok) return null;

    const data = await response.json<any[]>();

    if (!Array.isArray(data) || !data.length) return null;

    // A string array means Merriam-Webster returned spelling suggestions.
    if (typeof data[0] === "string") return null;

    const candidates: Array<{
      meaning: string;
      partOfSpeech: string;
      score: number;
    }> = [];

    for (const entry of data) {
      const partOfSpeech =
        typeof entry?.fl === "string"
          ? entry.fl
          : "";

      const definitions = merriamDefinitions(entry);

      for (const definition of definitions) {
        candidates.push({
          meaning: definition,
          partOfSpeech,
          score: scoreMerriamDefinition(
            definition,
            partOfSpeech,
            preferredPOS
          )
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);

    if (!candidates.length) return null;

    return {
      meaning: candidates[0].meaning,
      partOfSpeech: candidates[0].partOfSpeech
    };
  } catch {
    return null;
  }
}

async function merriamWebster(
  word: string,
  preferredPOS: string
): Promise<MerriamResult | null> {
  const secrets =
    env as unknown as Record<string, string | undefined>;

  const intermediateKey =
    secrets.MERRIAM_WEBSTER_INTERMEDIATE_KEY || "";

  const elementaryKey =
    secrets.MERRIAM_WEBSTER_ELEMENTARY_KEY || "";

  // Intermediate first because it gives us broader vocabulary.
  const intermediate = await merriamDictionary(
    word,
    preferredPOS,
    "sd3",
    intermediateKey
  );

  if (intermediate) return intermediate;

  // Elementary is an excellent simple-language fallback.
  return await merriamDictionary(
    word,
    preferredPOS,
    "sd2",
    elementaryKey
  );
}


async function freeDictionary(word: string) {
  try {
    const response = await fetch(
      "https://api.dictionaryapi.dev/api/v2/entries/en/" +
        encodeURIComponent(word),
      { signal: AbortSignal.timeout(2200) }
    );

    if (!response.ok) return null;

    const data = await response.json() as any[];

    let bestDefinition = "";
    let partOfSpeech = "";
    let phonetic = "";

    for (const entry of data || []) {
      if (!phonetic && entry?.phonetic) {
        phonetic = String(entry.phonetic);
      }

      for (const p of entry?.phonetics || []) {
        if (!phonetic && p?.text) {
          phonetic = String(p.text);
        }
      }

      for (const meaning of entry?.meanings || []) {
        for (const definition of meaning?.definitions || []) {
          if (!definition?.definition) continue;

          const text = shorten(String(definition.definition));

          if (isGrammarDefinition(text)) continue;

          if (
            !bestDefinition ||
            text.length < bestDefinition.length
          ) {
            bestDefinition = text;
            partOfSpeech = String(meaning.partOfSpeech || "");
          }
        }
      }
    }

    if (!bestDefinition) return null;

    return {
      word,
      meaning: bestDefinition,
      phonetic,
      partOfSpeech
    };
  } catch {
    return null;
  }
}

async function wiktionary(word: string) {
  try {
    const response = await fetch(
      "https://en.wiktionary.org/api/rest_v1/page/definition/" +
        encodeURIComponent(word),
      {
        headers: {
          Accept: "application/json",
          "User-Agent": "LetsChatEnglish/1.0"
        },
        signal: AbortSignal.timeout(2200)
      }
    );

    if (!response.ok) return null;

    const data = await response.json() as Record<string, any[]>;

    const english =
      data.en ||
      Object.values(data).flat().filter(
        (item: any) =>
          String(item?.language || "").toLowerCase() === "english"
      );

    if (!Array.isArray(english)) return null;

    for (const entry of english) {
      for (const item of entry?.definitions || []) {
        if (!item?.definition) continue;

        const meaning = shorten(String(item.definition));

        if (meaning && !isGrammarDefinition(meaning)) {
          return {
            word,
            meaning,
            phonetic: "",
            partOfSpeech: String(entry?.partOfSpeech || "")
          };
        }
      }
    }

    return null;
  } catch {
    return null;
  }
}

function friendlyFallback(original: string, base: string) {
  if (original.endsWith("ly") && base !== original) {
    return `In a ${base} way.`;
  }

  return "";
}



function arpabetToEasyPhonics(value: string) {
  if (!value) return "";

  const phones = value.trim().split(/\s+/);

  const vowels: Record<string, string> = {
    AA:"ah", AE:"a", AH:"uh", AO:"aw",
    AW:"ow", AY:"eye", EH:"eh", ER:"ur",
    EY:"ay", IH:"ih", IY:"ee", OW:"oh",
    OY:"oy", UH:"oor", UW:"oo"
  };

  const consonants: Record<string, string> = {
    B:"b", CH:"ch", D:"d", DH:"th", F:"f",
    G:"g", HH:"h", JH:"j", K:"k", L:"l",
    M:"m", N:"n", NG:"ng", P:"p", R:"r",
    S:"s", SH:"sh", T:"t", TH:"th", V:"v",
    W:"w", Y:"y", Z:"z", ZH:"zh"
  };

  type Phone = {
    base: string;
    stress: string;
    sound: string;
    vowel: boolean;
  };

  const parsed: Phone[] = phones.map(raw => {
    const match = raw.match(/^([A-Z]+)([012])?$/);
    const base = match?.[1] || raw;
    const stress = match?.[2] || "";
    const vowel = Object.prototype.hasOwnProperty.call(vowels, base);

    return {
      base,
      stress,
      vowel,
      sound: vowel ? vowels[base] : (consonants[base] || base.toLowerCase())
    };
  });

  const vowelIndexes = parsed
    .map((p, i) => p.vowel ? i : -1)
    .filter(i => i >= 0);

  if (!vowelIndexes.length) {
    return parsed.map(p => p.sound).join("");
  }

  const syllables: Phone[][] = [];
  let start = 0;

  for (let v = 0; v < vowelIndexes.length; v++) {
    const currentVowel = vowelIndexes[v];
    const nextVowel = vowelIndexes[v + 1];

    if (nextVowel === undefined) {
      syllables.push(parsed.slice(start));
      break;
    }

    const between = nextVowel - currentVowel - 1;

    let split;

    if (between <= 0) {
      split = nextVowel;
    } else if (between === 1) {
      const consonant = parsed[currentVowel + 1]?.base;

      // Common English endings such as city, growing, slowly.
      const keepWithFirst = new Set([
        "T","D","K","G","P","B","M","N","NG","S","Z","F","V"
      ]);

      split = keepWithFirst.has(consonant)
        ? nextVowel
        : currentVowel + 1;
    } else {
      // Split a consonant cluster between syllables.
      split = nextVowel - 1;
    }

    syllables.push(parsed.slice(start, split));
    start = split;
  }

  let result = syllables.map(parts => {
    let text = parts.map(p => p.sound).join("");

    // Make common English sound combinations friendlier.
    text = text
      .replace(/ihng$/i, "ing")
      .replace(/uhng$/i, "ung")
      .replace(/eeng$/i, "eeng");

    const stressed = parts.some(p => p.stress === "1");

    return stressed ? text.toUpperCase() : text.toLowerCase();
  });

  return result.join("-");
}

async function pronunciationFallback(word: string) {
  try {
    const response = await fetch(
      "https://api.datamuse.com/words?sp=" +
        encodeURIComponent(word) +
        "&md=r&max=3",
      { signal: AbortSignal.timeout(1800) }
    );

    if (!response.ok) return "";

    const data = await response.json() as any[];

    const exact =
      data.find((item: any) =>
        String(item?.word || "").toLowerCase() === word.toLowerCase()
      ) || data[0];

    const tags = Array.isArray(exact?.tags) ? exact.tags : [];

    const pronunciation =
      tags.find((tag: string) => tag.startsWith("pron:")) || "";

    const raw = pronunciation.replace(/^pron:/, "").trim();
    return raw ? arpabetToEasyPhonics(raw) : "";
  } catch {
    return "";
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const original = clean(url.searchParams.get("word") || "");
  const context = clean(url.searchParams.get("context") || "", 1500);
  const preferredPOS = preferredPartOfSpeech(original, context);

  if (!original || original.length > 60) {
    return Response.json(
      {
        ok: false,
        meaning: "Select a valid English word.",
        phonetic: ""
      },
      { status: 400 }
    );
  }

  const learner = LEARNER_MEANINGS[original.toLowerCase()];

  if (learner) {
    return Response.json({
      ok: true,
      original,
      word: original,
      meaning: learner.meaning,
      phonetic: learner.phonics || "",
      phonics: learner.phonics || "",
      partOfSpeech: learner.partOfSpeech || preferredPOS || ""
    });
  }

  // Student dictionaries first.
  const merriam = await merriamWebster(
    original,
    preferredPOS
  );

  if (merriam) {
    const phonics =
      await pronunciationFallback(original);

    return Response.json({
      ok: true,
      original,
      word: original,
      meaning: merriam.meaning,
      phonetic: phonics,
      phonics,
      partOfSpeech:
        merriam.partOfSpeech ||
        preferredPOS ||
        "",
      source: "merriam-webster"
    });
  }

  const forms = baseForms(original);

  // For derived forms such as growing, slowly, warmer, tested, etc.,
  // prefer the useful base-word meaning before accepting an unrelated
  // dictionary sense for the inflected form.
  if (forms.length > 1) {
    for (const form of forms.slice(1)) {
      const baseResult =
        await freeDictionary(form) ||
        await wiktionary(form);

      if (baseResult) {
        const meaning =
          contextualFormMeaning(original, form, baseResult.meaning);

        const phonetic =
          await pronunciationFallback(original) ||
          baseResult.phonetic ||
          await pronunciationFallback(form);

        return Response.json({
          ok: true,
          original,
          word: form,
          meaning,
          phonetic,
          partOfSpeech: baseResult.partOfSpeech || "",
          baseForm: form
        });
      }
    }
  }

  // Exact form next
  const exactDictionary = await freeDictionary(original);

  if (exactDictionary) {
    return Response.json({
      ok: true,
      original,
      ...exactDictionary
    });
  }

  const exactWiktionary = await wiktionary(original);

  if (exactWiktionary) {
    return Response.json({
      ok: true,
      original,
      ...exactWiktionary
    });
  }

  // Then try base forms
  for (const form of forms.slice(1)) {
    const result =
      await freeDictionary(form) ||
      await wiktionary(form);

    if (result) {
      const fallback = friendlyFallback(original, form);

      const phonetic =
        result.phonetic ||
        await pronunciationFallback(original) ||
        await pronunciationFallback(form);

      return Response.json({
        ok: true,
        original,
        word: form,
        meaning: fallback || contextualFormMeaning(original, form, result.meaning),
        phonetic,
        partOfSpeech: result.partOfSpeech || "",
        baseForm: form
      });
    }
  }

  return Response.json({
    ok: true,
    original,
    word: original,
    meaning:
      "Meaning unavailable right now. Try another word or use the sentence below for context.",
    phonetic: "",
    partOfSpeech: ""
  });
}
