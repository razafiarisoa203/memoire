import { createElement, useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  FileText,
  Languages,
  Layers,
  LogIn,
  Map,
  Menu,
  Moon,
  Route,
  School,
  Sun,
  Wrench,
  X,
} from "lucide-react";
import { loginWithYaho } from "../auth/authActions";
import { AuthContext } from "../context/AuthContext";
import logoUF from "../assets/logo/logoUF.webp";

const KPI_CARDS = [
  { key: "infrastructure", icon: Building2 },
  { key: "schools", icon: School },
  { key: "roads", icon: Route },
  { key: "interventions", icon: Wrench },
  { key: "projects", icon: ClipboardList },
];

const FEATURES = [
  { key: "mapping", icon: Map },
  { key: "infrastructure", icon: Building2 },
  { key: "interventions", icon: Wrench },
  { key: "analysis", icon: Layers },
  { key: "indicators", icon: BarChart3 },
  { key: "reports", icon: FileText },
];

const OBJECTIVES = ["centralize", "visualize", "track", "prioritize", "decide"];

const DECISION_STEPS = [
  { key: "diagnose", icon: Activity },
  { key: "locate", icon: Map },
  { key: "analyze", icon: Layers },
  { key: "prioritize", icon: BarChart3 },
  { key: "decide", icon: ArrowRight },
];

const NAV_SECTION_IDS = ["home", "about", "features", "contact"];

const indicatorData = {
  infrastructure: null,
  schools: null,
  roads: null,
  interventions: null,
  projects: null,
};

const HomePage = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [dark, setDark] = useState(() => localStorage.getItem("darkMode") === "true");
  const [langOpen, setLangOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDecisionStep, setActiveDecisionStep] = useState(0);
  const [activeSection, setActiveSection] = useState("home");
  const utilityRef = useRef(null);
  const currentLang = (i18n.language || "fr").slice(0, 2);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    const sections = NAV_SECTION_IDS
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visibleSection) setActiveSection(visibleSection.target.id);
      },
      { rootMargin: "-88px 0px -65% 0px", threshold: 0 }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (utilityRef.current && !utilityRef.current.contains(event.target)) {
        setLangOpen(false);
        setHelpOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const accessPlatform = () => {
    if (user) {
      navigate("/access-selection");
      return;
    }
    loginWithYaho();
  };

  const toggleTheme = () => {
    const next = !dark;
    localStorage.setItem("darkMode", String(next));
    setDark(next);
  };

  const changeLanguage = (language) => {
    i18n.changeLanguage(language);
    setLangOpen(false);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const navLinks = [
    { href: "#home", label: t("landing.nav.home", "Accueil") },
    { href: "#about", label: t("landing.nav.about", "À propos") },
    { href: "#features", label: t("landing.nav.features", "Fonctionnalités") },
    { href: "#contact", label: t("landing.nav.contact", "Contact") },
  ];

  const actionButton =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600";

  return (
    <div className="min-h-screen scroll-smooth bg-[#f6faf7] font-['Space_Grotesk',system-ui,sans-serif] text-[#17271d] transition-colors dark:bg-[#0d1710] dark:text-slate-100">
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 shadow-[0_8px_24px_rgba(20,50,30,.04)] backdrop-blur-xl dark:border-slate-700 dark:bg-[#111d14]/90">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#home" onClick={closeMobileMenu} className="flex min-w-0 items-center gap-3" aria-label="MATAC — Accueil">
            <img src={logoUF} alt="Université de Fianarantsoa" className="h-11 w-11 rounded-xl border border-green-100 bg-white p-1 object-contain shadow-sm ring-4 ring-green-50/80 dark:border-green-900 dark:ring-green-950/50" />
            <span className="min-w-0">
              <span className="block truncate text-base font-bold tracking-[.08em] text-[#183d28] dark:text-white">MATAC</span>
              <span className="hidden text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400 sm:block">TOLIARA I · DÉCISION TERRITORIALE</span>
            </span>
          </a>

          <nav aria-label={t("landing.nav.label", "Navigation principale")} className="hidden items-center gap-1 rounded-full border border-slate-100 bg-slate-50/90 p-1.5 lg:flex dark:border-slate-700 dark:bg-slate-900/60">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                aria-current={activeSection === link.href.slice(1) ? "location" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-medium transition duration-200 ${
                  activeSection === link.href.slice(1)
                    ? "bg-white text-[#1d6b3b] shadow-sm dark:bg-green-950/70 dark:text-green-300"
                    : "text-slate-600 hover:bg-white/80 hover:text-[#228447] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-green-300"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5" ref={utilityRef}>
            <div className="relative">
              <button
                type="button"
                onClick={() => { setLangOpen((open) => !open); setHelpOpen(false); }}
                aria-label={t("common.language", "Langue")}
                aria-expanded={langOpen}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-slate-200/80 px-3 text-xs font-semibold text-slate-600 transition hover:border-green-200 hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-green-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-green-900 dark:hover:bg-green-950/40"
              >
                <Languages size={16} /><span className="uppercase">{currentLang}</span><ChevronDown size={13} />
              </button>
              {langOpen && (
                <div role="menu" className="absolute right-0 top-full mt-2 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  {[["fr", "Français"], ["mg", "Malagasy"]].map(([code, label]) => (
                    <button key={code} type="button" role="menuitem" onClick={() => changeLanguage(code)} className={`w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${currentLang === code ? "font-semibold text-[#228447]" : ""}`}>
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="button" onClick={toggleTheme} aria-label={dark ? "Activer le thème clair" : "Activer le thème sombre"} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 text-slate-600 transition hover:border-green-200 hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-green-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-green-900 dark:hover:bg-green-950/40">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <div className="relative hidden sm:block">
              <button type="button" onClick={() => { setHelpOpen((open) => !open); setLangOpen(false); }} aria-label={t("landing.help.title", "Aide")} aria-expanded={helpOpen} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 text-slate-600 transition hover:border-green-200 hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-green-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-green-900 dark:hover:bg-green-950/40">
                <CircleHelp size={17} />
              </button>
              {helpOpen && <p role="status" className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-5 text-slate-600 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">{t("landing.help.message", "Consultez les sections de présentation ou connectez-vous pour accéder au tableau de bord.")}</p>}
            </div>
            <button type="button" onClick={accessPlatform} className={`${actionButton} hidden min-h-10 rounded-full bg-[#1d6b3b] px-5 text-white shadow-sm shadow-green-900/10 hover:-translate-y-0.5 hover:bg-[#17562f] sm:inline-flex`}>
              <LogIn size={16} />{t("landing.nav.login", "Se connecter")}
            </button>
            <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? t("landing.nav.closeMenu", "Fermer le menu") : t("landing.nav.openMenu", "Ouvrir le menu")} aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 text-slate-700 transition hover:border-green-200 hover:bg-green-50 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:border-green-900 dark:hover:bg-green-950/40">
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <nav id="mobile-navigation" aria-label={t("landing.nav.label", "Navigation principale")} className="border-t border-slate-200/80 bg-white/95 px-4 py-4 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-slate-700 dark:bg-[#111d14]/95 lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={closeMobileMenu}
                  aria-current={activeSection === link.href.slice(1) ? "location" : undefined}
                  className={`rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    activeSection === link.href.slice(1)
                      ? "bg-green-50 text-[#1d6b3b] dark:bg-green-950/50 dark:text-green-300"
                      : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {link.label}
                </a>
              ))}
              <button type="button" onClick={() => { closeMobileMenu(); accessPlatform(); }} className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1d6b3b] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#17562f]">
                <LogIn size={16} />{t("landing.nav.login", "Se connecter")}
              </button>
            </div>
          </nav>
        )}
      </header>

      <main>
        <section id="home" className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-white via-[#f2f8f3] to-[#eaf5ed] dark:border-slate-800 dark:from-[#111d14] dark:via-[#111d14] dark:to-[#17271c]">
          <div className="pointer-events-none absolute -right-36 -top-40 h-[480px] w-[480px] rounded-full border-[80px] border-green-100/70 dark:border-green-900/20" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[.95fr_1.05fr] lg:px-8 lg:py-24">
            <div className="relative z-10">
              <p className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-3.5 py-2 text-xs font-bold uppercase tracking-[.14em] text-[#228447] shadow-sm dark:border-green-900 dark:bg-slate-900/60 dark:text-green-300">
                <span className="h-2 w-2 rounded-full bg-[#269745]" />
                {t("landing.hero.eyebrow", "Plateforme géospatiale · Toliara I")}
              </p>
              <h1 className="mt-7 max-w-[650px] text-4xl font-bold leading-[1.08] tracking-[-.045em] text-[#183d28] dark:text-white sm:text-5xl lg:text-[60px]">
                {t("landing.hero.title", "Les données au service du développement urbain")}
              </h1>
              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300 sm:text-lg sm:leading-8">
                {t("landing.hero.description", "Une plateforme géospatiale pour visualiser, analyser et suivre les infrastructures urbaines, et éclairer les décisions pour la commune de Toliara I.")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={accessPlatform} className={`${actionButton} min-h-12 bg-[#218348] px-6 text-white shadow-[0_10px_24px_rgba(33,131,72,.2)] hover:-translate-y-0.5 hover:bg-[#196b3a]`}>
                  {t("landing.hero.explore", "Explorer la plateforme")}<ArrowRight size={17} />
                </button>
                <a href="#features" className={`${actionButton} min-h-12 border border-slate-300 bg-white/80 px-6 text-[#214532] hover:border-green-300 hover:bg-white dark:border-slate-600 dark:bg-slate-900/50 dark:text-slate-100 dark:hover:border-green-700`}>
                  {t("landing.hero.discover", "Découvrir les fonctionnalités")}
                </a>
              </div>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-2"><Check size={15} className="text-[#269745]" />{t("landing.hero.pointOne", "Données territoriales centralisées")}</span>
                <span className="inline-flex items-center gap-2"><Check size={15} className="text-[#269745]" />{t("landing.hero.pointTwo", "Analyse au service des décisions")}</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[680px] lg:ml-auto">
              <div className="absolute -inset-4 rounded-[30px] bg-green-200/40 blur-xl dark:bg-green-800/20" />
              <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_28px_75px_rgba(30,75,43,.12)] dark:border-slate-700 dark:bg-[#132117] sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f4eb] text-[#228447] dark:bg-green-950"><Activity size={21} /></span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[.14em] text-slate-500 dark:text-slate-400">{t("landing.hero.previewCaption", "Aperçu de la plateforme")}</p>
                      <h2 className="mt-1 text-lg font-bold text-[#214532] dark:text-white">{t("landing.hero.previewTitle", "Tableau de bord urbain")}</h2>
                    </div>
                  </div>
                  <span className="rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-semibold text-[#228447] dark:bg-green-950 dark:text-green-300">TOLIARA I</span>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {["infrastructure", "interventions", "projects"].map((key) => (
                    <div key={key} className="rounded-xl border border-slate-100 bg-[#f7fbf8] p-3 dark:border-slate-700 dark:bg-[#19271b] sm:p-4">
                      <span className="text-2xl font-bold text-[#183d28] dark:text-white">—</span>
                      <p className="mt-1 text-[10px] leading-4 text-slate-500 dark:text-slate-400">{t(`landing.stats.items.${key}`)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 rounded-xl bg-[#f4f8f4] p-4 dark:bg-[#101d14]">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-bold text-[#214532] dark:text-slate-100">{t("landing.hero.modulesTitle", "Modules d’analyse")}</p>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#269745]" />{t("landing.hero.previewPending", "Données à connecter")}
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {["territory", "indicators", "reports"].map((key) => (
                      <div key={key} className="flex items-center gap-3">
                        <span className="h-2 w-2 rounded-full bg-[#269745]" />
                        <span className="w-24 text-right text-[10px] text-slate-500 dark:text-slate-400">{t(`landing.hero.modules.${key}`)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="indicators-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#218348]">{t("landing.stats.eyebrow", "Vue d’ensemble")}</p>
              <h2 id="indicators-title" className="mt-2 text-2xl font-bold tracking-tight text-[#183d28] dark:text-white">{t("landing.stats.title", "Indicateurs clés")}</h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("landing.stats.note", "Les valeurs seront affichées lorsque les données communales seront connectées.")}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {KPI_CARDS.map(({ key, icon: Icon }) => (
              <article key={key} className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_3px_12px_rgba(30,75,43,.035)] dark:border-slate-700 dark:bg-[#132117]">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e8f4eb] text-[#218348] dark:bg-green-950/70 dark:text-green-300">{createElement(Icon, { size: 19, strokeWidth: 1.8 })}</span>
                <p className="mt-5 text-3xl font-bold tracking-tight text-[#183d28] dark:text-white" aria-label={indicatorData[key] == null ? t("landing.stats.pending", "Donnée à connecter") : undefined}>
                  {indicatorData[key] ?? "—"}
                </p>
                <h3 className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">{t(`landing.stats.items.${key}`, key)}</h3>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-24 bg-white py-16 dark:bg-[#101d14] sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#218348]">{t("landing.features.eyebrow", "Une plateforme intégrée")}</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#183d28] dark:text-white sm:text-4xl">{t("landing.features.title", "Des outils pour comprendre et agir")}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{t("landing.features.description", "Des fonctionnalités pensées pour les responsables communaux, les gestionnaires de projets, les partenaires et les citoyens.")}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ key, icon: Icon }, index) => (
                <article key={key} className="group rounded-xl border border-slate-200 bg-[#fbfdfb] p-6 transition duration-200 hover:-translate-y-1 hover:border-green-200 hover:bg-white hover:shadow-[0_16px_34px_rgba(26,80,42,.09)] dark:border-slate-700 dark:bg-[#132117] dark:hover:border-green-800 dark:hover:bg-[#192b1d]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f4eb] text-[#218348] transition-colors group-hover:bg-[#218348] group-hover:text-white dark:bg-green-950/70 dark:text-green-300">{createElement(Icon, { size: 21, strokeWidth: 1.8 })}</span>
                    <span className="text-xs font-semibold tracking-widest text-slate-300 dark:text-slate-600">0{index + 1}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#214532] dark:text-white">{t(`landing.features.items.${key}.title`)}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{t(`landing.features.items.${key}.description`)}</p>
                  <ArrowUpRight size={17} className="mt-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#218348] dark:text-slate-600" aria-hidden="true" />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#218348]">{t("landing.process.eyebrow", "Une méthode claire")}</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#183d28] dark:text-white sm:text-4xl">{t("landing.process.title", "Du diagnostic à la décision")}</h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-400">{t("landing.process.description", "Un parcours progressif transforme les observations du territoire en priorités d’action.")}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_12px_35px_rgba(30,75,43,.06)] dark:border-slate-700 dark:bg-[#132117] sm:p-5">
              <ol className="grid grid-cols-5 gap-1">
                {DECISION_STEPS.map(({ key, icon: StepIcon }, index) => {
                  const isActive = activeDecisionStep === index;
                  return (
                    <li key={key} className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setActiveDecisionStep(index)}
                        aria-current={isActive ? "step" : undefined}
                        aria-label={t(`landing.process.steps.${key}.title`)}
                        className={`group flex w-full flex-col items-center gap-2 rounded-xl px-1 py-3 text-center transition-colors sm:px-2 ${
                          isActive
                            ? "bg-[#1d6b3b] text-white shadow-md"
                            : "text-slate-500 hover:bg-green-50 hover:text-[#218348] dark:text-slate-400 dark:hover:bg-slate-800"
                        }`}
                      >
                        {createElement(StepIcon, { size: 18, strokeWidth: 1.8 })}
                        <span className="text-[9px] font-semibold leading-3 sm:text-[11px]">
                          {t(`landing.process.steps.${key}.short`)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <article aria-live="polite" className="mt-3 flex min-h-28 items-start gap-4 rounded-xl bg-[#f4f8f4] p-4 dark:bg-[#101d14] sm:p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#218348] shadow-sm dark:bg-slate-800 dark:text-green-300">
                  {createElement(DECISION_STEPS[activeDecisionStep].icon, { size: 19 })}
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#218348]">
                    {t("landing.process.stepLabel", "Étape")} 0{activeDecisionStep + 1}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-[#214532] dark:text-white">
                    {t(`landing.process.steps.${DECISION_STEPS[activeDecisionStep].key}.title`)}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    {t(`landing.process.steps.${DECISION_STEPS[activeDecisionStep].key}.description`)}
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#218348]">{t("landing.territory.eyebrow", "Le territoire d’étude")}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#183d28] dark:text-white sm:text-4xl">{t("landing.territory.title", "Toliara I, un territoire à mieux connaître")}</h2>
            <p className="mt-5 text-base leading-7 text-slate-600 dark:text-slate-300">{t("landing.territory.description", "Située dans la région Atsimo-Andrefana, la commune urbaine de Toliara fait face à des enjeux d’aménagement et de gestion de ses équipements. La plateforme rassemble les informations territoriales pour en faciliter la lecture et soutenir la planification.")}</p>
            <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">{t("landing.territory.note", "Les données géographiques pourront être intégrées à la plateforme à partir des sources de référence disponibles.")}</p>
            <button type="button" onClick={accessPlatform} className={`${actionButton} mt-6 bg-[#1d6b3b] text-white hover:bg-[#17562f]`}>
              {t("landing.territory.openPlatform", "Accéder à la plateforme")}<ArrowRight size={16} />
            </button>
          </div>
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_18px_50px_rgba(30,75,43,.08)] dark:border-slate-700 dark:bg-[#132117] sm:p-9">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[28px] border-green-50 dark:border-green-950/60" />
            <div className="relative">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8f4eb] text-[#218348] dark:bg-green-950 dark:text-green-300"><Building2 size={22} /></span>
              <p className="mt-8 text-xs font-bold uppercase tracking-[.15em] text-slate-500 dark:text-slate-400">{t("landing.territory.infoLabel", "Territoire d’étude")}</p>
              <h3 className="mt-2 text-3xl font-bold tracking-tight text-[#183d28] dark:text-white">{t("landing.territory.commune", "Toliara I")}</h3>
              <p className="mt-1 text-sm font-medium text-[#218348]">{t("landing.territory.region", "Région Atsimo-Andrefana")}</p>
              <div className="mt-7 border-t border-slate-200 pt-5 dark:border-slate-700">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{t("landing.territory.focusLabel", "Champ d’observation")}</p>
                <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">{t("landing.territory.focus", "Infrastructures et équipements urbains, interventions et projets communaux.")}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#edf6ef] py-16 dark:bg-[#101d14] sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-9 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-[#218348]">{t("landing.objectives.eyebrow", "Une ambition partagée")}</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#183d28] dark:text-white sm:text-4xl">{t("landing.objectives.title", "Des données utiles à l’action publique")}</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {OBJECTIVES.map((key, index) => (
                <div key={key} className="flex items-start gap-4 rounded-xl border border-white bg-white/80 p-5 dark:border-slate-700 dark:bg-[#132117]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#e5f3e8] text-xs font-bold text-[#218348] dark:bg-green-950 dark:text-green-300">0{index + 1}</span>
                  <p className="pt-1 text-sm font-medium leading-6 text-slate-700 dark:text-slate-200">{t(`landing.objectives.items.${key}`)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl bg-[#184a2c] px-6 py-10 text-white shadow-[0_20px_50px_rgba(24,74,44,.2)] sm:px-10 sm:py-12">
            <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.16em] text-green-200">{t("landing.cta.eyebrow", "Passez à la vision territoriale")}</p>
                <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">{t("landing.cta.title", "Explorez les données qui éclairent les décisions pour Toliara I.")}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">{t("landing.cta.description", "Connectez-vous pour accéder aux outils et aux informations disponibles selon votre profil.")}</p>
              </div>
              <button type="button" onClick={accessPlatform} className={`${actionButton} min-h-12 bg-white px-6 text-[#184a2c] hover:bg-green-50`}>
                {t("landing.cta.button", "Accéder à la plateforme")}<ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#101d14]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div>
            <p className="text-sm font-bold tracking-[.08em] text-[#183d28] dark:text-white">MATAC · Toliara I</p>
            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500 dark:text-slate-400">{t("landing.footer.project", "Tableau de bord cartographique d’aide à la décision sur les infrastructures urbaines – Cas de Toliara I.")}</p>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">{t("landing.footer.contact", "Contact institutionnel")}</h2>
            <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{t("landing.footer.contactInfo", "Pour toute information, rapprochez-vous des services communaux de Toliara I.")}</p>
            <a href="#contact" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#218348] hover:underline">{t("landing.footer.contactLink", "Nous contacter")}<ArrowUpRight size={13} /></a>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">{t("landing.footer.partners", "Partenaires et parties prenantes")}</h2>
            <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{t("landing.footer.partnerNames", "Commune Urbaine de Toliara I · Université de Fianarantsoa")}</p>
          </div>
        </div>
        <div className="border-t border-slate-100 px-4 py-4 text-center text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-500">
          © {new Date().getFullYear()} MATAC · {t("landing.footer.copyright", "Tous droits réservés.")}
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
