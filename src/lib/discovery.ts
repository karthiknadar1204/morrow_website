const searchEngines = new Map([
  ["google.com", "google"],
  ["google.co.in", "google"],
  ["bing.com", "bing"],
  ["search.brave.com", "brave"],
  ["duckduckgo.com", "duckduckgo"],
  ["search.yahoo.com", "yahoo"],
]);

const assistants = new Map([
  ["chatgpt.com", "chatgpt.com"],
  ["chat.openai.com", "chatgpt.com"],
  ["gemini.google.com", "gemini.google.com"],
  ["perplexity.ai", "perplexity.ai"],
  ["claude.ai", "claude.ai"],
  ["copilot.microsoft.com", "copilot.microsoft.com"],
]);

const publishers = new Set([
  "launchfree.io",
  "macmenubar.com",
  "alternativeto.net",
  "macguild.com",
  "macworthy.com",
  "scrolllaunch.com",
  "launchllama.co",
  "tools.launchllama.co",
  "producthunt.com",
  "macstories.net",
  "tidbits.com",
  "9to5mac.com",
  "macworld.com",
  "tomsguide.com",
  "youtube.com",
  "reddit.com",
]);

const assistantTags = new Map([
  ...assistants,
  ["chatgpt", "chatgpt.com"],
  ["openai", "chatgpt.com"],
  ["gemini", "gemini.google.com"],
  ["perplexity", "perplexity.ai"],
  ["perplexityai", "perplexity.ai"],
  ["claude", "claude.ai"],
  ["copilot", "copilot.microsoft.com"],
]);

export function acquisitionSource(referrer: string, landing: string) {
  if (referrer) {
    if (!URL.canParse(referrer)) return {};
    const url = new URL(referrer);
    if (url.protocol !== "https:" || url.username || url.password || url.port)
      return {};
    const host = url.hostname.replace(/^www\./, "");
    const organic = searchEngines.get(host);
    if (organic)
      return { campaign_source: organic, campaign_medium: "organic" };
    const assistant = assistants.get(host);
    if (assistant)
      return { campaign_source: assistant, campaign_medium: "referral" };
    if (publishers.has(host))
      return { campaign_source: host, campaign_medium: "referral" };
    return {};
  }

  if (!URL.canParse(landing)) return {};
  const url = new URL(landing);
  if (url.protocol !== "https:" || url.username || url.password) return {};
  const tags = url.searchParams.getAll("utm_source");
  if (tags.length !== 1) return {};
  const tag = tags[0].toLowerCase();
  const host = tag.replace(/^www\./, "");
  if (publishers.has(host))
    return { campaign_source: host, campaign_medium: "referral" };
  const source = tag.startsWith("www.")
    ? assistants.get(host)
    : assistantTags.get(tag);
  return source ? { campaign_source: source, campaign_medium: "referral" } : {};
}

const discoverySources = [
  ["chatgpt", /\b(chat\s?gpt|openai)\b/],
  ["claude", /\bclaude\b/],
  ["gemini", /\bgemini\b/],
  ["perplexity", /\bperplexity(?:ai)?\b/],
  ["copilot", /\bcopilot\b/],
  ["google", /\bgoogle\b(?!\s+(meet|calendar)\b)/],
  ["bing", /\bbing\b/],
  ["reddit", /\breddit\b/],
  ["youtube", /\b(you\s?tube|youtu\.be)\b/],
  [
    "directory",
    /\b(launchfree|macmenubar|macguild|macworthy|scrolllaunch|launch ?llama|alternativeto|product ?hunt)\b/,
  ],
  ["publication", /\b(macstories|tidbits|9to5mac|macworld|tom['’]?s guide)\b/],
  [
    "social",
    /\b(twitter|x\.com|instagram|tiktok|facebook|linkedin|bluesky|threads|social media)\b|^x$/,
  ],
  [
    "word_of_mouth",
    /\b(friend|colleague|co-?worker|teammate|family|word of mouth)\b/,
  ],
] as const;

export function reportedSource(answer: string) {
  const trimmed = answer.trim();
  if (!trimmed) return null;
  const text = trimmed
    .toLowerCase()
    .replace(/\S+@\S+/g, " ")
    .replace(/\b(google\s+gemini|gemini\.google\.com)\b/g, "gemini")
    .replace(/\bbing\s+copilot\b/g, "copilot");
  if (
    /\b(unsure|unknown|idk|no idea|forgot|not|never|don['’]?t know|(?:can['’]?t|don['’]?t) remember)\b/.test(
      text,
    )
  )
    return "unsure";
  const matches = discoverySources.filter(([, pattern]) => pattern.test(text));
  if (matches.length > 1) return "multiple";
  return matches[0]?.[0] ?? "other";
}
