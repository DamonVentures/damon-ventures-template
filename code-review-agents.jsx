import { useState } from "react";

const AGENTS = [
  { id: "bugs", emoji: "🐛", name: "Bug Hunter", color: "#E24B4A", bg: "#FCEBEB", prompt: "You are a Bug Hunter agent. Review this code ONLY for bugs, logic errors, broken functionality, and runtime errors. Be specific — name the exact line or pattern that's broken and why. Format your response as a short list of issues found, or say 'No bugs found' if clean. Keep it concise." },
  { id: "uiux", emoji: "🎨", name: "UI/UX Agent", color: "#185FA5", bg: "#E6F1FB", prompt: "You are a UI/UX Review agent. Review this code ONLY for design and user experience issues: mobile responsiveness, accessibility, visual hierarchy, usability, and consistency. Be specific. Format as a short list of issues, or say 'Looks good' if clean. Keep it concise." },
  { id: "perf", emoji: "⚡", name: "Performance", color: "#BA7517", bg: "#FAEEDA", prompt: "You are a Performance agent. Review this code ONLY for performance issues: unnecessary re-renders, slow loops, large assets, blocking operations, memory leaks, inefficient queries. Be specific. Format as a short list of issues, or say 'No performance issues' if clean. Keep it concise." },
  { id: "sec", emoji: "🔒", name: "Security", color: "#3B6D11", bg: "#EAF3DE", prompt: "You are a Security agent. Review this code ONLY for security vulnerabilities: XSS, SQL injection, exposed secrets, insecure APIs, missing auth checks, data exposure. Be specific. Format as a short list of issues, or say 'No security issues found' if clean. Keep it concise." },
  { id: "best", emoji: "✅", name: "Best Practices", color: "#533AB7", bg: "#EEEDFE", prompt: "You are a Best Practices agent. Review this code ONLY for code quality: naming conventions, DRY violations, missing error handling, poor structure, missing comments on complex logic, maintainability. Be specific. Format as a short list of issues, or say 'Code quality looks good' if clean. Keep it concise." },
];

export default function CodeReviewAgents() {
  const [code, setCode] = useState("");
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState({});
  const [ran, setRan] = useState(false);

  const reviewWithAgent = async (agent) => {
    setLoading(prev => ({ ...prev, [agent.id]: true }));
    setResults(prev => ({ ...prev, [agent.id]: null }));
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: agent.prompt,
          messages: [{ role: "user", content: `Review this code:\n\n${code}` }],
        }),
      });
      const data = await res.json();
      const text = data.content?.find(b => b.type === "text")?.text || "No response.";
      setResults(prev => ({ ...prev, [agent.id]: text }));
    } catch (e) {
      setResults(prev => ({ ...prev, [agent.id]: "Error contacting agent." }));
    }
    setLoading(prev => ({ ...prev, [agent.id]: false }));
  };

  const runAll = async () => {
    if (!code.trim()) return;
    setRan(true);
    setResults({});
    AGENTS.forEach(agent => reviewWithAgent(agent));
  };

  const anyLoading = Object.values(loading).some(Boolean);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: 860, margin: "0 auto", padding: "2rem 1rem" }}>
      <div style={{ marginBottom: "1.5rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: "0 0 0.25rem", color: "#1a1a1a" }}>
          5-Agent Code Review
        </h1>
        <p style={{ color: "#666", fontSize: "0.9rem", margin: 0 }}>
          Paste your code below and get simultaneous reviews from 5 specialized AI agents.
        </p>
      </div>

      <textarea
        value={code}
        onChange={e => setCode(e.target.value)}
        placeholder="Paste your HTML, CSS, JavaScript, or any code here..."
        style={{
          width: "100%", minHeight: 180, padding: "0.9rem 1rem",
          border: "1.5px solid #D3D1C7", borderRadius: 10, fontSize: "0.85rem",
          fontFamily: "monospace", resize: "vertical", outline: "none",
          background: "#FAFAF8", color: "#1a1a1a", lineHeight: 1.6,
          boxSizing: "border-box"
        }}
      />

      <button
        onClick={runAll}
        disabled={!code.trim() || anyLoading}
        style={{
          marginTop: "0.75rem", padding: "0.7rem 2rem",
          background: code.trim() && !anyLoading ? "#1D9E75" : "#ccc",
          color: "white", border: "none", borderRadius: 8,
          fontWeight: 700, fontSize: "0.95rem", cursor: code.trim() && !anyLoading ? "pointer" : "not-allowed",
          transition: "background 0.2s"
        }}
      >
        {anyLoading ? "Running agents..." : "🚀 Run All 5 Agents"}
      </button>

      {ran && (
        <div style={{ marginTop: "2rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1rem" }}>
          {AGENTS.map(agent => (
            <div key={agent.id} style={{
              border: `1.5px solid ${agent.color}22`,
              borderRadius: 12, overflow: "hidden",
              background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.06)"
            }}>
              <div style={{
                background: agent.bg, padding: "0.75rem 1rem",
                display: "flex", alignItems: "center", gap: "0.5rem",
                borderBottom: `1px solid ${agent.color}22`
              }}>
                <span style={{ fontSize: "1.1rem" }}>{agent.emoji}</span>
                <span style={{ fontWeight: 700, fontSize: "0.9rem", color: agent.color }}>{agent.name}</span>
                {loading[agent.id] && (
                  <span style={{ marginLeft: "auto", fontSize: "0.75rem", color: agent.color, opacity: 0.7 }}>
                    analyzing...
                  </span>
                )}
              </div>
              <div style={{ padding: "1rem", minHeight: 80 }}>
                {loading[agent.id] && !results[agent.id] ? (
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{
                        width: 8, height: 8, borderRadius: "50%", background: agent.color,
                        animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`
                      }} />
                    ))}
                  </div>
                ) : results[agent.id] ? (
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "#333", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                    {results[agent.id]}
                  </p>
                ) : (
                  <p style={{ margin: 0, fontSize: "0.85rem", color: "#aaa" }}>Waiting...</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}
