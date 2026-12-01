"use client";
import Link from "next/link";
import { useAuth, useRides } from "@/hooks/useAuth";
import { totalPoints } from "@/lib/badges";
import { getTopic } from "@/lib/topics";

export default function Home() {
  const { user, loading } = useAuth();
  const rides = useRides(Boolean(user));
  if (loading || !user || !rides)
    return (
      <div className="center">
        <div className="spinner" />
      </div>
    );

  const name = user.user_metadata?.name || "friend";
  return (
    <>
      <h2>Welcome back, {name}.</h2>
      <p className="muted">
        {totalPoints(rides)} tickets · {rides.length} ride
        {rides.length === 1 ? "" : "s"} finished
      </p>
      <p>
        <Link href="/learn" className="btn">
          Start learning
        </Link>
      </p>
      <h3>Your ticket stubs</h3>
      {rides.length === 0 && (
        <div className="panel muted">
          No stubs yet. Press Start learning to ride your first topic.
        </div>
      )}
      {rides.map((r) => {
        const t = getTopic(r.topic_id);
        return (
          <div
            key={r.id}
            className="panel stub"
            style={{ ["--a" as string]: t?.color }}
          >
            <b>{t?.name}</b>: {r.subtopic}
            <br />
            <span className="muted">
              Quiz {r.score}/{r.total} · +{r.points} tickets
            </span>
          </div>
        );
      })}
    </>
  );
}
