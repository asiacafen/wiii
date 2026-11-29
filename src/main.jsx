import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LanguageProvider, LanguageSwitch, useLang } from "./i18n.jsx";
import { createRoot } from "react-dom/client";
import {
  ArrowRight, ArrowUpRight, Award, BookOpen, BriefcaseBusiness, Check,
  CheckCircle2, ChevronRight, CircleHelp, Clock3, Compass, Download, Globe2,
  GraduationCap, HeartHandshake, LockKeyhole, Menu, Play, QrCode, Search,
  ShieldCheck, Sparkles, Target, Users, Video, X, ChartNoAxesCombined
} from "lucide-react";
import { api, downloadCertificate } from "./api.js";
import { lessonIsHtml, sanitizeLessonHtml } from "./html.js";
import "./styles.css";

const ICONS = { sparkles: Sparkles, chart: ChartNoAxesCombined, target: Target, globe: Globe2, video: Video };
const COUNTRIES = ["China", "Brunei", "Cambodia", "Indonesia", "Laos", "Malaysia", "Myanmar", "Philippines", "Singapore", "Thailand", "Vietnam", "Other"];
const RANK = { free: 0, basic: 1, professional: 2, premium: 3 };
const TIER_LABEL = { free: "Free account", basic: "Basic Member", professional: "Professional Member", premium: "Premium Member" };
const CONTACT_EMAIL = "asiacafen@gmail.com";
const PARTNERS = [
  { name: "Guangdong Women Polytechnic", nameZh: "广东女子职业技术学院", src: "/partners/gdwp.png" },
  { name: "APR Electronic Services", src: "/partners/apr.jpg" },
  { name: "Lingnan Artisan Polytechnic", nameZh: "岭南工匠学院", src: "/partners/lingnan-seal.png" },
  { name: "Branding Association of Malaysia", src: "/partners/bam.jpg" },
  { name: "International Women's Federation of Commerce and Industry", src: "/partners/iwfci.png" },
  { name: "Corporate Sustainability and Up Fashion Network" },
  { name: "TAR UMT SME Centre", src: "/partners/sme-centre.png" },
  { name: "New Era University College", nameZh: "新纪元大学学院", src: "/partners/new-era.jpg" },
  { name: "E3 Network", src: "/partners/e3.jpg" }
];
const ROUTES = {
  home: "/",
  about: "/about",
  community: "/community",
  academy: "/academy",
  heritage: "/heritage",
  guidance: "/guidance",
  dashboard: "/dashboard",
  settings: "/settings",
  auth: "/login",
  verify: "/verify",
  admin: "/admin",
  contact: "/contact"
};
const FILTER_GROUPS = [
  ["all", "All paths", null],
  ["digital", "Digital", ["TECHNOLOGY", "INNOVATION"]],
  ["business", "Business", ["BUSINESS", "LEADERSHIP"]],
  ["trade", "Cross-border", ["GLOBAL TRADE"]]
];

function readLocation() {
  const url = new URL(window.location.href);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const certificate = url.searchParams.get("certificate") || "";
  const pathMatch = path.match(/^\/paths\/([^/]+)$/);
  if (pathMatch) return { page: "path", pathId: decodeURIComponent(pathMatch[1]), certificate: "", search: "" };
  if (path === "/verify" || (path === "/" && certificate)) return { page: "verify", pathId: null, certificate, search: "" };
  const page = Object.keys(ROUTES).find((key) => ROUTES[key] === path);
  const search = path === "/academy" ? (url.searchParams.get("q") || "") : "";
  if (!page) return { page: "missing", pathId: null, certificate: "", search: "" };
  return { page, pathId: null, certificate: "", search };
}

function locationHref(page, { pathId = null, certificate = "" } = {}) {
  if (page === "path" && pathId) return `/paths/${encodeURIComponent(pathId)}`;
  if (page === "verify") return certificate ? `/verify?certificate=${encodeURIComponent(certificate)}` : "/verify";
  return ROUTES[page] || "/";
}

function resumePath(paths) {
  return paths.find((item) => item.nextLesson && item.completedCount > 0 && item.completedCount < item.lessonCount)
    || paths.find((item) => item.nextLesson)
    || null;
}

const initialLocation = readLocation();

function decorate(path) {
  const icon = typeof path.icon === "string" ? (ICONS[path.icon] || Sparkles) : (path.icon || Sparkles);
  return { ...path, icon };
}
function formatDate(iso, lang = "en") {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}
function hours(duration, lang) {
  const tail = (duration || "").split("·")[1]?.trim() || "";
  return lang === "zh" ? tail.replace(/hours?/g, "小时") : tail;
}
function App() {
  const { lang, t } = useLang();
  const [page, setPage] = useState(initialLocation.page);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [tight, setTight] = useState(false);
  const navMode = useRef("full");
  const menuRef = useRef(null);
  const barRef = useRef(null);
  const [paths, setPaths] = useState([]);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [version, setVersion] = useState(0);
  const [search, setSearch] = useState(initialLocation.search || "");
  const [activePathId, setActivePathId] = useState(initialLocation.pathId);
  const [certificate, setCertificate] = useState(null);
  const [contactNote, setContactNote] = useState("");
  const [verifySeed, setVerifySeed] = useState(initialLocation.certificate);
  const [adminTab, setAdminTab] = useState("accounts");

  const refresh = async () => {
    const [me, catalog] = await Promise.all([api("/api/auth/me"), api("/api/paths")]);
    setUser(me.user);
    setPaths(catalog.paths.map(decorate));
    setVersion((value) => value + 1);
    return me.user;
  };

  useEffect(() => {
    refresh().catch((error) => setLoadError(error.message)).finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const titles = {
      about: "About CAFEN",
      community: "Community",
      academy: "Academy",
      heritage: "Heritage",
      guidance: "Guidance",
      dashboard: "Your learning paths",
      settings: "Settings",
      auth: "Log in",
      verify: "Verify certificate",
      admin: "Admin",
      contact: "Contact",
      missing: "Page not found"
    };
    if (page === "path") {
      const current = paths.find((item) => item.id === activePathId);
      const name = current ? (lang === "zh" && current.titleZh ? current.titleZh : current.title) : t("Academy");
      document.title = `${name} · CAFEN`;
      return;
    }
    const key = titles[page];
    document.title = key ? `${t(key)} · CAFEN` : (lang === "zh" ? "CAFEN | 赋能女性，联结市场" : "CAFEN | Empowering Women Beyond Borders");
  }, [page, lang, activePathId, paths, t]);

  useEffect(() => {
    const onPop = () => {
      const next = readLocation();
      setPage(next.page);
      setActivePathId(next.pathId);
      setVerifySeed(next.certificate);
      setSearch(next.search || "");
      setMobileOpen(false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!ready || user) return;
    if (page !== "dashboard" && page !== "admin" && page !== "settings") return;
    setPage("auth");
    const href = locationHref("auth");
    if (`${window.location.pathname}${window.location.search}` !== href) window.history.replaceState({}, "", href);
  }, [ready, user, page]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    const onPointer = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [mobileOpen]);

  const go = (next, extra = {}) => {
    const pathId = next === "path" ? (extra.pathId || activePathId) : null;
    const certificate = next === "verify" ? (extra.certificate ?? "") : "";
    if (next === "path" && pathId) setActivePathId(pathId);
    if (next === "verify") setVerifySeed(certificate);
    if (next === "academy") setSearch("");
    setContactNote(next === "contact" ? (extra.note || "") : "");
    setPage(next);
    setMobileOpen(false);
    const href = locationHref(next, { pathId, certificate });
    if (`${window.location.pathname}${window.location.search}` !== href) window.history.pushState({}, "", href);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const setAcademySearch = (value) => {
    setSearch(value);
    const href = value ? `/academy?q=${encodeURIComponent(value)}` : "/academy";
    if (`${window.location.pathname}${window.location.search}` !== href) window.history.replaceState({}, "", href);
  };

  const openPath = (path) => {
    go("path", { pathId: path.id });
  };

  const askAuth = () => {
    go("auth");
  };

  const afterAuth = async () => {
    const nextUser = await refresh();
    if (window.location.pathname.replace(/\/+$/, "") === "/admin") {
      setPage("admin");
      return nextUser;
    }
    go("dashboard");
    return nextUser;
  };

  const openCertificate = async (target) => {
    const data = target.number
      ? await api(`/api/certificates/${encodeURIComponent(target.number)}`)
      : await api("/api/certificates", { method: "POST", body: target });
    setCertificate(data.certificate);
    if (!target.number) await refresh();
  };

  const logout = async () => {
    await api("/api/auth/logout", { method: "POST" });
    setUser(null);
    await refresh();
    go("home");
  };

  const resume = user ? resumePath(paths) : null;
  const started = Boolean(resume && resume.completedCount > 0);
  const primaryLabel = t(started ? "Continue learning" : "Start learning");
  const primaryAction = () => (started ? openPath(resume) : go("academy"));

  useLayoutEffect(() => {
    const bar = barRef.current;
    const row = bar?.querySelector(".topbar-row");
    if (!bar || !row) return;
    let frame = 0;
    const measure = () => {
      const style = getComputedStyle(bar);
      const available = bar.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const needed = () => {
        row.style.width = "max-content";
        row.style.minWidth = "0px";
        const width = row.scrollWidth;
        row.style.width = "";
        row.style.minWidth = "";
        return width;
      };
      bar.classList.remove("topbar-compact", "topbar-tight");
      let mode = "full";
      const fullSlack = navMode.current === "full" ? 1 : 8;
      if (needed() > available - fullSlack) {
        bar.classList.add("topbar-tight");
        mode = "tight";
        const tightSlack = navMode.current === "compact" ? 8 : 1;
        if (needed() > available - tightSlack) {
          bar.classList.add("topbar-compact");
          mode = "compact";
        }
      }
      navMode.current = mode;
      setTight((prev) => (prev === (mode !== "full") ? prev : mode !== "full"));
      setCompact((prev) => (prev === (mode === "compact") ? prev : mode === "compact"));
      if (mode !== "compact") setMobileOpen(false);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(bar);
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    document.fonts?.addEventListener?.("loadingdone", schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      document.fonts?.removeEventListener?.("loadingdone", schedule);
    };
  }, [lang, user, primaryLabel, page, adminTab]);

  const navClass = (id) => {
    const active = {
      home: page === "home",
      academy: page === "academy" || page === "path",
      guidance: page === "guidance",
      about: page === "about",
      heritage: page === "heritage",
      community: page === "community"
    }[id];
    return active ? "nav-link active" : "nav-link";
  };

  return (
    <div className="app-shell">
      <header className={`topbar${tight ? " topbar-tight" : ""}${compact ? " topbar-compact" : ""}`} ref={barRef}>
        <div className="topbar-row">
        <div className="top-left">
          <button className="brand" onClick={() => go("home")} aria-label="CAFEN home">
            <img src="/cafen-logo.png" alt="CAFEN logo" />
            <span className="brand-copy"><b>CAFEN</b><small>CHINA–ASEAN FEMALE ENTREPRENEURS NETWORK</small></span>
          </button>
          <nav className="nav">
            {page === "admin" && user?.role === "admin" ? <>
              <button className={adminTab === "accounts" ? "nav-link active" : "nav-link"} onClick={() => { setAdminTab("accounts"); setMobileOpen(false); }}>{t("Accounts")}</button>
              <button className={adminTab === "paths" ? "nav-link active" : "nav-link"} onClick={() => { setAdminTab("paths"); setMobileOpen(false); }}>{t("Learning paths")}</button>
              <button className={adminTab === "heritage" ? "nav-link active" : "nav-link"} onClick={() => { setAdminTab("heritage"); setMobileOpen(false); }}>{t("Heritage")}</button>
            </> : <>
              <button className={navClass("home")} onClick={() => go("home")}>{t("Home")}</button>
              <button className={navClass("about")} onClick={() => go("about")}>{t("About CAFEN")}</button>
              <button className={navClass("community")} onClick={() => go("community")}>{t("Community")}</button>
              <button className={navClass("academy")} onClick={() => go("academy")}>{t("Academy")}</button>
              <button className={navClass("heritage")} onClick={() => go("heritage")}>{t("Heritage")}</button>
            </>}
          </nav>
        </div>
        <div className="top-right">
          <LanguageSwitch />
          <button className="button button-primary button-small" onClick={primaryAction}>{primaryLabel} <ArrowUpRight size={15} /></button>
          {user ? <button className={`nav-link account-name${page === "dashboard" ? " active" : ""}`} onClick={() => go("dashboard")}>{user.fullName}</button> : <button className={page === "auth" ? "nav-link active" : "nav-link"} onClick={() => askAuth("login")}>{t("Log in")}</button>}
          {user && <button className={page === "settings" ? "nav-link active" : "nav-link"} onClick={() => go("settings")}>{t("Settings")}</button>}
          {user && <button className="nav-link" onClick={logout}>{t("Log out")}</button>}
          <div className="menu-wrap" ref={menuRef}>
            <button className="menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={t("Menu")} aria-expanded={mobileOpen}>{mobileOpen ? <X /> : <Menu />}</button>
            {mobileOpen && <div className="more-menu">
              <div className="menu-pages">
                {page === "admin" && user?.role === "admin" ? <>
                  <button className={adminTab === "accounts" ? "active" : ""} onClick={() => { setAdminTab("accounts"); setMobileOpen(false); }}>{t("Accounts")}</button>
                  <button className={adminTab === "paths" ? "active" : ""} onClick={() => { setAdminTab("paths"); setMobileOpen(false); }}>{t("Learning paths")}</button>
                  <button className={adminTab === "heritage" ? "active" : ""} onClick={() => { setAdminTab("heritage"); setMobileOpen(false); }}>{t("Heritage")}</button>
                </> : <>
                  <button className={page === "home" ? "active" : ""} onClick={() => go("home")}>{t("Home")}</button>
                  <button className={page === "about" ? "active" : ""} onClick={() => go("about")}>{t("About CAFEN")}</button>
                  <button className={page === "community" ? "active" : ""} onClick={() => go("community")}>{t("Community")}</button>
                  <button className={page === "academy" || page === "path" ? "active" : ""} onClick={() => go("academy")}>{t("Academy")}</button>
                  <button className={page === "heritage" ? "active" : ""} onClick={() => go("heritage")}>{t("Heritage")}</button>
                </>}
              </div>
              <div className="menu-account">
                <button onClick={primaryAction}>{primaryLabel}</button>
                {user ? <button className={page === "dashboard" ? "active" : ""} onClick={() => go("dashboard")}>{user.fullName}</button> : <button className={page === "auth" ? "active" : ""} onClick={() => askAuth("login")}>{t("Log in")}</button>}
              </div>
              {user && <button className={page === "settings" ? "active" : ""} onClick={() => go("settings")}>{t("Settings")}</button>}
              {user && <button onClick={logout}>{t("Log out")}</button>}
            </div>}
          </div>
        </div>
        </div>
      </header>

      <main>
        {loadError && <p className="price-note" style={{ padding: "24px 9% 0" }}>{t(loadError)} {t("Run npm run dev in the project folder, then refresh.")}</p>}
        {!ready && <p className="loading-note">{t("Opening CAFEN…")}</p>}
        {ready && page === "home" && <Home go={go} openPath={openPath} paths={paths} user={user} />}
        {ready && page === "missing" && <Missing go={go} />}
        {ready && page === "academy" && <Academy search={search} setSearch={setAcademySearch} paths={paths} openPath={openPath} go={go} signedIn={Boolean(user)} />}
        {ready && page === "path" && <PathPage pathId={activePathId} version={version} go={go} onChange={refresh} onCertificate={openCertificate} />}
        {ready && page === "dashboard" && user && <Dashboard user={user} paths={paths} openPath={openPath} onCertificate={openCertificate} />}
        {ready && page === "settings" && user && <Settings user={user} onSaved={setUser} />}
        {ready && page === "about" && <About />}
        {ready && page === "heritage" && <Heritage go={go} />}
        {ready && page === "guidance" && <Guidance go={go} />}
        {ready && page === "contact" && <Contact noteSeed={contactNote} />}
        {ready && page === "community" && <Community user={user} go={go} />}
        {ready && page === "verify" && <Verify seed={verifySeed} />}
        {ready && page === "auth" && <Auth onSuccess={afterAuth} go={go} />}
        {ready && page === "admin" && user?.role === "admin" && <Admin currentUserId={user.id} tab={adminTab} />}
        {ready && page === "admin" && user && user.role !== "admin" && <div className="page-wrap"><div className="page-hero"><div className="section-kicker">{t("ADMIN")}</div><h1>{t("This account cannot manage accounts.")}</h1></div></div>}
      </main>
      <Footer go={go} />
      {certificate && <CertificateModal certificate={certificate} onClose={() => setCertificate(null)} />}
    </div>
  );
}

function Home({ go, openPath, paths, user }) {
  const { lang, t } = useLang();
  const pillars = [
    [BookOpen, "Learning", "Lessons, notes and an assessment on each path.", () => go("academy")],
    [Award, "Certification", "A unique number and a public check when a path is complete.", () => go("verify")],
    [Users, "Networking", "Meet women building businesses across China and ASEAN.", () => go("community")]
  ];
  return <>
    <section className="hero">
      <div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-line"></span> {t("A network without borders")}</div>
        <h1>{lang === "zh" ? <>赋能女性。<br /><em>联结市场。</em><br />共创未来。</> : <>Empowering women.<br /><em>Connecting markets.</em><br />Building the future.</>}</h1>
        <p className="hero-desc">{t("Empowering women drives lasting economic growth and innovation. We connect women across China and ASEAN with industry ready skills, verifiable credentials, and international business opportunities.")}</p>
        <div className="hero-buttons">
          <button className="button button-primary" onClick={() => go("academy")}>{t("Start learning")} <ArrowRight size={17} /></button>
          <button className="button button-outline" onClick={() => go("about")}>{t("Discover our vision")}</button>
        </div>
        <div className="hero-proof"><div className="proof-avatars"><span>中</span><span>马</span><span>东</span></div><span>{t("Learn locally. Connect globally.")}</span></div>
      </div>
    </section>
    <section className="trust-strip">
      <span>{t("LEARN WITH PURPOSE")}</span><i></i><span>{t("GROW WITH CONFIDENCE")}</span><i></i><span>{t("CONNECT BEYOND BORDERS")}</span>
    </section>
    <section className="section intro-section">
      <div className="section-kicker">{t("OUR SHARED MISSION")}</div>
      <div className="intro-grid">
        <h2>{lang === "zh" ? <>赋能中国与<br />东盟的<em>女性。</em></> : <>Empowering women<br />across China<br /><em>and ASEAN.</em></>}</h2>
        <div className="intro-copy">
          <p>{t("Empowerment is never just about how far one person can go alone. It is about how many others we lift forward with us.")}</p>
          <p>{t("We believe knowledge must do more than build businesses. It must empower, protect, and give a strong voice to every woman, creating a society where women feel safe, respected, and free to thrive.")}</p>
          <p>{t("Today, transformative technologies from artificial intelligence to green innovation are opening doors once reserved only for giants. Yet technology alone does not create success. People do. By uniting real world industry experience with practical education, we equip women across China and Southeast Asia with the digital tools, adaptability, and confidence to compete beyond borders.")}</p>
          <p>{t("Together with Guangdong Women Polytechnic, APR Electronic Services, Lingnan Artisan Polytechnic, Branding Association of Malaysia, International Women's Federation of Commerce and Industry, Corporate Sustainability and Up Fashion Network, TAR UMT SME Centre, New Era University College, and E3 Network, we turn shared knowledge into lasting cross border partnerships.")}</p>
        </div>
      </div>
    </section>
    <section className="mission-band">
      <div className="mission-mark"><Globe2 size={30} /></div>
      <div><div className="section-kicker light">{t("THE NEXT STEP")}</div><h2>{t("Join the next introduction")}</h2><p>{t("Tell CAFEN the buyer, supplier, or partner you want to meet. We open a seat when the next gathering is set.")}</p></div>
      <button className="button button-light" onClick={() => go("contact")}>{t("Join our network")} <ArrowRight size={16} /></button>
    </section>
    <section className="section">
      <div className="section-kicker">{t("THE PLATFORM")}</div>
      <h2>{lang === "zh" ? <>CAFEN 推动你前进的<br /><em>三种方式。</em></> : <>Three ways CAFEN<br /><em>moves you forward.</em></>}</h2>
      <div className="pillars-grid">
        {pillars.map(([Icon, title, copy, action]) => (
          <button className="pillar" key={title} onClick={action}><Icon size={22} /><h3>{t(title)}</h3><p>{t(copy)}</p></button>
        ))}
      </div>
    </section>
    <section className="section paths-section">
      <div className="section-heading"><div><div className="section-kicker">{t("THE CAFEN ACADEMY")}</div><h2>{lang === "zh" ? <>推动事业向前的<br /><em>知识。</em></> : <>Knowledge that moves<br /><em>business forward.</em></>}</h2></div><button className="inline-link" onClick={() => go("academy")}>{t("View all learning paths")} <ArrowRight size={16} /></button></div>
      <div className="path-grid">{paths.slice(0, 3).map((path) => <PathCard key={path.id} path={path} progress={path.completedCount} signedIn={Boolean(user)} onClick={() => openPath(path)} />)}</div>
    </section>
    <section className="section how-section">
      <div className="section-kicker">{t("YOUR JOURNEY")}</div><h2>{lang === "zh" ? <>带着目标学习。<br /><em>每一步都在成长。</em></> : <>Learn with purpose.<br /><em>Grow with every step.</em></>}</h2>
      <div className="steps-grid">
        {[["01", "Choose a path", "Work through a structured path, from foundations to cross-border business."], ["02", "Learn and apply", "Read the lesson, use it on your own business, and pass the assessment."], ["03", "Earn recognition", "A completed path can issue one certificate, with a number that verifies in public."]].map(([n, title, copy]) => <div className="step" key={n}><span>{n}</span><h3>{t(title)}</h3><p>{t(copy)}</p></div>)}
      </div>
    </section>
  </>;
}

function Heritage({ go }) {
  const { lang, t, pick } = useLang();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    api("/api/heritage").then((data) => setItems(data.items)).catch((err) => setError(err.message)).finally(() => setLoaded(true));
  }, []);
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("INTANGIBLE CULTURAL HERITAGE")}</div><h1>{lang === "zh" ? <>非物质文化遗产</> : <>Intangible cultural <em>heritage.</em></>}</h1></div>
    {error && <p className="form-error">{t(error)}</p>}
    {loaded && !error && items.length === 0 && <div className="access-note"><p>{t("These crafts are published by an administrator. Contact CAFEN to ask about one.")}</p><button type="button" className="button button-outline" onClick={() => go("contact")}>{t("Contact CAFEN")} <ArrowRight size={16} /></button></div>}
    <div className="craft-grid">{items.map((item) => <article className="craft-card" key={item.id}>
      {(item.media || []).length > 0 && <div className="craft-media">{item.media.map((file) => file.kind === "video" ? <video key={file.url} src={file.url} controls playsInline /> : <img key={file.url} src={file.url} alt="" />)}</div>}
      <h3>{pick(item.title, item.titleZh)}</h3><p>{pick(item.body, item.bodyZh)}</p>
    </article>)}</div>
  </div>;
}

function PathCard({ path, onClick, progress = 0, signedIn = false }) {
  const { lang, t, pick } = useLang();
  const Icon = path.icon;
  const total = path.lessonCount || 0;
  const open = () => onClick();
  return <article className="path-card" role="link" tabIndex={0} onClick={open} onKeyDown={(event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open();
    }
  }}>
    <div className="card-top"><span className={`path-icon ${path.color}`}><Icon size={20} /></span><span className="card-number">{path.number}</span></div>
    <div className="card-category">{t(path.category)} <span>·</span> {t(path.level)}</div>
    <h3>{pick(path.title, path.titleZh)}</h3>
    <p>{pick(path.description, path.descriptionZh)}</p>
    <div className="card-meta"><span><BookOpen size={14} /> {total} {t("lessons")}</span><span><Clock3 size={14} /> {hours(path.duration, lang)}</span></div>
    {signedIn ? <div className="card-progress"><div><span>{t("YOUR PROGRESS")}</span><b>{progress}/{total}</b></div><div className="progress-track"><i style={{ width: `${total ? (progress / total) * 100 : 0}%` }}></i></div></div> : <p className="card-signin">{t("Progress is saved after you log in.")}</p>}
    <span className="card-link">{t("Explore path")} <ArrowRight size={16} /></span>
  </article>;
}

function Missing({ go }) {
  const { lang, t } = useLang();
  return <div className="page-wrap"><div className="page-hero">
    <div className="section-kicker">{t("Page not found")}</div>
    <h1>{lang === "zh" ? <>没有<br /><em>这一页。</em></> : <>This page<br /><em>does not exist.</em></>}</h1>
    <p>{t("The address is still here. Go home, or open the academy.")}</p>
    <div className="hero-buttons">
      <button className="button button-primary" type="button" onClick={() => go("home")}>{t("Home")}</button>
      <button className="button button-outline" type="button" onClick={() => go("academy")}>{t("Academy")}</button>
    </div>
  </div></div>;
}

function Academy({ search, setSearch, paths, openPath, go, signedIn }) {
  const { lang, t } = useLang();
  const [group, setGroup] = useState("all");
  const categories = FILTER_GROUPS.find((item) => item[0] === group)?.[2];
  const visible = paths.filter((path) => {
    const text = `${path.title} ${path.titleZh || ""} ${path.description || ""} ${path.descriptionZh || ""} ${path.category}`.toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesGroup = !categories || categories.includes(path.category);
    return matchesSearch && matchesGroup;
  });
  const clear = () => {
    setSearch("");
    setGroup("all");
  };
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("LEARN WITH CAFEN")}</div><h1>{lang === "zh" ? <>把远大的愿望变成<br /><em>切实的能力。</em></> : <>Turn bold ambition into<br /><em>unstoppable capability.</em></>}</h1><p>{t("Explore structured learning paths designed to bridge practical industry skills, digital innovation, and timeless cultural craft. Complete guided lessons, earn verifiable credentials, and track every milestone directly on your member account.")}</p></div>
    <div className="academy-toolbar">
      <label className="search-box">
        <span className="visually-hidden">{t("Search learning paths...")}</span>
        <Search size={17} aria-hidden="true" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("Search learning paths...")} />
      </label>
      <span>{visible.length} {t("learning paths")}</span>
    </div>
    <div className="filter-row" role="group" aria-label={t("All paths")}>
      {FILTER_GROUPS.map(([id, label]) => <button type="button" key={id} className={group === id ? "active" : ""} aria-pressed={group === id} onClick={() => setGroup(id)}>{t(label)}</button>)}
    </div>
    {visible.length === 0 ? <div className="empty-search"><p>{t("No matching paths.")}</p><button type="button" className="button button-outline" onClick={clear}>{t("Clear search")}</button></div> : <div className="path-grid academy-grid">{visible.map((path) => <PathCard key={path.id} path={path} progress={path.completedCount} signedIn={signedIn} onClick={() => openPath(path)} />)}</div>}
    <div className="resource-panel"><div><div className="section-kicker">{t("Guidance")}</div><h2>{lang === "zh" ? <>课程之外的<br /><em>实用指南。</em></> : <>Guides for the work<br /><em>around the lessons.</em></>}</h2></div><button className="button button-primary" onClick={() => go("guidance")}>{t("Open the guidance library")} <ArrowRight size={16} /></button></div>
  </div>;
}

function PathPage({ pathId, version, go, onChange, onCertificate }) {
  const { lang, t, pick } = useLang();
  const [path, setPath] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [burstId, setBurstId] = useState("");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!pathId) return;
    let live = true;
    api(`/api/paths/${pathId}`).then((data) => {
      if (!live) return;
      const next = decorate(data.path);
      setPath(next);
      setActiveId((current) => current && next.lessons.some((item) => item.id === current) ? current : (next.lessons.find((item) => !item.completed) || next.lessons[0])?.id || null);
    }).catch((err) => { if (live) setError(err.message); });
    return () => { live = false; };
  }, [pathId, version]);

  if (!pathId) return <div className="page-wrap"><button className="back-link" onClick={() => go("academy")}>← {t("All learning paths")}</button><p>{t("Choose a learning path from the academy.")}</p></div>;
  if (error) return <div className="page-wrap"><p className="form-error">{t(error)}</p></div>;
  if (!path) return <div className="page-wrap"><p className="loading-note">{t("Loading this path…")}</p></div>;

  const count = path.lessons.filter((item) => item.completed).length;
  const total = path.lessons.length;
  const done = count === total && total > 0;
  const percent = total ? Math.round((count / total) * 100) : 0;

  const completeLesson = async (item, answers) => {
    const data = await api(`/api/paths/${path.id}/lessons/${item.id}/complete`, { method: "POST", body: { answers } });
    if (data.completed) {
      setBurstId(item.id);
      window.setTimeout(() => setBurstId((current) => current === item.id ? "" : current), 1700);
      const detail = await api(`/api/paths/${path.id}`);
      setPath(decorate(detail.path));
      await onChange();
    }
    return data;
  };

  const issue = async () => {
    setActionError("");
    try {
      await onCertificate(path.certificate ? { number: path.certificate.number } : { type: "path", pathId: path.id });
    } catch (err) {
      setActionError(err.message);
    }
  };

  const active = path.lessons.find((item) => item.id === activeId) || path.lessons[0];
  const nextLesson = path.lessons.find((item) => item.index > (active?.index ?? -1) && !item.completed) || path.lessons.find((item) => item.index > (active?.index ?? -1));

  return <div className="page-wrap path-detail">
    <button className="back-link" onClick={() => go("academy")}>← {t("All learning paths")}</button>
    <div className="path-detail-head">
      <div>
        <div className="section-kicker">{t(path.category)} · {lang === "zh" ? t(path.level) : path.level.toUpperCase()}</div>
        <h1>{pick(path.title, path.titleZh)}</h1>
        <p>{pick(path.description, path.descriptionZh)}</p>
        <div className="detail-meta"><span><BookOpen size={15} /> {total} {t("lessons")}</span><span><Clock3 size={15} /> {hours(path.duration, lang)}</span><span><GraduationCap size={15} /> {path.canCertify ? t("Certificate included") : t("Certificate is a separate access")}</span></div>
      </div>
    </div>
    <div className="path-study">
      <aside className="path-sidebar">
        <div className="path-track-head">
          <span>{t("PATH PROGRESS")}</span>
          <b>{percent}<small>%</small></b>
          <div className={burstId ? "path-track-bar growing" : "path-track-bar"}><i style={{ width: `${percent}%` }} /></div>
          <small>{count} {t("of")} {total} {t("lessons completed")}</small>
        </div>
        <div className="module-track">
          <span className="module-line" aria-hidden="true"><i style={{ height: `${percent}%` }} /></span>
          {path.lessons.map((item) => {
            const state = [item.id === active?.id ? "active" : "", item.completed ? "done" : "", item.id === burstId ? "burst" : ""].filter(Boolean).join(" ");
            return <button className={`module-node ${state}`} key={item.id} onClick={() => setActiveId(item.id)}>
              <span className="module-dot">{item.completed ? <Check size={15} /> : String(item.index + 1).padStart(2, "0")}</span>
              <span className="module-copy"><b>{pick(item.title, item.titleZh)}</b><small>{!path.access ? t("LOCKED") : item.kind === "assessment" ? t("Assessment") : item.completed ? t("COMPLETED") : t("START")}</small></span>
            </button>;
          })}
        </div>
      </aside>
      <div className="path-reader-column">
        {active && <LessonReader key={active.id} lesson={active} path={path} burst={burstId === active.id} go={go} onComplete={(answers) => completeLesson(active, answers)} onCertificate={onCertificate} onNext={nextLesson ? () => setActiveId(nextLesson.id) : null} />}
      </div>
      <aside className="certificate-side">
        <div className="certificate-mini"><div className="cert-mini-seal"><Award size={25} /></div><small>{path.certificate ? t("LEARNING PATH CERTIFICATE") : t("CAFEN ACADEMY")}</small><h3>{lang === "zh" ? (path.certificate ? <>证书<br /><em>已签发</em></> : <>结业<br /><em>证书</em></>) : (path.certificate ? <>Certificate<br /><em>issued</em></> : <>Certificate of<br /><em>Completion</em></>)}</h3><div className="cert-rule"></div><p>{path.certificate ? path.certificate.number : t("One active path certificate. Asking again returns the same number.")}</p></div>
        <h3>{path.canCertify ? t("Earn your path certificate") : t("Certificate access")}</h3>
        <p>{path.canCertify ? t("Finish every lesson, including the assessment. The certificate records your name, this path, the date and a unique number.") : t("Certificates for this path are opened by CAFEN. Contact us and we will arrange it.")}</p>
        {actionError && <p className="form-error">{t(actionError)}</p>}
        <div className="stack-buttons">
          {!path.access && <button className="button button-primary full" type="button" onClick={() => go("contact", { note: t("Please open this path for me: {title}", { title: pick(path.title, path.titleZh) }) })}>{t("Ask CAFEN to open this path")} <ArrowRight size={16} /></button>}
          {path.access && !path.canCertify && <AccessNote go={go} />}
          {path.access && !path.canCertify && <button className="button button-outline full" type="button" onClick={() => go("contact", { note: t("Please turn on certificates for this path: {title}", { title: pick(path.title, path.titleZh) }) })}>{t("Ask CAFEN about certificates")}</button>}
          {path.access && <button className="button button-primary full" disabled={!done || !path.canCertify} onClick={issue}>{path.certificate ? t("View certificate") : done ? t("Generate certificate") : t("Complete all lessons first")} <ArrowRight size={16} /></button>}
        </div>
      </aside>
    </div>
  </div>;
}

function LessonBody({ value }) {
  if (!value) return null;
  if (!lessonIsHtml(value)) return <div className="lesson-body">{value}</div>;
  return <div className="lesson-body" dangerouslySetInnerHTML={{ __html: sanitizeLessonHtml(value) }} />;
}

function AccessNote({ go, note }) {
  const { t } = useLang();
  return <div className="access-note">
    <p>{note || t("An administrator opens each account and turns on the paths it includes. Write to CAFEN and we will set this up.")}</p>
    <button type="button" className="button button-outline" onClick={() => go("contact")}>{t("Contact CAFEN")} <ArrowRight size={16} /></button>
  </div>;
}

function LessonReader({ lesson, path, burst, go, onComplete, onCertificate, onNext }) {
  const { t, pick } = useLang();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const locked = !path.access;

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await onComplete(answers);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return <article className="path-reader">
    {burst && <div className="part-complete" role="status"><CheckCircle2 size={18} /> {t("Part complete")}</div>}
    <div className="section-kicker">{t(path.category)} · {t("LESSON")} {lesson.index + 1}</div>
    <h2>{pick(lesson.title, lesson.titleZh)}</h2>
    {locked ? <AccessNote go={go} /> : <>
      <LessonBody value={pick(lesson.body, lesson.bodyZh)} />
      {(lesson.media || []).filter((item) => !String(pick(lesson.body, lesson.bodyZh) || "").includes(item.url)).map((item) => <div className="lesson-media" key={item.url}>{item.kind === "video"
        ? <video src={item.url} controls playsInline />
        : <img src={item.url} alt={item.name || ""} />}</div>)}
      {lesson.quiz && <div style={{ marginTop: 18 }}>
        {lesson.quiz.map((question) => {
          const missed = Boolean(result && !result.passed && (result.missed || []).includes(question.id));
          return <fieldset key={question.id} className={missed ? "quiz-question missed" : "quiz-question"}>
            <legend>{pick(question.prompt, question.promptZh)}</legend>
            {(pick(question.choices, question.choicesZh) || []).map((choice, index) => <button type="button" key={`${question.id}-${index}`} className={answers[question.id] === index ? "quiz-option selected" : "quiz-option"} onClick={() => setAnswers((current) => ({ ...current, [question.id]: index }))}>{choice}</button>)}
            {missed && <p className="form-error">{t("This answer is not right.")}</p>}
          </fieldset>;
        })}
      </div>}
    </>}
    {result && !result.passed && <p className="form-error">{t("Score failed", { score: result.score, correct: result.correct, total: result.total })} {t("Change your answers and submit again.")}</p>}
    {error && <p className="form-error">{t(error)}</p>}
    {!locked && <div className="lesson-actions">
      {!lesson.completed && <button className="button button-primary" disabled={busy} onClick={submit}>{lesson.kind === "assessment" ? t("Submit assessment") : t("Mark lesson as complete")} <Check size={16} /></button>}
      {lesson.completed && <p className="muted-note">{t("This lesson is already on your record")}{lesson.score != null ? ` · ${t("score")} ${lesson.score}%` : ""}.</p>}
      {lesson.completed && onNext && <button className="button button-outline" onClick={onNext}>{t("Next part")} <ArrowRight size={16} /></button>}
      {lesson.completed && path.canCertify && <button className="button button-outline" onClick={() => onCertificate({ type: "lesson", lessonId: lesson.id }).catch((err) => setError(err.message))}>{t("Get the lesson certificate")} <Award size={16} /></button>}
    </div>}
  </article>;
}

function Dashboard({ user, paths, openPath, onCertificate }) {
  const { lang, t, pick } = useLang();
  const [certificates, setCertificates] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/certificates").then((data) => setCertificates(data.certificates)).catch((err) => setError(err.message));
  }, [user.id]);
  const completed = paths.reduce((sum, path) => sum + (path.completedCount || 0), 0);
  const total = paths.reduce((sum, path) => sum + (path.lessonCount || 0), 0);
  const active = certificates.filter((item) => item.status === "valid").length;
  return <div className="page-wrap dashboard-wrap">
    <div className="dashboard-welcome">
      <div><div className="section-kicker">{t("MEMBER SPACE")}</div><h1>{lang === "zh" ? <>欢迎回来，<br /><em>{user.fullName}。</em></> : <>Welcome back,<br /><em>{user.fullName}.</em></>}</h1><p>{t(TIER_LABEL[user.membershipTier])}. {t("Your lessons and certificates are stored on this account.")}</p></div>
      <div className="member-chip"><span className="member-avatar">{user.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><div><b>{user.fullName}</b><small>{t(user.country)} · {t(TIER_LABEL[user.membershipTier])}</small></div></div>
    </div>
    <div className="stats-row">
      <div className="stat-card"><span>{t("LESSONS COMPLETED")}</span><b>{completed}<small> / {total}</small></b><BookOpen size={19} /></div>
      <div className="stat-card"><span>{t("ACTIVE LEARNING PATHS")}</span><b>{paths.filter((path) => path.completedCount > 0).length}<small> / {paths.length}</small></b><Compass size={19} /></div>
      <div className="stat-card"><span>{t("CERTIFICATES EARNED")}</span><b>{active}</b><Award size={19} /></div>
    </div>
    <div className="dashboard-columns">
      <section className="dashboard-panel">
        <div className="panel-heading"><div><div className="section-kicker">{t("CONTINUE LEARNING")}</div><h2>{t("Your learning paths")}</h2></div></div>
        <div className="dashboard-paths">{paths.map((path) => <button type="button" className="dashboard-path" key={path.id} onClick={() => openPath(path)}><span className={`path-icon ${path.color}`}><path.icon size={18} /></span><span className="dash-path-copy"><b>{pick(path.title, path.titleZh)}</b><small>{path.completedCount} {t("of")} {path.lessonCount} {t("lessons")} · {path.access ? t("open") : t("locked")}</small><span className="progress-track"><i style={{ width: `${path.lessonCount ? (path.completedCount / path.lessonCount) * 100 : 0}%` }}></i></span></span><span className="icon-button" aria-hidden="true"><ArrowUpRight size={17} /></span></button>)}</div>
      </section>
      <aside className="dashboard-panel achievement-panel">
        <div className="section-kicker">{t("YOUR CERTIFICATES")}</div>
        {error && <p className="form-error">{t(error)}</p>}
        {certificates.length === 0 && <p>{t("Finish a path, then generate its certificate. A second click will not create another number.")}</p>}
        {certificates.map((item) => <button className="guide-button" key={item.number} onClick={() => onCertificate({ number: item.number })}><small className={item.status === "valid" ? "status-valid" : "status-revoked"}>{t(item.status)}</small><b>{item.number}</b><span>{item.certType === "path" ? pick(item.pathTitle, item.pathTitleZh) : pick(item.lessonTitle, item.lessonTitleZh)}</span></button>)}
      </aside>
    </div>
  </div>;
}

function About() {
  const { lang, t, pick } = useLang();
  return <div className="page-wrap"><div className="page-hero"><div className="section-kicker">{t("ABOUT CAFEN")}</div><h1>{lang === "zh" ? <>一起更强。<br /><em>一起更远。</em></> : <>Stronger together.<br /><em>Further together.</em></>}</h1><p>{t("CAFEN (China–ASEAN Female Entrepreneurs Network) unites education and industry across borders, equipping women with practical skills, trusted mentorship, verifiable certification, and real enterprise opportunities.")}</p></div>
    <div className="about-story"><div className="about-logo"><img src="/cafen-logo.png" alt="CAFEN emblem" /></div><div><div className="section-kicker">{t("OUR STORY")}</div><h2>{lang === "zh" ? <>创办背后的<em>故事</em></> : <>Story behind the creation</>}</h2><p>{t("Across Asia, many talented women carry quiet pressures behind closed doors, holding back their ambitions for fear of judgment or lack of support. CAFEN was created to change that reality by proving that knowledge should do more than build businesses. CAFEN will honor their dignity and give every woman a confident voice.")}</p><p>{t("At CAFEN, we turn care into real capability. By connecting women across China and ASEAN with practical AI and vocational skills, trusted mentorship, and true financial freedom, we build a safe and respectful sisterhood where no woman ever has to walk her journey alone.")}</p></div></div>
    <div className="values-grid">{[[Target, "Our mission", "Make practical learning and business knowledge more accessible."], [Globe2, "Our reach", "Encourage exchange across China and ASEAN."], [HeartHandshake, "Our belief", "Progress grows when women learn, collaborate and support one another."]].map(([Icon, title, copy]) => <div className="value-card" key={title}><Icon /><h3>{t(title)}</h3><p>{t(copy)}</p></div>)}</div>
    <section className="about-vision"><div className="section-kicker">{t("OUR SHARED MISSION")}</div><h2>{lang === "zh" ? <>赋能中国与东盟的<em>女性。</em></> : <>Empowering women across China and ASEAN.</>}</h2><p>{t("Empowerment is never just about how far one person can go alone. It is about how many others we lift forward with us.")}</p><p>{t("We believe knowledge must do more than build businesses. It must empower, protect, and give a strong voice to every woman, creating a society where women feel safe, respected, and free to thrive.")}</p><p>{t("Today, transformative technologies from artificial intelligence to green innovation are opening doors once reserved only for giants. Yet technology alone does not create success. People do. By uniting real world industry experience with practical education, we equip women across China and Southeast Asia with the digital tools, adaptability, and confidence to compete beyond borders.")}</p><p>{t("These organisations turn shared knowledge into lasting cross-border partnerships.")}</p><ul className="partner-row">{PARTNERS.map((partner) => <li key={partner.name}>{partner.src ? <img src={partner.src} alt="" /> : <span className="partner-mark" aria-hidden="true">{partner.name.slice(0, 1)}</span>}<span>{pick(partner.name, partner.nameZh)}</span></li>)}</ul></section></div>;
}

function Guidance({ go }) {
  const { lang, t, pick } = useLang();
  const [guides, setGuides] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/guidance").then((data) => {
      setGuides(data.guides);
      setActiveId(data.guides[0]?.id || null);
    }).catch((err) => setError(err.message));
  }, []);
  const active = guides.find((guide) => guide.id === activeId);
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("Guidance")}</div><h1>{lang === "zh" ? <>这周就能<br /><em>用上的建议。</em></> : <>Advice you can<br /><em>use this week.</em></>}</h1><p>{t("Short guides for the work around a lesson. An administrator can open the full text.")}</p></div>
    {error && <p className="form-error">{t(error)}</p>}
    <div className="guide-layout">
      <div>{guides.map((guide) => <button className={guide.id === activeId ? "guide-button active" : "guide-button"} key={guide.id} onClick={() => setActiveId(guide.id)}><small>{t(guide.tag)}</small><b>{pick(guide.title, guide.titleZh)}</b></button>)}</div>
      {active && <article className="guide-reader"><div className="section-kicker">{t(active.tag)}</div><h2>{pick(active.title, active.titleZh)}</h2>{active.locked ? <><p>{pick(active.summary, active.summaryZh)}</p><AccessNote go={go} /></> : pick(active.body, active.bodyZh).split("\n\n").map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}</article>}
    </div>
  </div>;
}

function Community({ user, go }) {
  const { lang, t, pick } = useLang();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/community").then(setData).catch((err) => setError(err.message));
  }, [user?.id]);
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("THE NEXT STEP")}</div><h1>{lang === "zh" ? <>来参加下一次<br /><em>对接。</em></> : <>Join the next<br /><em>introduction.</em></>}</h1><p>{t("The next introduction is a small room. Each person brings one request: a buyer, a supplier, or a partner. The list on this page names the gatherings, with the date and place. Contact CAFEN for a seat.")}</p></div>
    <div className="community-grid">
      <div className="community-feature"><Users size={28} /><div className="section-kicker light">{t("THE NEXT STEP")}</div><h2>{lang === "zh" ? <>每人带一个<br />请求。</> : <>Each person brings<br />one request.</>}</h2><p>{t("Tell CAFEN the buyer, supplier, or partner you want to meet. We open a seat when the next gathering is set.")}</p><button className="button button-light" onClick={() => go("contact", { note: t("I would like a seat at the next introduction. I want to meet: ") })}>{t("Join our network")} <ArrowRight size={16} /></button></div>
      <div className="community-side"><div className="section-kicker">{t("THE GATHERINGS")}</div><h2>{t("These are the introductions")}</h2>{(data?.events || []).map((event) => <div className="event-row" key={event.id}><b>{pick(event.title, event.titleZh)}</b><span>{formatDate(event.date, lang)} · {pick(event.location, event.locationZh)}</span>{event.locked ? <AccessNote go={go} note={t("Gatherings like this are opened by an administrator. Contact CAFEN to take part.")} /> : <p>{pick(event.summary, event.summaryZh)}</p>}</div>)}{data && data.events.length === 0 && <div className="price-note">{t("No gatherings are listed yet.")}</div>}</div>
    </div>
    <div className="member-board">
      <div className="section-kicker">{t("MEMBER DIRECTORY")}</div>
      {error && <p className="form-error">{t(error)}</p>}
      {!user && <><p className="price-note">{t("The directory lists member companies after an administrator opens the account. Contact CAFEN and we will set this up.")}</p><button type="button" className="button button-outline" onClick={() => go("contact")}>{t("Contact CAFEN")} <ArrowRight size={16} /></button></>}
      {user && !(data?.members || []).length && <><p className="price-note">{t("Companies appear here after an admin adds them.")}</p><button type="button" className="button button-outline" onClick={() => go("contact")}>{t("Contact CAFEN")} <ArrowRight size={16} /></button></>}
      <div className="member-list">{(data?.members || []).map((member) => <article className="member-row" key={member.id}><b>{member.companyName}</b>{member.companyAbout && <p>{member.companyAbout}</p>}</article>)}</div>
    </div>
  </div>;
}

function Settings({ user, onSaved }) {
  const { lang, t } = useLang();
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [country, setCountry] = useState(user.country);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const data = await api("/api/account", { method: "PATCH", body: { fullName, email, country, currentPassword, newPassword } });
      onSaved(data.user);
      setCurrentPassword("");
      setNewPassword("");
      setMessage(newPassword ? t("Password updated.") : t("Profile updated."));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return <div className="page-wrap"><form className="settings-form" onSubmit={save}>
    <div className="section-kicker">{t("SETTINGS")}</div>
    <h1>{lang === "zh" ? <>你的<br /><em>资料。</em></> : <>Your<br /><em>profile.</em></>}</h1>
    <p>{t("Update the name on your certificates, your email, or your password. Leave the new password blank to keep the current one.")}</p>
    <label htmlFor="settings-name">{t("Full name")}</label>
    <input id="settings-name" value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
    <label htmlFor="settings-email">{t("Email")}</label>
    <input id="settings-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
    <label htmlFor="settings-country">{t("Country")}</label>
    <select id="settings-country" value={country} onChange={(event) => setCountry(event.target.value)}>{COUNTRIES.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select>
    <label htmlFor="settings-current">{t("Current password")}</label>
    <input id="settings-current" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" />
    <label htmlFor="settings-new">{t("New password")}</label>
    <input id="settings-new" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" />
    {error && <p className="form-error">{t(error)}</p>}
    {message && <p className="price-note">{message}</p>}
    <button className="button button-primary" disabled={busy} type="submit">{t("Save")}</button>
  </form></div>;
}

function Verify({ seed }) {
  const { lang, t, pick } = useLang();
  const [number, setNumber] = useState(seed || "");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const resultRef = useRef(null);
  const check = async (value) => {
    const clean = value.trim();
    if (!clean) return;
    setError("");
    try {
      const data = await api(`/api/verify/${encodeURIComponent(clean)}`);
      setResult(data);
      window.history.replaceState({}, "", locationHref("verify", { certificate: clean }));
    } catch (err) {
      setResult(null);
      setError(err.message);
    }
  };
  useEffect(() => { if (seed) check(seed); }, [seed]);
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [result]);
  const subject = result?.holderName
    ? (result.certType === "lesson" ? pick(result.lessonTitle, result.lessonTitleZh) : pick(result.pathTitle, result.pathTitleZh))
    : "";
  const subjectLabel = result?.certType === "lesson" ? t("Lesson certificate") : t("Learning path certificate");
  const heading = result?.status === "valid"
    ? t("Valid certificate")
    : result?.status === "revoked"
      ? t("This certificate has been revoked and cannot be treated as valid.")
      : t("No certificate with that number");
  const StatusIcon = result?.status === "valid" ? CheckCircle2 : result?.status === "revoked" ? X : CircleHelp;
  return <div className="page-wrap verify-wrap"><div className="verify-card">
    <span className="verify-icon"><ShieldCheck size={28} /></span>
    <div className="section-kicker">{t("CERTIFICATE AUTHENTICITY")}</div>
    <h1>{lang === "zh" ? <>核验一张<br /><em>CAFEN 证书。</em></> : <>Verify a<br /><em>CAFEN certificate.</em></>}</h1>
    <p>{t("Enter the number printed on the certificate, or open the link in its QR code. Revoked certificates stay on record and do not verify as valid.")}</p>
    <form onSubmit={(event) => { event.preventDefault(); check(number); }}>
      <label htmlFor="verify-number">{t("Certificate number")}</label>
      <input id="verify-number" value={number} onChange={(event) => setNumber(event.target.value)} placeholder="e.g. CAFEN-2026-AI-000001" />
      <button className="button button-primary full" type="submit">{t("Verify certificate")} <ArrowRight size={16} /></button>
    </form>
    {error && <p className="form-error">{t(error)}</p>}
    {result && <div className={`verify-result ${result.status}`} ref={resultRef} role="status">
      <p className="verify-status"><StatusIcon size={28} aria-hidden="true" />{heading}</p>
      {result.status === "not_found" && <p className="verify-note">{t("Check the number printed on the certificate and try again.")}</p>}
      <dl>
        {result.holderName && <div><dt>{t("Holder")}</dt><dd>{result.holderName}</dd></div>}
        {subject && <div><dt>{subjectLabel}</dt><dd>{subject}</dd></div>}
        {result.issuedAt && <div><dt>{t("Issued on")}</dt><dd>{formatDate(result.issuedAt, lang)}</dd></div>}
        <div><dt>{t("Certificate number")}</dt><dd>{result.number}</dd></div>
      </dl>
    </div>}
  </div></div>;
}

function Auth({ onSuccess, go }) {
  const { lang, t } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/login", { method: "POST", body: { email, password } });
      await onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return <div className="page-wrap verify-wrap"><form className="verify-card auth-card" onSubmit={submit}>
    <div className="section-kicker">{t("WELCOME BACK")}</div>
    <h1>{lang === "zh" ? <>登录<br /><em>你的空间。</em></> : <>Log in to<br /><em>your space.</em></>}</h1>
    <p>{t("An administrator creates your account. Log in with the email they gave you.")}</p>
    <label htmlFor="login-email">{t("Email")}</label>
    <input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
    <label htmlFor="login-password">{t("Password")}</label>
    <input id="login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
    {error && <p className="form-error">{t(error)}</p>}
    <button className="button button-primary full" disabled={busy} type="submit">{t("Log in")} <ArrowRight size={16} /></button>
    <p className="auth-reset">{t("Forgot your password? Ask CAFEN to reset it.")} <button type="button" className="inline-link" onClick={() => go("contact", { note: `${t("Please reset the password for this email: ")}${email}` })}>{t("Contact CAFEN")}</button></p>
  </form></div>;
}

function blankQuestion() {
  return { id: "", prompt: "", promptZh: "", choices: ["", "", ""], choicesZh: ["", "", ""], answer: 0 };
}

function blankLesson(number = 1) {
  return { id: "", title: `Page ${number}`, titleZh: `页面 ${number}`, summary: "", summaryZh: "", body: "", bodyZh: "", kind: "material", quiz: [], media: [] };
}

function blankPath() {
  return { id: null, title: "", titleZh: "", description: "", descriptionZh: "", category: "TECHNOLOGY", level: "Foundation", duration: "", lessons: [blankLesson()] };
}

function PathAdmin() {
  const { t } = useLang();
  const [paths, setPaths] = useState([]);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [askDelete, setAskDelete] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);
  const [docLang, setDocLang] = useState("en");
  const [renaming, setRenaming] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const editorRef = useRef(null);
  const filled = useRef("");

  const load = async (keepId) => {
    const data = await api("/api/admin/paths");
    setPaths(data.paths);
    if (keepId) {
      const match = data.paths.find((item) => item.id === keepId);
      if (match) setDraft(structuredClone(match));
      setLoaded((value) => value + 1);
    }
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const updateLesson = (index, patch) => {
    setDraft((current) => ({
      ...current,
      lessons: current.lessons.map((lesson, lessonIndex) => lessonIndex === index ? { ...lesson, ...patch } : lesson)
    }));
  };

  const activeLesson = draft?.lessons?.[pageIndex];
  const editorStamp = draft ? `${draft.id || "new"}:${pageIndex}:${docLang}:${activeLesson?.kind || ""}:${loaded}` : "";

  const draftWithPage = (current = draft) => {
    if (!current || !editorRef.current || filled.current !== editorStamp) return current;
    const field = docLang === "zh" ? "bodyZh" : "body";
    const html = editorRef.current.innerHTML;
    return {
      ...current,
      lessons: current.lessons.map((lesson, index) => index === pageIndex ? { ...lesson, [field]: html } : lesson)
    };
  };

  useEffect(() => {
    if (!editorRef.current || !activeLesson) return;
    const raw = docLang === "zh" ? activeLesson.bodyZh : activeLesson.body;
    const text = String(raw || "");
    editorRef.current.innerHTML = lessonIsHtml(text)
      ? sanitizeLessonHtml(text)
      : text ? `<p>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>")}</p>` : "";
    filled.current = editorStamp;
  }, [editorStamp]);

  const deleteQuestion = (questionIndex) => {
    updateLesson(pageIndex, { quiz: (activeLesson?.quiz || []).filter((_, index) => index !== questionIndex) });
  };

  const setKind = (kind) => {
    const next = draftWithPage();
    setDraft({
      ...next,
      lessons: next.lessons.map((lesson, index) => index === pageIndex ? {
        ...lesson,
        kind,
        quiz: kind === "assessment" ? (lesson.quiz?.length ? lesson.quiz : [blankQuestion()]) : lesson.quiz
      } : lesson)
    });
  };

  const openPage = (index) => {
    setDraft(draftWithPage());
    setPageIndex(index);
    setRenaming(false);
  };

  const openLang = (lang) => {
    setDraft(draftWithPage());
    setDocLang(lang);
    setRenaming(false);
  };

  const addPage = () => {
    const next = draftWithPage();
    const number = next.lessons.length + 1;
    setDraft({ ...next, lessons: [...next.lessons, blankLesson(number)] });
    setPageIndex(next.lessons.length);
    setRenaming(false);
  };

  const deletePage = (index = pageIndex) => {
    const next = index === pageIndex ? draftWithPage() : draft;
    if (!next) return;
    const lessons = next.lessons.filter((_, lessonIndex) => lessonIndex !== index);
    setDraft({ ...next, lessons });
    setPageIndex((current) => {
      if (!lessons.length) return 0;
      if (current > index) return current - 1;
      if (current === index) return Math.min(index, lessons.length - 1);
      return current;
    });
    setRenaming(false);
  };

  const insertFiles = async (fileList) => {
    const files = [...fileList];
    if (!files.length || !editorRef.current) return;
    setError("");
    editorRef.current.focus();
    for (const file of files) {
      try {
        const response = await fetch("/api/admin/media", {
          method: "POST",
          credentials: "include",
          headers: {
            "content-type": file.type || "application/octet-stream",
            "x-filename": encodeURIComponent(file.name || "file")
          },
          body: file
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Request failed");
        const html = data.kind === "video"
          ? `<video src="${data.url}" controls playsinline></video>`
          : `<img src="${data.url}" alt="">`;
        editorRef.current.focus();
        document.execCommand("insertHTML", false, html);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const format = (command, value) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
  };

  const save = async (event) => {
    event.preventDefault();
    const next = draftWithPage();
    setDraft(next);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const data = await api(next.id ? `/api/admin/paths/${next.id}` : "/api/admin/paths", {
        method: next.id ? "PATCH" : "POST",
        body: next
      });
      setMessage(`${data.path.title} ${t("was saved.")}`);
      await load(data.path.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!draft?.id) return;
    setAskDelete(false);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(`/api/admin/paths/${draft.id}`, { method: "DELETE" });
      setMessage(`${draft.title} ${t("was deleted.")}`);
      setDraft(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return <div>
    {error && <p className="form-error">{t(error)}</p>}
    {message && <p className="price-note">{message}</p>}
    <div className="path-admin">
      <div className="path-admin-list">
        <button className="button button-primary button-small" type="button" onClick={() => { setDraft(blankPath()); setPageIndex(0); setDocLang("en"); setRenaming(false); setMessage(""); setError(""); }}>{t("Add a course")}</button>
        {(draft && !draft.id ? [draft] : []).concat(paths).map((item) => {
          const open = draft && (draft.id ? draft.id === item.id : item === draft);
          const lessons = open ? draft.lessons : [];
          return <div key={item.id || "new-path"}>
            <button type="button" className={open ? "guide-button active" : "guide-button"} onClick={() => { if (open) return; setDraft(item === draft ? item : structuredClone(paths.find((path) => path.id === item.id) || item)); setPageIndex(0); setDocLang("en"); setRenaming(false); setMessage(""); setError(""); }}><b>{item.title || t("Add a course")}</b><span>{item.titleZh}</span></button>
            {open && <div className="path-parts">
              {lessons.map((lesson, index) => <div className="path-part" key={lesson.id || `part-${index}`}>
                <button type="button" className={index === pageIndex ? "part-button active" : "part-button"} onClick={() => openPage(index)}>{lesson.title || `${t("Page")} ${index + 1}`}</button>
                <button type="button" className="text-button" onClick={() => deletePage(index)}>{t("Delete this part")}</button>
              </div>)}
              <button type="button" className="text-button" onClick={addPage}>{t("Add a part")}</button>
            </div>}
          </div>;
        })}
      </div>
      {draft && <form className="path-editor" onSubmit={save}>
        <div><label>{t("Title")}</label><input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required /></div>
        <div><label>{t("Subtitle")}</label><input value={draft.titleZh} onChange={(event) => setDraft({ ...draft, titleZh: event.target.value })} /></div>
        <div><label>{t("Description")}</label><textarea value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} /></div>
        <div><label>{t("Chinese description")}</label><textarea value={draft.descriptionZh} onChange={(event) => setDraft({ ...draft, descriptionZh: event.target.value })} /></div>
        <div className="path-editor-row">
          <div><label>{t("Category")}</label><input value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })} /></div>
          <div><label>{t("Level")}</label><select value={draft.level} onChange={(event) => setDraft({ ...draft, level: event.target.value })}><option value="Foundation">{t("Foundation")}</option><option value="Intermediate">{t("Intermediate")}</option></select></div>
          <div><label>{t("Duration")}</label><input value={draft.duration} onChange={(event) => setDraft({ ...draft, duration: event.target.value })} placeholder="4 lessons · 2.5 hours" /></div>
        </div>
        {activeLesson && <>
          <div className="path-editor-row">
            <div><label>{t("English title")}</label><input value={activeLesson.title} onChange={(event) => updateLesson(pageIndex, { title: event.target.value })} required /></div>
            <div><label>{t("Chinese title")}</label><input value={activeLesson.titleZh} onChange={(event) => updateLesson(pageIndex, { titleZh: event.target.value })} /></div>
            <div><label>{t("Kind")}</label><select value={activeLesson.kind} onChange={(event) => setKind(event.target.value)}><option value="material">{t("Lesson notes")}</option><option value="assessment">{t("Practical")}</option></select></div>
          </div>
          {activeLesson.kind === "assessment" ? <div className="quiz-editor">
            {(activeLesson.quiz || []).map((question, questionIndex) => <div className="quiz-question" key={`${pageIndex}-${questionIndex}`}>
              <div className="quiz-question-head">
                <label>{t("Question")} {questionIndex + 1}</label>
                <button className="text-button" type="button" onClick={() => deleteQuestion(questionIndex)}>{t("Delete question")}</button>
              </div>
              <input value={question.prompt} onChange={(event) => {
                const quiz = activeLesson.quiz.map((item, itemIndex) => itemIndex === questionIndex ? { ...item, prompt: event.target.value } : item);
                updateLesson(pageIndex, { quiz });
              }} />
              <input value={question.promptZh || ""} placeholder={t("Chinese title")} onChange={(event) => {
                const quiz = activeLesson.quiz.map((item, itemIndex) => itemIndex === questionIndex ? { ...item, promptZh: event.target.value } : item);
                updateLesson(pageIndex, { quiz });
              }} />
              {(question.choices || ["", "", ""]).map((choice, choiceIndex) => <input key={choiceIndex} value={choice} placeholder={`${t("Choice")} ${choiceIndex + 1}`} onChange={(event) => {
                const choices = [...(question.choices || ["", "", ""])];
                choices[choiceIndex] = event.target.value;
                const quiz = activeLesson.quiz.map((item, itemIndex) => itemIndex === questionIndex ? { ...item, choices } : item);
                updateLesson(pageIndex, { quiz });
              }} />)}
              <label>{t("Correct answer")}</label>
              <select value={question.answer || 0} onChange={(event) => {
                const quiz = activeLesson.quiz.map((item, itemIndex) => itemIndex === questionIndex ? { ...item, answer: Number(event.target.value) } : item);
                updateLesson(pageIndex, { quiz });
              }}>{(question.choices || ["", "", ""]).map((_, choiceIndex) => <option key={choiceIndex} value={choiceIndex}>{t("Choice")} {choiceIndex + 1}</option>)}</select>
            </div>)}
            <button className="text-button" type="button" onClick={() => updateLesson(pageIndex, { quiz: [...(activeLesson.quiz || []), blankQuestion()] })}>{t("Add a question")}</button>
          </div> : <div className="word-desk">
            <div className="word-toolbar">
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("bold")}>{t("Bold")}</button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("italic")}>{t("Italic")}</button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("formatBlock", "H2")}>{t("Heading")}</button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format("insertUnorderedList")}>{t("List")}</button>
              <label className="media-picker">{t("Photo")}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => { insertFiles(event.target.files || []); event.target.value = ""; }} /></label>
              <label className="media-picker">{t("Video")}<input type="file" accept="video/mp4,video/webm" onChange={(event) => { insertFiles(event.target.files || []); event.target.value = ""; }} /></label>
            </div>
            <div ref={editorRef} className="word-page" contentEditable role="textbox" aria-label={t("Lesson notes")} data-placeholder={t("Write here. Put a photo or video wherever the cursor is.")} suppressContentEditableWarning />
            <div className="sheet-bar">
              <div className="sheet-langs">
                <button type="button" className={docLang === "en" ? "sheet active" : "sheet"} onClick={() => openLang("en")}>English</button>
                <button type="button" className={docLang === "zh" ? "sheet active" : "sheet"} onClick={() => openLang("zh")}>中文</button>
              </div>
            </div>
          </div>}
        </>}
        <div className="path-editor-actions">
          <button className="button button-primary" disabled={busy} type="submit">{t("Save path")}</button>
          {draft.id && <button className="button button-outline" disabled={busy} type="button" onClick={() => setAskDelete(true)}>{t("Delete path")}</button>}
        </div>
      </form>}
    </div>
    {askDelete && draft?.id && <ConfirmDialog title={`${t("Delete")} ${draft.title}?`} body={t("This cannot be undone.")} busy={busy} onCancel={() => setAskDelete(false)} onConfirm={remove} />}
  </div>;
}

function HeritageAdmin() {
  const { t } = useLang();
  const blank = () => ({ id: "", title: "", titleZh: "", body: "", bodyZh: "", media: [] });
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [askDelete, setAskDelete] = useState(false);
  const load = async (keepId) => {
    const data = await api("/api/admin/heritage");
    setItems(data.items);
    if (keepId) {
      const match = data.items.find((item) => item.id === keepId);
      if (match) setDraft({ ...match, media: match.media || [] });
    }
  };
  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const data = await api(draft.id ? `/api/admin/heritage/${draft.id}` : "/api/admin/heritage", { method: draft.id ? "PATCH" : "POST", body: draft });
      setMessage(`${data.item.title} ${t(draft.id ? "was updated." : "was created.")}`);
      await load(data.item.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const addMedia = async (fileList) => {
    const files = [...fileList];
    if (!files.length) return;
    setError("");
    for (const file of files) {
      try {
        const response = await fetch("/api/admin/media", {
          method: "POST",
          credentials: "include",
          headers: { "content-type": file.type || "application/octet-stream", "x-filename": encodeURIComponent(file.name || "file") },
          body: file
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Request failed");
        setDraft((current) => current ? { ...current, media: [...(current.media || []), { url: data.url, kind: data.kind, name: data.name }] } : current);
      } catch (err) {
        setError(err.message);
      }
    }
  };
  const remove = async () => {
    if (!draft?.id) return;
    setAskDelete(false);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await api(`/api/admin/heritage/${draft.id}`, { method: "DELETE" });
      setMessage(`${draft.title} ${t("was deleted.")}`);
      setDraft(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return <div>
    {error && <p className="form-error">{t(error)}</p>}
    {message && <p className="price-note">{message}</p>}
    <div className="path-admin">
      <div className="path-admin-list">
        <button className="button button-primary button-small" type="button" onClick={() => { setDraft(blank()); setMessage(""); setError(""); }}>{t("Add a heritage item")}</button>
        {(draft && !draft.id ? [draft] : []).concat(items).map((item) => {
          const open = draft && (draft.id ? draft.id === item.id : item === draft);
          return <button type="button" className={open ? "guide-button active" : "guide-button"} key={item.id || "new-heritage"} onClick={() => { if (open) return; setDraft(item === draft ? item : { ...(items.find((row) => row.id === item.id) || item) }); setMessage(""); setError(""); }}><b>{item.title || t("Add a heritage item")}</b><span>{item.titleZh}</span></button>;
        })}
      </div>
      {draft && <form className="path-editor" onSubmit={save}>
        <div><label>{t("English title")}</label><input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required /></div>
        <div><label>{t("Chinese title")}</label><input value={draft.titleZh} onChange={(event) => setDraft({ ...draft, titleZh: event.target.value })} /></div>
        <div><label>{t("Description")}</label><textarea value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} required /></div>
        <div><label>{t("Chinese description")}</label><textarea value={draft.bodyZh} onChange={(event) => setDraft({ ...draft, bodyZh: event.target.value })} /></div>
        <div className="heritage-upload">
          <label className="media-picker">{t("Photo")}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(event) => { addMedia(event.target.files || []); event.target.value = ""; }} /></label>
          <label className="media-picker">{t("Video")}<input type="file" accept="video/mp4,video/webm" onChange={(event) => { addMedia(event.target.files || []); event.target.value = ""; }} /></label>
        </div>
        {(draft.media || []).length > 0 && <div className="heritage-media-list">{draft.media.map((file) => <figure key={file.url}>{file.kind === "video" ? <video src={file.url} /> : <img src={file.url} alt="" />}<span>{file.name || file.url}</span><button type="button" className="text-button" onClick={() => setDraft({ ...draft, media: draft.media.filter((item) => item.url !== file.url) })}>{t("Remove")}</button></figure>)}</div>}
        <div className="path-editor-actions">
          <button className="button button-primary" disabled={busy} type="submit">{t("Save")}</button>
          {draft.id && <button className="button button-outline" disabled={busy} type="button" onClick={() => setAskDelete(true)}>{t("Delete")}</button>}
        </div>
      </form>}
    </div>
    {askDelete && draft?.id && <ConfirmDialog title={`${t("Delete")} ${draft.title}?`} body={t("This cannot be undone.")} busy={busy} onCancel={() => setAskDelete(false)} onConfirm={remove} />}
  </div>;
}

function Admin({ currentUserId, tab }) {
  const { lang, t } = useLang();
  const [query, setQuery] = useState("");
  const [accounts, setAccounts] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("Malaysia");
  const [membershipTier, setMembershipTier] = useState("free");
  const [role, setRole] = useState("member");
  const [creating, setCreating] = useState(false);
  const [pendingAccount, setPendingAccount] = useState(null);
  const load = async (value = query) => {
    const data = await api(`/api/admin/users?q=${encodeURIComponent(value)}`);
    setAccounts(data.accounts);
    setDrafts(Object.fromEntries(data.accounts.map((account) => [account.id, { membershipTier: account.membershipTier, role: account.role, companyName: account.companyName || "", companyAbout: account.companyAbout || "" }])));
  };
  useEffect(() => {
    load("").catch((err) => setError(err.message));
  }, []);
  const save = async (account) => {
    const draft = drafts[account.id];
    setError("");
    setMessage("");
    setSavingId(account.id);
    try {
      const data = await api(`/api/admin/users/${account.id}`, { method: "PATCH", body: draft });
      setAccounts((rows) => rows.map((row) => row.id === account.id ? { ...row, ...data.user } : row));
      setMessage(`${data.user.fullName} ${t("was updated.")}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };
  const createAccount = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setCreating(true);
    try {
      const data = await api("/api/admin/users", { method: "POST", body: { fullName, email, password, country, membershipTier, role } });
      setFullName("");
      setEmail("");
      setPassword("");
      setMembershipTier("free");
      setRole("member");
      setMessage(`${data.user.fullName} ${t("was created.")}`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };
  const remove = async (account) => {
    setPendingAccount(null);
    setError("");
    setMessage("");
    setSavingId(account.id);
    try {
      await api(`/api/admin/users/${account.id}`, { method: "DELETE" });
      setMessage(`${account.fullName} ${t("was deleted.")}`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };
  return <div className="page-wrap admin-page">
    <div className="page-hero"><div className="section-kicker">{t("ADMIN")}</div><h1>{lang === "zh" ? <>管理<br /><em>账号与课程。</em></> : <>Manage<br /><em>accounts and paths.</em></>}</h1><p>{t("Create an account, set the company shown in the directory, or change a membership. Add, edit, or delete a learning path and its lessons. The heritage page works the same way.")}</p></div>
    {tab === "paths" ? <PathAdmin /> : tab === "heritage" ? <HeritageAdmin /> : <>
    {error && <p className="form-error">{t(error)}</p>}
    {message && <p className="price-note">{message}</p>}
    <form className="admin-create" onSubmit={createAccount}>
      <div><label>{t("Full name")}</label><input value={fullName} onChange={(event) => setFullName(event.target.value)} required /></div>
      <div><label>{t("Email")}</label><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
      <div><label>{t("Password")}</label><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} /></div>
      <div><label>{t("Country")}</label><select value={country} onChange={(event) => setCountry(event.target.value)}>{COUNTRIES.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></div>
      <div><label>{t("Membership")}</label><select value={membershipTier} onChange={(event) => setMembershipTier(event.target.value)}>{Object.entries(TIER_LABEL).map(([tier, label]) => <option key={tier} value={tier}>{t(label)}</option>)}</select></div>
      <div><label>{t("Role")}</label><select value={role} onChange={(event) => setRole(event.target.value)}><option value="member">{t("Member")}</option><option value="admin">{t("Admin")}</option></select></div>
      <button className="button button-primary" disabled={creating} type="submit">{t("Create account")}</button>
    </form>
    <form className="academy-toolbar" onSubmit={(event) => { event.preventDefault(); load().catch((err) => setError(err.message)); }}>
      <div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search by name or email")} /></div>
      <button className="button button-outline button-small" type="submit">{t("Search")}</button>
    </form>
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{t("Name")}</th><th>{t("Company")}</th><th>{t("What the company does")}</th><th>{t("Membership")}</th><th>{t("Role")}</th><th></th></tr></thead><tbody>
      {accounts.map((account) => {
        const draft = drafts[account.id] || account;
        const changed = draft.membershipTier !== account.membershipTier || draft.role !== account.role || draft.companyName !== (account.companyName || "") || draft.companyAbout !== (account.companyAbout || "");
        return <tr key={account.id}>
          <td>{account.fullName}{account.id === currentUserId ? <small> · {t("You")}</small> : ""}<br /><small>{account.email}</small></td>
          <td><input value={draft.companyName || ""} onChange={(event) => setDrafts((current) => ({ ...current, [account.id]: { ...draft, companyName: event.target.value } }))} /></td>
          <td><textarea value={draft.companyAbout || ""} onChange={(event) => setDrafts((current) => ({ ...current, [account.id]: { ...draft, companyAbout: event.target.value } }))} /></td>
          <td><select value={draft.membershipTier} onChange={(event) => setDrafts((current) => ({ ...current, [account.id]: { ...draft, membershipTier: event.target.value } }))}>{Object.entries(TIER_LABEL).map(([tier, label]) => <option key={tier} value={tier}>{t(label)}</option>)}</select></td>
          <td><select value={draft.role} disabled={account.id === currentUserId} onChange={(event) => setDrafts((current) => ({ ...current, [account.id]: { ...draft, role: event.target.value } }))}><option value="member">{t("Member")}</option><option value="admin">{t("Admin")}</option></select></td>
          <td>
            <button className="text-button" disabled={!changed || savingId === account.id} onClick={() => save(account)}>{t("Save")}</button>
            <button className="text-button" disabled={account.id === currentUserId || savingId === account.id} onClick={() => setPendingAccount(account)}>{t("Delete")}</button>
          </td>
        </tr>;
      })}
    </tbody></table></div>
    </>}
    {pendingAccount && <ConfirmDialog title={`${t("Delete")} ${pendingAccount.fullName}?`} body={t("This cannot be undone.")} busy={savingId === pendingAccount.id} onCancel={() => setPendingAccount(null)} onConfirm={() => remove(pendingAccount)} />}
  </div>;
}

function ConfirmDialog({ title, body, busy, onCancel, onConfirm }) {
  const { t } = useLang();
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);
  return <div className="modal-backdrop" onClick={onCancel}><div className="lesson-modal confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(event) => event.stopPropagation()}>
    <h2 id="confirm-title">{title}</h2>
    <p>{body}</p>
    <div className="hero-buttons">
      <button className="button button-outline" type="button" onClick={onCancel}>{t("Cancel")}</button>
      <button className="button button-primary" type="button" disabled={busy} onClick={onConfirm}>{t("Delete")}</button>
    </div>
  </div></div>;
}

function CertificateModal({ certificate, onClose }) {
  const { lang, t, pick } = useLang();
  const [error, setError] = useState("");
  const heading = certificate.certType === "path" ? t("Learning path certificate") : t("Lesson certificate");
  const subject = certificate.certType === "path" ? pick(certificate.pathTitle, certificate.pathTitleZh) : pick(certificate.lessonTitle, certificate.lessonTitleZh);
  return <div className="modal-backdrop" onClick={onClose}><div className="certificate-modal" onClick={(event) => event.stopPropagation()}>
    <button className="modal-close" onClick={onClose}><X /></button>
    <div className="certificate-paper"><div className="certificate-inner">
      <img className="cert-logo" src="/cafen-logo.png" alt="CAFEN logo" />
      <div className="cert-copy">
        <div className="cert-overline">CHINA–ASEAN FEMALE ENTREPRENEURS NETWORK</div>
        <h2>{certificate.certType === "path" ? (lang === "zh" ? <>学习路径<em>证书</em></> : <>Learning Path <em>Certificate</em></>) : (lang === "zh" ? <>课程<em>证书</em></> : <>Lesson <em>Certificate</em></>)}</h2>
        <p className="cert-presented">{t("This is to certify that")}</p>
        <h3>{certificate.holderName}</h3>
        <div className="cert-name-rule"></div>
        <p>{certificate.certType === "path" ? t("has completed the learning path") : t("has completed the lesson")}</p>
        <h4>{subject}</h4>
        {certificate.certType === "lesson" && <p>{pick(certificate.pathTitle, certificate.pathTitleZh)}</p>}
      </div>
      <div className="cert-bottom">
        <div className="cert-sign"><b>{t(certificate.signatory)}</b><small>{formatDate(certificate.issuedAt, lang)}</small></div>
        {certificate.qrDataUrl ? <img className="cert-qr" src={certificate.qrDataUrl} alt="QR code linking to certificate verification" /> : <div className="cert-qr fake-qr"><QrCode size={42} /></div>}
        <div className="cert-mark">
          {(certificate.partners || []).length > 0 && <div className="cert-partner-row"><span className="cert-cocert">{t("Co-certified by")}</span>{certificate.partners.map((partner) => <img className={partner.src.includes("/apr.") ? "cert-partner cert-partner-apr" : "cert-partner"} key={partner.src} src={partner.src} alt={partner.name} />)}</div>}
          <b>{certificate.number}</b>
          <small>{certificate.status === "valid" ? t("Scan the code to verify") : t("Revoked")}</small>
        </div>
      </div>
    </div></div>
    <p className="cert-modal-note">{heading} · {certificate.verifyUrl}</p>
    {error && <p className="form-error">{t(error)}</p>}
    <button className="button button-outline full" onClick={() => downloadCertificate(certificate.number, lang).catch((err) => setError(err.message))}>{t("Download PDF")} <Download size={16} /></button>
  </div></div>;
}

function Contact({ noteSeed = "" }) {
  const { lang, t } = useLang();
  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [country, setCountry] = useState("China");
  const [note, setNote] = useState(noteSeed);
  useEffect(() => { setNote(noteSeed); }, [noteSeed]);
  const [draft, setDraft] = useState("");
  const [mailHref, setMailHref] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyHint, setCopyHint] = useState(false);
  const submit = (event) => {
    event.preventDefault();
    const letter = [`Name: ${name}`, `Organisation: ${organisation}`, `Country: ${country}`, "", note].join("\n");
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("CAFEN")}&body=${encodeURIComponent(letter)}`;
    setDraft(letter);
    setMailHref(href);
    setCopied(false);
    setCopyHint(false);
    window.location.href = href;
  };
  const copyDraft = async () => {
    const field = document.getElementById("contact-draft");
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setCopyHint(false);
    } catch {
      field?.focus();
      field?.select();
      setCopied(false);
      setCopyHint(true);
    }
  };
  return <div className="page-wrap"><form className="settings-form contact-form" onSubmit={submit}>
    <div className="section-kicker">{t("CONTACT CAFEN")}</div>
    <h1>{lang === "zh" ? <>联系<br /><em>CAFEN。</em></> : <>Contact<br /><em>CAFEN.</em></>}</h1>
    <p>{t("Tell us what you need.")} {t("A short note is enough. We read every message.")} {t("Please send this to asiacafen@gmail.com.")}</p>
    <label htmlFor="contact-name">{t("Name")}</label>
    <input id="contact-name" value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" />
    <label htmlFor="contact-org">{t("Organisation")}</label>
    <input id="contact-org" value={organisation} onChange={(event) => setOrganisation(event.target.value)} autoComplete="organization" />
    <label htmlFor="contact-country">{t("Country")}</label>
    <select id="contact-country" value={country} onChange={(event) => setCountry(event.target.value)}>{COUNTRIES.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select>
    <label htmlFor="contact-note">{t("What would you like to know?")}</label>
    <textarea id="contact-note" value={note} onChange={(event) => setNote(event.target.value)} required rows={5} />
    <button className="button button-primary" type="submit">{t("Send message")}</button>
    {draft && <div className="contact-ready" role="status">
      <p>{t("Sending opens your email app, addressed to asiacafen@gmail.com.")}</p>
      <a id="contact-send" className="button button-primary" href={mailHref}>{t("Send message")}</a>
      <textarea id="contact-draft" readOnly value={draft} rows={8} aria-label={t("Message to copy")} />
      <button type="button" className="button button-outline" onClick={copyDraft}>{copied ? t("Copied") : t("Copy message")}</button>
      {copyHint && <p className="price-note">{t("Select the message above and copy it.")}</p>}
    </div>}
  </form></div>;
}

function Footer({ go }) {
  const { t } = useLang();
  return <footer className="footer"><div className="footer-main"><div className="footer-brand"><img src="/cafen-logo.png" alt="CAFEN logo" /><div><b>CAFEN</b><small>CHINA–ASEAN FEMALE ENTREPRENEURS NETWORK</small></div></div><p>{t("Empowering women. Connecting markets. Building the future.")}</p><div className="footer-links"><button onClick={() => go("about")}>{t("About")}</button><button onClick={() => go("heritage")}>{t("Heritage")}</button><button onClick={() => go("academy")}>{t("Academy")}</button><button onClick={() => go("guidance")}>{t("Guidance")}</button><button onClick={() => go("community")}>{t("Community")}</button><button onClick={() => go("contact")}>{t("Contact")}</button><button onClick={() => go("verify")}>{t("Verify certificate")}</button><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></div></div><div className="footer-bottom"><span>© 2026 CAFEN</span><span>LEARN · CONNECT · GROW</span></div></footer>;
}

createRoot(document.getElementById("root")).render(<LanguageProvider><App /></LanguageProvider>);
