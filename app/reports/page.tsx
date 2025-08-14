"use client";
import { useEffect, useState } from "react";

export default function Reports() {
  const [spend, setSpend] = useState<number>(0);
  const [tips, setTips] = useState<string[]>([]);

  useEffect(() => {
    // Demo mock data; you can wire this to actual stored expenses
    setSpend(32850);
    setTips([
      "Cut food delivery by 20% to save ₹1500/mo.",
      "Auto-transfer 10% income to investments on salary day.",
      "Cancel unused subscriptions (~₹300/mo)."
    ]);
  }, []);

  return (
    <div className="card">
      <h1>📅 Monthly Report</h1>
      <p><b>Total Spent:</b> ₹{spend.toLocaleString()}</p>
      <h3 style={{ marginTop: 10 }}>💡 AI Tips</h3>
      <ul>
        {tips.map((t: any, i: any) => <li key={i}>{t}</li>)}
      </ul>
      <p style={{ marginTop: 10, opacity: 0.8 }}>Export to PDF coming soon.</p>
    </div>
  );
}
