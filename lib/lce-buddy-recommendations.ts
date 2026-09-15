export type LearnerAudience = "kids" | "teen" | "adult";

export type ActivityProgress = {
  attempts?: number;
  best?: number;
  completed?: boolean;
  openMistakes?: number;
};

export type ActivityRecommendationContext = {
  audience?: LearnerAudience;
  progress?: Record<string, ActivityProgress>;
};

export type BuddyActivity = {
  id: string;
  title: string;
  href: string;
  audiences: readonly LearnerAudience[];
  areas: readonly string[];
  keywords: readonly string[];
  reason: string;
  progressAliases?: readonly string[];
};

const ALL_AUDIENCES = ["kids", "teen", "adult"] as const;

// This is LCE Buddy's single source of truth for activity titles, links, audience
// suitability, and learning-need matching. Add or update an activity here rather
// than adding special-case links to the voice assistant UI.
export const LCE_BUDDY_ACTIVITY_CATALOG: readonly BuddyActivity[] = [
  {
    id: "kids-adventure",
    title: "Kids English Adventure Pack",
    href: "/activities/kids-zone-pack-1/index.html",
    audiences: ["kids"],
    areas: ["conversation", "listening", "speaking", "vocabulary", "grammar"],
    keywords: ["kid", "kids", "child", "children", "game", "picture", "crianca", "criancas", "jogo"],
    reason: "A playful next step with pictures, listening, speaking, and games.",
  },
  {
    id: "teen-zone",
    title: "Teen English Zone Pack",
    href: "/activities/teen-zone-pack-1/index.html",
    audiences: ["teen"],
    areas: ["conversation", "listening", "speaking", "school", "travel"],
    keywords: ["teen", "school", "friends", "gaming", "social media", "music", "adolescente", "escola", "amigos"],
    reason: "Real-life English for school, friends, travel, and opinions.",
  },
  {
    id: "picture-english-a0-a1",
    title: "Picture English",
    href: "/activities/picture-english-a0-a1.html",
    audiences: ALL_AUDIENCES,
    areas: ["beginner", "listening", "vocabulary"],
    keywords: ["beginner", "starting english", "picture", "basic words", "iniciante", "comecando", "figura", "palavras basicas"],
    reason: "Build basic vocabulary with pictures and clear pronunciation.",
  },
  {
    id: "listen-and-tap-a0-a1",
    title: "Listen & Tap",
    href: "/activities/listen-and-tap-a0-a1.html",
    audiences: ALL_AUDIENCES,
    areas: ["beginner", "listening"],
    keywords: ["listening", "understand people", "speak fast", "hear", "audio", "escuta", "ouvindo", "entender quando falam", "falam rapido"],
    reason: "Short listening practice with replay and picture support.",
    progressAliases: ["listening"],
  },
  {
    id: "first-conversations-a0-a1",
    title: "First Conversations",
    href: "/activities/first-conversations-a0-a1.html",
    audiences: ALL_AUDIENCES,
    areas: ["beginner", "conversation", "speaking"],
    keywords: ["conversation", "speaking", "speak", "first conversation", "greeting", "introduce myself", "small talk", "conversacao", "conversa basica", "falar", "cumprimento", "me apresentar"],
    reason: "Practice short, useful everyday conversations.",
  },
  {
    id: "confident-conversation",
    title: "Confident Conversation",
    href: "/exercises/confident-conversation",
    audiences: ["teen", "adult"],
    areas: ["conversation", "speaking", "confidence"],
    keywords: ["conversation", "speak", "speaking", "fluency", "confidence", "small talk", "conversacao", "conversa", "falar", "fluencia", "confianca"],
    reason: "Practice natural phrases for clearer, more confident conversation.",
    progressAliases: ["conversation"],
  },
  {
    id: "pronunciation-practice",
    title: "Pronunciation Confidence",
    href: "/pronunciation-practice",
    audiences: ALL_AUDIENCES,
    areas: ["pronunciation", "speaking"],
    keywords: ["pronunciation", "pronounce", "accent", "sound", "say this word", "pronuncia", "pronunciar", "sotaque", "som"],
    reason: "Hear a model, record yourself, and build clearer pronunciation.",
  },
  {
    id: "real-life-phone-calls",
    title: "Real-Life Phone Calls",
    href: "/activities/real-life-phone-calls.html",
    audiences: ["teen", "adult"],
    areas: ["listening", "conversation", "speaking", "phone"],
    keywords: ["phone", "phone call", "telephone", "call someone", "listening", "speak fast", "telefone", "ligacao", "ligar", "escuta", "falam rapido"],
    reason: "Train your ear with realistic calls, replay, and useful responses.",
  },
  {
    id: "grammar-foundations",
    title: "Grammar Foundations",
    href: "/exercises/grammar-foundations",
    audiences: ["teen", "adult"],
    areas: ["grammar"],
    keywords: ["grammar", "tense", "verb tense", "sentence correct", "gramatica", "tempo verbal", "frase correta"],
    reason: "Strengthen useful grammar patterns with immediate feedback.",
    progressAliases: ["grammar"],
  },
  {
    id: "grammar-lab",
    title: "Grammar Lab",
    href: "/exercises/grammar-lab/",
    audiences: ["teen", "adult"],
    areas: ["grammar"],
    keywords: ["conditional", "present perfect", "past tense", "future tense", "conditionals", "condicional", "presente perfeito", "passado", "futuro"],
    reason: "Focus on verb tenses and conditionals at your level.",
  },
  {
    id: "everyday-vocabulary-a0-a2",
    title: "Everyday Vocabulary",
    href: "/activities/everyday-vocabulary-a0-a2.html",
    audiences: ALL_AUDIENCES,
    areas: ["beginner", "vocabulary"],
    keywords: ["vocabulary", "new words", "daily words", "word meaning", "vocabulario", "palavras novas", "significado"],
    reason: "Learn useful everyday words with examples and pronunciation.",
  },
  {
    id: "american-phrasal-verbs",
    title: "American Phrasal Verbs",
    href: "/activities/american-phrasal-verbs-quiz.html",
    audiences: ["teen", "adult"],
    areas: ["vocabulary", "phrasal-verbs"],
    keywords: ["phrasal verb", "phrasal verbs", "verb phrase", "phrasal", "verbos frasais", "verbo frasal"],
    reason: "Practice useful American phrasal verbs in context.",
    progressAliases: ["american-phrasal-verbs-quiz"],
  },
  {
    id: "reading-lab-a1-c2",
    title: "Interactive Reading Lab A1–C2",
    href: "/activities/reading-lab-a1-c2.html",
    audiences: ["teen", "adult"],
    areas: ["reading", "vocabulary"],
    keywords: ["reading", "read", "comprehension", "understand texts", "leitura", "ler", "compreensao", "entender textos"],
    reason: "Choose your level and build reading comprehension and vocabulary.",
  },
  {
    id: "job-interview",
    title: "Job Interview Speaking Lab",
    href: "/activities/job-interview-speaking-practice.html",
    audiences: ["teen", "adult"],
    areas: ["business", "career", "interview", "speaking"],
    keywords: ["job interview", "interview", "new job", "career", "entrevista de emprego", "entrevista", "trabalho", "carreira"],
    reason: "Rehearse realistic interview questions and stronger answers.",
    progressAliases: ["job-interview-speaking-practice"],
  },
  {
    id: "business-meetings",
    title: "Business Meetings",
    href: "/exercises/business-meetings",
    audiences: ["teen", "adult"],
    areas: ["business", "career", "speaking"],
    keywords: ["business", "meeting", "work presentation", "work english", "office", "negocio", "reuniao", "apresentacao", "ingles para trabalho", "escritorio"],
    reason: "Practice clear, professional language for meetings and work.",
    progressAliases: ["career"],
  },
  {
    id: "toefl-speaking",
    title: "TOEFL Speaking Practice",
    href: "/activities/toefl-speaking-practice-5.html",
    audiences: ["teen", "adult"],
    areas: ["exam", "toefl", "speaking"],
    keywords: ["toefl", "english exam", "speaking exam", "test preparation", "prova de ingles", "exame", "preparar para prova"],
    reason: "Prepare and record focused TOEFL-style speaking responses.",
    progressAliases: ["toefl-speaking-practice-5"],
  },
  {
    id: "us-visa-interview",
    title: "U.S. Visa Interview Practice",
    href: "/activities/us-visa-interview-practice.html",
    audiences: ["teen", "adult"],
    areas: ["travel", "interview", "speaking"],
    keywords: ["visa", "visa interview", "visit america", "travel to usa", "visto", "entrevista do visto", "viajar para estados unidos"],
    reason: "Build confidence with realistic visitor-visa questions.",
    progressAliases: ["us-visa-interview-practice"],
  },
  {
    id: "restaurant-english-a1-a2",
    title: "Restaurant English",
    href: "/activities/restaurant-english-a1-a2.html",
    audiences: ALL_AUDIENCES,
    areas: ["travel", "conversation", "beginner"],
    keywords: ["restaurant", "order food", "menu", "check please", "restaurante", "pedir comida", "cardapio", "conta"],
    reason: "Practice ordering, menu questions, problems, and paying.",
    progressAliases: ["travel"],
  },
  {
    id: "medical-english",
    title: "Medical English: Clinical History Simulator",
    href: "/activities/medical-english-clinical-history-simulator.html",
    audiences: ["adult"],
    areas: ["medical", "healthcare", "speaking"],
    keywords: ["medical english", "doctor", "patient", "nurse", "healthcare", "history taking", "ingles medico", "medico", "paciente", "enfermagem", "saude", "anamnese"],
    reason: "Practice practical patient interviews and healthcare English.",
    progressAliases: ["medical-english-clinical-history-simulator"],
  },
] as const;

const AREA_SIGNALS: Readonly<Record<string, readonly string[]>> = {
  listening: ["listening", "understand people", "speak fast", "hear english", "escuta", "entender quando falam", "falam rapido"],
  pronunciation: ["pronunciation", "pronounce", "accent", "say this word", "pronuncia", "pronunciar", "sotaque"],
  speaking: ["conversation", "speaking", "speak english", "talk in english", "falar ingles", "conversacao", "conversa"],
  grammar: ["grammar", "tense", "conditional", "gramatica", "tempo verbal", "condicional"],
  vocabulary: ["vocabulary", "new words", "word meaning", "vocabulario", "palavras novas", "significado"],
  reading: ["reading", "comprehension", "understand texts", "leitura", "compreensao", "entender textos"],
  business: ["business", "work english", "meeting", "job interview", "career", "ingles para trabalho", "reuniao", "entrevista de emprego", "carreira"],
  travel: ["travel", "trip", "airport", "hotel", "visa", "viagem", "viajar", "aeroporto", "visto"],
  exam: ["toefl", "english exam", "test preparation", "prova de ingles", "exame"],
  medical: ["medical english", "doctor", "patient", "nurse", "healthcare", "ingles medico", "medico", "paciente", "enfermagem"],
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function includesSignal(text: string, signal: string) {
  const normalizedSignal = normalize(signal);
  if (!normalizedSignal) return false;
  return ` ${text} `.includes(` ${normalizedSignal} `);
}

function progressFor(activity: BuddyActivity, progress: Record<string, ActivityProgress>) {
  const aliases = new Set([
    activity.id,
    activity.title,
    activity.href,
    activity.href.replace(/^\/activities\//, "").replace(/\.html$/, "").replace(/\/index$/, ""),
    ...(activity.progressAliases ?? []),
  ].map(normalize));

  for (const [key, value] of Object.entries(progress)) {
    if (aliases.has(normalize(key))) return value;
  }
  return undefined;
}

export function recommendBuddyActivities(
  studentText: string,
  context: ActivityRecommendationContext = {},
  limit = 2,
) {
  const text = normalize(studentText);
  const matchedAreas = new Set(
    Object.entries(AREA_SIGNALS)
      .filter(([, signals]) => signals.some((signal) => includesSignal(text, signal)))
      .map(([area]) => area),
  );
  const progress = context.progress ?? {};

  const ranked = LCE_BUDDY_ACTIVITY_CATALOG
    .filter((activity) => !context.audience || activity.audiences.includes(context.audience))
    .map((activity, catalogIndex) => {
      const keywordMatches = activity.keywords.filter((keyword) => includesSignal(text, keyword)).length;
      const areaMatches = activity.areas.filter((area) => matchedAreas.has(area)).length;
      const saved = progressFor(activity, progress);
      const attempts = Number(saved?.attempts ?? 0);
      const openMistakes = Number(saved?.openMistakes ?? 0);
      const best = Number(saved?.best ?? 0);
      const completed = saved?.completed === true || attempts > 0;
      const weak = openMistakes > 0 || (attempts > 0 && best > 0 && best < 4);
      const audienceSpecific = context.audience && activity.audiences.length < ALL_AUDIENCES.length;
      const topicScore = keywordMatches * 8 + areaMatches * 5;
      let score = topicScore;

      if (audienceSpecific) score += 3;
      if (!completed) score += 2;
      if (weak) score += 4 + Math.min(openMistakes, 3);
      if (completed && !weak) score -= 3;

      // Deterministic, audience-appropriate defaults when the learner gives no
      // clear topic. Catalog order is intentional and never randomized.
      if (topicScore === 0) {
        if (context.audience === "kids" && activity.id === "kids-adventure") score += 6;
        if (context.audience === "teen" && activity.id === "teen-zone") score += 6;
        if (context.audience === "adult" && activity.id === "confident-conversation") score += 6;
        if (!context.audience && activity.id === "confident-conversation") score += 5;
      }

      return { activity, score, topicScore, catalogIndex, weak, completed };
    })
    .sort((a, b) =>
      b.topicScore - a.topicScore ||
      b.score - a.score ||
      Number(b.weak) - Number(a.weak) ||
      Number(a.completed) - Number(b.completed) ||
      a.catalogIndex - b.catalogIndex,
    );

  return ranked.slice(0, Math.max(1, Math.min(2, limit))).map(({ activity }) => activity);
}
