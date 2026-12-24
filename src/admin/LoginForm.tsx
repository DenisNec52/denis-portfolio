import { useState, type FormEvent } from "react";
import { api } from "./api";
import { Alert, Button, INPUT } from "./ui";

export default function LoginForm({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.login(password);
      setPassword("");
      onLogin();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Nome fisso: aiuta i gestori di password */}
      <input type="text" name="username" value="admin" autoComplete="username" readOnly hidden />
      <label className="block text-sm font-medium text-text-main">
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          maxLength={200}
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={INPUT}
        />
      </label>
      {error && <Alert>{error}</Alert>}
      <Button type="submit" variant="primary" disabled={busy} className="w-full">
        {busy ? "Accesso…" : "Accedi"}
      </Button>
    </form>
  );
}
