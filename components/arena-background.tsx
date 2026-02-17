"use client";

import React from "react";

export default function ArenaBackground({ theme }: { theme?: string }) {
  const t = theme || "meadow";
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden">
      <style jsx>{`
        .parallax {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .layer {
          position: absolute;
          width: 140%;
          height: 140%;
          left: -20%;
          top: -20%;
          opacity: 0.7;
        }
        .float {
          animation: float 6s ease-in-out infinite;
        }
        @keyframes float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        .twinkle {
          animation: twinkle 3s ease-in-out infinite;
        }
        @keyframes twinkle {
          0%,
          100% {
            opacity: 0.2;
          }
          50% {
            opacity: 0.6;
          }
        }
      `}</style>

      {/* Base gradient per theme */}
      <div
        className={
          "absolute inset-0 bg-gradient-to-br " +
          (t === "meadow"
            ? "from-lime-100 via-emerald-100 to-teal-100"
            : t === "dojo"
              ? "from-amber-100 via-orange-100 to-rose-100"
              : t === "stadium"
                ? "from-sky-100 via-indigo-100 to-purple-100"
                : t === "mountain"
                  ? "from-slate-200 via-zinc-200 to-stone-200"
                  : "from-violet-100 via-fuchsia-100 to-rose-100")
        }
      />

      {/* Parallax decor */}
      {t === "meadow" && (
        <div className="parallax">
          <div
            className="layer float"
            style={{
              background:
                "radial-gradient(circle at 20% 80%, rgba(122, 199, 76,0.5), transparent 60%)"
            }}
          />
          <div
            className="layer float"
            style={{
              background:
                "radial-gradient(circle at 80% 20%, rgba(76, 199, 122,0.4), transparent 60%)",
              animationDelay: "1s"
            }}
          />
          {[...Array(12)].map((_, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${(i * 83) % 100}%`,
                top: `${(i * 37) % 100}%`,
                fontSize: 18,
                opacity: 0.25,
                transform: `rotate(${(i * 17) % 360}deg)`
              }}
              className="float"
            >
              🍃
            </span>
          ))}
        </div>
      )}

      {t === "dojo" && (
        <div className="parallax">
          <div
            className="layer"
            style={{
              background:
                "linear-gradient( to right, rgba(255, 180, 90,0.25), transparent 40%, rgba(255, 180, 90,0.25))"
            }}
          />
          {[...Array(8)].map((_, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${10 + i * 10}%`,
                top: `${20 + (i % 4) * 18}%`,
                fontSize: 14,
                opacity: 0.4
              }}
              className="twinkle"
            >
              🏮
            </span>
          ))}
        </div>
      )}

      {t === "stadium" && (
        <div className="parallax">
          <div
            className="layer"
            style={{
              background:
                "radial-gradient(circle at 50% 20%, rgba(255,255,255,0.4), transparent 60%)"
            }}
          />
          {[...Array(10)].map((_, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${(i * 11) % 100}%`,
                top: `${10 + (i % 5) * 14}%`,
                fontSize: 16,
                opacity: 0.35
              }}
              className="twinkle"
            >
              ✨
            </span>
          ))}
        </div>
      )}

      {t === "mountain" && (
        <div className="parallax">
          <div
            className="layer"
            style={{
              background:
                "linear-gradient(to top, rgba(255,255,255,0.5), transparent 50%)"
            }}
          />
          {[...Array(24)].map((_, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${(i * 19) % 100}%`,
                top: `${(i * 7) % 100}%`,
                fontSize: 12,
                opacity: 0.35
              }}
              className="twinkle"
            >
              ❄️
            </span>
          ))}
        </div>
      )}

      {t === "temple" && (
        <div className="parallax">
          <div
            className="layer"
            style={{
              background:
                "radial-gradient(circle at 60% 70%, rgba(200,170,255,0.25), transparent 60%)"
            }}
          />
          {[...Array(12)].map((_, i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${(i * 37) % 100}%`,
                top: `${(i * 23) % 100}%`,
                fontSize: 18,
                opacity: 0.35
              }}
              className="twinkle"
            >
              🔔
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
