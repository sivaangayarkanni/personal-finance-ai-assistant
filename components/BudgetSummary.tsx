"use client";
import { useState } from "react";
import { textGeneration } from "@huggingface/inference";

export default function BudgetSummary() {
  const [details, setDetails] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!details.trim()) return;
    setLoading(true);
    setSummary("");
    try {
      const res = await textGeneration({
        model: "ibm-granite/granite-3.3-2b-instruct",
        inputs: `You are a financial advisor. Analyze the following budget data and provide a clear summary with actionable savings suggestions. Use bullet points and keep it under 120 words.

Budget Data: ${details}

Analysis:`,
        accessToken: process.env.NEXT_PUBLIC_HF_API_KEY || "",
        parameters: {
          max_new_tokens: 120,
          temperature: 0.7,
          return_full_text: false,
          stop: ["Budget Data:", "\n\n\n"]
        }
      });
      setSummary(res?.generated_text?.trim() || "No summary generated.");
    } catch (error) {
      console.error("Budget AI Error:", error);
      setSummary("Failed to generate summary.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>📈 AI Budget Summary</h2>
      <textarea
        rows={6}
        placeholder="Example: Income ₹50,000; Rent ₹12,000; Groceries ₹6,000; Transport ₹2,500; Subscriptions ₹800; Investments ₹5,000…"
        value={details}
        onChange={(e: any) => setDetails(e.target.value)}
        style={{ width: "100%", marginTop: 8 }}
      />
      <div style={{ marginTop: 8 }}>
        <button className="btn" onClick={generate} disabled={loading}>{loading ? "Thinking…" : "Generate Summary"}</button>
      </div>
      {summary && <pre style={{ marginTop: 10, whiteSpace: "pre-wrap" }}>{summary}</pre>}
    </div>
  );
}
