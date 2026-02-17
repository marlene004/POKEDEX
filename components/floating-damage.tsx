"use client";

import { useEffect } from "react";

export type Effectiveness = "super" | "normal" | "weak";

export default function FloatingDamage({
  id,
  damage,
  effectiveness,
  onDone,
  index = 0
}: {
  id: string | number;
  damage: number;
  effectiveness: Effectiveness;
  onDone: (id: string | number) => void;
  index?: number;
}) {
  useEffect(() => {
    const t = setTimeout(() => onDone(id), 1200);
    return () => clearTimeout(t);
  }, [id, onDone]);

  const colorClass =
    effectiveness === "super"
      ? "text-orange-500"
      : effectiveness === "weak"
        ? "text-gray-500"
        : "text-red-600";

  return (
    <div
      className={`absolute left-1/2 -translate-x-1/2 pointer-events-none ${colorClass} font-bold`}
      style={{ top: 8 - index * 18, zIndex: 60 }}
    >
      <span className="floating-damage">-{damage}</span>

      <style jsx>{`
        .floating-damage {
          display: inline-block;
          font-size: 1.5rem;
          line-height: 1;
          transform-origin: center;
          animation: floatup 1.2s forwards ease-out;
        }

        @keyframes floatup {
          0% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
          40% {
            transform: translateY(-20px) scale(1.4);
            opacity: 1;
          }
          100% {
            transform: translateY(-50px) scale(1.6);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
