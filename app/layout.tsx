import React from "react";

export const metadata = {
  title: "BriefReady — Scope Audit",
  description: "AI Client Request Audit Tool",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body className="bg-slate-50 antialiased">{children}</body>
    </html>
  );
}
