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
      if (!res.ok) throw new Error(data.error || "Unable to analyze the brief");
      setResult(data.data || data);
    } catch (err) {
      console.error("Error analyzing brief:", err);
      setResult(null);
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

  const unclearRequirements = result?.unclearRequirements || result?.unclearTerms || [];
  const missingRequirements = result?.missingRequirements || result?.missingParameters || [];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-5 gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-sm"><Sparkles className="w-6 h-6" /></div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Brief<span className="text-indigo-600">Ready</span></h1>
              <p className="text-xs text-slate-500">Client Request Audit &amp; Scope Brief Generator</p>
            </div>
          </div>
        </header>

        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2"><FileText className="w-5 h-5 text-indigo-600" /> Paste Client Inquiry / Email</h2>
          <textarea
            className="w-full h-40 p-4 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm leading-relaxed"
            placeholder="Paste raw client email, chat log, or project inquiry here..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          <button
            onClick={handleAnalyze}
            disabled={loading || !inputText.trim()}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-6 rounded-lg disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {loading ? <><RefreshCw className="w-5 h-5 animate-spin" /> Auditing Scope...</> : <><Sparkles className="w-5 h-5" /> Generate Audit Brief</>}
          </button>
        </section>

        {result && (
          <div className="space-y-6">
            <div className="bg-indigo-50 border border-indigo-200 p-5 rounded-xl">
              <h3 className="text-xl font-bold text-indigo-950">{result.projectName || "Project Scope Audit"}</h3>
              <span className="text-xs text-indigo-800">Domain: {result.domain || "Software / Web Development"}</span>
            </div>

            {result.confirmedRequirements?.length > 0 && (
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
                <h4 className="font-semibold text-emerald-800 flex items-center gap-2"><CheckCircle className="w-5 h-5" /> Confirmed Requirements</h4>
                {result.confirmedRequirements.map((item: any, i: number) => (
                  <div key={i} className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                    <p className="font-semibold text-sm">{item.title}</p>
                    <p className="text-xs text-slate-600">{item.explanation}</p>
                    {item.exactQuote && <div className="mt-2 text-xs font-mono bg-white p-2 rounded">&ldquo;{item.exactQuote}&rdquo;</div>}
                  </div>
                ))}
              </div>
            )}

            {(unclearRequirements.length > 0 || missingRequirements.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {unclearRequirements.length > 0 && (
                  <div className="bg-white p-6 rounded-xl border border-slate-200">
                    <h4 className="font-semibold text-amber-800 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Ambiguous Terms</h4>
                    <ul className="mt-3 space-y-2 text-xs">
                      {unclearRequirements.map((item: any, i: number) => <li key={i} className="p-2 bg-amber-50 rounded">{typeof item === "string" ? item : item.unclearTerm || item.title}</li>)}
                    </ul>
                  </div>
                )}
                {missingRequirements.length > 0 && (
                  <div className="bg-white p-6 rounded-xl border border-slate-200">
                    <h4 className="font-semibold text-slate-800 flex items-center gap-2"><HelpCircle className="w-4 h-4" /> Missing Information</h4>
                    <ul className="mt-3 space-y-2 text-xs">
                      {missingRequirements.map((item: any, i: number) => <li key={i} className="p-2 bg-slate-100 rounded">{typeof item === "string" ? item : item.title}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {result.clientQuestions?.length > 0 && (
              <div className="bg-white p-6 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-indigo-900 flex items-center gap-2"><HelpCircle className="w-5 h-5" /> Recommended Questions</h4>
                  <button onClick={handleCopyQuestions} className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-md border border-indigo-200">
                    {copied ? <><Check className="w-3.5 h-3.5 inline" /> Copied!</> : <><Copy className="w-3.5 h-3.5 inline" /> Copy Questions</>}
                  </button>
                </div>
                <ol className="list-decimal pl-5 mt-3 space-y-2 text-xs">{result.clientQuestions.map((question: string, i: number) => <li key={i}>{question}</li>)}</ol>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
