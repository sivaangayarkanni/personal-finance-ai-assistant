"use client";
import { useEffect, useState } from "react";

type Goal = { name: string; target: number; saved: number };

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");

  useEffect(() => {
    const s = localStorage.getItem("goals");
    if (s) setGoals(JSON.parse(s));
  }, []);
  useEffect(() => {
    localStorage.setItem("goals", JSON.stringify(goals));
  }, [goals]);

  const add = () => {
    if (!name || !target) return;
    setGoals((prev: any) => [...prev, { name, target: parseFloat(target), saved: 0 }]);
    setName(""); setTarget("");
  };

  const addSaved = (i: number, amt: number) => {
    const copy = [...goals];
    copy[i].saved = Math.min(copy[i].target, copy[i].saved + amt);
    setGoals(copy);
  };

  return (
    <div className="card">
      <h1>🎯 Savings Goals</h1>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input placeholder="Goal name" value={name} onChange={(e: any) => setName(e.target.value)} />
        <input placeholder="Target amount" type="number" value={target} onChange={(e: any) => setTarget(e.target.value)} />
        <button className="btn" onClick={add}>Add Goal</button>
      </div>

      <ul style={{ marginTop: 12 }}>
        {goals.map((g: any, i: any) => (
          <li key={i} style={{ margin: "10px 0" }}>
            <b>{g.name}</b> — Saved {g.saved}/{g.target}
            <div style={{ height: 8, background: "#e5e7eb", borderRadius: 6, marginTop: 6 }}>
              <div style={{ width: `${(g.saved / g.target) * 100}%`, height: 8, background: "#22c55e", borderRadius: 6 }} />
            </div>
            <div style={{ marginTop: 8 }}>
              <button className="btn secondary" onClick={() => addSaved(i, 100)}>+ ₹100</button>
              <button className="btn secondary" onClick={() => addSaved(i, 500)} style={{ marginLeft: 6 }}>+ ₹500</button>
              <button className="btn secondary" onClick={() => addSaved(i, 1000)} style={{ marginLeft: 6 }}>+ ₹1000</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
