"use client";
import { useRef, useState } from "react";
import { TOPICS } from "@/lib/topics";

const N = TOPICS.length;

export default function Wheel({
  weights,
  onPick,
}: {
  weights: number[];
  onPick: (i: number) => void;
}) {
  const [angle, setAngle] = useState(0);
  const [busy, setBusy] = useState(false);
  const angleRef = useRef(0);

  function spin() {
    if (busy) return;
    setBusy(true);
    // Weighted random: topics you've finished are less likely.
    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    let i = 0;
    while (i < N - 1 && r > weights[i]) r -= weights[i++];
    const step = 360 / N;
    const target = (360 - i * step) % 360;
    angleRef.current +=
      1440 + ((target - (angleRef.current % 360) + 360) % 360);
    setAngle(angleRef.current);
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    setTimeout(
      () => {
        setBusy(false);
        onPick(i);
      },
      reduce ? 100 : 4900,
    );
  }

  const bulbs = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return (
      <circle
        key={i}
        cx={200 + 140 * Math.sin(a)}
        cy={200 - 140 * Math.cos(a)}
        r="3.4"
        fill={i % 2 ? "var(--sun)" : "var(--red)"}
      />
    );
  });

  return (
    <>
      <div className="wheelbox">
        <svg
          viewBox="0 0 400 412"
          role="img"
          aria-label="Ferris wheel of 12 topics"
        >
          <path
            d="M200 200 L145 404 M200 200 L255 404 M120 404 H280"
            stroke="var(--edge)"
            strokeWidth="4"
            fill="none"
          />
          <g
            className="wh"
            style={{
              transformOrigin: "200px 200px",
              transform: `rotate(${angle}deg)`,
            }}
          >
            <circle className="rim" cx="200" cy="200" r="140" />
            {bulbs}
            {TOPICS.map((t, i) => {
              const a = (i * 2 * Math.PI) / N;
              const x = 200 + 140 * Math.sin(a);
              const y = 200 - 140 * Math.cos(a);
              return (
                <g key={t.id}>
                  <line x1="200" y1="200" x2={x} y2={y} />
                  <g transform={`translate(${x} ${y})`}>
                    <g
                      className="gd"
                      style={{ transform: `rotate(${-angle}deg)` }}
                    >
                      <rect
                        x="-33"
                        y="-12"
                        width="66"
                        height="24"
                        rx="9"
                        fill={t.color}
                        stroke="var(--edge)"
                        strokeWidth="2.2"
                      />
                      <text y="3" textAnchor="middle" fill="#3b2a4a">
                        {t.short}
                      </text>
                    </g>
                  </g>
                </g>
              );
            })}
          </g>
          <circle
            cx="200"
            cy="200"
            r="10"
            fill="var(--sun)"
            stroke="var(--edge)"
            strokeWidth="3"
          />
          <path
            d="M188 2 L212 2 L200 30Z"
            fill="var(--red)"
            stroke="var(--edge)"
            strokeWidth="2.5"
          />
        </svg>
      </div>
      <div style={{ textAlign: "center", margin: "0 0 1em" }}>
        <button className="btn" onClick={spin} disabled={busy}>
          Spin the wheel
        </button>
      </div>
    </>
  );
}
