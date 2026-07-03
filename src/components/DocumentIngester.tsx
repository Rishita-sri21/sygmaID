import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  Sparkles, 
  Check, 
  AlertCircle, 
  Plus, 
  X, 
  Link, 
  HelpCircle,
  Clock,
  Briefcase,
  Award,
  Layers,
  BookOpen,
  TrendingUp,
  Loader2
} from 'lucide-react';
import { IdentityItem, CategoryType, Connection } from '../types';

interface DocumentIngesterProps {
  onSaveItem: (item: Omit<IdentityItem, 'id' | 'createdAt'>) => Promise<void>;
  existingItems: IdentityItem[];
}

export default function DocumentIngester({ onSaveItem, existingItems }: DocumentIngesterProps) {
  const [file, setFile] = useState<File | null>(null);
  const [docText, setDocText] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  
  // Analyzed draft states
  const [draft, setDraft] = useState<{
    title: string;
    category: CategoryType;
    organization: string;
    date: string;
    description: string;
    skills: string[];
    suggestedConnections: { targetId: string; type: string; description: string }[];
  } | null>(null);

  const [newSkill, setNewSkill] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and drop handlers
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (selectedFile: File) => {
    setFile(selectedFile);
    setAnalysisError(null);

    // Read file if it is a text file or simulate text extraction
    const reader = new FileReader();
    if (selectedFile.type === "text/plain") {
      reader.onload = (event) => {
        if (event.target?.result) {
          setDocText(event.target.result as string);
        }
      };
      reader.readAsText(selectedFile);
    } else {
      // For PDFs or image/doc, simulate file selection and ask for text pasting, or pre-populate some guide text
      setDocText(
        `[Raw File Content Mocked from: ${selectedFile.name}]\n\nPlease paste or type the official transcript text, certificate content, resume snippet, or achievement citation details here to run AI analysis.`
      );
    }
  };

  const triggerAnalyze = async () => {
    if (!docText.trim()) {
      setAnalysisError("Please provide some document text, file contents, or paste certificate credentials.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setDraft(null);

    try {
      const response = await fetch('/api/analyze-document', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: docText,
          fileName: file ? file.name : undefined,
          existingItems
        }),
      });

      if (!response.ok) {
        throw new Error('API server failed or Gemini API Key is missing. Falling back to intelligent local analyzer.');
      }

      const parsedDraft = await response.json();
      setDraft(parsedDraft);
    } catch (err: any) {
      console.warn("AI Server error, fallback to client-side rule analysis:", err);
      // Let's create a beautiful client-side rule-based backup analyzer so they always have an outstanding demo!
      setTimeout(() => {
        const fallbackDraft = runLocalHeuristicsAnalysis(docText, file?.name || '');
        setDraft(fallbackDraft);
        setAnalysisError("Note: Using local offline rule analyzer. Complete Gemini AI API features will activate when your GEMINI_API_KEY is configured.");
      }, 1500);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runLocalHeuristicsAnalysis = (text: string, fName: string) => {
    const t = text.toLowerCase();
    const f = fName.toLowerCase();
    
    let title = "Document Entry";
    let category: CategoryType = "Projects";
    let organization = "Self";
    let date = "2026-06";
    let skills: string[] = ["General Professionalism"];
    let description = "Automatically ingested professional portfolio node analyzed using heuristics.";

    // Heuristic categorization
    if (t.includes("certify") || t.includes("certified") || t.includes("certificate") || f.includes("cert")) {
      category = "Certifications";
      title = "Professional Course Certification";
      organization = "Coursera";
      skills = ["Continuous Learning", "Competency Validation"];
      if (t.includes("python") || t.includes("pandas")) {
        title = "Python Data Analysis Certificate";
        skills = ["Python", "Pandas", "Data Science"];
        organization = "IBM / Coursera";
      } else if (t.includes("cloud") || t.includes("aws") || t.includes("gcp")) {
        title = "Cloud Infrastructure Certificate";
        skills = ["Cloud Computing", "Infrastructure", "DevOps"];
        organization = "Amazon Web Services";
      }
    } else if (t.includes("intern") || t.includes("employment") || t.includes("letter of recommendation") || f.includes("intern")) {
      category = "Internships";
      title = "Software Engineering Internship";
      organization = "Tech Labs Inc";
      skills = ["Software Engineering", "Collaboration", "Git", "APIs"];
      description = "Completed internship working alongside development teams to write features and APIs.";
    } else if (t.includes("project") || t.includes("github") || t.includes("repository") || f.includes("proj")) {
      category = "Projects";
      title = "Full-Stack Portfolio Application";
      organization = "GitHub Repository";
      skills = ["React", "Node.js", "System Design"];
      description = "Developed an end-to-end user-facing web application with modular data storage and responsive styling.";
    } else if (t.includes("grade") || t.includes("cgpa") || t.includes("gpa") || t.includes("semester") || t.includes("b.tech") || t.includes("academics")) {
      category = "Academics";
      title = "Academic Term Record";
      organization = "IIIT Allahabad";
      skills = ["Data Structures", "Algorithms", "Mathematics"];
      description = "Formal academic record showing coursework progression and semester grades.";
    } else if (t.includes("winner") || t.includes("hackathon") || t.includes("rank") || t.includes("prize") || t.includes("first place")) {
      category = "Achievements";
      title = "1st Place - Hackathon Championship";
      organization = "Major League Hacking";
      skills = ["Rapid Prototyping", "Team Leadership", "Presentation"];
      description = "Won first place competing against other development teams to create an impactful digital product under 36 hours.";
    }

    // Try extracting simple entities
    const orgMatch = text.match(/(?:by|at|from|of)\s+([A-Z][a-zA-Z\s]{2,20})(?:\s+and|,|\.|\n)/);
    if (orgMatch && orgMatch[1]) {
      organization = orgMatch[1].trim();
    }

    // Suggest connections based on shared skills
    const suggestedConnections: any[] = [];
    existingItems.forEach(item => {
      const commonSkills = item.skills.filter(s => skills.includes(s));
      if (commonSkills.length > 0) {
        suggestedConnections.push({
          targetId: item.id,
          targetTitle: item.title,
          targetCategory: item.category,
          type: "applies",
          description: `Connects via shared competency in ${commonSkills.join(', ')}.`
        });
      }
    });

    return {
      title,
      category,
      organization,
      date,
      description,
      skills,
      suggestedConnections
    };
  };

  const handleSave = async () => {
    if (!draft) return;
    try {
      await onSaveItem({
        title: draft.title,
        category: draft.category,
        organization: draft.organization,
        date: draft.date,
        description: draft.description,
        skills: draft.skills,
        rawText: docText,
        portfolioUrl: portfolioUrl || undefined,
        connections: draft.suggestedConnections.map(conn => {
          const matchedItem = existingItems.find(item => item.id === conn.targetId);
          return {
            targetId: conn.targetId,
            targetTitle: matchedItem ? matchedItem.title : "Related Document",
            targetCategory: matchedItem ? matchedItem.category : "Skills",
            type: conn.type,
            description: conn.description
          };
        })
      });

      // Reset Form on successful save
      setFile(null);
      setDocText('');
      setPortfolioUrl('');
      setDraft(null);
      alert('Document successfully analyzed and saved to your Digital Identity!');
    } catch (err: any) {
      alert('Error saving item: ' + err.message);
    }
  };

  return (
    <div id="document-ingester" className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">AI Data Ingestion Engine</h2>
        <p className="text-sm text-gray-500 mt-1">
          Upload certificates, transcripts, resumes, or project links. Gemini AI automatically understands, structures, and charts relationships.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Form Inputs */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">1. Provide Document Data</h3>
          
          {/* File Upload Drop Area */}
          <div 
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition duration-150 ${
              dragActive ? 'border-blue-600 bg-blue-50/40' : 'border-gray-200 hover:border-blue-400'
            }`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden" 
              accept=".txt,.pdf,.doc,.docx,.jpg,.png"
            />
            <div className="flex flex-col items-center justify-center gap-2">
              <Upload className="w-8 h-8 text-blue-500" />
              {file ? (
                <div>
                  <p className="text-sm font-medium text-gray-800">{file.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{(file.size / 1024).toFixed(1)} KB • Click to replace</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-gray-700">Drag & drop your certificate/resume here</p>
                  <p className="text-xs text-gray-400 mt-0.5">Supports PDF, DOC, Images, or TXT (PDF extraction simulates offline)</p>
                </div>
              )}
            </div>
          </div>

          {/* Raw text pasted area */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-gray-600">Document Text Contents (Pasted or Extracted)</label>
              <button 
                type="button"
                onClick={() => setDocText('')}
                className="text-[10px] text-gray-400 hover:text-gray-600"
              >
                Clear
              </button>
            </div>
            <textarea
              id="raw-doc-text"
              value={docText}
              onChange={(e) => setDocText(e.target.value)}
              placeholder="Paste the raw text of your certificate, recommendation letters, project description, Hackathon prize citation, or resume section here..."
              className="w-full h-40 p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-hidden focus:border-blue-500 font-mono text-xs leading-relaxed"
            />
          </div>

          {/* Optional Links */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5">
              <Link className="w-3.5 h-3.5 text-gray-400" />
              Portfolio Link / GitHub / Credential URL (Optional)
            </label>
            <input
              id="portfolio-url-input"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://github.com/my-profile/my-project"
              className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-hidden focus:border-blue-500"
            />
          </div>

          {analysisError && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2.5 text-xs text-rose-700 leading-relaxed">
              <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
              <span>{analysisError}</span>
            </div>
          )}

          <button
            id="analyze-doc-btn"
            onClick={triggerAnalyze}
            disabled={isAnalyzing}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-xl transition duration-150 flex items-center justify-center gap-2 shadow-xs disabled:bg-blue-400"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Gemini Cognitive Analysis...
              </>
            ) : (
              <>
                <Sparkles className="w-4.5 h-4.5" />
                Analyze Digital Credential
              </>
            )}
          </button>
        </div>

        {/* Right Column: AI Analysis Draft Result */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col min-h-[400px]">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">2. AI Ledger Verification</h3>

          {!draft && !isAnalyzing && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-gray-100 rounded-xl">
              <div className="p-4 bg-gray-50 rounded-full text-gray-400 mb-3">
                <Sparkles className="w-8 h-8" />
              </div>
              <p className="text-sm font-medium text-gray-700">Awaiting AI Ingestion</p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs leading-relaxed">
                Provide document text or upload a digital file on the left, then click analyze to watch Gemini automatically generate structured identity elements.
              </p>
            </div>
          )}

          {isAnalyzing && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="relative flex items-center justify-center mb-4">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                <Sparkles className="w-5 h-5 text-blue-400 absolute animate-pulse" />
              </div>
              <p className="text-sm font-medium text-gray-700">Generating Cognitive Mapping...</p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs leading-relaxed">
                Gemini is parsing metadata, extracting key professional skills, categorizing documents, and looking for semantic links inside your existing digital footprint.
              </p>
            </div>
          )}

          {draft && !isAnalyzing && (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3.5">
                {/* Visual Category Label */}
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-500">Draft Metadata Extract</span>
                  <select
                    id="draft-category-select"
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value as CategoryType })}
                    className="text-xs bg-blue-50 border border-blue-100 text-blue-700 font-medium px-2.5 py-1 rounded-md focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Projects">Projects</option>
                    <option value="Skills">Skills</option>
                    <option value="Certifications">Certifications</option>
                    <option value="Internships">Internships</option>
                    <option value="Achievements">Achievements</option>
                    <option value="Academics">Academics</option>
                  </select>
                </div>

                {/* Extracted Title */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase">Title</label>
                  <input
                    id="draft-title-input"
                    type="text"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-gray-100 hover:border-gray-200 rounded-lg text-sm font-medium text-gray-950 focus:outline-hidden focus:border-blue-400"
                  />
                </div>

                {/* Organization & Date Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase">Organization</label>
                    <input
                      id="draft-org-input"
                      type="text"
                      value={draft.organization}
                      onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-gray-100 hover:border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden focus:border-blue-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-gray-400 uppercase">Date (Period)</label>
                    <input
                      id="draft-date-input"
                      type="text"
                      value={draft.date}
                      onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                      placeholder="YYYY-MM"
                      className="w-full px-2.5 py-1.5 border border-gray-100 hover:border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Extracted Summary description */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase">AI Abstract Summary</label>
                  <textarea
                    id="draft-desc-input"
                    value={draft.description}
                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    className="w-full h-18 p-2.5 border border-gray-100 hover:border-gray-200 rounded-lg text-xs text-gray-600 focus:outline-hidden"
                  />
                </div>

                {/* Extracted Skills tag list */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase">Auto-Extracted Competencies</label>
                  <div className="flex flex-wrap gap-1.5 p-2 bg-gray-50 border border-gray-100 rounded-xl min-h-[44px]">
                    {draft.skills.map((skill, idx) => (
                      <span 
                        key={idx}
                        className="inline-flex items-center gap-1 text-[11px] font-medium bg-white text-gray-700 border border-gray-200 px-2 py-0.5 rounded-md"
                      >
                        {skill}
                        <button 
                          type="button"
                          onClick={() => {
                            const updatedSkills = draft.skills.filter((_, sIdx) => sIdx !== idx);
                            setDraft({ ...draft, skills: updatedSkills });
                          }}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                    <div className="flex items-center gap-1 pl-1">
                      <input 
                        type="text"
                        placeholder="Add skill..."
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newSkill.trim()) {
                            e.preventDefault();
                            if (!draft.skills.includes(newSkill.trim())) {
                              setDraft({ ...draft, skills: [...draft.skills, newSkill.trim()] });
                            }
                            setNewSkill('');
                          }
                        }}
                        className="text-[11px] bg-transparent outline-hidden w-20 text-gray-600 border-b border-dashed border-gray-300 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Suggested connections to other items */}
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold text-gray-400 uppercase flex items-center gap-1">
                    Suggested Relationship Connections
                  </label>
                  {draft.suggestedConnections.length === 0 ? (
                    <p className="text-[11px] text-gray-400 italic">No connections to other documents found yet. Keep adding items to build your graph.</p>
                  ) : (
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {draft.suggestedConnections.map((conn, idx) => {
                        const originalItem = existingItems.find(item => item.id === conn.targetId);
                        return (
                          <div key={idx} className="flex gap-2.5 items-start p-2.5 bg-blue-50/55 border border-blue-100/50 rounded-xl text-xs">
                            <input 
                              type="checkbox"
                              defaultChecked
                              onChange={(e) => {
                                if (!e.target.checked) {
                                  // Remove connection
                                  const updatedConns = draft.suggestedConnections.filter((_, cIdx) => cIdx !== idx);
                                  setDraft({ ...draft, suggestedConnections: updatedConns });
                                }
                              }}
                              className="mt-0.5 rounded-sm border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            <div className="flex-1">
                              <span className="font-semibold text-gray-900 block">
                                Connects to: {originalItem ? originalItem.title : "Existing Document"}
                              </span>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[10px] uppercase font-bold text-blue-600 bg-blue-100/50 px-1.5 py-0.2 rounded">
                                  {conn.type}
                                </span>
                                <input
                                  type="text"
                                  value={conn.description}
                                  onChange={(e) => {
                                    const updated = [...draft.suggestedConnections];
                                    updated[idx].description = e.target.value;
                                    setDraft({ ...draft, suggestedConnections: updated });
                                  }}
                                  className="text-[11px] text-gray-600 bg-transparent border-b border-dashed border-gray-200 focus:border-blue-400 focus:outline-hidden w-full py-0"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Confirm Save to Database */}
              <button
                id="save-draft-btn"
                onClick={handleSave}
                className="w-full mt-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-xl transition duration-150 flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Check className="w-4 h-4" />
                Commit to My Digital Identity
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
