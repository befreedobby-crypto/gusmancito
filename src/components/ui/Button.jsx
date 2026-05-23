import React from 'react';

export function Button({ size = 'md', variant = 'default', className = '', children, ...props }) {
  const sizeClasses = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-4 py-2 text-sm',
  };
  const variantClasses = {
    default: 'bg-slate-900 text-white hover:bg-slate-700 shadow-sm',
    outline: 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 shadow-sm',
    secondary: 'border border-slate-200 bg-slate-100 text-slate-900 hover:bg-slate-200 shadow-sm',
    destructive: 'bg-red-500 text-white hover:bg-red-600 shadow-sm',
  };
  return (
    <button
      className={`inline-flex items-center justify-center rounded-2xl font-bold transition duration-150 ease-in-out ${sizeClasses[size] || sizeClasses.md} ${variantClasses[variant] || variantClasses.default} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
