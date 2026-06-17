export const TECHNICAL_GUIDE_MARKDOWN = `### Part 1: Architecture & Feature Breakdown

This platform is modeled directly after industry gold-standards like **Resume Worded** and **VMock**. The goal of a professional resume reviewer is to transition a candidate's resume from a descriptive list of chores into an impact-focused, metric-backed story aligned with ATS indexing parsers.

#### Major Features & Implementation Logics

1. **ATS Compatibility Scoring (0-100)**
   - **Parser Logic:** Validates the presence of clear standard headings (\`Experience\`, \`Education\`, \`Skills\`). Penalizes layout elements like multiple columns, complex tables, images, or graphical rating bars which break traditional schema parsers.
   - **Formulas:** Evaluates visual density, sentence counts, and specific contact triggers.

2. **Recruiter-Style Instant Feedback**
   - **Reviewer Personality:** Evaluates and critiques formatting, excessive buzzwords, passive phrasing, and contact details. It checks:
     - **Contact Validation:** Presence of phone patterns, corporate-standard email addresses, portfolio links (GitHub, Behance, personal domain), and an active LinkedIn URL.
     - **Style Auditing:** Flags lines like *"Responsible for facilitating meetings"* and prompts to switch to *"Spearheaded cross-functional standups"*.

3. **Keyword Optimization & Frequency Gap**
   - **Semantic Search vs Exact Match:** Traditional ATS relies heavily on keyword matching. The system parses the resume's skills or experience sections and cross-references them with industry-specific keyword vocabularies (extracted dynamically or based on standard profiles) to identify critical gaps.

4. **Job Description Comparison (JD Match)**
   - **Overlap Analysis:** Extracts primary nouns, technologies, and action requirements from a user-supplied Job Description (JD).
   - **Cosine Similarity:** Translates both texts into TF-IDF vector representations or performs semantic comparison to output a percentage match score, indicating how closely the resume aligns.

5. **XYZ Bullet Point Analysis**
   - **Google XYZ Formula:** Tracks whether a bullet point fits:
     $$\\text{Accomplished [X] as measured by [Y], by doing [Z]}$$
   - **Parsing Check:** Checks if a line contains numbers (percentages, currency, time indices), action verbs, and explanatory clauses.

6. **LinkedIn Profile Reviewer**
   - Optimizes high-converting copy sections like public **headlines**, **about descriptions**, and **experiences** to rank on LinkedIn Recruiter search indexes.

---

### Part 2: Technical Stack Comparison

An undergraduate Electronics & Communication Engineering (ECE) student building this for their profile should select a stack based on their timeframe and learning objectives:

| Evaluation Metric | Option A: Fastest Prototype (1-2 Weeks) | Option B: Production-Grade Portfolio (3-4 Weeks) |
| :--- | :--- | :--- |
| **Frontend Framework** | **Streamlit** (Python-only reactive components) | **React.js** + TypeScript + Tailwind CSS |
| **Backend Engine** | Implicit Python Threading (integrated in Streamlit) | **FastAPI** (Python async routing, ASGI) |
| **Database Storage** | SQLite / Local Pickle Storage | **PostgreSQL** or Cloud Firestore DB |
| **File Parsing Core** | \`PyMuPDF\` or \`pdfminer.six\` (Python libraries) | Serverless Workers / FastAPI \`PyPDF\` processing |
| **AI / NLP Interface** | Directly calling OpenAI API or Groq LLaMA models | \`spaCy\` / \`LangChain\` + Gemini/OpenAI API + \`scikit-learn\` |
| **Target Audience** | Quick validation, proof-of-concept hackathons | Recruiting agencies, production users, full-scale SaaS |
| **Complexity Level** | Low-Medium (highly constrained UI templates) | Medium-High (robust API specs, production state) |

*Recommendation:* For an Indian ECE student, **Option B** is significantly more impressive to tech recruiters as it demonstrates your ability to work on a modern, distributed full-stack architecture (including APIs, state management, and responsive frontend design).

---

### Part 3: The Scoring Algorithm

Our Applicant Tracking System score is calculated with a weighted composite logic balancing hard keywords, experience, projects, education, and typographical readability:

$$
\\text{Score} = (W_K \\cdot K) + (W_E \\cdot E) + (W_P \\cdot P) + (W_D \\cdot D) + (W_F \\cdot F)
$$

Where the weights ($W$) and values are assigned as follows:

- **$K$ (Keyword Match Weight - 40%):** Matches critical skills, frameworks, and tools in the target domain or supplied Job Description.
- **$E$ (Experience Relevance Weight - 25%):** Checks for career growth, job titles, and consistent employment ranges.
- **$P$ (Project/Bullet Impact Weight - 20%):** Measures quantitative metrics, percentages, dollar signs, and action verbs.
- **$D$ (Education & Certifications Weight - 10%):** Confirms degrees, university branding, and professional certificates.
- **$F$ (Formatting & Readability Weight - 5%):** Penalizes poor spelling, passive voice, multiple columns, and complex tables.

---

### Part 4: Step-by-Step 4-Week Roadmap

#### 📅 Week 1: Core Backend & PDF Parsing (FastAPI)
- **Step 1.1:** Initialize the FastAPI directory and set up a Python virtual environment.
- **Step 1.2:** Write the PDF extraction controller. Standard ATS parsers extract raw text block-by-block.
- **Step 1.3:** Build Python helper classes to parse contact information using regex (emails, phone patterns, URLs).
- **Step 1.4:** Create POST endpoints for \`/api/analyze\` and \`/api/match\` to ingest resume text and return structured JSON reviews.

#### 📅 Week 2: Frontend Dashboard (React + TypeScript)
- **Step 2.1:** Create a React App using Vite, configured with TypeScript and Tailwind CSS.
- **Step 2.2:** Establish a clean global state to store resume data, JD entries, and API review responses.
- **Step 2.3:** Build a modern **File Dropzone** component allowing drag-and-drop or pasting.
- **Step 2.4:** Build dynamic, responsive dashboard visuals including score gauges (using Tailwind gradients) and detailed breakdown panels.

#### 📅 Week 3: Advanced Scoring & XYZ Engine
- **Step 3.1:** Implement the keyword gap finder. Use NLP libraries like \`spaCy\` or call LLMs with structured outputs to identify matching categories.
- **Step 3.2:** Develop an interactive **Bullet Point Editor**. Add an endpoint where a user inputs a weak statement, and the backend converts it into a Google-approved XYZ bullet.
- **Step 3.3:** Code the **Bullet Examples Catalog** categorized by discipline, allowing users to search, filter, and reference high-quality bullet styles.

#### 📅 Week 4: Verification, Polish & Deployment
- **Step 4.1:** Secure API keys by moving them to environment variables on the cloud server.
- **Step 4.2:** Build an authentication module using Firebase Auth or JWT.
- **Step 4.3:** Set up a database (PostgreSQL or SQLite) to save analyzed resume histories.
- **Step 4.4:** Deploy the backend on **Render/Railway** and front-static assets on **Vercel/Netlify**.

---

### Part 5: Actionable Code Snippets

Here is a production-ready, fully commented FastAPI code snippet that parses text, calculates key metrics, and interfaces with GenAI models.

\`\`\`python
# main.py
import re
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pypdf # Safe, modern PDF parsing
import google.generativeai as genai # Modern Google AI client
import os

app = FastAPI(title="ATS Resume Engine API", version="1.0")

# Enable CORS for React frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize GenAI engine using local environment secrets
genai.configure(api_key=os.getenv("GEMINI_API_KEY", "YOUR_FALLBACK_KEY_HERE"))

class JobMatchRequest(BaseModel):
    resume_text: str
    job_description: str

def extract_text_from_pdf(file: UploadFile) -> str:
    """Helper method to read uploaded PDF files using PyPDF."""
    try:
        reader = pypdf.PdfReader(file.file)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\\n"
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse PDF file: {str(e)}")

def check_basic_contact_info(text: str) -> dict:
    """Uses regex patterns to validate contact parameters."""
    email_pattern = r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\\.[a-zA-Z0-9-.]+'
    phone_pattern = r'\\+?\\d{1,4}[ .\\-]?\\(?\\d{1,3}\\)?[ .\\-]?\\d{1,4}[ .\\-]?\\d{1,4}[ .\\-]?\\d{1,9}'
    linkedin_pattern = r'linkedin\\.com/in/[a-zA-Z0-9\\-]+'
    
    has_email = bool(re.search(email_pattern, text))
    has_phone = bool(re.search(phone_pattern, text))
    has_linkedin = bool(re.search(linkedin_pattern, text))
    
    return {
        "email_found": has_email,
        "phone_found": has_phone,
        "linkedin_found": has_linkedin
    }

@app.post("/api/parse-and-analyze")
async def parse_and_analyze(file: UploadFile = File(...)):
    """
    Core entry point: Ingests a raw PDF resume, extracts the characters,
    performs raw syntax checks, and queries Gemini 3.5 Flash for the full resume audit.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF uploads are currently accepted.")
        
    # 1. Extract raw character text
    raw_text = extract_text_from_pdf(file)
    if not raw_text.strip():
         raise HTTPException(status_code=400, detail="PDF contains empty characters or scanned images (requires OCR).")
         
    # 2. Check basic mechanical traits
    contact_checks = check_basic_contact_info(raw_text)
    
    # 3. Model interaction using google-generativeai with JSON schemas
    try:
        model = genai.GenerativeModel("gemini-1.5-flash") # Or "gemini-2.5-flash" depending on target
        prompt = f"""
        You are an elite Applicant Tracking System (ATS) evaluator. 
        Analyze the following resume characters and return a JSON object with keys:
        - "score" (0-100)
        - "formatting_critiques" (list of strings)
        - "passive_voice_instances" (list of strings)
        - "suggested_xyz_bullets" (list of objects with keys "original", "improved")
        
        Resume text:
        {raw_text}
        """
        
        response = model.generate_content(
            prompt,
            generation_config={"response_mime_type": "application/json"}
        )
        
        return {
            "success": True,
            "filename": file.filename,
            "contact_audit": contact_checks,
            "ai_analysis": response.text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM Engine Connection Failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
\`\`\`

---

### Part 6: Open-Source Reference Projects

To accelerate your velocity, explore and clone these prominent GitHub templates. Study their architecture, parsing wrappers, and Prompt engineering setups:

1. **[shivamr021 / ai-resume-builder-reviewer](https://github.com/shivamr021/ai-resume-builder-reviewer)**
   - *Technical Focus:* Excellent case study for high-speed Streamlit dashboards parsing files with \`PyPDF2\`. Great demonstration of basic system-prompt structuring for resume-to-recruiter chat models.
2. **[pendem.teja08 / building-ai-powered-resume-screening](https://github.com/pendem.teja08/building-ai-powered-resume-screening)**
   - *Technical Focus:* Features a clear, decoupled modern architecture: React.js on the client client, FastAPI doing heavy computation on the server, and \`spaCy\` conducting custom entity extractions.
3. **[Anirudh-A-V / open-resume-analyzer](https://github.com/Anirudh-A-V/open-resume-analyzer)**
   - *Technical Focus:* Utilizes a robust Django framework, parsing templates using Python-docx, showing deep keyword density evaluations, scoring vectors, and providing automated layout audits.
`;
