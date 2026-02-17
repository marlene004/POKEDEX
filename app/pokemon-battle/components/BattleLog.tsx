"use client";
import React, { useEffect, useRef } from "react";

export function BattleLog({ messages }: { messages: string[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [messages]);
  return (
    <div
      ref={ref}
      className="h-full overflow-y-auto rounded-lg bg-black/30 text-white p-3 text-sm space-y-1 border border-white/10"
    >
      {messages.map((m, i) => (
        <div key={i} className="animate-typefade">
          {m}
        </div>
      ))}
    </div>
  );
}
