import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.'),
      { statusCode: 500 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeText(value: unknown, maxLength = 600): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function sanitizeStringArray(value: unknown, maxItems = 10, maxItemLength = 80): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxItemLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function handleApiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  const statusFromErr =
    typeof err === 'object' && err !== null && 'statusCode' in err && typeof (err as { statusCode: unknown }).statusCode === 'number'
      ? (err as { statusCode: number }).statusCode
      : typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;

  const normalizedStatus = statusFromErr >= 400 && statusFromErr < 600 ? statusFromErr : 500;

  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
    return res.status(403).json({
      error: 'Gemini API key is invalid or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
    });
  }
  if (message.includes('RESOURCE_EXHAUSTED') || normalizedStatus === 429) {
    return res.status(429).json({
      error: 'Gemini API quota reached. Please wait a moment and try again.',
    });
  }
  return res.status(normalizedStatus).json({ error: message });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/discover', async (req, res) => {
  try {
    const stage = sanitizeText(req.body?.stage, 80) || 'Class 10 Completed';
    const location = sanitizeText(req.body?.location, 80) || 'Hyderabad, India';
    const interests = sanitizeStringArray(req.body?.interests);
    const strengths = sanitizeStringArray(req.body?.strengths);
    const constraints = sanitizeText(req.body?.constraints, 300);
    const workStyle = sanitizeText(req.body?.workStyle, 200);
    const promptNote = sanitizeText(req.body?.promptNote, 500);

    if (interests.length === 0 && !promptNote) {
      return res.status(400).json({ error: 'Please share at least one interest or career question.' });
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Analyze this student profile and recommend 3 realistic, inspiring, concrete career and education pathways tailored specifically to the Indian education ecosystem (Class 10 streams like MPC/BiPC/MEC/CEC/Diploma, entrance paths like JEE/EAMCET/UGEE/UCEED/CUET, college skills, hackathons, and entry-level roles).

Student Stage: ${stage}
Location: ${location}
Interests: ${interests.join(', ') || 'Exploring'}
Strengths: ${strengths.join(', ') || 'Curious learner'}
Constraints / Context: ${constraints || 'Standard school/college schedule'}
Preferred Work Style: ${workStyle || 'Hands-on building and problem solving'}
Student's Own Words: ${promptNote || 'I want clear step-by-step direction.'}

Return exactly 3 distinct career pathways ordered by best fit.`,
      config: {
        systemInstruction:
          'You are CareerOS, a deeply practical, empathetic personal AI career mentor for Indian students from Class 10 through college graduation. Avoid vague generic fluff; name exact streams, subjects, beginner milestones, and realistic entry roles.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            paths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  streamRecommendation: {
                    type: Type.STRING,
                    description: 'Exact stream/subject or college specialization to choose next.',
                  },
                  degreeOrEntryPath: { type: Type.STRING },
                  targetFirstRole: { type: Type.STRING },
                  whyItFits: { type: Type.STRING },
                  fiveYearTrajectory: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '4 concise milestones showing the journey from current stage to first job.',
                  },
                  coreSkills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  immediateNextStep: { type: Type.STRING },
                },
                required: [
                  'id',
                  'title',
                  'streamRecommendation',
                  'degreeOrEntryPath',
                  'targetFirstRole',
                  'whyItFits',
                  'fiveYearTrajectory',
                  'coreSkills',
                  'immediateNextStep',
                ],
              },
            },
          },
          required: ['paths'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{"paths":[]}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleApiError(res, err);
  }
});

app.post('/api/roadmap', async (req, res) => {
  try {
    const stage = sanitizeText(req.body?.stage, 80) || 'Class 10 Completed';
    const careerTitle = sanitizeText(req.body?.careerTitle, 120);
    const streamRecommendation = sanitizeText(req.body?.streamRecommendation, 160);
    const targetFirstRole = sanitizeText(req.body?.targetFirstRole, 120);
    const weeklyHours = Number(req.body?.weeklyHours) || 8;
    const adaptationNote = sanitizeText(req.body?.adaptationNote, 400);

    if (!careerTitle) {
      return res.status(400).json({ error: 'Career pathway title is required to generate a roadmap.' });
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Build a structured 4-phase career roadmap for this student so they always know what comes next from their current stage to their first internship/job.

Current Stage: ${stage}
Chosen Career Path: ${careerTitle}
Recommended Stream/Degree Track: ${streamRecommendation}
Target First Role: ${targetFirstRole}
Weekly Available Study Hours: ${weeklyHours} hours/week
${adaptationNote ? `Student Adaptation Request: ${adaptationNote}` : ''}

Produce 4 progressive phases (each with 2-3 concrete milestones that include a real deliverable and free/accessible certification or learning resource) plus 2 alternative pivot pathways in case their interests evolve.`,
      config: {
        systemInstruction:
          'You are CareerOS Roadmap Architect. Create concrete, realistic, non-overwhelming milestones with clear deliverables suitable for the student’s exact academic stage.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  phaseNumber: { type: Type.STRING },
                  title: { type: Type.STRING },
                  horizon: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        title: { type: Type.STRING },
                        timeframe: { type: Type.STRING },
                        deliverable: { type: Type.STRING },
                        skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                        certificationOrResource: { type: Type.STRING },
                      },
                      required: ['id', 'title', 'timeframe', 'deliverable', 'skills', 'certificationOrResource'],
                    },
                  },
                },
                required: ['id', 'phaseNumber', 'title', 'horizon', 'summary', 'milestones'],
              },
            },
            alternativePathways: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  whenToPivot: { type: Type.STRING },
                  bridgeSkill: { type: Type.STRING },
                },
                required: ['title', 'whenToPivot', 'bridgeSkill'],
              },
            },
          },
          required: ['phases', 'alternativePathways'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{"phases":[],"alternativePathways":[]}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleApiError(res, err);
  }
});

app.post('/api/project-plan', async (req, res) => {
  try {
    const stage = sanitizeText(req.body?.stage, 80) || 'Class 10 Completed';
    const careerTitle = sanitizeText(req.body?.careerTitle, 120) || 'Software Engineering';
    const projectTitle = sanitizeText(req.body?.projectTitle, 160);
    const problemSolved = sanitizeText(req.body?.problemSolved, 300);
    const skills = sanitizeStringArray(req.body?.skills);

    if (!projectTitle) {
      return res.status(400).json({ error: 'Project title is required.' });
    }

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Create a practical, beginner-friendly yet impressive project build blueprint for this student:
Student Stage: ${stage}
Career Track: ${careerTitle}
Project Title: ${projectTitle}
Goal / Problem: ${problemSolved}
Known or Target Stack: ${skills.join(', ') || 'Beginner-friendly web/Python tools'}

Give an achievable MVP scope, 5 concrete build steps, clean folder structure, a compelling 2-sentence GitHub README pitch, and one live demo tip for hackathons.`,
      config: {
        systemInstruction:
          'You are a hands-on engineering mentor helping students turn blank screens into real portfolio projects.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mvpScope: { type: Type.STRING },
            buildSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            folderStructure: { type: Type.ARRAY, items: { type: Type.STRING } },
            githubPitch: { type: Type.STRING },
            demoTip: { type: Type.STRING },
          },
          required: ['mvpScope', 'buildSteps', 'folderStructure', 'githubPitch', 'demoTip'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleApiError(res, err);
  }
});

app.post('/api/weekly-plan', async (req, res) => {
  try {
    const stage = sanitizeText(req.body?.stage, 80);
    const careerTitle = sanitizeText(req.body?.careerTitle, 120);
    const weeklyHours = Number(req.body?.weeklyHours) || 8;
    const activeMilestone = sanitizeText(req.body?.activeMilestone, 200);
    const trackedOpportunity = sanitizeText(req.body?.trackedOpportunity, 200);
    const focusOverride = sanitizeText(req.body?.focusOverride, 300);

    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate a realistic Monday-to-Sunday weekly career action plan and 3 proactive mentor nudges connected to the student's current OS state.

Student Stage: ${stage || 'Class 10 Completed'}
Target Career: ${careerTitle || 'AI & Software Engineering'}
Available Time: ${weeklyHours} hours/week
Current Active Roadmap Milestone: ${activeMilestone || 'Build foundational logic and Python skills'}
Tracked Opportunity: ${trackedOpportunity || 'Upcoming student hackathon'}
${focusOverride ? `Special Focus This Week: ${focusOverride}` : ''}

Keep daily tasks short (30-90 mins) so they fit around school or college classes.`,
      config: {
        systemInstruction:
          'You are the student’s personal AI Career Agent. Connect their roadmap, learning, project building, and upcoming deadlines into one calm, realistic weekly execution schedule.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weeklyPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  task: { type: Type.STRING },
                  duration: { type: Type.STRING },
                },
                required: ['day', 'focus', 'task', 'duration'],
              },
            },
            agentNudges: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['weeklyPlan', 'agentNudges'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{"weeklyPlan":[],"agentNudges":[]}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleApiError(res, err);
  }
});

app.post('/api/agent-chat', async (req, res) => {
  try {
    const message = sanitizeText(req.body?.message, 1000);
    const contextSummary = sanitizeText(req.body?.contextSummary, 1500);
    const recentHistory = Array.isArray(req.body?.history)
      ? req.body.history
          .slice(-6)
          .map((item: { role?: unknown; content?: unknown }) => ({
            role: item?.role === 'assistant' ? 'assistant' : 'user',
            content: sanitizeText(item?.content, 500),
          }))
          .filter((item: { content: string }) => item.content.length > 0)
      : [];

    if (!message) {
      return res.status(400).json({ error: 'Please enter a question or update for your AI career agent.' });
    }

    const ai = getAiClient();
    const formattedHistory = recentHistory
      .map((m: { role: string; content: string }) => `${m.role === 'user' ? 'Student' : 'CareerAgent'}: ${m.content}`)
      .join('\n');

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Active Student CareerOS Context:
${contextSummary}

Recent Conversation:
${formattedHistory || 'None yet'}

Student's New Message:
${message}

Respond directly and warmly as their personal AI Career Agent. Ground your advice in their exact academic stage, active roadmap, and upcoming opportunities. If helpful, propose ONE concrete OS action (like adding a roadmap milestone, project idea, or weekly task) that the student can approve with one click.`,
      config: {
        systemInstruction:
          'You are CareerOS Agent: encouraging, honest, structured, and action-oriented. Never overwhelm a confused student; break advice into clear next steps and let the student decide before modifying their plan.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            reasoningSummary: {
              type: Type.STRING,
              description: 'One short sentence explaining how this connects to their stage and goal.',
            },
            hasProposal: { type: Type.BOOLEAN },
            proposalType: {
              type: Type.STRING,
              description: 'One of: add_milestone, add_project, add_weekly_task',
            },
            proposalLabel: { type: Type.STRING },
            proposalTitle: { type: Type.STRING },
            proposalDetail: { type: Type.STRING },
            proposalTimeframe: { type: Type.STRING },
          },
          required: ['reply', 'reasoningSummary', 'hasProposal'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleApiError(res, err);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        return res.sendFile(indexPath);
      }
      return res.status(404).send('Production build not found. Run npm run build first.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CareerOS server:', err);
  process.exit(1);
});
