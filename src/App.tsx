import React, { useState, useEffect } from "react";
import {
  FileText,
  Search,
  CheckCircle2,
  Target,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Linkedin,
  BookOpen,
  Terminal,
  Copy,
  Check,
  ChevronRight,
  Sliders,
  ExternalLink,
  Award,
  TrendingUp,
  FileCheck,
  Info,
  History,
  CreditCard,
  LogOut,
  LogIn,
  FolderHeart,
  ShieldCheck,
  User,
  Trash2,
  Lock,
  Bookmark,
  Sparkle
} from "lucide-react";
import { BULLET_SAMPLES } from "./data/bullets";
import { TECHNICAL_GUIDE_MARKDOWN } from "./data/guideMarkdown";
import { ResumeAnalysis, JobMatch, LinkedInReview, BulletRewrite } from "./types";
import ResumeUploader from "./components/ResumeUploader";

export default function App() {
  // Navigation Tabs for Interactive App Panel (Including History/Logs & Upgrades/Pricing tabs)
  const [activeAppTab, setActiveAppTab] = useState<"analysis" | "jd-match" | "bullet-polish" | "linkedin" | "library" | "history" | "pricing">("analysis");
  
  // Navigation Tabs for Blueprint Documentation
  const [activeGuideTab, setActiveGuideTab] = useState<"arch" | "stack" | "formula" | "roadmap" | "code" | "projects">("arch");

  // State pointers
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [linkedinSectionText, setLinkedinSectionText] = useState("");
  const [linkedinSectionType, setLinkedinSectionType] = useState("about");
  const [singleBullet, setSingleBullet] = useState("");
  const [targetRole, setTargetRole] = useState("Software Engineer");

  // API Call Status States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isMatching, setIsMatching] = useState(false);
  const [isRewritingBullet, setIsRewritingBullet] = useState(false);
  const [isReviewingLinkedin, setIsReviewingLinkedin] = useState(false);

  // API Responses
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysis | null>(null);
  const [jobMatchResult, setJobMatchResult] = useState<JobMatch | null>(null);
  const [linkedinResult, setLinkedinResult] = useState<LinkedInReview | null>(null);
  const [bulletResult, setBulletResult] = useState<BulletRewrite | null>(null);

  // User Session & Authentication States
  const [token, setToken] = useState<string>(() => localStorage.getItem("token") || "");
  const [userEmail, setUserEmail] = useState<string>(() => localStorage.getItem("userEmail") || "");
  const [isPremium, setIsPremium] = useState<boolean>(() => localStorage.getItem("isPremium") === "true");
  const [analysisCount, setAnalysisCount] = useState<number>(0);

  // Authenticaton Dialog / UI states
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [authView, setAuthView] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Persistent History Logging State
  const [savedHistory, setSavedHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [activeHistoryDetail, setActiveHistoryDetail] = useState<any | null>(null);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [isSavingAnalysis, setIsSavingAnalysis] = useState(false);

  // Error Messages
  const [apiError, setApiError] = useState<string | null>(null);

  // Bullet library browse helper state
  const [bulletFilter, setBulletFilter] = useState("All");
  const [bulletSearch, setBulletSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  // Quick Samples loaders
  const loadWeakResumeSample = () => {
    setResumeText(`Rahul Verma
Delhi, NCR, India
rahul.verma.engineer@gmail.com | +91 98765 43210

EDUCATION:
B.Tech in Electronics and Communication Engineering (ECE)
Delhi Technological University (DTU), New Delhi (CGPA: 6.8 / 10.0)

WORK EXPERIENCE:
Software Engineering Intern - WebSystem Solutions (May 2025 - July 2025)
- I was responsible for looking over the database and making simple queries.
- Helped the team code basic HTML/CSS components for the web portal.
- Did some python scripting work for checking files.
- Attended standup meetings every single morning.

PROJECTS:
Calculator Engineering App
- Made a basic calculator app on my computer using python.
- It used Tkinter styling library.
- Used simple lists to store mathematical transactions.

SKILLS:
Python, Java, Basic C++, HTML, Microsoft Excel, communication skills, hard working.`);
  };

  const loadSampleJD = () => {
    setJobDescription(`Software Developer I (Full-Stack Python & React focus)
Location: Bengaluru / Remote

About the Role:
We are seeking a results-driven Junior Full-Stack Engineer who can bridge robust backends with beautiful digital experiences. You will write asynchronous backend web APIs and design fluid client-side states.

Requirements:
- 1+ years writing clean, standard code in Python (FastAPI, Django, or Flask).
- Solid exposure to modern React frontend frameworks with hooks, state control, and Tailwind CSS.
- Familiarity with SQL database performance metrics (PostgreSQL or MySQL) and query indexing.
- Experience with Git, collaborative pull-requests, and containerization tooling like Docker.
- A strong emphasis on including metric-driven impact on prior projects (e.g., % speed improvements, downtime mitigations, or user scale).`);
  };

  const loadWeakLinkedInSample = () => {
    setLinkedinSectionText(`Hey, I'm Rahul! I'm an ECE student who is into coding. Currently studying and looking for an internship or job in software or core electronics. I know python and like debugging systems. Contact me if you have any open positions!`);
  };

  // Automated loader for background history synchronisation
  useEffect(() => {
    if (token) {
      fetchHistory();
    }
  }, [token]);

  // Auth Handler: Login
  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Email and password are required.");
      return;
    }
    setAuthError(null);
    setIsAuthLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid credentials.");

      localStorage.setItem("token", data.token);
      localStorage.setItem("userEmail", data.user.email);
      localStorage.setItem("isPremium", String(data.user.isPremium));

      setToken(data.token);
      setUserEmail(data.user.email);
      setIsPremium(data.user.isPremium);
      setLoginModalOpen(false);
      setAuthEmail("");
      setAuthPassword("");
      
      // Auto-load historical reports for this session
      fetchHistory(data.token);
    } catch (err: any) {
      setAuthError(err.message || "Login authentication failed.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Auth Handler: Signup
  const handleSignup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Email and password are required.");
      return;
    }
    if (authPassword.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }
    setAuthError(null);
    setIsAuthLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "An account with that email already exists.");

      localStorage.setItem("token", data.token);
      localStorage.setItem("userEmail", data.user.email);
      localStorage.setItem("isPremium", String(data.user.isPremium));

      setToken(data.token);
      setUserEmail(data.user.email);
      setIsPremium(data.user.isPremium);
      setLoginModalOpen(false);
      setAuthEmail("");
      setAuthPassword("");
      setSavedHistory([]);
    } catch (err: any) {
      setAuthError(err.message || "Failed creating account.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Auth Handler: Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("isPremium");
    setToken("");
    setUserEmail("");
    setIsPremium(false);
    setSavedHistory([]);
    setActiveHistoryDetail(null);
    if (activeAppTab === "history") {
      setActiveAppTab("analysis");
    }
  };

  // History Helper: Load Saved
  const fetchHistory = async (tokenToUse?: string) => {
    const activeToken = tokenToUse || token;
    if (!activeToken) return;
    setIsLoadingHistory(true);
    try {
      const res = await fetch("/api/analyses/my-history", {
        headers: { "Authorization": `Bearer ${activeToken}` }
      });
      const data = await res.json();
      if (res.ok) {
        setSavedHistory(data);
      }
    } catch (err) {
      console.error("Error retrieving logs history:", err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  // Helper: Save current evaluation report
  const handleSaveCurrentReport = async (typeName: string, resultsObj: any) => {
    if (!token) {
      setAuthView("login");
      setLoginModalOpen(true);
      return;
    }
    setIsSavingAnalysis(true);
    setSaveSuccessMessage(null);
    try {
      // Create a nice human label for the resume
      const firstLine = resumeText.split("\n")[0]?.trim();
      const resumeNameToSave = (firstLine && firstLine.length < 50) ? `${firstLine} (${typeName})` : `Resume Analysis (${typeName})`;
      
      const res = await fetch("/api/analyses/save", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          resumeName: resumeNameToSave,
          resumeText,
          results: resultsObj,
          jobDescription: typeName === "JD Match" ? jobDescription : undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save endpoint failed.");

      setSaveSuccessMessage("Saved successfully to your Profile logs!");
      fetchHistory();
      setTimeout(() => setSaveSuccessMessage(null), 3500);
    } catch (err: any) {
      setApiError(err.message || "Could not save the analysis.");
    } finally {
      setIsSavingAnalysis(false);
    }
  };

  // Helper: Delete Saved analysis
  const handleDeleteHistoryItem = async (itemId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/analyses/${itemId}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setSavedHistory(prev => prev.filter(item => item.id !== itemId));
        if (activeHistoryDetail?.id === itemId) {
          setActiveHistoryDetail(null);
        }
      } else {
        const data = await res.json();
        throw new Error(data.error || "Delete call rejected.");
      }
    } catch (err: any) {
      setApiError(err.message || "Failed removing historical record.");
    }
  };

  // Helper: Simulated sandbox subscription billing toggle
  const handleTogglePremiumSandbox = async () => {
    if (!token) {
      setAuthView("login");
      setLoginModalOpen(true);
      return;
    }
    try {
      const res = await fetch("/api/user/toggle-premium", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Premium trigger failed.");

      localStorage.setItem("token", data.token);
      localStorage.setItem("isPremium", String(data.isPremium));
      setToken(data.token);
      setIsPremium(data.isPremium);
    } catch (err: any) {
      setApiError(err.message || "Simulation error toggling premium.");
    }
  };

  // API Triggers
  const handleAnalyzeResume = async () => {
    if (!resumeText.trim()) {
      setApiError("Please paste or upload your resume characters first.");
      return;
    }
    setIsAnalyzing(true);
    setApiError(null);
    setAnalysisResult(null);

    try {
      const fetchHeaders: any = { "Content-Type": "application/json" };
      if (token) {
        fetchHeaders["Authorization"] = `Bearer ${token}`;
      }
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: fetchHeaders,
        body: JSON.stringify({ resumeText }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed resume processing");
      }
      setAnalysisResult(data);
    } catch (err: any) {
      setApiError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleMatchJob = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setApiError("Both your Resume text and the target Job Description are required for matching.");
      return;
    }
    setIsMatching(true);
    setApiError(null);
    setJobMatchResult(null);

    try {
      const fetchHeaders: any = { "Content-Type": "application/json" };
      if (token) {
        fetchHeaders["Authorization"] = `Bearer ${token}`;
      }
      const response = await fetch("/api/match-job", {
        method: "POST",
        headers: fetchHeaders,
        body: JSON.stringify({ resumeText, jobDescription }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed JD gap comparison");
      }
      setJobMatchResult(data);
    } catch (err: any) {
      setApiError(err.message || "An unexpected error occurred during job matching.");
    } finally {
      setIsMatching(false);
    }
  };

  const handleRewriteBullet = async (textToUse?: string) => {
    const rawBullet = textToUse || singleBullet;
    if (!rawBullet.trim()) {
      setApiError("Please enter a bullet point to rewrite.");
      return;
    }
    setIsRewritingBullet(true);
    setApiError(null);
    setBulletResult(null);

    try {
      const fetchHeaders: any = { "Content-Type": "application/json" };
      if (token) {
        fetchHeaders["Authorization"] = `Bearer ${token}`;
      }
      const response = await fetch("/api/bullet-rewrite", {
        method: "POST",
        headers: fetchHeaders,
        body: JSON.stringify({ bulletPoint: rawBullet, targetRole }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed bullet rewriting");
      }
      setBulletResult(data);
    } catch (err: any) {
      setApiError(err.message || "An unexpected error occurred during bullet rewriting.");
    } finally {
      setIsRewritingBullet(false);
    }
  };

  const handleReviewLinkedIn = async () => {
    if (!linkedinSectionText.trim()) {
      setApiError("Please enter some Profile text to critique.");
      return;
    }
    setIsReviewingLinkedin(true);
    setApiError(null);
    setLinkedinResult(null);

    try {
      const fetchHeaders: any = { "Content-Type": "application/json" };
      if (token) {
        fetchHeaders["Authorization"] = `Bearer ${token}`;
      }
      const response = await fetch("/api/linkedin-review", {
        method: "POST",
        headers: fetchHeaders,
        body: JSON.stringify({ 
          linkedinSectionText, 
          sectionType: linkedinSectionType 
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed LinkedIn review");
      }
      setLinkedinResult(data);
    } catch (err: any) {
      setApiError(err.message || "An unexpected error occurred during LinkedIn review.");
    } finally {
      setIsReviewingLinkedin(false);
    }
  };

  // Utilities
  const copyToClipboard = (text: string, id?: string) => {
    navigator.clipboard.writeText(text);
    if (id) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } else {
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    }
  };

  const selectBulletForRewrite = (original: string) => {
    setSingleBullet(original);
    setActiveAppTab("bullet-polish");
    setBulletResult(null);
  };

  // Bullet filter engine
  const filteredBullets = BULLET_SAMPLES.filter((b) => {
    const matchesCat = bulletFilter === "All" || b.category === bulletFilter;
    const matchesSearch = 
      b.original.toLowerCase().includes(bulletSearch.toLowerCase()) ||
      b.enhanced.toLowerCase().includes(bulletSearch.toLowerCase()) ||
      b.actionVerb.toLowerCase().includes(bulletSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 font-sans flex flex-col antialiased">
      {/* 
        ---------------------------------------------------------
        HEADER SECTION
        ---------------------------------------------------------
      */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-50 px-6 py-4 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
              R
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2">
                ResumeEdge Critic
                <span className="bg-blue-50 text-blue-700 text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-full border border-blue-100">
                  Sleek Interface
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium">Professional recruiter grading simulator & actionable portfolio developer handbook</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {token ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border bg-slate-50 border-slate-200/80 text-xs">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span className="text-slate-700 font-medium max-w-[130px] truncate">{userEmail}</span>
                </div>
                {isPremium ? (
                  <span className="flex items-center gap-1 bg-amber-50 text-amber-700 text-[11px] font-bold px-2.5 py-1 rounded-full border border-amber-200 shadow-2xs">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                    Premium Tier
                  </span>
                ) : (
                  <span className="bg-slate-100 text-slate-600 text-[11px] font-medium px-2.5 py-1 rounded-full border border-slate-200">
                    Free Plan
                  </span>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-xs text-rose-600 font-semibold px-3 py-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setAuthView("login");
                    setAuthError(null);
                    setLoginModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 text-xs text-slate-700 font-semibold px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 shadow-2xs transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-slate-500" />
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthView("signup");
                    setAuthError(null);
                    setLoginModalOpen(true);
                  }}
                  className="flex items-center gap-1 bg-blue-600 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg hover:bg-blue-700 shadow-xs transition cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 
        ---------------------------------------------------------
        ERROR PANEL
        ---------------------------------------------------------
      */}
      {apiError && (
        <div className="bg-rose-50 border-b border-rose-200 text-rose-800 px-6 py-3 text-sm flex items-center justify-between gap-3">
          <div className="max-w-7xl mx-auto flex items-center gap-2 w-full">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500 animate-pulse" />
            <div className="flex-1">
              <strong className="font-semibold">Backend Error:</strong> {apiError}
            </div>
            <button 
              onClick={() => setApiError(null)}
              className="text-xs bg-rose-100 hover:bg-rose-200 text-rose-700 px-2.5 py-1 rounded-lg transition font-semibold"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* 
        ---------------------------------------------------------
        MAIN COMPONENT GRID
        ---------------------------------------------------------
      */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* 
          =======================================================
          LEFT COLUMN: DYNAMIC INTERACTIVE CORE APPLICATION (7 Cols)
          =======================================================
        */}
        <section className="lg:col-span-7 flex flex-col bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm">
          
          {/* Main App Mode Controls */}
          <div className="bg-slate-50/90 p-2.5 border-b border-slate-200/80 flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveAppTab("analysis")}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                activeAppTab === "analysis"
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <FileCheck className="w-3.5 h-3.5" />
              1. Resume Scorer
            </button>
            <button
              onClick={() => setActiveAppTab("jd-match")}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                activeAppTab === "jd-match"
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              2. JD Matcher
            </button>
            <button
              onClick={() => setActiveAppTab("bullet-polish")}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                activeAppTab === "bullet-polish"
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              3. XYZ Bullet Polish
            </button>
            <button
              onClick={() => setActiveAppTab("linkedin")}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                activeAppTab === "linkedin"
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Linkedin className="w-3.5 h-3.5" />
              4. LinkedIn Audit
            </button>
            <button
              onClick={() => setActiveAppTab("library")}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                activeAppTab === "library"
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              5. Catalog Library
            </button>
            <button
              onClick={() => {
                setActiveAppTab("history");
                // Refresh logs if they are logged in and view logs
                if (token) {
                  fetchHistory();
                }
              }}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                activeAppTab === "history"
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-500/10"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <History className="w-3.5 h-3.5" />
              6. History Log
            </button>
            <button
              onClick={() => setActiveAppTab("pricing")}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                activeAppTab === "pricing"
                  ? "bg-amber-600 text-white shadow-sm shadow-amber-500/15"
                  : "text-amber-700 bg-amber-50/50 border border-amber-200/50 hover:bg-amber-100 hover:text-amber-900"
              }`}
            >
              <CreditCard className="w-3.5 h-3.5 text-amber-500" />
              Upgrade Tier
            </button>
          </div>

          <div className="p-6 flex-1 flex flex-col gap-6 overflow-y-auto bg-white" style={{ maxHeight: "75vh" }}>

            {/* 
              TAB 1: CORE RESUME REVIEWER & ATS GRADER
            */}
            {activeAppTab === "analysis" && (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-1.5">
                      <FileCheck className="w-5 h-5 text-blue-600" />
                      ATS Grader & Recruiter Feedback Engine
                    </h3>
                    <p className="text-xs text-slate-500">
                      Evaluates metrics, layout clarity, passive voice structures, and outputs grading indices.
                    </p>
                  </div>
                </div>

                {/* Option A: Direct File-Based Resume Upload Section */}
                <div className="bg-white border border-slate-205 p-5 rounded-2xl shadow-3xs flex flex-col gap-2.5">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block font-sans">
                    Option A: Drag &amp; Drop Your Resume File (Recommended)
                  </span>
                  <ResumeUploader 
                    token={token} 
                    onTextExtracted={(text) => setResumeText(text)} 
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-705 block uppercase tracking-wider">
                    Option B: Edit or Paste Resume Content (Markdown or Plain Text):
                  </label>
                  <textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Provide your complete resume sections here. Paste your contact, experience, skills and university lists for analysis..."
                    className="w-full h-44 bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 resize-none"
                  />
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Characters: {resumeText.length} | Lines: {resumeText.split("\n").filter(Boolean).length}</span>
                    <span className="font-medium">No personal files are stored. Secure TLS execution.</span>
                  </div>
                </div>

                <button
                  onClick={handleAnalyzeResume}
                  disabled={isAnalyzing || !resumeText.trim()}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-all duration-150 shadow-sm ${
                    isAnalyzing || !resumeText.trim()
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-md shadow-blue-500/10 active:scale-[0.99]"
                  }`}
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Recruiter Engine Reviewing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate ATS Score Report
                    </>
                  )}
                </button>

                {/* ATS Scoring Response */}
                {analysisResult && (
                  <div className="mt-4 border border-slate-200/80 bg-slate-50/50 p-5 rounded-2xl flex flex-col gap-6 animate-slideUp">
                    {/* Gauge Top Section */}
                    <div className="flex flex-col sm:flex-row items-center gap-5 pb-5 border-b border-slate-200/80">
                      
                      {/* Metric Circle */}
                      <div className="relative flex items-center justify-center shrink-0">
                        <svg className="w-24 h-24 transform -rotate-90">
                          {/* Track */}
                          <circle cx="48" cy="48" r="40" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                          {/* Bar */}
                          <circle 
                            cx="48" cy="48" r="40" 
                            stroke={analysisResult.score >= 80 ? "#10b981" : analysisResult.score >= 60 ? "#f59e0b" : "#ef4444"} 
                            strokeWidth="8" fill="transparent" 
                            strokeDasharray={2 * Math.PI * 40}
                            strokeDashoffset={2 * Math.PI * 40 * (1 - analysisResult.score / 100)}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <span className="absolute font-sans font-extrabold text-2xl text-slate-800 animate-pulse">
                          {analysisResult.score}
                        </span>
                      </div>

                      <div className="flex-1 text-center sm:text-left">
                        <div className="flex items-center gap-3 justify-center sm:justify-start flex-wrap">
                          <div className="flex items-center gap-2">
                            <h4 className="text-lg font-display font-bold text-slate-900">Overall ATS Score</h4>
                            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                              analysisResult.score >= 80 ? "bg-emerald-100 text-emerald-800" : analysisResult.score >= 60 ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"
                            }`}>
                              {analysisResult.score >= 80 ? "Excellent" : analysisResult.score >= 60 ? "Fair" : "Needs Work"}
                            </span>
                          </div>

                          <button
                            onClick={() => handleSaveCurrentReport("Scorer", analysisResult)}
                            disabled={isSavingAnalysis}
                            className="sm:ml-auto w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-305 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition cursor-pointer"
                          >
                            <span>💾</span>
                            {isSavingAnalysis ? "Saving..." : "Save Analysis to Profile"}
                          </button>
                        </div>
                        {saveSuccessMessage && (
                          <div className="mt-2 text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg animate-pulse inline-block">
                            ✓ {saveSuccessMessage}
                          </div>
                        )}
                        <p className="text-xs text-slate-500 mt-1">
                          Calculated continuously based on exact keyword frequencies, project quantifications, credential weights, and structure clarity.
                        </p>
                      </div>
                    </div>

                    {/* Breakdown Scores Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div className="bg-white border border-slate-200/80 p-3 rounded-xl text-center shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Keywords</span>
                        <span className="text-sm font-extrabold font-mono text-blue-600">{analysisResult.breakdown.keywordMatch}/100</span>
                      </div>
                      <div className="bg-white border border-slate-200/80 p-3 rounded-xl text-center shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Experience</span>
                        <span className="text-sm font-extrabold font-mono text-emerald-600">{analysisResult.breakdown.experienceRelevance}/100</span>
                      </div>
                      <div className="bg-white border border-slate-200/80 p-3 rounded-xl text-center shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Impact</span>
                        <span className="text-sm font-extrabold font-mono text-violet-600">{analysisResult.breakdown.projectImpact}/100</span>
                      </div>
                      <div className="bg-white border border-slate-200/80 p-3 rounded-xl text-center shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Credentials</span>
                        <span className="text-sm font-extrabold font-mono text-amber-600">{analysisResult.breakdown.education}/100</span>
                      </div>
                      <div className="bg-white border border-slate-200/80 p-3 rounded-xl text-center shadow-xs">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">Layout</span>
                        <span className="text-sm font-extrabold font-mono text-pink-600">{analysisResult.breakdown.formatting}/100</span>
                      </div>
                    </div>

                    {/* Missing Keywords Check */}
                    <div>
                      <h5 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                        Missing Industry Keywords
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {analysisResult.missingKeywords.length === 0 ? (
                          <span className="text-xs text-slate-500 italic">No major keyword issues detected.</span>
                        ) : (
                          analysisResult.missingKeywords.map((tag, idx) => (
                            <span key={idx} className="bg-slate-100 hover:bg-slate-200/60 border border-slate-200 text-slate-700 text-[11px] font-semibold font-mono px-2.5 py-1 rounded-lg transition-colors">
                              + {tag}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Section reviews */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      
                      <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-xs">
                        <span className="font-bold text-slate-800 block border-b border-light-100 pb-1.5 mb-2.5">
                          📋 Layout & Formatting Audit
                        </span>
                        <ul className="flex flex-col gap-1.5 list-disc pl-4 text-slate-600">
                          {analysisResult.feedback.formatting.map((li, idx) => (
                            <li key={idx}>{li}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-xs">
                        <span className="font-bold text-slate-800 block border-b border-light-100 pb-1.5 mb-2.5">
                          🗣️ Passive Tone & Style Checks
                        </span>
                        <ul className="flex flex-col gap-1.5 list-disc pl-4 text-slate-600">
                          {analysisResult.feedback.passiveVoice.map((li, idx) => (
                            <li key={idx}>{li}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-xs">
                        <span className="font-bold text-slate-800 block border-b border-light-100 pb-1.5 mb-2.5">
                          🚀 Metric & Verb Optimizations
                        </span>
                        <ul className="flex flex-col gap-1.5 list-disc pl-4 text-slate-600">
                          {analysisResult.feedback.actionVerbs.map((li, idx) => (
                            <li key={idx}>{li}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-white border border-slate-150 p-4 rounded-xl shadow-xs">
                        <span className="font-bold text-slate-800 block border-b border-light-100 pb-1.5 mb-2.5">
                          🔍 Contact Verification Check
                        </span>
                        <ul className="flex flex-col gap-1.5 list-disc pl-4 text-slate-600">
                          {analysisResult.feedback.contactInfo.map((li, idx) => (
                            <li key={idx}>{li}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Bullet analysis XYZ rewrite recommendations */}
                    <div>
                      <h5 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2 flex items-center gap-1">
                        <Sliders className="w-3.5 h-3.5 text-blue-600" />
                        Critiques and Google XYZ Rewrites
                      </h5>
                      <div className="flex flex-col gap-3">
                        {analysisResult.bulletAnalysis.map((b, idx) => (
                          <div key={idx} className="bg-white border border-slate-200/80 p-4 rounded-xl text-xs flex flex-col gap-2.5 shadow-xs">
                            <div className="text-slate-600 bg-slate-50 border border-slate-100 rounded-lg p-2 font-mono">
                              <span className="text-rose-600 font-bold">Original: </span>
                              "{b.original}"
                            </div>
                            <div className="text-slate-700 border-l border-amber-400 pl-2 text-xs">
                              <span className="font-bold text-amber-700">Recruiter Critique:</span> {b.critique}
                            </div>
                            <div className="text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-100 flex justify-between items-start gap-2 font-medium">
                              <div>
                                <span className="font-bold text-emerald-700">Google XYZ Version:</span> "{b.suggestion}"
                              </div>
                              <button 
                                onClick={() => copyToClipboard(b.suggestion, `ats_rec_${idx}`)}
                                className="bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 p-1.5 rounded-lg transition shrink-0 self-end"
                              >
                                {copiedId === `ats_rec_${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Priorities */}
                    <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl">
                      <h5 className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        Strategic Recruiter Action Plan
                      </h5>
                      <ol className="text-xs text-slate-700 flex flex-col gap-2">
                        {analysisResult.actionPlan.map((step, idx) => (
                          <li key={idx} className="flex gap-2 font-medium">
                            <span className="text-blue-600 font-mono font-bold">{idx + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* 
              TAB 2: JOB DESCRIPTION MATCH & GAP FINDER
            */}
            {activeAppTab === "jd-match" && (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-1.5">
                      <Target className="w-5 h-5 text-blue-600" />
                      Job Alignment Comparison & Skills Gap Analysis
                    </h3>
                    <p className="text-xs text-slate-500 font-sans">
                      Compares your resume with specific specifications inside target roles to detect alignment.
                    </p>
                  </div>
                  <button
                    onClick={loadSampleJD}
                    className="text-xs border border-blue-200 text-blue-600 hover:bg-blue-50 bg-white px-3 py-1.5 rounded-xl font-semibold transition-colors duration-150 shadow-xs shrink-0"
                  >
                    📋 Load Target JD Demo
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Left Resume */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-705 block uppercase tracking-wider font-sans">
                      Your Resume Content (Upload PDF / TXT or paste):
                    </label>
                    <ResumeUploader 
                      token={token} 
                      onTextExtracted={(text) => setResumeText(text)} 
                    />
                    <textarea
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste your resume details here first or drop a file above..."
                      className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 resize-none shadow-xs"
                    />
                    <span className="text-[10px] text-slate-400 font-medium">Chars: {resumeText.length}</span>
                  </div>

                  {/* Right JD */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-705 block uppercase tracking-wider font-sans">
                      Target Job Description:
                    </label>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the target job post requirement text here..."
                      className="w-full h-44 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 resize-none shadow-xs"
                    />
                    <span className="text-[10px] text-slate-400 font-medium">Chars: {jobDescription.length}</span>
                  </div>
                </div>

                <button
                  onClick={handleMatchJob}
                  disabled={isMatching || !resumeText.trim() || !jobDescription.trim()}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-all duration-150 shadow-sm ${
                    isMatching || !resumeText.trim() || !jobDescription.trim()
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-md shadow-blue-500/10 active:scale-[0.99]"
                  }`}
                >
                  {isMatching ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Evaluating Job Gaps...
                    </>
                  ) : (
                    <>
                      <Target className="w-4 h-4" />
                      Run Job Alignment Match
                    </>
                  )}
                </button>

                {/* Job Match Result Output */}
                {jobMatchResult && (
                  <div className="mt-4 border border-slate-200 bg-slate-50/50 p-5 rounded-2xl flex flex-col gap-5 animate-slideUp">
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                      <div className="flex items-center gap-4">
                        <div className="bg-blue-50 text-blue-700 p-4 rounded-xl font-sans font-black text-2xl shadow-xs">
                          {jobMatchResult.matchScore}%
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">ATS Alignment Rating</h4>
                          <p className="text-xs text-slate-500">
                            Indicates calculated keyword overlaps, framework matches, and semantic responsibilities found.
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-stretch sm:items-end gap-1.5 self-center sm:self-auto">
                        <button
                          onClick={() => handleSaveCurrentReport("JD Match", jobMatchResult)}
                          disabled={isSavingAnalysis}
                          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-305 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition cursor-pointer"
                        >
                          <span>💾</span>
                          {isSavingAnalysis ? "Saving..." : "Save Match to Profile"}
                        </button>
                        {saveSuccessMessage && (
                          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-lg animate-pulse block text-center">
                            ✓ Saved!
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Missing Skills */}
                    <div>
                      <h5 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                        Critical Skills Gap Detected
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {jobMatchResult.missingSkills.length === 0 ? (
                          <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-2 py-1 rounded">Perfect skill alignments detected!</span>
                        ) : (
                          jobMatchResult.missingSkills.map((sk, idx) => (
                            <span key={idx} className="bg-rose-50 text-rose-700 font-semibold text-[11px] px-2.5 py-1 rounded-lg border border-rose-100">
                              {sk}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Frequencies table */}
                    <div>
                      <h5 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2">
                        Keyword Intensity Comparison
                      </h5>
                      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                            <tr>
                              <th className="p-3 font-bold">Target Keyword</th>
                              <th className="p-3 text-center font-bold">Expected Count</th>
                              <th className="p-3 text-center font-bold">Detected Count</th>
                              <th className="p-3 text-right font-bold">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-150 text-slate-700">
                            {jobMatchResult.keywordGap.map((item, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                                <td className="p-3 font-mono font-bold text-slate-800">{item.keyword}</td>
                                <td className="p-3 text-center font-mono">{item.expectedCount}</td>
                                <td className="p-3 text-center font-mono">{item.foundCount}</td>
                                <td className="p-3 text-right">
                                  {item.foundCount >= item.expectedCount ? (
                                    <span className="text-emerald-600 font-bold">✔ Aligned</span>
                                  ) : (
                                    <span className="text-rose-600 font-bold bg-rose-50 px-2 py-1 rounded text-[11px]">⚠ Missing</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Bullet tailoring suggestions */}
                    <div>
                      <h5 className="text-[11px] uppercase tracking-wider text-slate-500 font-bold mb-2">
                        Suggested Resume Bullet Tailoring
                      </h5>
                      <div className="flex flex-col gap-3.5">
                        {jobMatchResult.bulletTailoringSuggestions.map((item, idx) => (
                          <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 text-xs flex flex-col gap-2.5 shadow-xs">
                            <div>
                              <span className="text-rose-600 font-bold font-mono">Original Resume Line:</span>
                              <p className="text-slate-500 mt-0.5">"{item.original}"</p>
                            </div>
                            <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 text-emerald-800 flex justify-between items-start gap-2 font-medium">
                              <div>
                                <span className="font-bold text-emerald-700 block">Recommended Bullet targeting JD:</span>
                                "{item.modified}"
                              </div>
                              <button 
                                onClick={() => copyToClipboard(item.modified, `jd_rec_${idx}`)}
                                className="bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 p-1.5 rounded-lg transition shrink-0 self-end"
                              >
                                {copiedId === `jd_rec_${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                            <p className="text-slate-500 text-[11px] leading-relaxed italic border-l-2 border-slate-200 pl-2">
                              <strong>Why:</strong> {item.reason}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Master overview */}
                    <div className="bg-blue-50/50 border border-blue-105 p-4 rounded-xl text-xs text-slate-700 leading-relaxed font-semibold">
                      <span className="font-bold text-blue-800 block mb-1">Recruiter Strategic Alignment Assessment:</span>
                      {jobMatchResult.generalAssessment}
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* 
              TAB 3: GOOGLE'S XYZ BULLET EDITOR / REWRITER
            */}
            {activeAppTab === "bullet-polish" && (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <div className="pb-2 border-b border-slate-100">
                  <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-5 h-5 text-blue-600 " />
                    Google XYZ Formula Bullet Architect
                  </h3>
                  <p className="text-xs text-slate-500">
                    Calculates and injects action metrics into flat bullets based on: Accomplished [X] as measured by [Y], by doing [Z].
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider font-sans">
                      Weak Bullet Point (Original):
                    </label>
                    <textarea
                      value={singleBullet}
                      onChange={(e) => setSingleBullet(e.target.value)}
                      placeholder="e.g. Wrote code to speed up standard data reads."
                      className="w-full h-24 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 resize-none shadow-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider font-sans">
                      Identify Target Professional Role:
                    </label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g. software engineer, VLSI Designer, Product Manager"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 shadow-xs"
                    />
                    <div className="text-[10px] text-slate-500 italic mt-1 bg-slate-100/50 p-2.5 rounded-xl border border-slate-200 border-dashed">
                      <strong>XYZ Framework Key:</strong>
                      <ul className="list-disc pl-3 mt-1 flex flex-col gap-1 text-slate-600 font-mono">
                        <li>X = What you achieved (Accomplished)</li>
                        <li>Y = Quantitative metric (Measured by)</li>
                        <li>Z = Skill, tools or task (By doing)</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider font-sans">Quick ideas:</span>
                  <button
                    onClick={() => {
                      setSingleBullet("Wrote Verilog code for a chip and simulated it.");
                      setTargetRole("ECE VLSI Designer");
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-[11px] text-blue-700 font-semibold px-2.5 py-1 rounded-full border border-slate-200 transition-colors"
                  >
                    Verilog chip (ECE)
                  </button>
                  <button
                    onClick={() => {
                      setSingleBullet("Made websites speedier by rewriting code.");
                      setTargetRole("Software Engineer");
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-[11px] text-blue-700 font-semibold px-2.5 py-1 rounded-full border border-slate-200 transition-colors"
                  >
                    Py/React Speed (CS)
                  </button>
                  <button
                    onClick={() => {
                      setSingleBullet("Maintained spreadsheets and helped budget.");
                      setTargetRole("Financial Analyst");
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-[11px] text-blue-700 font-semibold px-2.5 py-1 rounded-full border border-slate-200 transition-colors"
                  >
                    Spreadsheets (Fin)
                  </button>
                </div>

                <button
                  onClick={() => handleRewriteBullet()}
                  disabled={isRewritingBullet || !singleBullet.trim()}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-all duration-150 shadow-sm ${
                    isRewritingBullet || !singleBullet.trim()
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-md shadow-blue-500/10 active:scale-[0.99]"
                  }`}
                >
                  {isRewritingBullet ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Drafting XYZ Variables...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Reforge with Google's XYZ Formula
                    </>
                  )}
                </button>

                {bulletResult && (
                  <div className="mt-4 border border-slate-200 bg-slate-50/50 p-5 rounded-2xl flex flex-col gap-4 animate-slideUp">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1 font-sans">Original Input Statement</span>
                      <p className="text-slate-600 text-xs italic bg-slate-100/50 border border-slate-200/50 p-2.5 rounded-lg">"{bulletResult.original}"</p>
                    </div>

                    <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-xs">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800 font-bold block mb-1 font-sans">Polished XYZ Achievement</span>
                      <div className="flex items-start justify-between gap-3 text-sm text-emerald-950 font-medium">
                        <p className="font-bold">"{bulletResult.rewritten}"</p>
                        <button 
                          onClick={() => copyToClipboard(bulletResult.rewritten, "single_re")}
                          className="bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 p-1.5 rounded-lg transition shrink-0"
                          title="Copy polished bullet"
                        >
                          {copiedId === "single_re" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      <div className="mt-2.5 text-[10px] text-slate-500 flex items-center gap-1.5 font-semibold">
                        <span className={`inline-block w-2.5 h-2.5 rounded-full ${bulletResult.metricsInjected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                        {bulletResult.metricsInjected ? 'Success: Action metric injected.' : 'Note: Simulated metrics added as dynamic templates.'}
                      </div>
                    </div>

                    <div className="text-xs text-slate-700 border-l-2 border-blue-500 pl-3 leading-relaxed font-semibold">
                      <span className="font-bold text-blue-800 block mb-1 font-sans">Equation Breakdown:</span>
                      {bulletResult.explanation}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 
              TAB 4: LINKEDIN BIO REVIEWER
            */}
            {activeAppTab === "linkedin" && (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-1.5">
                      <Linkedin className="w-5 h-5 text-blue-600" />
                      LinkedIn Profile Executive Reviewer
                    </h3>
                    <p className="text-xs text-slate-500 font-sans">
                      Optimizes headline parameters and summary text for Recruiter SEO indexing.
                    </p>
                  </div>
                  <button
                    onClick={loadWeakLinkedInSample}
                    className="text-xs border border-blue-200 text-blue-600 hover:bg-blue-50 bg-white px-3 py-1.5 rounded-xl font-semibold transition-colors duration-150 shadow-xs shrink-0"
                  >
                    📋 Load Weak Bio Demo
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider font-sans">
                      Select LinkedIn Profile Section Type:
                    </label>
                    <select
                      value={linkedinSectionType}
                      onChange={(e) => setLinkedinSectionType(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 font-sans font-semibold shadow-xs"
                    >
                      <option value="about">"About" Summary / Bio Section</option>
                      <option value="headline">"Headline" Search Tag (120 chars)</option>
                      <option value="experience">Detailed Experience Descriptions</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-700 block uppercase tracking-wider font-sans">
                      Section Content Copy:
                    </label>
                    <textarea
                      value={linkedinSectionText}
                      onChange={(e) => setLinkedinSectionText(e.target.value)}
                      placeholder="Paste your current LinkedIn profile section text here..."
                      className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 resize-none shadow-xs"
                    />
                  </div>
                </div>

                <button
                  onClick={handleReviewLinkedIn}
                  disabled={isReviewingLinkedin || !linkedinSectionText.trim()}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 transition-all duration-150 shadow-sm ${
                    isReviewingLinkedin || !linkedinSectionText.trim()
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-md shadow-blue-500/10 active:scale-[0.99]"
                  }`}
                >
                  {isReviewingLinkedin ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Evaluating Profile SEO...
                    </>
                  ) : (
                    <>
                      <Linkedin className="w-4 h-4" />
                      Analyze LinkedIn Profile Section
                    </>
                  )}
                </button>

                {linkedinResult && (
                  <div className="mt-4 border border-slate-200 bg-slate-50/50 p-5 rounded-2xl flex flex-col gap-5 animate-slideUp">
                    
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-50 text-blue-700 px-3.5 py-2.5 rounded-xl font-sans text-lg font-black border border-blue-100 shadow-xs">
                          {linkedinResult.profileScore}/100
                        </div>
                        <div>
                          <span className="text-xs text-slate-800 font-bold block">Recruiter SEO Grade</span>
                          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
                            Based on target keyword densities and action hooks
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-xs leading-relaxed text-slate-700 grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                        <span className="font-bold text-rose-700 block font-sans mb-1">🚨 Impact Critique:</span>
                        {linkedinResult.impactCritique}
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                        <span className="font-bold text-amber-800 block font-sans mb-1">💡 Recruiter Advice:</span>
                        {linkedinResult.sectionCritique}
                      </div>
                    </div>

                    <div className="bg-blue-50/30 border border-blue-100 p-4 rounded-xl flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase text-emerald-800 font-bold block">
                          SEO-Optimized LinkedIn Copy (Polished)
                        </span>
                        <button 
                          onClick={() => copyToClipboard(linkedinResult.rewrittenVersion, "li_cv")}
                          className="bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 px-3 py-1.5 rounded-xl transition duration-150 flex items-center gap-1 text-[10px] font-semibold shadow-xs"
                        >
                          {copiedId === "li_cv" ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy Bio
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="text-xs text-slate-800 font-mono whitespace-pre-wrap leading-relaxed bg-white p-4 rounded-xl border border-slate-200 select-all max-h-56 overflow-y-auto">
                        {linkedinResult.rewrittenVersion}
                      </pre>
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* 
              TAB 5: BULLET SAMPLES LIBRARY (250+ CATEGORIES)
            */}
            {activeAppTab === "library" && (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <div className="pb-2 border-b border-slate-100">
                  <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-1.5">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    High-Grade Resume Bulletpoint Library
                  </h3>
                  <p className="text-xs text-slate-500">
                    A rich operational database of metrics-driven action bulletpoints structured on Google XYZ standards. Filter by industry and clone instantly.
                  </p>
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <div className="relative flex-1 w-full">
                    <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={bulletSearch}
                      onChange={(e) => setBulletSearch(e.target.value)}
                      placeholder="Search active verbs or technologies (e.g. OpenCV, optimization, Python)..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs font-sans text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 shadow-xs"
                    />
                  </div>
                  
                  <div className="w-full sm:w-auto self-stretch">
                    <select
                      value={bulletFilter}
                      onChange={(e) => setBulletFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 font-sans font-semibold focus:outline-none focus:border-blue-600 focus:bg-white transition-all duration-150 shadow-xs h-full w-full"
                    >
                      <option value="All">All Categories</option>
                      <option value="Software">Software Engineering</option>
                      <option value="Data Science & AI">Data Science & AI</option>
                      <option value="Product Management">Product Management</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Finance">Finance</option>
                      <option value="Consulting">Consulting & Advisory</option>
                      <option value="Electronics & VLSI">Electronics & VLSI</option>
                    </select>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 flex items-center gap-1.5 font-sans font-bold">
                  <span>Showing {filteredBullets.length} high-impact examples</span>
                  <span className="text-slate-300">•</span>
                  <span>Click any item to copy to clipboard or load into XYZ Builder</span>
                </div>

                <div className="flex flex-col gap-4 max-h-[50vh] overflow-y-auto pr-1">
                  {filteredBullets.map((item) => (
                    <div 
                      key={item.id}
                      className="bg-white border border-slate-200 hover:border-blue-400 p-4 rounded-xl flex flex-col gap-3 transition duration-150 shadow-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="bg-blue-50 text-blue-700 text-[10px] font-sans px-2.5 py-0.5 rounded-full border border-blue-100 font-bold uppercase">
                            {item.category}
                          </span>
                          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-sans px-2.5 py-0.5 rounded-full border border-emerald-100 font-bold">
                            Verb: {item.actionVerb}
                          </span>
                          <span className="bg-slate-100 text-slate-600 text-[10px] font-sans px-2.5 py-0.5 rounded-full border border-slate-200 font-bold uppercase">
                            Type: {item.formulaType}
                          </span>
                        </div>
                        
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => selectBulletForRewrite(item.original)}
                            className="bg-white border border-slate-200 hover:border-blue-400 text-[10px] text-blue-600 hover:text-blue-800 font-semibold px-2.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1"
                            title="Load into active XYZ Editor tab"
                          >
                            <Sliders className="w-3 h-3" />
                            XYZ Refactor
                          </button>
                          <button
                            onClick={() => copyToClipboard(item.enhanced, item.id)}
                            className="bg-white border border-slate-200 hover:border-blue-400 text-[10px] text-slate-700 hover:text-slate-900 font-semibold px-2.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1"
                            title="Copy enhanced string"
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                Ready!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy Enhanced
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="text-xs">
                        <span className="text-rose-600 font-bold block uppercase text-[9px] tracking-wider mb-0.5">Original Phrasing:</span>
                        <p className="text-slate-500 font-mono italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">"{item.original}"</p>
                      </div>

                      <div className="text-xs border-t border-slate-100 pt-2.5">
                        <span className="text-emerald-700 font-bold block uppercase text-[9px] tracking-wider mb-0.5 font-sans">Polished metric-proven XYZ phrasing:</span>
                        <p className="font-sans font-bold text-slate-900">"{item.enhanced}"</p>
                      </div>

                      <div className="text-[10px] text-slate-500 font-sans font-semibold bg-blue-50/20 p-2 rounded-xl border border-blue-50/40 flex items-center gap-1.5">
                        <span className="text-blue-800 font-bold uppercase text-[9px] tracking-wider">Captured Metric Markers:</span>
                        <span className="text-slate-700 font-mono">{item.impactMetrics}</span>
                      </div>
                    </div>
                  ))}

                  {filteredBullets.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-xs italic bg-slate-50 rounded-xl border border-slate-250 border-dashed">
                      No matching bullet points found. Try searching for other terms.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 
              TAB 6: SAVED PROFILE HISTORY LOGS
            */}
            {activeAppTab === "history" && (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <div className="pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-1.5">
                      <FolderHeart className="w-5 h-5 text-indigo-600" />
                      Saved Portfolio Analysis Logs
                    </h3>
                    <p className="text-xs text-slate-500">
                      Access all historically evaluated resumes, keyword match scores, and action plans.
                    </p>
                  </div>
                  {token && savedHistory.length > 0 && (
                    <button
                      onClick={() => fetchHistory()}
                      disabled={isLoadingHistory}
                      className="text-xs border border-indigo-250 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 font-semibold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer text-left"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingHistory ? 'animate-spin' : ''}`} />
                      Refresh History
                    </button>
                  )}
                </div>

                {!token ? (
                  <div className="text-center py-12 px-4 bg-slate-50 border border-slate-200 border-dashed rounded-2xl flex flex-col items-center justify-center gap-4">
                    <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 border border-indigo-100">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Sign In to Save Resume Progress</h4>
                      <p className="text-xs text-slate-500 max-w-sm mt-1 mx-auto leading-relaxed">
                        Create a free private secure account to save unlimited parsed grading results, match-job percentages, and keep a backup of revised bullets!
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setAuthView("login");
                          setAuthError(null);
                          setLoginModalOpen(true);
                        }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4.5 py-2 rounded-xl shadow-xs transition cursor-pointer"
                      >
                        Log In
                      </button>
                      <button
                        onClick={() => {
                          setAuthView("signup");
                          setAuthError(null);
                          setLoginModalOpen(true);
                        }}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold px-4.5 py-2 rounded-xl transition cursor-pointer"
                      >
                        Create Free Account
                      </button>
                    </div>
                  </div>
                ) : isLoadingHistory ? (
                  <div className="text-center py-12 flex flex-col items-center justify-center gap-2">
                    <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
                    <span className="text-xs text-slate-500 font-semibold font-mono">Synchronizing profile logs folder...</span>
                  </div>
                ) : savedHistory.length === 0 ? (
                  <div className="text-center py-12 px-4 bg-slate-50 border border-slate-200 border-dashed rounded-2xl flex flex-col items-center justify-center gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                      <History className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-700 text-sm">No Saved Summaries Yet</h4>
                      <p className="text-xs text-slate-500 max-w-sm mt-1 mx-auto leading-relaxed">
                        Assess your resume in the "1. Resume Scorer" or "2. JD Matcher" tab and click the **"💾 Save Analysis to Profile"** icon to preserve details!
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveAppTab("analysis")}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs transition cursor-pointer"
                    >
                      Start First Evaluation
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-5">
                    {/* Saved analyses scroll list */}
                    <div className="grid grid-cols-1 gap-3.5">
                      {savedHistory.map((item) => (
                        <div 
                          key={item.id}
                          className={`border p-4 rounded-xl transition flex flex-col font-sans ${
                            activeHistoryDetail?.id === item.id 
                              ? "bg-indigo-50/20 border-indigo-400 shadow-2xs" 
                              : "bg-white border-slate-200 hover:border-slate-350 hover:shadow-2xs"
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex-grow min-w-0 pr-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-slate-800 text-sm truncate max-w-[200px] sm:max-w-xs">{item.resumeName}</span>
                                <span className="text-[10px] text-slate-400 font-mono font-medium">({new Date(item.timestamp).toLocaleDateString()})</span>
                              </div>
                              <p className="text-[11px] text-slate-500 truncate max-w-sm mt-0.5">{item.resumeText}</p>
                            </div>

                            <button
                              onClick={() => handleDeleteHistoryItem(item.id)}
                              className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-slate-100 transition shrink-0 cursor-pointer"
                              title="Delete from log list"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1 text-xs font-semibold font-mono text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-100/70">
                                Score: {item.score}/100
                              </span>
                              {item.jobDescription && (
                                <span className="bg-blue-50 text-blue-800 border border-blue-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  JD Matcher Scan
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() => {
                                if (activeHistoryDetail?.id === item.id) {
                                  setActiveHistoryDetail(null);
                                } else {
                                  setActiveHistoryDetail(item);
                                }
                              }}
                              className="text-[11px] text-indigo-600 hover:text-indigo-800 font-black flex items-center gap-1 cursor-pointer"
                            >
                              {activeHistoryDetail?.id === item.id ? "Hide Detailed Report" : "Inspect Saved Analysis →"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Inspection detailed summary card */}
                    {activeHistoryDetail && (
                      <div className="border border-indigo-200 bg-indigo-50/5 p-5 rounded-2xl flex flex-col gap-4 animate-slideUp">
                        <div className="flex items-center justify-between pb-3.5 border-b border-indigo-100 font-sans">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-indigo-500 block font-mono">Restored Evaluation snapshot</span>
                            <h4 className="font-bold text-slate-900 text-sm">{activeHistoryDetail.resumeName}</h4>
                          </div>
                          <button
                            onClick={() => setActiveHistoryDetail(null)}
                            className="text-xs text-rose-500 hover:text-rose-700 font-bold bg-rose-50 px-2 py-1 rounded-lg border border-rose-100 cursor-pointer"
                          >
                            Close Detail
                          </button>
                        </div>

                        {/* Analysis results score card layout cloned */}
                        <div className="flex items-center gap-4 bg-white/85 border border-slate-205 p-3.5 rounded-xl font-sans">
                          <div className="bg-indigo-600 text-white rounded-xl w-14 h-14 flex flex-col items-center justify-center shadow-xs">
                            <span className="text-[10px] font-light leading-none text-indigo-100 font-mono">ATS</span>
                            <span className="text-xl font-bold font-sans">{activeHistoryDetail.score}</span>
                          </div>
                          <div className="flex-1">
                            <h5 className="text-xs font-black text-slate-800 uppercase tracking-wider">Metrics Integrity RESTORED</h5>
                            <p className="text-[10px] text-slate-500">Record Date: {new Date(activeHistoryDetail.timestamp).toLocaleString()}</p>
                          </div>
                        </div>

                        {/* Breakdown Rings */}
                        {activeHistoryDetail.breakdown && (
                          <div className="bg-white border border-slate-200/80 p-3.5 rounded-xl font-sans">
                            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-2 font-mono">Category Scoring Snapshot</span>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                              {Object.entries(activeHistoryDetail.breakdown).map(([key, val]: [string, any]) => (
                                <div key={key} className="bg-slate-50/50 p-2 rounded-xl border border-slate-200/60">
                                  <span className="text-[9px] text-slate-500 font-bold capitalize block truncate font-sans">
                                    {key.replace(/([A-Z])/g, ' $1')}
                                  </span>
                                  <span className="text-xs font-bold text-slate-800 font-sans">{val}/100</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Missing Keywords list */}
                        {activeHistoryDetail.missingKeywords && activeHistoryDetail.missingKeywords.length > 0 && (
                          <div className="font-sans">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-rose-600 block mb-1.5 font-mono">Missing Optimizing Keywords:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {activeHistoryDetail.missingKeywords.map((kw: string, i: number) => (
                                <span key={i} className="bg-rose-50 border border-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-sans">
                                  {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Recruiter feedback array */}
                        {activeHistoryDetail.feedback && (
                          <div className="flex flex-col gap-2.5 font-sans">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block font-mono">Actionable Recruiter Critiques:</span>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2 text-[11px] text-slate-700">
                              {activeHistoryDetail.feedback.formatting && activeHistoryDetail.feedback.formatting.length > 0 && (
                                <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                                  <span className="font-bold text-amber-800 block mb-1 font-sans">Formatting Rules:</span>
                                  <ul className="list-disc pl-4 space-y-1 font-sans">
                                    {activeHistoryDetail.feedback.formatting.slice(0, 3).map((f: string, idx: number) => <li key={idx} className="leading-relaxed font-sans">{f}</li>)}
                                  </ul>
                                </div>
                              )}
                              {activeHistoryDetail.feedback.actionVerbs && activeHistoryDetail.feedback.actionVerbs.length > 0 && (
                                <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                                  <span className="font-bold text-blue-800 block mb-1 font-sans">Action Verbs Check:</span>
                                  <ul className="list-disc pl-4 space-y-1 font-sans">
                                    {activeHistoryDetail.feedback.actionVerbs.slice(0, 3).map((f: string, idx: number) => <li key={idx} className="leading-relaxed font-sans">{f}</li>)}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Action Plan steps */}
                        {activeHistoryDetail.actionPlan && activeHistoryDetail.actionPlan.length > 0 && (
                          <div className="bg-indigo-50/70 border border-indigo-100/80 p-4 rounded-xl font-sans">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 block mb-2 font-mono">Restored Step-by-Step Action prioritisation:</span>
                            <ol className="list-decimal pl-4.5 space-y-1.5 text-xs text-slate-800 leading-relaxed font-semibold font-sans">
                              {activeHistoryDetail.actionPlan.slice(0, 4).map((step: string, i: number) => (
                                <li key={i} className="font-sans">{step}</li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {/* Target Job Post Match Snapshot */}
                        {activeHistoryDetail.jobDescription && (
                          <div className="bg-amber-50/30 border border-amber-200/70 p-4 rounded-xl flex flex-col gap-2 font-sans">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-amber-800 block font-mono">Comparison Target Job Post:</span>
                            <p className="text-[10px] text-slate-600 font-mono max-h-24 overflow-y-auto bg-white/70 p-2 rounded-lg border border-slate-200 italic whitespace-pre-wrap">
                              "{activeHistoryDetail.jobDescription}"
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 
              TAB 7: CHRONOLOGICAL TIERS & SIMULATED PAYWALL PRICING
            */}
            {activeAppTab === "pricing" && (
              <div className="flex flex-col gap-5 animate-fadeIn font-sans">
                <div className="pb-2 border-b border-slate-200 text-center">
                  <h3 className="text-lg font-display font-bold text-amber-955 flex items-center justify-center gap-1.5">
                    <Sparkle className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
                    Subscription Tiers & Monetization Strategy
                  </h3>
                  <p className="text-xs text-slate-500 font-sans">
                    A secure sandbox demonstrating tiered privilege logic and credit check monetization structures.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                  {/* Free Plan card */}
                  <div className="bg-white border-2 border-slate-200/80 p-5 rounded-2xl flex flex-col justify-between gap-4 shadow-3xs font-sans">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="bg-slate-100 text-slate-500 text-[10px] font-sans px-2.5 py-0.5 rounded-full border border-slate-200 font-extrabold uppercase">
                          Basic Tier
                        </span>
                        <span className="text-xs text-slate-400 font-mono">Active Sandbox</span>
                      </div>
                      <h4 className="font-display font-black text-slate-850 text-xl mt-1">$0 <span className="text-slate-400 text-xs font-semibold">Free Forever</span></h4>
                      <p className="text-xs text-slate-505 mt-1 pb-4 border-b border-slate-100">For candidate screening and standard resume revisions.</p>
                      <ul className="space-y-2 mt-4 text-xs text-slate-600">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                          Up to 3 resume scans limit
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                          Recruiter feedback checklist
                        </li>
                        <li className="flex items-center gap-2 text-slate-400">
                          <AlertCircle className="w-3.5 h-3.5 text-slate-300" />
                          No permanent logs saving
                        </li>
                        <li className="flex items-center gap-2 text-slate-400">
                          <AlertCircle className="w-3.5 h-3.5 text-slate-300" />
                          Basic priority response queues
                        </li>
                      </ul>
                    </div>

                    {!isPremium && token ? (
                      <div className="text-center bg-slate-100 text-slate-600 text-xs py-2 px-3 rounded-xl border border-slate-200 font-semibold font-sans">
                        ✓ Current active tier
                      </div>
                    ) : (
                      <button
                        onClick={token ? handleTogglePremiumSandbox : () => {
                          setAuthView("login");
                          setLoginModalOpen(true);
                        }}
                        disabled={!isPremium}
                        className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs text-center transition cursor-pointer ${
                          isPremium 
                            ? "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300"
                            : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                        }`}
                      >
                        {isPremium ? "Revert to Free Option" : "Free Plan Active"}
                      </button>
                    )}
                  </div>

                  {/* Premium Plan card */}
                  <div className="bg-amber-50/10 border-2 border-amber-300/80 p-5 rounded-2xl flex flex-col justify-between gap-4 shadow-3xs relative overflow-hidden font-sans">
                    <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-500 to-yellow-400 text-white text-[9px] uppercase tracking-widest font-black px-4 py-1 rounded-bl-xl shadow-xs font-sans">
                      Popular
                    </div>

                    <div>
                      <div className="flex justify-between items-start">
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-sans px-2.5 py-0.5 rounded-full border border-amber-200 font-extrabold uppercase">
                          Premium Pro Tier
                        </span>
                        <span className="text-xs text-amber-600 font-sans font-bold">Priority Speed</span>
                      </div>
                      <h4 className="font-display font-black text-amber-850 text-xl mt-1">$19 <span className="text-amber-500 text-xs font-semibold">recurring/mo</span></h4>
                      <p className="text-xs text-amber-600 mt-1 pb-4 border-b border-amber-200/50">For candidates actively sending CVs to elite global corporations.</p>
                      <ul className="space-y-2 mt-4 text-xs text-slate-700">
                        <li className="flex items-center gap-2 font-semibold font-sans">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-555" />
                          **UNLIMITED** scans & evaluations
                        </li>
                        <li className="flex items-center gap-2 font-sans">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-555" />
                          Deconstruct infinite resumes
                        </li>
                        <li className="flex items-center gap-2 font-sans">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-555" />
                          Store evaluations history permanently
                        </li>
                        <li className="flex items-center gap-2 font-sans">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-555" />
                          Simulated priority ECE advisor line
                        </li>
                        <li className="flex items-center gap-2 font-sans">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-555" />
                          Advanced keyword matching algorithms
                        </li>
                      </ul>
                    </div>

                    {isPremium && token ? (
                      <button
                        onClick={handleTogglePremiumSandbox}
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-md shadow-amber-500/10 cursor-pointer text-center animate-pulse"
                      >
                        Active Premium Tier (Click to Downgrade)
                      </button>
                    ) : (
                      <button
                        onClick={token ? handleTogglePremiumSandbox : () => {
                          setAuthView("login");
                          setLoginModalOpen(true);
                        }}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-md shadow-amber-500/10 cursor-pointer text-center active:scale-[0.99] transition"
                      >
                        {token ? "Upgrade to Premium (Simulated Sandbox)" : "Login to Upgrade to Premium"}
                      </button>
                    )}
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-[11px] text-slate-600 leading-relaxed font-sans mt-2">
                  <span className="font-bold text-slate-800 block mb-1">💡 Real-World Monetization Strategy Overview:</span>
                  1. **Free-to-Premium Funnel:** Job seekers get 3 free AI-powered ATS diagnostics. This demonstrates instant high diagnostic value before requiring signup.
                  2. **Historical Log Preservation:** Allowing users to login to save reports provides a natural incentive to register an email account, allowing for CRM-re-engagement.
                  3. **Subscription Options:** Premium Pro Plan ($19/mo) can be easily integrated using Stripe checkout checkout popups connected to our Express API webhook logic.
                </div>
              </div>
            )}

          </div>
        </section>

          {/* 
          =======================================================
          RIGHT COLUMN: TECHNICAL BLUEPRINT HANDBOOK PANEL (5 Cols)
          =======================================================
        */}
        <section className="lg:col-span-5 flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          
          {/* Section Headers */}
          <div className="bg-white border-b border-slate-200 px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-sans font-bold tracking-wide text-slate-900 uppercase">
                Technical Portfolio Blueprint
              </h3>
            </div>
            
            <button
              onClick={() => copyToClipboard(TECHNICAL_GUIDE_MARKDOWN)}
              className="text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 p-1.5 rounded-xl transition flex items-center gap-1.5 text-[10px] font-semibold shadow-xs select-none"
              title="Save Guide to Clipboard"
            >
              {copiedText ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied Blueprint!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Get MD Guide
                </>
              )}
            </button>
          </div>

          {/* Tab Subsystem inside Documentation Selector */}
          <div className="bg-slate-100/50 p-2 border-b border-slate-200/80 flex flex-wrap gap-1.5">
            <button
              onClick={() => setActiveGuideTab("arch")}
              className={`px-2.5 py-1.5 text-[10.5px] font-sans font-semibold rounded-xl transition-all duration-150 shrink-0 ${
                activeGuideTab === "arch" ? "bg-blue-600 text-white shadow-sm font-bold" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              1. Architecture
            </button>
            <button
              onClick={() => setActiveGuideTab("stack")}
              className={`px-2.5 py-1.5 text-[10.5px] font-sans font-semibold rounded-xl transition-all duration-150 shrink-0 ${
                activeGuideTab === "stack" ? "bg-blue-600 text-white shadow-sm font-bold" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              2. Stacks Grid
            </button>
            <button
              onClick={() => setActiveGuideTab("formula")}
              className={`px-2.5 py-1.5 text-[10.5px] font-sans font-semibold rounded-xl transition-all duration-150 shrink-0 ${
                activeGuideTab === "formula" ? "bg-blue-600 text-white shadow-sm font-bold" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              3. ATS Formula
            </button>
            <button
              onClick={() => setActiveGuideTab("roadmap")}
              className={`px-2.5 py-1.5 text-[10.5px] font-sans font-semibold rounded-xl transition-all duration-150 shrink-0 ${
                activeGuideTab === "roadmap" ? "bg-blue-600 text-white shadow-sm font-bold" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              4. 4-Week Plan
            </button>
            <button
              onClick={() => setActiveGuideTab("code")}
              className={`px-2.5 py-1.5 text-[10.5px] font-sans font-semibold rounded-xl transition-all duration-150 shrink-0 ${
                activeGuideTab === "code" ? "bg-blue-600 text-white shadow-sm font-bold" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              5. API Code (FastAPI)
            </button>
            <button
              onClick={() => setActiveGuideTab("projects")}
              className={`px-2.5 py-1.5 text-[10.5px] font-sans font-semibold rounded-xl transition-all duration-150 shrink-0 ${
                activeGuideTab === "projects" ? "bg-blue-600 text-white shadow-sm font-bold" : "bg-white hover:bg-slate-100 text-slate-600 border border-slate-200"
              }`}
            >
              6. Open Source
            </button>
          </div>

          {/* Render Guide Body Container */}
          <div className="p-4 flex-1 overflow-y-auto text-xs text-slate-700 leading-relaxed max-h-[75vh] bg-white">
            
            {/* Guide Step 1: Core Features */}
            {activeGuideTab === "arch" && (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <span className="text-[10px] text-blue-700 font-sans font-bold uppercase bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full self-start">
                  Part 1: Functional Specifications
                </span>
                <h4 className="text-sm font-sans text-slate-900 font-bold">Resume Worded Clone Architecture</h4>
                <p className="text-slate-600 font-medium">
                  This blueprint covers how mechanical algorithms analyze resumes block-by-block and deliver recruiter-style critiques:
                </p>
                <div className="flex flex-col gap-3 mt-1">
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-200 shadow-xs">
                    <strong className="text-blue-700 block mb-0.5 font-sans font-bold">1. Composite Scoring logic</strong>
                    Evaluating keywords, quantifiable results, education parameters and margins.
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-200 shadow-xs">
                    <strong className="text-blue-700 block mb-0.5 font-sans font-bold">2. Styling Audit</strong>
                    Locating and warning about tables, graphics, inconsistent font weights and dense text margins.
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-200 shadow-xs">
                    <strong className="text-blue-700 block mb-0.5 font-sans font-bold">3. Keyword Mapping Gaps</strong>
                    Mining target job descriptions for high relevance terms, then scoring direct structural alignment.
                  </div>
                  <div className="bg-slate-50/50 p-3 rounded-xl border border-slate-200 shadow-xs">
                    <strong className="text-blue-700 block mb-0.5 font-sans font-bold">4. Google's XYZ Standard Formula</strong>
                    Reformatting flat chore claims to the standard Accomplished [X], Measured by [Y], By doing [Z].
                  </div>
                </div>
              </div>
            )}

            {/* Guide Step 2: Tech Comparison Table */}
            {activeGuideTab === "stack" && (
              <div className="flex flex-col gap-3 animate-fadeIn">
                <span className="text-[10px] text-blue-700 font-sans font-bold uppercase bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full self-start">
                  Part 2: Technology Choices
                </span>
                <h4 className="text-sm font-sans text-slate-900 font-bold">Backend & Frontend Deployment Stack</h4>
                
                <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-xs">
                  <table className="w-full text-left font-sans text-xs">
                    <thead className="bg-slate-50 text-slate-800 border-b border-slate-200">
                      <tr>
                        <th className="p-2.5 font-bold border-r border-slate-200">Feature Grid</th>
                        <th className="p-2.5 font-bold border-r border-slate-200 text-blue-700">Option A (Fastest)</th>
                        <th className="p-2.5 font-bold text-emerald-700">Option B (Production)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="p-2.5 font-semibold text-slate-900">Framework</td>
                        <td className="p-2.5 text-blue-800 font-medium border-r border-slate-200">Streamlit (Python)</td>
                        <td className="p-2.5 text-emerald-800 font-bold">React.js + FastAPI</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-semibold text-slate-900">Database</td>
                        <td className="p-2.5 border-r border-slate-200 text-slate-600">SQLite</td>
                        <td className="p-2.5 text-slate-800 font-semibold">PostgreSQL (Drizzle/SQL)</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-semibold text-slate-900">AI Models</td>
                        <td className="p-2.5 border-r border-slate-200 text-slate-600">OpenAI API / Groq</td>
                        <td className="p-2.5 text-slate-800 font-semibold">spaCy + Gemini API SDK</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-semibold text-slate-900">PDF Parsing</td>
                        <td className="p-2.5 border-r border-slate-200 text-slate-600">PyMuPDF / pdfminer</td>
                        <td className="p-2.5 text-slate-800 font-semibold">PyPDF (FastAPI node)</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 font-semibold text-slate-900">Setup Time</td>
                        <td className="p-2.5 border-r border-slate-200 text-blue-700 font-bold">1 Week</td>
                        <td className="p-2.5 text-amber-700 font-bold">3-4 Weeks</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-slate-500 text-[11px] italic leading-relaxed mt-1">
                  💡 <strong>Indian ECE Student Note:</strong> Option B provides massive value on your technical git profile, showing recruiters your prowess in handling both asynchronous servers and single-page web UI frameworks compared to single-tier streamlit loops.
                </p>
              </div>
            )}

            {/* Guide Step 3: Math formula LaTeX explanation */}
            {activeGuideTab === "formula" && (
              <div className="flex flex-col gap-4 animate-fadeIn">
                <span className="text-[10px] text-blue-700 font-sans font-bold uppercase bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full self-start">
                  Part 3: Recruiter ATS Equation
                </span>
                
                <h4 className="text-sm font-sans text-slate-900 font-bold">Algebraic Weighting Formula</h4>
                
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 font-mono text-xs text-blue-700 text-center flex flex-col gap-2 shadow-xs">
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest block font-bold mb-1 font-sans">LaTeX ATS Formula</p>
                  <div className="font-bold">
                    {"$$\\text{Score} = (W_K \\cdot K) + (W_E \\cdot E) + (W_P \\cdot P) + (W_D \\cdot D) + (W_F \\cdot F)$$"}
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200 shadow-xs text-slate-800 font-medium">
                    <span>Keyword Match Alignment (K)</span>
                    <span className="font-bold text-blue-600">40% Weight</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200 shadow-xs text-slate-800 font-medium">
                    <span>Experience Relevance & Scale (E)</span>
                    <span className="font-bold text-emerald-600">25% Weight</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200 shadow-xs text-slate-800 font-medium">
                    <span>Project Metric/XYZ Accomplishments (P)</span>
                    <span className="font-bold text-purple-600">20% Weight</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200 shadow-xs text-slate-800 font-medium">
                    <span>Education Credentials & Certs (D)</span>
                    <span className="font-bold text-amber-600">10% Weight</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200 shadow-xs text-slate-800 font-medium">
                    <span>Layout Formatting/Clarity Checks (F)</span>
                    <span className="font-bold text-pink-600">5% Weight</span>
                  </div>
                </div>
              </div>
            )}

            {/* Guide Step 4: Roadmap list */}
            {activeGuideTab === "roadmap" && (
              <div className="flex flex-col gap-3 animate-fadeIn">
                <span className="text-[10px] text-blue-700 font-sans font-bold uppercase bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full self-start">
                  Part 4: 4-Week Step-By-Step
                </span>
                
                <h4 className="text-sm font-sans text-slate-900 font-bold">Weekly Pipeline Execution</h4>
                <div className="flex flex-col gap-3 font-sans">
                  
                  <div className="border-l-4 border-blue-500/80 pl-3 py-2 bg-blue-50/10 rounded-r-xl">
                    <strong className="text-blue-800 font-sans text-xs block uppercase">Week 1: FastAPI Core APIs</strong>
                    Set up Python virtual env, structure REST endpoints for uploads, write extractors with PyPDF and regex validators.
                  </div>

                  <div className="border-l-4 border-emerald-500/80 pl-3 py-2 bg-emerald-50/10 rounded-r-xl">
                    <strong className="text-emerald-800 font-sans text-xs block uppercase">Week 2: Front dashboard (React + Tailwind)</strong>
                    Configure Vite-React framework, design drag-drop controllers, score rings, checklists, and handle state hooks cleanly.
                  </div>

                  <div className="border-l-4 border-purple-500/80 pl-3 py-2 bg-purple-50/10 rounded-r-xl">
                    <strong className="text-purple-800 font-sans text-xs block uppercase">Week 3: Advanced Scoring & XYZ Engine</strong>
                    Analyze keyword density using spaCy model libraries, build individual XYZ action-metrification APIs, and structure sample catalogs.
                  </div>

                  <div className="border-l-4 border-amber-500/80 pl-3 py-2 bg-amber-50/10 rounded-r-xl">
                    <strong className="text-amber-800 font-sans text-xs block uppercase">Week 4: Storage, testing & Host launch</strong>
                    Integrate local PostgreSQL or SQLite database for review logs, add token authentication, and deploy front on Vercel and backend APIs on Render.
                  </div>

                </div>
              </div>
            )}

            {/* Guide Step 5: FastAPI server snippet */}
            {activeGuideTab === "code" && (
              <div className="flex flex-col gap-3 animate-fadeIn text-slate-700">
                <span className="text-[10px] text-blue-700 font-sans font-bold uppercase bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full self-start">
                  Part 5: Production Python API Template
                </span>
                <h4 className="text-sm font-sans text-slate-900 font-bold">FastAPI PDF-to-LLM Endpoint Snippet</h4>
                
                <div className="relative">
                  <pre className="text-[10.5px] bg-slate-50 p-3.5 rounded-xl border border-slate-200 overflow-x-auto text-slate-800 font-mono leading-relaxed select-all">
{`# main.py (FastAPI Implementation Template)
from fastapi import FastAPI, UploadFile, File
import pypdf
import google.generativeai as genai
import os

app = FastAPI()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

@app.post("/api/analyze")
async def analyze(file: UploadFile = File(...)):
    # 1. Parse PDF character stream
    reader = pypdf.PdfReader(file.file)
    text = "\\n".join([page.extract_text() for page in reader.pages if page.extract_text()])
    
    # 2. Invoke GenAI models with structured JSON
    model = genai.GenerativeModel("gemini-1.5-flash")
    response = model.generate_content(
        f"Review candidate resume text and reply with JSON schema score index: {text}",
        generation_config={"response_mime_type": "application/json"}
    )
    return {"success": True, "payload": response.text}`}
                  </pre>
                  <button 
                    onClick={() => copyToClipboard(`from fastapi import FastAPI, UploadFile, File
import pypdf
import google.generativeai as genai
import os

app = FastAPI()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

@app.post("/api/analyze")
async def analyze(file: UploadFile = File(...)):
    reader = pypdf.PdfReader(file.file)
    text = "\\n".join([page.extract_text() for page in reader.pages if page.extract_text()])
    model = genai.GenerativeModel("gemini-1.5-flash")
    response = model.generate_content(
        f"Review candidate resume text and reply with JSON: {text}",
        generation_config={"response_mime_type": "application/json"}
    )
    return {"success": True, "payload": response.text}`, "guide_code")}
                    className="absolute right-2 top-2 bg-white hover:bg-slate-100 border border-slate-200 p-1.5 rounded-lg transition"
                    title="Copy Python Code"
                  >
                    {copiedId === "guide_code" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                </div>
              </div>
            )}

            {/* Guide Step 6: Referenced projects clickable links */}
            {activeGuideTab === "projects" && (
              <div className="flex flex-col gap-3 animate-fadeIn">
                <span className="text-[10px] text-blue-700 font-sans font-bold uppercase bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full self-start">
                  Part 6: GitHub Reference Models
                </span>
                <h4 className="text-sm font-sans text-slate-900 font-bold">Open-source code structures to inspect</h4>
                
                <div className="flex flex-col gap-3 mt-1 font-sans">
                  <a 
                    href="https://github.com/shivamr021/ai-resume-builder-reviewer" 
                    target="_blank" 
                    referrerPolicy="no-referrer"
                    className="bg-slate-50/50 hover:bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex flex-col gap-1 hover:border-blue-400 transition group shadow-xs"
                  >
                    <span className="font-bold text-blue-700 flex items-center justify-between gap-2">
                      shivamr021 / ai-resume-builder-reviewer
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-800 transition" />
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Excellent reference for high-speed Streamlit pipelines, file imports, and quick layout-verifying prompt instructions.
                    </p>
                  </a>

                  <a 
                    href="https://github.com/pendem.teja08/building-ai-powered-resume-screening" 
                    target="_blank" 
                    referrerPolicy="no-referrer"
                    className="bg-slate-50/50 hover:bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex flex-col gap-1 hover:border-blue-400 transition group shadow-xs"
                  >
                    <span className="font-bold text-blue-700 flex items-center justify-between gap-2">
                      pendem.teja08 / building-ai-powered-resume-screening
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-800 transition" />
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Decoupled React layout with FastAPI endpoints on the backend utilizing spaCy for machine-learning keyword segment extractions.
                    </p>
                  </a>

                  <a 
                    href="https://github.com/Anirudh-A-V/open-resume-analyzer" 
                    target="_blank" 
                    referrerPolicy="no-referrer"
                    className="bg-slate-50/50 hover:bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex flex-col gap-1 hover:border-blue-400 transition group shadow-xs"
                  >
                    <span className="font-bold text-blue-700 flex items-center justify-between gap-2">
                      Anirudh-A-V / open-resume-analyzer
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-800 transition" />
                    </span>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Features Django framework backend using docx format parsers to calculate semantic keyword fits.
                    </p>
                  </a>
                </div>
              </div>
            )}

            {/* Interactive Section footer info */}
            <div className="mt-6 pt-4 border-t border-slate-100 text-[10.5px] text-slate-400 font-sans font-bold flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400" />
              <span>Scroll inside this blueprint code window to read full chapters</span>
            </div>

          </div>

          {/* Quick Copy Whole Guide Bottom Panel */}
          <div className="bg-slate-50 p-3.5 border-t border-slate-200 text-[11px] text-slate-500 text-center select-none flex items-center justify-between gap-2 font-semibold">
            <span>Guide parsed successfully in React</span>
            <button
              onClick={() => copyToClipboard(TECHNICAL_GUIDE_MARKDOWN)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] px-3.5 py-1.5 rounded-xl font-bold transition shadow-xs cursor-pointer"
            >
              Get Complete Markdown Guide Output
            </button>
          </div>

        </section>

      </main>

      {/* 
        ---------------------------------------------------------
        FOOTER
        ---------------------------------------------------------
      */}
      <footer className="border-t border-slate-200 bg-slate-50 py-5 px-6 text-center text-xs text-slate-500 mt-6 font-semibold">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            © 2026 Resume Critic & Technical Blueprint. Dedicated student resource.
          </span>
          <div className="flex gap-4">
            <span className="text-slate-400 font-semibold font-mono">React v19 • Vite v6 • Tailwind v4 • Node Express ESB</span>
          </div>
        </div>
      </footer>

      {/* 
        ---------------------------------------------------------
        AUTHENTICATION OVERLAY POP-UP MODAL (LOGIN & SIGNUP)
        ---------------------------------------------------------
      */}
      {loginModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fadeIn">
          {/* Backdrop click dismiss */}
          <div className="absolute inset-0" onClick={() => setLoginModalOpen(false)} />

          <div className="bg-white border border-slate-200/80 rounded-2xl w-full max-w-sm shadow-2xl p-6 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto animate-zoomIn z-10 font-sans">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-sans">
              <div>
                <h4 className="font-display font-black text-slate-900 text-base">
                  {authView === "login" ? "Sign In to ResumeEdge" : "Create Critic Account"}
                </h4>
                <p className="text-xs text-slate-500 font-sans mt-0.5">
                  {authView === "login" ? "Access your resume evaluations logs" : "Unlock history logging list & tiers"}
                </p>
              </div>
              <button
                onClick={() => setLoginModalOpen(false)}
                className="text-slate-400 hover:text-slate-650 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer font-bold text-sm"
              >
                ✕
              </button>
            </div>

            {/* Error alerts */}
            {authError && (
              <div className="bg-rose-50 border border-rose-100 text-rose-800 text-[11px] p-3 rounded-xl flex items-start gap-2 animate-fadeIn font-semibold leading-relaxed">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {/* Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (authView === "login") {
                  handleLogin();
                } else {
                  handleSignup();
                }
              }}
              className="flex flex-col gap-3.5 font-sans"
            >
              <div className="flex flex-col gap-1.5 font-sans">
                <label className="text-[10px] font-bold text-slate-600 block uppercase tracking-wider font-sans">
                  Email Address:
                </label>
                <div className="relative font-sans">
                  <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-3 text-xs font-sans text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5 font-sans">
                <label className="text-[10px] font-bold text-slate-600 block uppercase tracking-wider font-sans">
                  Password:
                </label>
                <div className="relative font-sans">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-3 text-xs font-sans text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isAuthLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold text-xs py-3 rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {isAuthLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Connecting Secure server...
                  </>
                ) : (
                  <>
                    {authView === "login" ? "Sign In Now" : "Register Free Account"}
                  </>
                )}
              </button>
            </form>

            {/* Toggle Link text */}
            <div className="text-center text-xs text-slate-550 border-t border-slate-100 pt-3 flex flex-col gap-1">
              <span>
                {authView === "login" ? "Don't have an account?" : "Already have credit credentials?"}
              </span>
              <button
                onClick={() => {
                  setAuthView(authView === "login" ? "signup" : "login");
                  setAuthError(null);
                }}
                className="text-blue-600 hover:text-blue-800 font-bold underline cursor-pointer text-xs"
              >
                {authView === "login" ? "Create Free Account instead" : "Sign In with existing account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
