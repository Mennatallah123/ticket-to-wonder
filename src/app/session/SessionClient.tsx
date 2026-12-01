"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { SessionContent } from "@/lib/ai/types";
import { BADGES, type Ride } from "@/lib/badges";
import { getSupabase } from "@/lib/supabase";
import { getTopic } from "@/lib/topics";

const TABS = ["Summary", "More details", "Sources", "Quiz", "Reflection"];

function SessionInner() {
  const params = useSearchParams();
  const topic = getTopic(params.get("topic"));
  const sub = (params.get("sub") ?? "").trim();
  const { user, loading } = useAuth();

  const [content, setContent] = useState<SessionContent | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState(0);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [reflection, setReflection] = useState("");
  const [result, setResult] = useState<{
    points: number;
    score: number;
    total: number;
    newBadges: string[];
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const touchX = useRef<number | null>(null);

  const load = useCallback(async () => {
    if (!topic || !sub) return;
    setError("");
    setContent(null);
    const { data } = await getSupabase().auth.getSession();
    const res = await fetch("/api/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${data.session?.access_token ?? ""}`,
      },
      body: JSON.stringify({ topicId: topic.id, subtopic: sub }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setError(json.error ?? "Something went wrong.");
    setContent(json.content);
  }, [topic, sub]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  if (!topic || !sub)
    return (
      <div className="panel">
        Pick a topic first. <Link href="/learn">Go to the wheel</Link>
      </div>
    );
  if (loading || !user)
    return (
      <div className="center">
        <div className="spinner" />
      </div>
    );
  if (error)
    return (
      <div className="panel">
        <p className="err">{error}</p>
        <div className="row">
          <button className="btn" onClick={load}>
            Try again
          </button>
          <Link href="/learn" className="btn alt">
            Back to the wheel
          </Link>
        </div>
      </div>
    );
  if (!content)
    return (
      <div className="center">
        <div className="spinner" />
        <p>Printing your ticket for “{sub}”…</p>
      </div>
    );

  const answered = content.quiz.every((_, i) => answers[i] !== undefined);
  const style = { ["--a" as string]: topic.color };
  const go = (d: number) => setTab((t) => Math.max(0, Math.min(4, t + d)));

  async function finish() {
    if (!content) return;
    setSaving(true);
    const sb = getSupabase();
    const score = content.quiz.reduce(
      (a, q, i) => a + (answers[i] === q.answerIndex ? 1 : 0),
      0,
    );
    const { data: before } = await sb.from("rides").select("*");
    const { data: saved, error: e } = await sb
      .from("rides")
      .insert({
        topic_id: topic!.id,
        subtopic: sub,
        score,
        total: content.quiz.length,
        reflection: reflection.trim(),
      })
      .select()
      .single();
    setSaving(false);
    if (e || !saved)
      return setError("Couldn’t save your ride. Please try again.");
    const prev = (before ?? []) as Ride[];
    const next = [...prev, saved as Ride];
    setResult({
      points: (saved as Ride).points,
      score,
      total: content.quiz.length,
      newBadges: BADGES.filter((b) => !b.earned(prev) && b.earned(next)).map(
        (b) => b.name,
      ),
    });
  }

  if (result) {
    return (
      <div style={style}>
        <h2>Ride complete!</h2>
        <div className="stats">
          <div>
            <b>+{result.points}</b>tickets
          </div>
          <div>
            <b>
              {result.score}/{result.total}
            </b>
            quiz
          </div>
        </div>
        {result.newBadges.length > 0 && (
          <div className="panel pop">
            <h3>New ribbon{result.newBadges.length > 1 ? "s" : ""}</h3>
            {result.newBadges.join(", ")}
          </div>
        )}
        <div className="row">
          <Link href="/learn" className="btn">
            Spin again
          </Link>
          <Link href="/home" className="btn alt">
            Back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={style}>
      <div className="tabs" role="tablist">
        {TABS.map((n, i) => (
          <button
            key={n}
            role="tab"
            aria-selected={i === tab}
            className={`tab ${i === tab ? "on" : ""}`}
            onClick={() => setTab(i)}
          >
            {n}
            {i === 3 && answered ? " ✓" : ""}
          </button>
        ))}
      </div>
      <div className="stage">
        <button
          className="arr"
          aria-label="Previous section"
          disabled={tab === 0}
          onClick={() => go(-1)}
        >
          ↺
        </button>
        <div
          className="canvas"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          {tab === 0 && (
            <>
              <span className="kind">{topic.name}</span>
              <h2>{sub}</h2>
              <p>{content.summary}</p>
            </>
          )}
          {tab === 1 && (
            <>
              <span className="kind">Sections chosen for a {content.kind}</span>
              <h2>More details</h2>
              {content.sections.map((s) => (
                <div key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              ))}
            </>
          )}
          {tab === 2 && (
            <>
              <h2>Go deeper</h2>
              {content.sources.map((s) => (
                <p key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.title}
                  </a>
                </p>
              ))}
            </>
          )}
          {tab === 3 && (
            <>
              <h2>Test your knowledge</h2>
              {content.quiz.map((q, qi) => (
                <div key={qi}>
                  <p style={{ margin: "14px 0 4px" }}>
                    <b>{q.question}</b>
                  </p>
                  {q.options.map((o, oi) => {
                    const a = answers[qi];
                    const cls =
                      a === undefined
                        ? ""
                        : oi === q.answerIndex
                          ? "good"
                          : oi === a
                            ? "wrong"
                            : "";
                    return (
                      <button
                        key={oi}
                        className={`opt ${cls}`}
                        disabled={a !== undefined}
                        onClick={() =>
                          setAnswers((p) => {
                            const n = [...p];
                            n[qi] = oi;
                            return n;
                          })
                        }
                      >
                        {o}
                      </button>
                    );
                  })}
                  {answers[qi] !== undefined && (
                    <p className="note">{q.explanation}</p>
                  )}
                </div>
              ))}
            </>
          )}
          {tab === 4 && (
            <>
              <h2>Reflection</h2>
              <p>{content.reflection}</p>
              <textarea
                value={reflection}
                maxLength={4000}
                onChange={(e) => setReflection(e.target.value)}
                aria-label="Your reflection"
              />
              <p style={{ marginTop: 14 }}>
                <button
                  className="btn"
                  disabled={!answered || saving}
                  onClick={finish}
                >
                  {saving ? "Saving…" : "Finish session"}
                </button>
              </p>
              {!answered && <p className="note">Answer the quiz to finish.</p>}
            </>
          )}
        </div>
        <button
          className="arr"
          aria-label="Next section"
          disabled={tab === 4}
          onClick={() => go(1)}
        >
          ↻
        </button>
      </div>
      {content.provider === "mock" && (
        <p className="note" style={{ marginTop: 14 }}>
          Mock mode: placeholder content. Set AI_PROVIDER in .env.local for real
          sessions.
        </p>
      )}
    </div>
  );
}
export default function SessionClient() {
  const params = useSearchParams();
  // New key = brand-new component, so no old score or answers carry over.
  return <SessionInner key={params.toString()} />;
}
