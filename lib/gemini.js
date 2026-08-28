const { GoogleGenerativeAI } = require("@google/generative-ai");
const { renderTaxonomyForPrompt, isValidPath } = require("./taxonomy");

function buildPrompt() {
  return `You are an expert automotive parts classifier.

You will be shown a photo of a single used or new car spare part. Classify it
into EXACTLY ONE path in the category tree below. The tree has exactly three
levels: Category > Subcategory > Part. You must pick real, existing names
from the tree exactly as written — do not invent new categories or rename
anything.

CATEGORY TREE:
${renderTaxonomyForPrompt()}

Rules:
- Return exactly one classification path. Never return multiple options or
  alternatives for the user to choose between.
- "confidence" is an integer from 0 to 100 representing how sure you are that
  the part and its full path are correct.
- If the photo is ambiguous, blurry, or doesn't look like a car part at all,
  still return your single best-guess path, but give it a low confidence
  score (below 40) and set "uncertain" to true.
- Respond with ONLY a raw JSON object — no markdown fences, no commentary,
  no extra text before or after it. Exact shape:

{"category": "...", "subcategory": "...", "part": "...", "confidence": 0, "uncertain": false, "reasoning": "one short sentence"}`;
}

function parseModelResponse(rawText) {
  // Strip markdown code fences if the model added them despite instructions.
  const cleaned = rawText.trim().replace(/^```(json)?/i, "").replace(/```$/, "").trim();
  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Model did not return valid JSON: ${rawText.slice(0, 300)}`);
  }

  const { category, subcategory, part, confidence } = parsed;
  if (!category || !subcategory || !part || typeof confidence !== "number") {
    throw new Error(`Model response missing required fields: ${JSON.stringify(parsed)}`);
  }

  const validPath = isValidPath(category, subcategory, part);

  return {
    category,
    subcategory,
    part,
    confidence: Math.max(0, Math.min(100, Math.round(confidence))),
    uncertain: !!parsed.uncertain || !validPath,
    reasoning: parsed.reasoning || "",
    validPath,
  };
}

async function classifyImage({ base64Data, mimeType }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set. Add it to your .env.local file.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });

  const result = await model.generateContent([
    { text: buildPrompt() },
    { inlineData: { data: base64Data, mimeType } },
  ]);

  const rawText = result.response.text();
  return parseModelResponse(rawText);
}

module.exports = { classifyImage, buildPrompt, parseModelResponse };
