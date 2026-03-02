import React from "react";

function GlobalLoader({ text = "Loading…" }) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
        <span className="text-base text-slate-600">{text}</span>
      </div>
    </div>
  );
}

export default GlobalLoader;
