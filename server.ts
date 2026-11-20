import express from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json());

// Initialize GoogleGenAI SDK on server-side
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * POST /api/report/generate
 * Server-side explanation endpoint transforming structured screening outcomes into parent-friendly summaries.
 * Strict non-diagnostic guardrails enforced.
 */
app.post('/api/report/generate', async (req, res) => {
  const { reportData } = req.body;

  if (!reportData) {
    return res.status(400).json({ error: 'Missing reportData payload.' });
  }

  if (!aiClient) {
    // If no API key configured, signal client to use deterministic fallback immediately
    return res.status(503).json({
      error: 'Gemini API key not configured on server.',
      useFallback: true,
    });
  }

  try {
    const prompt = `
You are a warm, supportive, and pediatric-informed parent developmental communication specialist for ManoSetu.
You are generating an empathetic, supportive explanation of a child's developmental screening report for the parent.

CRITICAL CLINICAL & SAFETY GUARDRAILS:
1. NEVER diagnose developmental disorders (do NOT say "Your child has Autism/ADHD/GDD/Apraxia").
2. NEVER calculate or modify scores. The structured numbers provided are the authoritative screening observations.
3. Keep the tone warm, reassuring, strength-focused, and accessible (no cold clinical jargon).
4. Frame areas for discussion gently as "everyday moments to explore" or "emerging skills".
5. Provide actionable, everyday home activities suited for Indian household routines (e.g., texture play with dal/rice, singing rhymes in home language, mirror imitation).
6. Always recommend consulting a developmental pediatrician or visiting a Child Development Centre (CDC) if concerns persist.

CHILD SCREENING DATA:
- Age: ${reportData.childAgeDisplay || `${reportData.effectiveAgeMonths} months`}
- Screening Date: ${reportData.screeningDate}
- Strengths Identified: ${reportData.strengthsCount}
- Strengths Sample: ${JSON.stringify(reportData.strengthsSample || [])}
- Areas for Discussion: ${reportData.discussionCount}
- Discussion Areas Sample: ${JSON.stringify(reportData.discussionSample || [])}
- Milestone Regression / Skill Loss Reported: ${reportData.hasSafetySkillLoss ? 'YES (PRIORITY ATTENTION REQUIRED)' : 'NO'}

Generate a structured response adhering strictly to the provided JSON schema.
`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction:
          'You are ManoSetu’s empathetic pediatric parent communication specialist. You explain screening observations gently, celebrate champion strengths, and suggest practical home play routines without making medical diagnoses.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: {
              type: Type.STRING,
              description: 'Warm, reassuring 2-3 sentence overview celebrating the child and summarizing findings.',
            },
            celebratedStrengths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  domainTitle: { type: Type.STRING },
                  title: { type: Type.STRING },
                  observation: { type: Type.STRING },
                  everydayStrength: { type: Type.STRING, description: 'Why this milestone is a wonderful foundation.' },
                },
                required: ['domainTitle', 'title', 'observation', 'everydayStrength'],
              },
            },
            areasToExploreGently: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  domainTitle: { type: Type.STRING },
                  title: { type: Type.STRING },
                  supportiveContext: { type: Type.STRING },
                  whatParentsCanNotice: { type: Type.STRING, description: 'What to observe during everyday play.' },
                },
                required: ['domainTitle', 'title', 'supportiveContext', 'whatParentsCanNotice'],
              },
            },
            practicalHomeActivities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  targetDomain: { type: Type.STRING },
                  ageAppropriateActivity: { type: Type.STRING },
                  whyItHelps: { type: Type.STRING },
                  householdItemsNeeded: { type: Type.STRING },
                },
                required: ['title', 'targetDomain', 'ageAppropriateActivity', 'whyItHelps', 'householdItemsNeeded'],
              },
            },
            questionsForSpecialist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            whenToSeekProfessionalReview: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            'executiveSummary',
            'celebratedStrengths',
            'areasToExploreGently',
            'practicalHomeActivities',
            'questionsForSpecialist',
            'whenToSeekProfessionalReview',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ aiReport: parsed });
  } catch (err: any) {
    console.error('Error in /api/report/generate:', err);
    return res.status(500).json({ error: 'Failed to generate AI report', useFallback: true });
  }
});

// Mount Vite middleware in development mode
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ManoSetu Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
