"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLogin({ labels }: { labels: { password: string; login: string; wrong: string } }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="panel max-w-sm space-y-3 p-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(false);
        const response = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ password }),
        });
        setBusy(false);
        if (response.ok) {
          setPassword("");
          router.refresh();
        } else {
          setError(true);
        }
      }}
    >
      <label className="block text-xs text-mist">
        <span className="mb-1 block">{labels.password}</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          className="w-full rounded-xl border border-line bg-white/5 px-3 py-2 text-sm text-cream focus:border-gold focus:outline-none"
        />
      </label>
      {error ? <p className="text-xs text-ember">{labels.wrong}</p> : null}
      <button type="submit" disabled={busy} className="btn-primary text-sm disabled:opacity-50">
        {labels.login}
      </button>
    </form>
  );
}
