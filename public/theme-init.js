// Applica il tema salvato prima del primo disegno, così non si vede il lampo del tema sbagliato.
// File a parte (non in linea) perché la Content-Security-Policy accetta solo script del sito.
(function () {
  var saved = {};
  var vars = {};
  try {
    saved = JSON.parse(localStorage.getItem("portfolio-theme")) || {};
    vars = JSON.parse(localStorage.getItem("portfolio-theme-vars")) || {};
  } catch (e) {
    // memoria bloccata o dati rovinati: valgono i colori predefiniti
  }
  var root = document.documentElement;
  var dark = saved.mode === "dark" || (saved.mode !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", dark);
  root.classList.toggle("reduce-motion", saved.reduceMotion === true);
  if (vars.fontSize) root.style.fontSize = vars.fontSize;
  var tones = vars[dark ? "dark" : "light"] || {};
  for (var name in tones) root.style.setProperty(name, tones[name]);
})();
