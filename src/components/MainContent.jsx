import { useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { loginWithYaho, registerWithYaho } from "../auth/authActions";
import { AuthContext } from "../context/AuthContext";
import {
  Moon,
  Sun,
  Languages,
  CircleHelp,
  ArrowRight,
  MapPin,
  Building2,
  Landmark,
  CheckCircle2,
  FileCheck2,
  Users,
  ShieldCheck,
} from "lucide-react";

import logoUF from "../assets/logo/logoUF.webp";

const GREEN = "#269745";

const FONT = { fontFamily: "'Space Grotesk', system-ui, sans-serif" };
const SERIF = { fontFamily: "'Fraunces', Georgia, serif", fontWeight: 300 };

const FEATURES = [
  {
    key: "map",
    title: "Carte interactive",
    desc: "Visualisez les infrastructures urbaines, les équipements et les données territoriales sur une interface cartographique unique.",
    icon: MapPin,
  },
  {
    key: "indicators",
    title: "Indicateurs territoriaux",
    desc: "Comparez l'état, la répartition et l'évolution des infrastructures à partir d'indicateurs clairs et structurés.",
    icon: Building2,
  },
  {
    key: "decision",
    title: "Aide à la décision",
    desc: "Donnez aux décideurs une vue synthétique des besoins, des priorités et de l'avancement des projets urbains.",
    icon: ShieldCheck,
  },
];

const ANIMATIONS = `
@keyframes matac-rise { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: no-preference) {
  .matac-rise { animation: matac-rise .9s cubic-bezier(.2,.7,.2,1) both }
}`;

const STEP_DESCRIPTIONS = {
  diagnose: "Recueillir les données disponibles et identifier les besoins ainsi que les déficits des infrastructures urbaines.",
  map: "Localiser les équipements, les territoires concernés et les enjeux sur une carte interactive.",
  analyze: "Analyser les indicateurs pour mesurer l'état des infrastructures et comparer les situations territoriales.",
  prioritize: "Classer les interventions selon leur urgence, leur impact et les ressources disponibles.",
  decide: "Présenter une synthèse claire aux décideurs pour orienter les actions et les investissements.",
};

// Diagnostic et processus d'aide à la décision
const WORKFLOW = [
  { key: "diagnose", fallback: "Diagnostiquer" },
  { key: "map", fallback: "Cartographier" },
  { key: "analyze", fallback: "Analyser" },
  { key: "prioritize", fallback: "Prioriser" },
  { key: "decide", fallback: "Décider" },
];

const MainContent = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const actionsRef = useRef(null);
  const [step, setStep] = useState(0);

  // Ferme les menus (langue, aide) au clic à l'extérieur
  useEffect(() => {
    const onClickOutside = (e) => {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setLangOpen(false);
        setHelpOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const [dark, setDark] = useState(
    () => localStorage.getItem("darkMode") === "true"
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // Police du design (Space Grotesk), chargée une seule fois
  useEffect(() => {
    const id = "font-space-grotesk";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,300;1,9..144,300&display=swap";
    document.head.appendChild(link);
  }, []);

  const { user } = useContext(AuthContext);

  const userName =
    user?.user_pseudo ||
    user?.username ||
    user?.name ||
    [user?.citizen_name, user?.citizen_lastname].filter(Boolean).join(" ") ||
    t("common.connected");

  // Connecté : tableau de bord. Sinon : Keycloak (retour sur VITE_KEYCLOAK_REDIRECT_URI)
  const handleLogin = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      loginWithYaho();
    }
  };

  const toggleTheme = () => {
    const next = !dark;
    localStorage.setItem("darkMode", String(next));
    setDark(next);
  };

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setLangOpen(false);
  };

  const currentLang = (i18n.language || "fr").slice(0, 2);

  const iconBtn =
    "inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#269745] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white";

  return (
    <div
      style={FONT}
      className="min-h-screen overflow-hidden bg-[#f7f8f5] text-[#17251c] transition-colors duration-300 dark:bg-[#09110d] dark:text-[#eef5ef]"
    >
      <style>{ANIMATIONS}</style>
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className="pointer-events-none absolute -right-48 top-20 h-[420px] w-[420px] rounded-full bg-[#269745]/[0.07] blur-3xl" />
        <header className="relative z-30 flex h-20 items-center justify-between border-b border-[#17251c]/10 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="hidden items-center gap-3 text-left sm:flex"
              aria-label="Retour en haut"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#269745] text-sm font-bold text-white shadow-[0_8px_24px_rgba(38,151,69,.22)]">
                M
              </span>
              <span>
                <span className="block text-lg font-bold leading-none tracking-[.12em]">MATAC</span>
                <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[.18em] text-slate-500 dark:text-slate-400">
                  Urbanisme Madagascar
                </span>
              </span>
            </button>
            <img
              src={logoUF}
              alt="Université de Fianarantsoa"
              title="Université de Fianarantsoa"
              className="h-10 w-10 rounded-md border border-[#17251c]/10 bg-white p-1.5 object-contain shadow-sm dark:border-white/10 sm:h-12 sm:w-12"
            />
          </div>
          <div ref={actionsRef} className="ml-2 flex shrink-0 items-center gap-1">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLangOpen((v) => !v);
                  setHelpOpen(false);
                }}
                aria-expanded={langOpen}
                aria-label={t("common.language", "Langue")}
                className={iconBtn}
              >
                <Languages size={16} />
                <span className="uppercase">{currentLang}</span>
              </button>
              {langOpen && (
                <ul
                  role="menu"
                  className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900"
                >
                  {[
                    { code: "mg", label: "Malagasy" },
                    { code: "fr", label: "Français" },
                  ].map((l) => (
                    <li key={l.code} role="none">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => changeLanguage(l.code)}
                        className={`block w-full px-4 py-2 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 ${
                          currentLang === l.code
                            ? "font-semibold text-[#269745]"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {l.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className={iconBtn}
              aria-label={dark ? "Activer le thème clair" : "Activer le thème sombre"}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setHelpOpen((v) => !v);
                  setLangOpen(false);
                }}
                aria-expanded={helpOpen}
                className={iconBtn}
              >
                <CircleHelp size={16} />
                {t("portal.help", "Aide")}
              </button>
              {helpOpen && (
                <div
                  role="dialog"
                  className="absolute right-0 top-full z-20 mt-2 w-72 rounded-lg border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {t(
                    "dash.helpMessage",
                    "Choisissez une langue, puis connectez-vous pour accéder au tableau de bord."
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        <main>
          {/* Accueil */}
          <section className="grid min-h-[640px] items-center gap-12 py-14 lg:grid-cols-[1.08fr_.92fr] lg:py-20">
            <div className="relative z-10 max-w-2xl">
              <div className="matac-rise inline-flex items-center gap-2 rounded-full border border-[#269745]/20 bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-[.16em] text-[#1e7a38] shadow-sm dark:border-[#269745]/30 dark:bg-[#101a14] dark:text-green-400">
                <span className="h-2 w-2 rounded-full bg-[#269745]" />
                Tableau de bord cartographique
              </div>
              <h1 style={{ ...SERIF, animationDelay: ".12s" }} className="matac-rise mt-7 max-w-2xl text-[48px] leading-[1.02] tracking-tight sm:text-[68px] lg:text-[76px]">
                {t("portal.title1", "Voir le territoire.")}
                <em className="mt-2 block text-[#269745]" style={{ fontWeight: 300 }}>
                  {t("portal.title2", "Décider avec les données.")}
                </em>
              </h1>
              <p style={{ animationDelay: ".24s" }} className="matac-rise mt-7 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-400 sm:text-lg">
                {t("portal.sideDescription", "Conception et optimisation d'un tableau de bord cartographique pour faciliter la prise de décision sur les infrastructures urbaines.")}
              </p>
              <div style={{ animationDelay: ".36s" }} className="matac-rise mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleLogin}
                  className="group inline-flex min-h-14 items-center gap-3 rounded-xl bg-[#17251c] px-7 text-sm font-semibold text-white shadow-[0_14px_32px_rgba(23,37,28,.16)] transition-all hover:-translate-y-0.5 hover:bg-[#269745] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#269745] dark:bg-[#eef5ef] dark:text-[#17251c] dark:hover:bg-[#269745] dark:hover:text-white"
                >
                  {user ? userName : t("portal.login", "Se connecter")}
                  <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                </button>
                {!user && (
                  <button type="button" onClick={registerWithYaho} className="min-h-14 px-3 text-sm font-semibold underline decoration-[#269745]/40 decoration-2 underline-offset-8 transition-colors hover:text-[#269745] focus-visible:outline-2 focus-visible:outline-[#269745]">
                    {t("portal.register", "Créer un compte")}
                  </button>
                )}
              </div>
              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#269745]" /> Carte interactive</span>
                <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-[#269745]" /> Indicateurs à jour</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[520px] lg:mx-0 lg:ml-auto">
              <div className="relative min-h-[500px] overflow-hidden rounded-[32px] bg-[#10251a] p-5 shadow-[0_28px_70px_rgba(23,37,28,.18)] sm:p-7">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.14) 1px, transparent 1px)", backgroundSize: "38px 38px" }} />
                <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[45px] border-[#269745]/30" />
                <div className="relative flex items-center justify-between text-white">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-white/60">Vue territoriale</p>
                    <p className="mt-1 font-semibold">Antananarivo</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                    <Landmark size={18} />
                  </span>
                </div>

                <div className="relative mt-8 rounded-2xl border border-white/10 bg-white/[0.08] p-5 backdrop-blur-sm">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-white/60">Synthèse urbaine</p>
                      <p className="mt-2 text-2xl font-bold text-white">Infrastructures</p>
                    </div>
                    <span className="rounded-full bg-[#82cf99] px-3 py-1.5 text-[10px] font-bold text-[#10251a]">ACTUEL</span>
                  </div>
                  <div className="mt-7 grid grid-cols-3 gap-2">
                    {[["Bâtiments", 100], ["Routes", 68], ["Équipements", 38]].map(([label, value]) => (
                      <div key={label} className="rounded-xl bg-white/[0.08] p-3">
                        <FileCheck2 size={17} className="text-[#82cf99]" />
                        <p className="mt-2 text-[10px] text-white/70">{label}</p>
                        <div className="mt-4 h-1.5 rounded-full bg-white/15">
                          <div className="h-full rounded-full bg-[#82cf99]" style={{ width: `${value}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="relative mt-5 grid grid-cols-[1fr_1.15fr] gap-4">
                  <div className="rounded-2xl bg-[#269745] p-5 text-white">
                    <Users size={20} />
                    <p className="mt-8 text-3xl font-bold">3</p>
                    <p className="mt-1 text-xs text-white/75">axes de décision</p>
                  </div>
                  <div className="rounded-2xl bg-[#f1f4ed] p-5 text-[#17251c]">
                    <div className="flex items-center justify-between">
                      <MapPin size={20} className="text-[#269745]" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#269745]">MATAC</span>
                    </div>
                    <p className="mt-8 text-sm font-bold">Carte & indicateurs</p>
                    <p className="mt-2 text-xs leading-5 text-slate-500">Une vision partagée des données urbaines.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Trois piliers */}
          <section className="border-y border-[#17251c]/10 py-20 dark:border-white/10">
            <div className="mb-10 flex items-end justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#269745]">Un service complet</p>
                <h2 style={SERIF} className="mt-3 text-4xl sm:text-5xl">Transformer les données en décisions</h2>
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {FEATURES.map(({ key, title, desc, icon: Icon }, i) => (
                <article key={key} className="group rounded-2xl border border-[#17251c]/10 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#269745]/40 hover:shadow-[0_18px_45px_rgba(23,37,28,.08)] dark:border-white/10 dark:bg-[#101813]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf6ef] text-[#269745] dark:bg-[#269745]/15">
                      <Icon size={22} strokeWidth={1.8} />
                    </span>
                    <span style={SERIF} className="text-sm italic text-slate-400">0{i + 1}</span>
                  </div>
                  <h3 style={SERIF} className="mt-7 text-2xl">{t(`dash.${key}.title`, title)}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {t(`dash.${key}.text`, desc)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Circuit de décision */}
          <section className="py-20">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#269745]">Processus transparent</p>
              <h2 style={SERIF} className="mt-3 text-4xl sm:text-5xl">
                {t("dash.workflowTitle", "Du diagnostic à la décision")}
              </h2>
            </div>
            <ol className="mt-12 grid gap-2 sm:grid-cols-5 sm:gap-0">
              {WORKFLOW.map((w, i) => (
                <li key={w.key} className="flex">
                  <button
                    type="button"
                    onClick={() => setStep(i)}
                    aria-current={step === i ? "step" : undefined}
                    className={`relative w-full border-l-2 py-2 pl-6 text-left text-sm transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-[#269745] sm:border-l-0 sm:border-t-2 sm:px-3 sm:pt-6 sm:text-center ${
                      i <= step ? "border-[#269745]" : "border-[#269745]/20"
                    } ${step === i ? "font-semibold" : "text-slate-500 dark:text-slate-400"}`}
                  >
                    <span aria-hidden="true" className={`absolute -left-[8px] top-2 h-3.5 w-3.5 rounded-full border-2 border-[#269745] transition sm:-top-[8px] sm:left-1/2 sm:-translate-x-1/2 ${i <= step ? "bg-[#269745]" : "bg-[#faf9f6] dark:bg-[#0c120e]"} ${step === i ? "ring-4 ring-[#269745]/25" : ""}`} />
                    {t(`dash.workflow.${w.key}`, w.fallback)}
                  </button>
                </li>
              ))}
            </ol>
            <p key={step} aria-live="polite" style={SERIF} className="matac-rise mx-auto mt-10 min-h-[4rem] max-w-xl text-center text-xl italic leading-relaxed">
              {t(`dash.workflowDesc.${WORKFLOW[step].key}`, STEP_DESCRIPTIONS[WORKFLOW[step].key])}
            </p>
          </section>
        </main>

        <footer className="border-t border-[#17251c]/10 py-10 dark:border-white/10">
          <p className="mt-8 text-center text-xs text-slate-500">
            © {new Date().getFullYear()} MATAC - République de Madagascar
          </p>
        </footer>
      </div>
    </div>
  );
};

export default MainContent;