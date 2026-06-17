import React, { useState, useRef } from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

interface ResumeUploaderProps {
  onTextExtracted: (text: string, fileName: string) => void;
  token?: string | null;
}

export default function ResumeUploader({ onTextExtracted, token }: ResumeUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successFile, setSuccessFile] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    setError(null);
    setSuccessFile(null);
    setPageCount(null);

    // 1. Validate File Size client-side (under 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError("File size exceeds 2 MB. Please compress your PDF or copy-paste text instead.");
      return;
    }

    // 2. Validate File Type
    const isPdf = file.type === "application/pdf" || file.name.endsWith(".pdf");
    const isTxt = file.type === "text/plain" || file.name.endsWith(".txt") || file.name.endsWith(".md");

    if (!isPdf && !isTxt) {
      setError("Unrecognized file format. Please upload a PDF (.pdf) or text (.txt) document.");
      return;
    }

    setIsParsing(true);

    try {
      // 3. Read as Base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          const resultStr = reader.result as string;
          // Extract base64 part
          const base64 = resultStr.split(",")[1];
          resolve(base64);
        };
        reader.onerror = (err) => reject(err);
      });

      // 4. Send to Node PDF Extraction Endpoint
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch("/api/parse-resume", {
        method: "POST",
        headers,
        body: JSON.stringify({
          fileData: base64Data,
          fileName: file.name,
          fileType: file.type || (isPdf ? "application/pdf" : "text/plain")
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed parsing the resume file document.");
      }

      // 5. Success
      setSuccessFile(file.name);
      setPageCount(data.numPages || 1);
      onTextExtracted(data.text, file.name);
    } catch (err: any) {
      console.error("Uploader parsing error:", err);
      setError(err.message || "An unexpected error occurred during PDF text extraction.");
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      className="flex flex-col gap-3 font-sans w-full"
      id="resume-dropzone-container"
    >
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 select-none ${
          dragActive 
            ? "border-blue-550 bg-blue-50/40 shadow-inner" 
            : "border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300"
        } ${isParsing ? "pointer-events-none opacity-80" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md"
          className="hidden"
          onChange={handleFileChange}
        />

        {isParsing ? (
          <div className="flex flex-col items-center gap-3 py-2 animate-fadeIn">
            <div className="relative">
              <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center border border-blue-100">
                <RefreshCw className="w-6 h-6 text-blue-600 animate-spin" />
              </div>
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">Reading Resume Document</h4>
              <p className="text-xs text-slate-500 mt-0.5 animate-pulse">Running direct layout extraction parser...</p>
            </div>
          </div>
        ) : successFile ? (
          <div className="flex flex-col items-center gap-3 py-1 animate-fadeIn">
            <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center border border-emerald-100 shadow-sm animate-zoomIn">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800 flex items-center justify-center gap-1.5 flex-wrap">
                Uploaded: <span className="text-blue-600 truncate max-w-[180px]">{successFile}</span>
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Parsed successfully ({pageCount && pageCount > 1 ? `${pageCount} pages detected` : "1 page detected"}). 
              </p>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setSuccessFile(null);
                  setError(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="mt-2 text-[10px] text-blue-600 hover:text-blue-800 font-bold underline cursor-pointer"
              >
                Upload different file
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 border border-slate-200 shadow-3xs group-hover:bg-slate-200">
              <UploadCloud className="w-6 h-6 text-slate-500" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">
                Drag &amp; Drop Resume File
              </h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Supports <span className="font-semibold text-slate-700">PDF (.pdf)</span> or <span className="font-semibold text-slate-700">Plain Text (.txt)</span> under 2 MB.
              </p>
              <div className="mt-3.5 inline-block bg-white text-slate-700 border border-slate-200 text-[11px] font-bold px-3.5 py-1.5 rounded-xl shadow-3xs hover:bg-slate-50 transition cursor-pointer">
                Select from Device
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-100 text-rose-800 text-xs p-3.5 rounded-xl flex items-start gap-2.5 animate-fadeIn leading-relaxed">
          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">Extraction Failed:</span> {error}
          </div>
        </div>
      )}
    </div>
  );
}
