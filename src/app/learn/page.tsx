"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Wheel from "@/components/Wheel";
import { useAuth, useRides } from "@/hooks/useAuth";
import { TOPICS } from "@/lib/topics";

export default function Learn() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const rides = useRides(Boolean(user));
  const [picked, setPicked] = useState<number | null>(null);
  const [own, setOwn] = useState(0);
  const [kw, setKw] = useState("");
  const kwRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (picked !== null) kwRef.current?.focus();
  }, [picked]);
  if (loading || !user || !rides)
    return (
      <div className="center">
        <div className="spinner" />
      </div>
    );

  // Topics you've finished are less likely to come up again.
  const weights = TOPICS.map(
    (t) => 1 / (1 + rides.filter((r) => r.topic_id === t.id).length),
  );
  const topic = picked !== null ? TOPICS[picked] : null;
  const start = (sub: string) => {
    const id = topic!.id;
    setPicked(null);
    setKw("");
    router.push(`/session?topic=${id}&sub=${encodeURIComponent(sub)}&r=${Date.now()}`);
  };

  return (
    <>
      <h2>Spin for a topic</h2>
      <p className="muted">Topics you’ve finished come up less often.</p>
      <Wheel weights={weights} onPick={setPicked} />
      <div className="panel">
        <h3>Or choose your own</h3>
        <div className="row">
          <select
            value={own}
            onChange={(e) => setOwn(+e.target.value)}
            aria-label="Topic"
          >
            {TOPICS.map((t, i) => (
              <option key={t.id} value={i}>
                {t.name}
              </option>
            ))}
          </select>
          <button className="btn alt" onClick={() => setPicked(own)}>
            Use this topic
          </button>
        </div>
      </div>

      {topic && (
        <div className="overlay" onClick={() => setPicked(null)}>
          <div
            className="panel pop"
            role="dialog"
            aria-label="Your topic"
            style={{ borderTop: `12px solid ${topic.color}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="muted" style={{ margin: 0 }}>
              Your topic is…
            </p>
            <h2>{topic.name}</h2>
            <label htmlFor="kw">Pick a subtopic with a keyword</label>
            <input
              id="kw"
              ref={kwRef}
              value={kw}
              maxLength={80}
              onChange={(e) => setKw(e.target.value)}
              placeholder={`e.g. ${topic.suggestions[0]}`}
              onKeyDown={(e) =>
                e.key === "Enter" && start(kw.trim() || topic.suggestions[0])
              }
            />
            <div className="row" style={{ marginTop: 12 }}>
              <button
                className="btn"
                style={{ ["--a" as string]: topic.color }}
                onClick={() => start(kw.trim() || topic.suggestions[0])}
              >
                Start session
              </button>
              <button
                className="btn alt"
                onClick={() =>
                  start(
                    topic.suggestions[
                      Math.floor(Math.random() * topic.suggestions.length)
                    ],
                  )
                }
              >
                Random subtopic
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
