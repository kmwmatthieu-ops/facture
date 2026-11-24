import React from 'react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-slate-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-700 text-white font-black text-2xl shadow-md mb-3">
            IM
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Invoice Manager</h1>
          <p className="text-xs text-slate-500 mt-1">Plateforme de gestion commerciale & recouvrement (Gabon)</p>
        </div>
        {children}
      </div>
    </div>
  );
}
