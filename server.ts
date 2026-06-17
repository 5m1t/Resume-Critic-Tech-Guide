import express from "express";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { PDFParse } from "pdf-parse";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

const JWT_SECRET = process.env.JWT_SECRET || "resume-critic-super-secret-key-123";
const DB_PATH = path.join(process.cwd(), "db.json");

// Define Schema Interfaces
interface SavedAnalysis {
  id: string;
  userId: string;
  resumeName: string;
  resumeText: string;
  score: number;
  breakdown: any;
  feedback: any;
  missingKeywords: string[];
  bulletAnalysis?: any[];
  actionPlan?: string[];
  jobDescription?: string;
  matchDetails?: any;
  timestamp: string;
}

interface User {
  id: string;
  email: string;
  passwordHash: string;
  isPremium: boolean;
  tier: "free" | "premium";
  analysisCount: number;
}

interface Database {
  users: User[];
  analyses: SavedAnalysis[];
}

// Database JSON Persistence Helper
function readDb(): Database {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial: Database = { users: [], analyses: [] };
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database, reverting to fresh template:", err);
    return { users: [], analyses: [] };
  }
}

function writeDb(data: Database) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to database:", err);
  }
}

// Session Management Authentication Middleware
function authenticateToken(req: any, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token is missing. Please register or login." });
  }

  jwt.verify(token, JWT_SECRET, (err: any, decodedUser: any) => {
    if (err) {
      return res.status(403).json({ error: "Your session has expired or is invalid. Please login again." });
    }
    req.user = decodedUser;
    next();
  });
}

// Helper to check user session optionally on public evaluation endpoints
function getOptionalUser(req: express.Request) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET) as { id: string; email: string; isPremium: boolean };
  } catch (err) {
    return null;
  }
}

// Lazy initializer for Gemini to prevent crash if key is loaded late
let googleAI: GoogleGenAI | null = null;
function getAIInstance(): GoogleGenAI {
  if (!googleAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please configure it in your Secrets/Env panel.");
    }
    googleAI = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return googleAI;
}

async function generateContentWithRetry(params: { model: string; contents: any; config?: any }, retries = 3, delay = 1000): Promise<any> {
  const ai = getAIInstance();
  for (let i = 0; i < retries; i++) {
    try {
      return await ai.models.generateContent(params);
    } catch (error: any) {
      const errorMsg = error?.message || String(error);
      const statusCode = error?.status || error?.code || 0;
      const isTransient = 
        statusCode === 503 ||
        statusCode === 429 ||
        errorMsg.includes("503") ||
        errorMsg.includes("429") ||
        errorMsg.includes("UNAVAILABLE") ||
        errorMsg.includes("high demand") ||
        errorMsg.includes("overloaded") ||
        errorMsg.includes("RESOURCE_EXHAUSTED");
        
      if (isTransient && i < retries - 1) {
        console.log(`[Gemini] Model ${params.model} busy (attempt ${i + 1}/${retries}). Retrying in ${delay}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 1.5;
        continue;
      }
      
      if (params.model === "gemini-3.5-flash") {
        console.log(`[Gemini] Model gemini-3.5-flash busy. Trying backup model gemini-3.1-flash-lite...`);
        try {
          return await generateContentWithRetry({ ...params, model: "gemini-3.1-flash-lite" }, retries, 1000);
        } catch (liteError: any) {
          console.log(`[Gemini] Backup gemini-3.1-flash-lite busy. Trying backup gemini-flash-latest...`);
          try {
            return await generateContentWithRetry({ ...params, model: "gemini-flash-latest" }, retries, 1000);
          } catch (latestError: any) {
            console.log(`[Gemini] All fallback models busy.`);
            throw latestError;
          }
        }
      }
      
      throw error;
    }
  }
}

// Ensure error response helper
function handleAPIError(res: express.Response, error: any, customMsg: string) {
  console.error(`${customMsg}:`, error);
  res.status(500).json({
    error: error instanceof Error ? error.message : "Internal Server Error",
    details: customMsg,
  });
}

// --- API ROUTES ---

// Auth APIs: Register New Account
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required credentials." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    const db = readDb();
    const NormalizedEmail = email.toLowerCase().trim();
    const existing = db.users.find(u => u.email === NormalizedEmail);
    if (existing) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = "usr_" + Math.random().toString(36).substring(2, 11);

    const newUser: User = {
      id: userId,
      email: NormalizedEmail,
      passwordHash,
      isPremium: false,
      tier: "free",
      analysisCount: 0
    };

    db.users.push(newUser);
    writeDb(db);

    const token = jwt.sign(
      { id: userId, email: NormalizedEmail, isPremium: false },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: userId,
        email: NormalizedEmail,
        isPremium: false,
        tier: "free"
      }
    });
  } catch (err) {
    handleAPIError(res, err, "Failed to register user");
  }
});

// Auth APIs: Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Both email and password are required." });
    }

    const db = readDb();
    const NormalizedEmail = email.toLowerCase().trim();
    const user = db.users.find(u => u.email === NormalizedEmail);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password credentials." });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: "Invalid email or password credentials." });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, isPremium: user.isPremium },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        isPremium: user.isPremium,
        tier: user.isPremium ? "premium" : "free"
      }
    });
  } catch (err) {
    handleAPIError(res, err, "Failed logging in");
  }
});

// Auth APIs: Profile & Status
app.get("/api/user/profile", authenticateToken, (req: any, res) => {
  try {
    const db = readDb();
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User profile not found." });
    }
    res.json({
      email: user.email,
      isPremium: user.isPremium,
      tier: user.isPremium ? "premium" : "free",
      analysisCount: user.analysisCount || 0
    });
  } catch (err) {
    handleAPIError(res, err, "Error loading profile details");
  }
});

// Subscription Pricing sandbox: Upgrades or Toggles tier
app.post("/api/user/toggle-premium", authenticateToken, (req: any, res) => {
  try {
    const db = readDb();
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User profile not found." });
    }
    
    user.isPremium = !user.isPremium;
    user.tier = user.isPremium ? "premium" : "free";
    writeDb(db);

    const token = jwt.sign(
      { id: user.id, email: user.email, isPremium: user.isPremium },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      isPremium: user.isPremium,
      tier: user.tier,
      token
    });
  } catch (err) {
    handleAPIError(res, err, "Subscription payment simulator failed");
  }
});

// Saved Analysis History Engine: Create/Save
app.post("/api/analyses/save", authenticateToken, (req: any, res) => {
  try {
    const { resumeName, resumeText, results, jobDescription, matchDetails } = req.body;
    if (!resumeText || !results) {
      return res.status(400).json({ error: "Missing resume core or results configuration." });
    }

    const db = readDb();
    const saveId = "anl_" + Math.random().toString(36).substring(2, 11);

    const newAnalysis: SavedAnalysis = {
      id: saveId,
      userId: req.user.id,
      resumeName: resumeName || "Resume (Saved)",
      resumeText,
      score: typeof results.score === "number" ? results.score : results.matchScore || results.profileScore || 0,
      breakdown: results.breakdown || null,
      feedback: results.feedback || null,
      missingKeywords: results.missingKeywords || results.missingSkills || [],
      bulletAnalysis: results.bulletAnalysis || results.bulletTailoringSuggestions || null,
      actionPlan: results.actionPlan || null,
      jobDescription: jobDescription || null,
      matchDetails: matchDetails || results.keywordGap || null,
      timestamp: new Date().toISOString()
    };

    db.analyses.unshift(newAnalysis); // Insert at beginning of history stack
    writeDb(db);

    res.json({
      success: true,
      savedId: saveId,
      item: newAnalysis
    });
  } catch (err) {
    handleAPIError(res, err, "Failed to save analysis profile to database");
  }
});

// Saved Analysis History Engine: Read/Load List
app.get("/api/analyses/my-history", authenticateToken, (req: any, res) => {
  try {
    const db = readDb();
    const list = db.analyses.filter(an => an.userId === req.user.id);
    res.json(list);
  } catch (err) {
    handleAPIError(res, err, "Failed retrieving saved items");
  }
});

// Saved Analysis History Engine: Delete Item
app.delete("/api/analyses/:id", authenticateToken, (req: any, res) => {
  try {
    const db = readDb();
    const targetId = req.params.id;
    const initialCount = db.analyses.length;

    db.analyses = db.analyses.filter(an => !(an.id === targetId && an.userId === req.user.id));
    if (db.analyses.length === initialCount) {
      return res.status(404).json({ error: "Target analysis is missing or unauthorized." });
    }

    writeDb(db);
    res.json({ success: true, deletedId: targetId });
  } catch (err) {
    handleAPIError(res, err, "Failed destroying saved profile");
  }
});

// 0. File Extraction Parser (PDF & TXT under 2MB)
app.post("/api/parse-resume", async (req, res) => {
  try {
    const { fileData, fileName, fileType } = req.body;
    if (!fileData || typeof fileData !== "string") {
      return res.status(400).json({ error: "Missing or invalid fileData parameter. Please upload a valid file." });
    }

    const buffer = Buffer.from(fileData, "base64");
    if (buffer.length > 2 * 1024 * 1024) {
      return res.status(400).json({ error: "File size exceeds the 2 MB security threshold." });
    }

    const nameLower = (fileName || "").toLowerCase();
    const typeLower = (fileType || "").toLowerCase();

    if (typeLower === "application/pdf" || nameLower.endsWith(".pdf")) {
      // Parse PDF using new PDFParse ESM class
      const parser = new PDFParse({ data: buffer });
      const textResult = await parser.getText();
      const text = textResult.text || "";
      const numPages = textResult.pages?.length || 1;
      await parser.destroy();

      if (!text.trim()) {
        return res.status(422).json({
          error: "Could not extract any readable text from this PDF file.",
          message: "The PDF document might be corrupted, password-protected, or contain scanned images instead of real computer-selectable text layers (OCR)."
        });
      }
      return res.json({
        success: true,
        text: text,
        numPages: numPages,
        fileName: fileName || "resume.pdf"
      });
    } else if (typeLower.startsWith("text/") || nameLower.endsWith(".txt") || nameLower.endsWith(".md")) {
      // Parse Plain Text file
      const text = buffer.toString("utf-8");
      if (!text.trim()) {
        return res.status(422).json({
          error: "The uploaded text file appears to be empty.",
          message: "Please write or export some text content into the file before submitting."
        });
      }
      return res.json({
        success: true,
        text: text,
        numPages: 1,
        fileName: fileName || "resume.txt"
      });
    } else {
      return res.status(415).json({
        error: "Unsupported resume format requested.",
        message: "Currently, ResumeEdge supports standard PDF documents (.pdf) and Plain Text/Markdown (.txt, .md) formats under 2 MB."
      });
    }
  } catch (err: any) {
    console.error("Error parsing uploaded document:", err);
    res.status(500).json({
      error: "Internal Document parsing failure.",
      message: err.message || "An unexpected error occurred while extracting contents from your file."
    });
  }
});

// 1. Core Resume Analysis
app.post("/api/analyze", async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText || typeof resumeText !== "string" || !resumeText.trim()) {
      return res.status(400).json({ error: "Missing resumeText inside the request body." });
    }

    // Check optional token parameters
    const optUser = getOptionalUser(req);
    const userId = optUser ? optUser.id : null;

    if (userId) {
      const db = readDb();
      const user = db.users.find(u => u.id === userId);
      if (user && !user.isPremium && (user.analysisCount || 0) >= 3) {
        return res.status(403).json({
          error: "Free Limit Reached",
          message: "You have analyzed 3 resumes under the Free plan. To perform more scans, unlock deeper ATS checks, and view unlimited history, upgrade to Premium in the Pricing & Upgrades panel."
        });
      }
    }

    const ai = getAIInstance();
    const prompt = `
      You are a professional hiring manager and applicant tracking system (ATS) expert.
      Thoroughly analyze the following raw resume text and output a JSON response containing detailed scoring, recruiter-style feedback, keyword evaluations, bullet reviews, and a concrete action plan.

      Resume Text:
      """
      ${resumeText}
      """
    `;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an elite corporate recruiter and professional resume development consultant. Assess formatting, keywords, experience impact, sentence clarity, action verbs, and contact metrics to create a fully detailed report. Ensure formatting checks target readability, font uniformity, table risks, and bullet density.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "Overall ATS composite score between 0 and 100 based on keyword, experience, and projects."
            },
            breakdown: {
              type: Type.OBJECT,
              properties: {
                keywordMatch: { type: Type.INTEGER, description: "Score 0-100 indicating match against baseline professional expectations" },
                experienceRelevance: { type: Type.INTEGER, description: "Score 0-100 evaluating responsibilities and accomplishments" },
                projectImpact: { type: Type.INTEGER, description: "Score 0-100 checking for metrics, quantified accomplishments, and action-oriented results" },
                education: { type: Type.INTEGER, description: "Score 0-100 verifying completeness of degrees and certifications" },
                formatting: { type: Type.INTEGER, description: "Score 0-100 validating layouts, structural blocks, and parsing readability" }
              },
              required: ["keywordMatch", "experienceRelevance", "projectImpact", "education", "formatting"]
            },
            feedback: {
              type: Type.OBJECT,
              properties: {
                formatting: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: " recruiter-style notes on fonts, spacing, complexity, headings"
                },
                passiveVoice: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Specific lines that contain passive voice or boring structures, with suggested corrections"
                },
                actionVerbs: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Critique of verb selections (e.g., repeating 'managed' or lacking high-impact action verbs)"
                },
                contactInfo: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Feedback validating email format, phone availability, portfolio links, and LinkedIn URL"
                }
              },
              required: ["formatting", "passiveVoice", "actionVerbs", "contactInfo"]
            },
            missingKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Top 8-12 industry terms, soft/hard skills, or technological keywords that are conspicuously absent"
            },
            bulletAnalysis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING, description: "Original weak bullet point found in resume" },
                  critique: { type: Type.STRING, description: "Why it is weak (lacks numbers, vague, doesn't start with strong verb)" },
                  suggestion: { type: Type.STRING, description: "Enhanced, metric-rich rewrite using the XYZ format" }
                },
                required: ["original", "critique", "suggestion"]
              },
              description: "Detailed analysis of 3-5 weak bullet points detected inside the work or project sections"
            },
            actionPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Step-by-step prioritization of direct tasks required to improve the resume ATS rating"
            }
          },
          required: ["score", "breakdown", "feedback", "missingKeywords", "bulletAnalysis", "actionPlan"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      return res.status(500).json({ error: "No response text received from the analysis engine." });
    }

    // Increment analysis logs if they are logged in
    if (userId) {
      const db = readDb();
      const user = db.users.find(u => u.id === userId);
      if (user) {
        user.analysisCount = (user.analysisCount || 0) + 1;
        writeDb(db);
      }
    }

    res.json(JSON.parse(responseText.trim()));
  } catch (err) {
    handleAPIError(res, err, "Error during resume analysis");
  }
});

// 2. Job Description Gap Analyser
app.post("/api/match-job", async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ error: "Both resumeText and jobDescription are required fields." });
    }

    // Check optional token parameters
    const optUser = getOptionalUser(req);
    const userId = optUser ? optUser.id : null;

    if (userId) {
      const db = readDb();
      const user = db.users.find(u => u.id === userId);
      if (user && !user.isPremium && (user.analysisCount || 0) >= 3) {
        return res.status(403).json({
          error: "Free Limit Reached",
          message: "You have matched 3 resumes under the Free plan. To perform more alignment checks and access deep ATS keyword matching, please upgrade to Premium."
        });
      }
    }

    const ai = getAIInstance();
    const prompt = `
      Compare the following resume against the given target job description. Identify skills gaps, keyword fitment, and give structural advice on modifying the resume to match the job post.

      Resume Text:
      """
      ${resumeText}
      """

      Job Description:
      """
      ${jobDescription}
      """
    `;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a professional ATS matching engine. Review the resume against the target definition and calculate exact match metrics, missing skills, keyword frequency overlaps, and provide concrete, exact suggestions on rewording work experience items to improve the hiring match probability.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchScore: { type: Type.INTEGER, description: "Match percentage rating from 0 to 100" },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Important core skills, toolkits, or terms specified in JD but missing from the resume."
            },
            keywordGap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  keyword: { type: Type.STRING },
                  expectedCount: { type: Type.INTEGER, description: "Estimated expectation frequency in the job post" },
                  foundCount: { type: Type.INTEGER, description: "Detected frequency inside the resume" }
                },
                required: ["keyword", "expectedCount", "foundCount"]
              },
              description: "Count discrepancies for primary keywords"
            },
            bulletTailoringSuggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  original: { type: Type.STRING, description: "Relevant line in resume that can be customized" },
                  modified: { type: Type.STRING, description: "Tailored update explicitly injecting target keywords or solving requirements" },
                  reason: { type: Type.STRING, description: "Why this tailored rewrite improves alignment with the target role" }
                },
                required: ["original", "modified", "reason"]
              },
              description: "3 highly tailored recommendations of modifying experience items directly related to the JD"
            },
            generalAssessment: {
              type: Type.STRING,
              description: "Comprehensive summary of alignment gaps, recruiter hurdles, and overall strategy."
            }
          },
          required: ["matchScore", "missingSkills", "keywordGap", "bulletTailoringSuggestions", "generalAssessment"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      return res.status(500).json({ error: "No response text received from the matching engine." });
    }

    // Increment analysis logs if they are logged in
    if (userId) {
      const db = readDb();
      const user = db.users.find(u => u.id === userId);
      if (user) {
        user.analysisCount = (user.analysisCount || 0) + 1;
        writeDb(db);
      }
    }

    res.json(JSON.parse(responseText.trim()));
  } catch (err) {
    handleAPIError(res, err, "Error during job description match");
  }
});

// 3. LinkedIn Profile Review
app.post("/api/linkedin-review", async (req, res) => {
  try {
    const { linkedinSectionText, sectionType } = req.body; // e.g. "headline", "about", "experience"
    if (!linkedinSectionText) {
      return res.status(400).json({ error: "linkedinSectionText contains no text to review." });
    }

    // Check optional token parameters
    const optUser = getOptionalUser(req);
    const userId = optUser ? optUser.id : null;

    if (userId) {
      const db = readDb();
      const user = db.users.find(u => u.id === userId);
      if (user && !user.isPremium && (user.analysisCount || 0) >= 3) {
        return res.status(403).json({
          error: "Free Limit Reached",
          message: "You have reviewed 3 assets under the Free plan. Please upgrade to Premium in the Upgrades tab to scan more profiles."
        });
      }
    }

    const ai = getAIInstance();
    const prompt = `
      Analyze and optimize the following LinkedIn section (${sectionType || "general profile content"}). 
      Provide scoring, direct recruiter-style critiques, and a fully polished, rewritten replacement that is highly optimized for search, engagement, and professional branding.

      LinkedIn Text:
      """
      ${linkedinSectionText}
      """
    `;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a professional executive brand designer and LinkedIn strategist. Enhance titles, taglines, about sections, and career item write-ups to boost recruiter search rankings, readability, call-to-action hooks, and executive visibility.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            profileScore: { type: Type.INTEGER, description: "Optimisation rating from 0 to 100" },
            impactCritique: { type: Type.STRING, description: "General critique of initial text (e.g. lacks tone, keywords, or structure)" },
            sectionCritique: { type: Type.STRING, description: "Detailed check regarding missing components, calls to action, or structure errors" },
            rewrittenVersion: { type: Type.STRING, description: "The completely rewritten, beautiful, polished LinkedIn copy with linebreaks, structured headings or emojis if fitting." }
          },
          required: ["profileScore", "impactCritique", "sectionCritique", "rewrittenVersion"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      return res.status(500).json({ error: "No response from LinkedIn review engine." });
    }

    // Increment analysis logs if they are logged in
    if (userId) {
      const db = readDb();
      const user = db.users.find(u => u.id === userId);
      if (user) {
        user.analysisCount = (user.analysisCount || 0) + 1;
        writeDb(db);
      }
    }

    res.json(JSON.parse(responseText.trim()));
  } catch (err) {
    handleAPIError(res, err, "Error during LinkedIn profile review");
  }
});

// 4. Single Bullet Point Rewriting Tool (XYZ Formula)
app.post("/api/bullet-rewrite", async (req, res) => {
  try {
    const { bulletPoint, targetRole } = req.body;
    if (!bulletPoint) {
      return res.status(400).json({ error: "bulletPoint payload is required." });
    }

    const ai = getAIInstance();
    const prompt = `
      Rewrite this resume bullet point using Google's XYZ formula:
      - "Accomplished [X] as measured by [Y], by doing [Z]"
      Targeting the role of: ${targetRole || "General Professional"}

      Original bullet point:
      "${bulletPoint}"
    `;

    const response = await generateContentWithRetry({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert technical editor. Transform weak description statements into metric-driven action results. Where exact numbers aren't supplied, use realistic placeholder values (e.g., '15%', '$20K', '4-man team') to show the user where and how they should customize their accomplishments.",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            original: { type: Type.STRING },
            rewritten: { type: Type.STRING, description: "Highly polished bullet structured precisely on X-Y-Z formula" },
            explanation: { type: Type.STRING, description: "Step by step breakdown explaining how XYZ variables were formulated" },
            metricsInjected: { type: Type.BOOLEAN, description: "Successfully injected a measurable metric/placeholder" }
          },
          required: ["original", "rewritten", "explanation", "metricsInjected"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      return res.status(500).json({ error: "No response from bullet editor." });
    }

    res.json(JSON.parse(responseText.trim()));
  } catch (err) {
    handleAPIError(res, err, "Error during single bullet rewrite");
  }
});

// --- VITE AND STATIC SERVING MIDDLEWARE ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Resume Reviewer Backend] Running at http://localhost:${PORT}`);
  });
}

startServer();
