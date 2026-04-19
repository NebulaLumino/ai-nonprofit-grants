"use client";

import { useState } from "react";

export default function NonprofitGrantsPage() {
  const [form, setForm] = useState({ orgName: "", mission: "", project: "", budget: "", funderType: "", deadline: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleChange = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleGenerate = async () => {
    if (!form.orgName || !form.mission || !form.project) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">📋</span>
            <h1 className="text-3xl font-bold text-white">AI Nonprofit Grant Proposal Writer</h1>
          </div>
          <p className="text-gray-400 text-lg">Generate complete grant proposals tailored to your funders — needs statements, program descriptions, evaluation plans, and budget narratives.</p>
        </div>

        <div className="bg-gray-900/60 border border-emerald-900/40 rounded-2xl p-8 mb-8 space-y-5">
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-emerald-400 mb-2">Organization Name *</label>
              <input value={form.orgName} onChange={handleChange("orgName")} placeholder="e.g., Community Bridges Foundation" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Funder Type</label>
              <select value={form.funderType} onChange={handleChange("funderType")} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500">
                <option value="">Select funder type</option>
                <option value="Private Foundation">Private Foundation</option>
                <option value="Corporate CSR">Corporate CSR</option>
                <option value="Government Grant">Government Grant</option>
                <option value="Community Foundation">Community Foundation</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-emerald-400 mb-2">Mission Statement *</label>
            <textarea value={form.mission} onChange={handleChange("mission")} placeholder="Describe your organization's mission and values..." className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y min-h-[80px]" />
          </div>
          <div>
            <label className="block text-sm font-medium text-emerald-400 mb-2">Project Details *</label>
            <textarea value={form.project} onChange={handleChange("project")} placeholder="Describe the project this grant will fund — goals, activities, target population, expected outcomes..." className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y min-h-[120px]" />
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Budget</label>
              <input value={form.budget} onChange={handleChange("budget")} placeholder="e.g., $75,000 over 18 months" className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Deadline</label>
              <input type="date" value={form.deadline} onChange={handleChange("deadline")} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
          </div>
          <button onClick={handleGenerate} disabled={loading || !form.orgName || !form.mission || !form.project} className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-lg">
            {loading ? "Generating Proposal..." : "Generate Grant Proposal"}
          </button>
          {error && <p className="text-red-400 text-sm bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3">{error}</p>}
        </div>

        {result && result.proposal && (
          <div className="space-y-6">
            {/* Checklist */}
            {result.checklist && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Proposal Checklist</h2>
                <div className="grid md:grid-cols-2 gap-2">
                  {Object.entries(result.checklist as Record<string, boolean>).map(([key, val]) => (
                    <div key={key} className="flex gap-2 items-center">
                      <span className={val ? "text-emerald-400" : "text-red-400"}>{val ? "✅" : "❌"}</span>
                      <span className="text-gray-300 text-sm capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Needs Statement */}
            {result.proposal && (result.proposal as Record<string, string>).needsStatement && (
              <div className="bg-gray-900/60 border border-emerald-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-3">Needs Statement</h2>
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{(result.proposal as Record<string, string>).needsStatement}</p>
              </div>
            )}

            {/* Program Description */}
            {result.proposal && (result.proposal as Record<string, string>).programDescription && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-3">Program Description</h2>
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{(result.proposal as Record<string, string>).programDescription}</p>
              </div>
            )}

            {/* Evaluation Plan */}
            {result.proposal && (result.proposal as Record<string, string>).evaluationPlan && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-3">Evaluation Plan</h2>
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{(result.proposal as Record<string, string>).evaluationPlan}</p>
              </div>
            )}

            {/* Budget Narrative */}
            {result.proposal && (result.proposal as Record<string, string>).budgetNarrative && (
              <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-3">Budget Narrative</h2>
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{(result.proposal as Record<string, string>).budgetNarrative}</p>
              </div>
            )}

            {/* Submission Tips */}
            {result.submissionTips && (
              <div className="bg-gray-900/60 border border-blue-900/40 rounded-2xl p-6">
                <h2 className="text-xl font-bold text-blue-400 mb-4">Submission Tips</h2>
                <ul className="space-y-2">
                  {(result.submissionTips as string[]).map((tip, i) => (
                    <li key={i} className="text-gray-300 text-sm flex gap-2"><span className="text-blue-400">▸</span>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
