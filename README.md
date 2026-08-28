# Spare Part Classifier — Prototype

A minimal Next.js app: upload a photo of a car spare part, Gemini's vision
model classifies it into a 3-level tree (Category > Subcategory > Part) and
returns a confidence score.

## Setup

1. Install dependencies:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env.local` and paste in your Gemini API key:
   ```
   cp .env.example .env.local
   ```
   Get a key at https://aistudio.google.com/apikey
3. Run it:
   ```
   npm run dev
   ```
4. Open http://localhost:3000, upload a photo, click "Classify Part".

## Project structure

- `lib/taxonomy.js` — the classification tree (edit this to add/change categories)
- `lib/gemini.js` — builds the prompt, calls Gemini, validates the response
- `pages/api/classify.js` — API route the frontend calls
- `pages/index.js` — upload UI + result display
- `styles/globals.css` — styling

## Notes

- The model is instructed to always return exactly one classification path
  plus a confidence score — never multiple options.
- If confidence is low, the UI flags it for human review rather than
  treating it as final.
- To change the model (e.g. to `gemini-3.6-pro` or a future version), edit
  the `model:` string in `lib/gemini.js`.
- Deploying to Vercel: push this repo, import it in Vercel, and add
  `GEMINI_API_KEY` as an environment variable in the project settings.
