"use client";

import { useState } from "react";
import type { AnalysisResult } from "./api/analyze/route";

const SAMPLE_MESSAGE =
  "Hi, I need help improving some Finnish website texts. They were translated with AI but my team says they sound unnatural. Can you help? We also have some ads and emails later, but I'm not sure how much text there is yet. What would your price be?";
const SAMPLE_SERVICE = "Proofreading / copy editing";

export default function Home() {
  const [clientMessage, setClientMessage] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!clientMessage.trim()) {
      setError("Please paste a client message first.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientMessage, serviceType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setResult(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const useSample = () => {
    setClientMessage(SAMPLE_MESSAGE);
    setServiceType(SAMPLE_SERVICE);
    setResult(null);
    setError("");
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Freelance Client Reply Assistant</h1>
          <p className="text-gray-500 text-sm mt-1">
            Paste a client message and get a structured reply in seconds.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium text-gray-700">Client message</label>
              <button
                onClick={useSample}
                className="text-xs text-indigo-600 hover:text-indigo-800 underline"
              >
                Use sample message
              </button>
            </div>
            <textarea
              className="w-full border border-gray-200 rounded-lg p-3 text-sm text-gray-800 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 h-36"
              placeholder="Paste the client's message here..."
              value={clientMessage}
              onChange={(e) => setClientMessage(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Your service type{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="e.g. Proofreading, Web design, SEO consulting..."
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            />
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-indigo-600 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Analyzing..." : "Generate reply"}
          </button>
        </div>

        {result && (
          <div className="space-y-4">
            {result.isDemo && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
                <strong>Demo mode</strong> — No API key configured. Showing a sample output. Add{" "}
                <code className="bg-amber-100 px-1 rounded">ANTHROPIC_API_KEY</code> to{" "}
                <code className="bg-amber-100 px-1 rounded">.env.local</code> for live results.
              </div>
            )}

            <Section title="What the client wants" emoji="📋">
              <p className="text-sm text-gray-700">{result.summary}</p>
            </Section>

            <Section title="Questions to ask" emoji="❓">
              <ul className="space-y-1">
                {result.questions.map((q, i) => (
                  <li key={i} className="text-sm text-gray-700 flex gap-2">
                    <span className="text-indigo-400 font-bold shrink-0">{i + 1}.</span>
                    {q}
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Red flags / unclear points" emoji="⚠️">
              <ul className="space-y-1">
                {result.redFlags.map((f, i) => (
                  <li key={i} className="text-sm text-gray-700 flex gap-2">
                    <span className="text-amber-500 shrink-0">•</span>
                    {f}
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Reply draft" emoji="✉️">
              <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                {result.replyDraft}
              </pre>
              <button
                onClick={() => navigator.clipboard.writeText(result.replyDraft)}
                className="mt-3 text-xs text-indigo-600 hover:text-indigo-800 underline"
              >
                Copy to clipboard
              </button>
            </Section>

            <Section title="Suggested next step" emoji="➡️">
              <p className="text-sm text-gray-700">{result.nextStep}</p>
            </Section>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 pb-4">
          Proof of concept — not intended for production use
        </p>
      </div>
    </main>
  );
}

function Section({
  title,
  emoji,
  children,
}: {
  title: string;
  emoji: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h2 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <span>{emoji}</span>
        {title}
      </h2>
      {children}
    </div>
  );
}
