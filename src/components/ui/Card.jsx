import React from 'react';

export function Card({ className = '', children }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-[0_20px_40px_-24px_rgba(15,23,42,0.45)] ${className}`}>{children}</div>;
}

export function CardContent({ className = '', children }) {
  return <div className={className}>{children}</div>;
}
