"use client";
import { useRouter } from "next/navigation";
import { useAuth, useRides } from "@/hooks/useAuth";
import { BADGES, TOPIC_COUNT, totalPoints } from "@/lib/badges";
import { getSupabase } from "@/lib/supabase";

export default function Profile() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const rides = useRides(Boolean(user));
  if (loading || !user || !rides)
    return (
      <div className="center">
        <div className="spinner" />
      </div>
    );

  return (
    <>
      <h2>{user.user_metadata?.name || user.email}</h2>
      <div className="stats">
        <div>
          <b>{totalPoints(rides)}</b>tickets
        </div>
        <div>
          <b>{rides.length}</b>rides
        </div>
        <div>
          <b>
            {new Set(rides.map((r) => r.topic_id)).size}/{TOPIC_COUNT}
          </b>
          topics tried
        </div>
      </div>
      <h3>Prize ribbons</h3>
      <div className="badges">
        {BADGES.map((b) => (
          <div
            key={b.name}
            className={`badge ${b.earned(rides) ? "" : "lock"}`}
          >
            <b>{b.name}</b>
            <br />
            <span style={{ fontSize: ".88rem" }}>{b.hint}</span>
          </div>
        ))}
      </div>
      <p style={{ marginTop: 24 }}>
        <button
          className="btn alt"
          onClick={async () => {
            await getSupabase().auth.signOut();
            router.replace("/");
          }}
        >
          Log out
        </button>
      </p>
    </>
  );
}
