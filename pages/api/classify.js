const { classifyImage } = require("../../lib/gemini");

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb",
    },
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { imageBase64, mimeType } = req.body || {};
  if (!imageBase64 || !mimeType) {
    return res.status(400).json({ error: "imageBase64 and mimeType are required" });
  }

  try {
    const result = await classifyImage({ base64Data: imageBase64, mimeType });
    return res.status(200).json(result);
  } catch (err) {
    console.error("Classification error:", err);
    return res.status(500).json({ error: err.message || "Classification failed" });
  }
}
