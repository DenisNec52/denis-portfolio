import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import Sidebar from "./Sidebar";
import StyleSwitcher from "./StyleSwitcher";

// A ogni cambio pagina: in cima, oppure alla sezione indicata dall'ancora (es. /#contact)
function ScrollManager() {
  // key cambia a ogni navigazione: ricliccare "Contatti" riporta alla sezione anche se l'URL è lo stesso
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (hash) {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }));
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname, hash, key]);
  return null;
}

export default function Layout() {
  return (
    <>
      <ScrollManager />
      <a
        href="#contenuto"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-skin-fill focus:px-4 focus:py-2 focus:text-white"
      >
        Vai al contenuto
      </a>
      <Sidebar />
      <StyleSwitcher />
      <main id="contenuto" tabIndex={-1} className="outline-none lg:pl-[270px]">
        <Outlet />
      </main>
    </>
  );
}
