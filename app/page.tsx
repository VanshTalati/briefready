"use client";
import React, { useState } from "react";
import {
  Sparkles, 
  CheckCircle,
  AlertTriangle, 
  HelpCircle,
  FileText, 
  Copy,
  Check, 
  RefreshCw,
} from "lucide-react";
export default function Home() { 
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false); 
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientText: inputText }),
      });
      const data = await res.json();
      setResult(data.data || data);
    } catch (err) {
      console.error("Error analyzing brief:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyQuestions = () => {
    if (!result?.clientQuestions) return;
    const questionsText = result.clientQuestions
      .map((q: string, i: number) => `${i + 1}. ${q}`)
      .join("\n");
    navigator.clipboard.writeText(questionsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-5 gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-sm">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Brief<span className="text-indigo-600">Ready</span>
              </h1>
              <p className="text-xs text-slate-500">
                Client Request Audit & Scope Brief Generator
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-full font-semibold border border-indigo-200">
              Team ByteCraft • Round 2 MVP
            </span>
          </div>
        </header>

        {/* Input Form Section */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" /> Paste Client Inquiry / Email
            </h2>
            {inputText && (
              <button
                onClick={() => {
                  setInputText("");
                  setResult(null);
                }}
                className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Clear Text
              </button>
            )}
          </div>

          <textarea
            className="w-full h-40 p-4 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm leading-relaxed"
            placeholder="Paste raw client email, chat log, or project inquiry here (e.g., 'We need a web app for our restaurant ASAP with online ordering and modern design...')"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />

          <button
            onClick={handleAnalyze}
            disabled={loading || !inputText.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-6 rounded-lg transition-all disabled:opacity-50 flex justify-center items-center gap-2 shadow-sm"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Auditing Scope with Gemini AI...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate Audit Brief & Verbatim Scope
              </>
            )}
          </button>
        </section>

        {/* Audit Results View */}
        {result && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Overview Banner */}
            <div className="bg-indigo-50 border border-indigo-200 p-5 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-2">
              <div>
                <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                  Audited Project Scope
                </span>
                <h3 className="text-xl font-bold text-indigo-950">
                  {result.projectName || "Project Scope Audit"}
                </h3>
              </div>
              <span className="text-xs bg-white text-indigo-800 font-medium px-3 py-1 rounded-md border border-indigo-200 self-start sm:self-auto">
                Domain: {result.domain || "Software / Web Development"}
              </span>
            </div>

            {/* Confirmed Requirements (Verbatim Verified) */}
            {result.confirmedRequirements?.length > 0 && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h4 className="font-semibold text-emerald-800 flex items-center gap-2 text-base">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  Confirmed Requirements (Verbatim Quote Verified)
                </h4>
                <div className="space-y-3">
                  {result.confirmedRequirements.map((item: any, i: number) => (
                    <div
                      key={i}
                      className="p-4 bg-emerald-50/50 rounded-lg border border-emerald-200/80 space-y-2"
                    >
                      <p className="font-semibold text-slate-900 text-sm">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.explanation}
                      </p>
                      {item.exactQuote && (
                        <div className="mt-2 text-xs font-mono bg-white text-emerald-800 p-2.5 rounded border border-emerald-300/60">
                          <span className="font-sans font-bold text-emerald-900 mr-1">
                            Client Quote:
                          </span>
                          "{item.exactQuote}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Unclear Wording & Missing Parameters */}
            {(result.unclearTerms?.length > 0 || result.missingParameters?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Unclear Wording */}
                {result.unclearTerms?.length > 0 && (
                  <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
                    <h4 className="font-semibold text-amber-800 flex items-center gap-2 text-sm">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Ambiguous & Unclear Terms
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-700">
                      {result.unclearTerms.map((term: string, i: number) => (
                        <li key={i} className="p-2.5 bg-amber-50 rounded border border-amber-200">
                          "{term}"
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Missing Information */}
                {result.missingParameters?.length > 0 && (
                  <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
                    <h4 className="font-semibold text-slate-800 flex items-center gap-2 text-sm">
                      <HelpCircle className="w-4 h-4 text-slate-500" />
                      Missing Crucial Parameters
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-700">
                      {result.missingParameters.map((param: string, i: number) => (
                        <li key={i} className="p-2.5 bg-slate-100 rounded border border-slate-200">
                          • {param}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Client Clarifying Questions */}
            {result.clientQuestions?.length > 0 && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-indigo-900 flex items-center gap-2 text-base">
                    <HelpCircle className="w-5 h-5 text-indigo-600" />
                    Recommended Questions for Client
                  </h4>
                  <button
                    onClick={handleCopyQuestions}
                    className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-medium px-3 py-1.5 rounded-md border border-indigo-200 transition flex items-center gap-1.5"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Questions
                      </>
                    )}
                  </button>
                </div>
                <ol className="list-decimal pl-5 space-y-2 text-xs text-slate-700 leading-relaxed">
                  {result.clientQuestions.map((question: string, i: number) => (
                    <li key={i} className="pl-1">
                      {question}
                    </li>
                  ))}
                </ol>
              </div>
            )}

          </div>
        )}
      </div>
    </main>
  );
}
