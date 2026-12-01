"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

export default function Landing() {
  const router = useRouter();
  const [mode, setMode] = useState<"up" | "in">("up");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabaseConfigured) return;
    getSupabase()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) router.replace("/home");
      });
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    const sb = getSupabase();
    const { data, error } =
      mode === "up"
        ? await sb.auth.signUp({ email, password, options: { data: { name } } })
        : await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setMsg(error.message);
    if (data.session) router.replace("/home");
    else setMsg("Check your email to confirm your account, then log in.");
  }

  return (
    <>
      <h1>Expand your intellect in any topic and learn something new.</h1>
      <p>
        Spin the Ferris wheel, step into a topic, and leave with a story, a quiz
        score, and a thought of your own.
      </p>
      <ol className="how">
        <li>Spin the wheel, or choose a topic yourself.</li>
        <li>Pick a subtopic with a keyword, or let the wheel surprise you.</li>
        <li>Flip through the summary, details, and trusted sources.</li>
        <li>
          Take the quiz, write a reflection, and collect tickets and ribbons.
        </li>
      </ol>

      {!supabaseConfigured && (
        <div className="panel">
          <h3>Setup needed</h3>
          <p>
            Add your Supabase URL and anon key to <code>.env.local</code> (see{" "}
            <code>.env.example</code>), then restart the dev server.
          </p>
        </div>
      )}

      <form className="panel" onSubmit={submit}>
        <h3>{mode === "up" ? "Get your ticket" : "Welcome back"}</h3>
        <div className="row">
          {mode === "up" && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
              aria-label="Your name"
            />
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            required
            aria-label="Email"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (6+ characters)"
            minLength={6}
            required
            aria-label="Password"
          />
          <button className="btn" disabled={busy || !supabaseConfigured}>
            {mode === "up" ? "Enter the fair" : "Log in"}
          </button>
        </div>
        {msg && (
          <p className="err" style={{ margin: "10px 0 0" }}>
            {msg}
          </p>
        )}
        <p className="note" style={{ margin: "10px 0 0" }}>
          {mode === "up" ? "Have an account? " : "New here? "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setMode(mode === "up" ? "in" : "up");
              setMsg("");
            }}
          >
            {mode === "up" ? "Log in" : "Sign up"}
          </a>
        </p>
      </form>
    </>
  );
}
