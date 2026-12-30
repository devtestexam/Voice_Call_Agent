"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { RetellWebClient } from "retell-client-js-sdk";

type Status = "idle" | "connecting" | "live" | "ended";
type Turn = { role: "agent" | "user"; content: string };

export default function VoiceAgent() {
  const client = useRef<RetellWebClient | null>(null);
  const callId = useRef("");
  const startedAt = useRef(0);
  const transcript = useRef<Turn[]>([]);
  const feed = useRef<HTMLDivElement>(null);

  const [status, setStatus] = useState<Status>("idle");
  const [speaking, setSpeaking] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("en");
  const [error, setError] = useState("");
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const c = new RetellWebClient();
    client.current = c;
    c.on("call_started", () => { startedAt.current = Date.now(); setStatus("live"); });
    c.on("call_ended", () => {
      setStatus("ended"); setSpeaking(false);
      const text = transcript.current.map((t) => `${t.role === "agent" ? "Aria" : "Caller"}: ${t.content}`).join("\n");
      fetch("/api/calls", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callId: callId.current, durationS: Math.round((Date.now() - startedAt.current) / 1000), transcript: text }),
      }).catch(() => {});
    });
    c.on("agent_start_talking", () => setSpeaking(true));
    c.on("agent_stop_talking", () => setSpeaking(false));
    c.on("update", (u: { transcript?: Turn[] }) => {
      if (u.transcript) { transcript.current = u.transcript; setTurns([...u.transcript]); }
    });
    c.on("error", (e: unknown) => { console.error(e); setError("Call error — please try again."); setStatus("ended"); c.stopCall(); });
    return () => { c.stopCall(); };
  }, []);

  useEffect(() => { feed.current?.scrollTo({ top: feed.current.scrollHeight, behavior: "smooth" }); }, [turns]);

  useEffect(() => {
    if (status !== "live") return;
    setSecs(0);
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  const start = useCallback(async () => {
    setError(""); setTurns([]); transcript.current = []; setStatus("connecting");
    try {
      const res = await fetch("/api/retell/web-call", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start call");
      callId.current = data.call_id;
      await client.current!.startCall({
        callId: data.call_id,
        accessToken: data.access_token,
        transport: data.transport,
        iceServers: data.ice_servers,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start call"); setStatus("idle");
    }
  }, [name, language]);

  const stop = () => client.current?.stopCall();
  const active = status === "live" || status === "connecting";
  const mm = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

  return (
    <div className="phone">
      <div className="phone-top">
        <div className={`orb ${status === "live" ? (speaking ? "talk" : "listen") : ""}`}><span>A</span></div>
        <div>
          <strong>Aria</strong>
          <small>
            {status === "idle" && "AI real-estate agent"}
            {status === "connecting" && "Connecting…"}
            {status === "live" && `In call · ${mm}`}
            {status === "ended" && "Call ended"}
          </small>
        </div>
      </div>

      <div className="feed" ref={feed}>
        {turns.length === 0 && <p className="hint">{active ? "Say hello…" : "Call transcripts are in your Retell dashboard."}</p>}
        {turns.map((t, i) => (
          <div key={i} className={`bubble ${t.role}`}>{t.content}</div>
        ))}
      </div>

      {error && <p className="err">{error}</p>}

      {!active && (
        <input className="name" placeholder="Your first name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
      )}
      {!active && (
        <select className="name" aria-label="Call language" value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="en">Call language: English</option>
          <option value="hi">कॉल की भाषा: हिन्दी</option>
        </select>
      )}
      {active ? (
        <button className="btn btn-red" onClick={stop}>■ End call</button>
      ) : (
        <button className="btn btn-gold" onClick={start}>🎙 {status === "ended" ? "Call again" : "Start test call"}</button>
      )}
    </div>
  );
}
