import { LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import usePageTitle from "../hooks/usePageTitle";
import { api, ApiError, setExpiredHandler } from "./api";
import LoginForm from "./LoginForm";
import Panel from "./Panel";
import { Alert, Button } from "./ui";

type Status = "loading" | "off" | "error" | "login" | "in";

export default function AdminPage() {
  usePageTitle("Pannello");
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState("");
  // Sessione scaduta: si rientra in una finestra sopra il pannello, senza perdere ciò che si stava scrivendo
  const relogin = useRef<HTMLDialogElement>(null);

  function check() {
    setStatus("loading");
    api.session().then(
      ({ authenticated }) => setStatus(authenticated ? "in" : "login"),
      (err: ApiError) => {
        setError(err.message);
        setStatus(err.code === "non_configurato" ? "off" : "error");
      },
    );
  }

  useEffect(() => {
    // Oltre all'intestazione X-Robots-Tag di vercel.json
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.append(robots);
    setExpiredHandler(() => relogin.current?.open || relogin.current?.showModal());
    check();
    return () => {
      robots.remove();
      setExpiredHandler(() => {});
    };
  }, []);

  async function logout() {
    setError("");
    try {
      await api.logout();
      setStatus("login");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const box = "mx-auto max-w-md rounded-lg border border-line bg-bg-card p-6";
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8 text-text-main">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Pannello progetti</h1>
        <div className="flex items-center gap-3">
          <Link to="/" reloadDocument className="inline-flex min-h-11 items-center font-medium text-skin-text hover:underline">
            Vai al sito
          </Link>
          {status === "in" && (
            <Button onClick={logout}>
              <LogOut className="h-5 w-5" aria-hidden /> Esci
            </Button>
          )}
        </div>
      </header>

      {status === "loading" && <p role="status">Caricamento…</p>}
      {status === "off" && (
        <section className={box}>
          <h2 className="text-xl font-semibold">Pannello non configurato</h2>
          <p className="mt-3 text-text-soft">
            Mancano le variabili d'ambiente sul server. Il sito funziona normalmente con i progetti scritti nel codice. I passi per attivare il pannello
            sono nel README.
          </p>
        </section>
      )}
      {status === "error" && (
        <section className={`${box} space-y-4`}>
          <Alert>{error}</Alert>
          <Button onClick={check}>Riprova</Button>
        </section>
      )}
      {status === "login" && (
        <section className={box}>
          <LoginForm onLogin={() => setStatus("in")} />
        </section>
      )}
      {status === "in" && (
        <>
          {error && <Alert>{error}</Alert>}
          <Panel />
        </>
      )}

      <dialog
        ref={relogin}
        aria-labelledby="titolo-sessione"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-line bg-bg-card p-6 text-text-main backdrop:bg-black/40"
      >
        <h2 id="titolo-sessione" className="text-lg font-semibold">
          Sessione scaduta
        </h2>
        <p className="mt-2 mb-4 text-text-soft">Accedi di nuovo, poi ripeti l'ultima azione: quello che hai scritto resta qui.</p>
        <LoginForm onLogin={() => relogin.current?.close()} />
      </dialog>
    </main>
  );
}
