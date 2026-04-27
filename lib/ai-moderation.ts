import OpenAI from "openai";

export type ModerationResult = {
  is_abusive: boolean;
  reason: string | null;
  confidence: number;
};

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

function heuristicModeration(content: string): ModerationResult {
  const lowered = content.toLowerCase();
  const abusiveKeywords = ["idiot", "hate", "stupid", "kill yourself", "moron"];
  const spamKeywords = ["buy now", "free money", "click here", "telegram", "whatsapp"];
  const linkCount = (content.match(/https?:\/\//g) || []).length;

  const abusiveHit = abusiveKeywords.find((keyword) => lowered.includes(keyword));
  if (abusiveHit) {
    return {
      is_abusive: true,
      reason: `Detected abusive phrase: ${abusiveHit}`,
      confidence: 0.74,
    };
  }

  const spamHit = spamKeywords.find((keyword) => lowered.includes(keyword));
  if (spamHit || linkCount >= 3) {
    return {
      is_abusive: true,
      reason: spamHit ? `Detected spam phrase: ${spamHit}` : "Too many external links.",
      confidence: 0.7,
    };
  }

  return {
    is_abusive: false,
    reason: null,
    confidence: 0.12,
  };
}

export async function moderateContent(content: string): Promise<ModerationResult> {
  if (!client) {
    return heuristicModeration(content);
  }

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      input: [
        {
          role: "system",
          content:
            "You are a content moderation assistant. Analyze developer forum content for spam, hate speech, abusive language, harassment, or irrelevant promotion. Respond only with valid JSON: {\"is_abusive\":boolean,\"reason\":string|null,\"confidence\":number}.",
        },
        {
          role: "user",
          content: `Analyze this content:\n${content}`,
        },
      ],
    });

    const raw = response.output_text?.trim();
    if (!raw) {
      return heuristicModeration(content);
    }

    const parsed = JSON.parse(raw) as ModerationResult;
    if (typeof parsed.is_abusive !== "boolean") {
      return heuristicModeration(content);
    }

    return {
      is_abusive: parsed.is_abusive,
      reason: parsed.reason ?? null,
      confidence: Number(parsed.confidence ?? 0),
    };
  } catch {
    return heuristicModeration(content);
  }
}

