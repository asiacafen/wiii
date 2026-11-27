import React, { useEffect, useMemo, useRef, useState } from "react";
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
const initialCertificate = new URLSearchParams(window.location.search).get("certificate") || "";
const initialPath = window.location.pathname.replace(/\/+$/, "") || "/";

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
function money(cents, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format((cents || 0) / 100);
}

function App() {
  const { t } = useLang();
  const [page, setPage] = useState(initialCertificate ? "verify" : initialPath === "/admin" ? "admin" : "home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paths, setPaths] = useState([]);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [version, setVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [activePathId, setActivePathId] = useState(null);
  const [certificate, setCertificate] = useState(null);
  const [checkout, setCheckout] = useState(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [verifySeed, setVerifySeed] = useState(initialCertificate);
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
    const onPop = () => {
      const path = window.location.pathname.replace(/\/+$/, "") || "/";
      setPage(path === "/admin" ? "admin" : new URLSearchParams(window.location.search).get("certificate") ? "verify" : "home");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!user && (page === "dashboard" || page === "admin" || page === "settings")) setPage("auth");
  }, [ready, user, page]);

  const filteredPaths = useMemo(() => paths.filter((path) => (
    `${path.title} ${path.titleZh} ${path.category}`.toLowerCase().includes(search.toLowerCase())
  )), [paths, search]);

  const go = (next) => {
    if (next !== "auth") setPendingPlan(null);
    setPage(next);
    setMobileOpen(false);
    const url = new URL(window.location.href);
    if (next !== "verify") url.searchParams.delete("certificate");
    const search = url.searchParams.toString();
    window.history.pushState({}, "", `${next === "admin" ? "/admin" : "/"}${search ? `?${search}` : ""}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openPath = (path) => {
    setActivePathId(path.id);
    go("path");
  };

  const askAuth = () => {
    go("auth");
  };

  const startCheckout = async (planCode, pathId = null) => {
    setCheckoutError("");
    if (!user) {
      setPendingPlan({ planCode, pathId });
      askAuth("login");
      return;
    }
    const data = await api("/api/checkout", { method: "POST", body: { planCode, pathId } });
    setCheckout(data.payment);
  };

  const afterAuth = async () => {
    const nextUser = await refresh();
    if (pendingPlan) {
      const data = await api("/api/checkout", { method: "POST", body: pendingPlan });
      setPendingPlan(null);
      setCheckout(data.payment);
      go("membership");
      return nextUser;
    }
    if (window.location.pathname.replace(/\/+$/, "") === "/admin") {
      setPage("admin");
      return nextUser;
    }
    go("dashboard");
    return nextUser;
  };

  const confirmPayment = async () => {
    setCheckoutBusy(true);
    setCheckoutError("");
    try {
      const data = await api(`/api/checkout/${checkout.id}/confirm`, { method: "POST", body: {} });
      setUser(data.user);
      setCheckout(null);
      await refresh();
    } catch (error) {
      setCheckoutError(error.message);
    } finally {
      setCheckoutBusy(false);
    }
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
      <header className="topbar">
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
          <button className="button button-primary button-small" onClick={() => go("membership")}>{user ? t("Membership") : t("Become a member")} <ArrowUpRight size={15} /></button>
          {user ? <button className={page === "dashboard" ? "nav-link active" : "nav-link"} onClick={() => go("dashboard")}>{user.fullName.split(" ")[0]}</button> : <button className={page === "auth" ? "nav-link active" : "nav-link"} onClick={() => askAuth("login")}>{t("Log in")}</button>}
          <div className="menu-wrap">
            <button className="menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={t("Menu")}>{mobileOpen ? <X /> : <Menu />}</button>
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
                <button onClick={() => go("membership")}>{user ? t("Membership") : t("Become a member")}</button>
                {user ? <button className={page === "dashboard" ? "active" : ""} onClick={() => go("dashboard")}>{user.fullName.split(" ")[0]}</button> : <button className={page === "auth" ? "active" : ""} onClick={() => askAuth("login")}>{t("Log in")}</button>}
              </div>
              <LanguageSwitch />
              {user && <button className={page === "settings" ? "active" : ""} onClick={() => go("settings")}>{t("Settings")}</button>}
              {user && <button onClick={logout}>{t("Log out")}</button>}
            </div>}
          </div>
        </div>
      </header>

      <main>
        {loadError && <p className="price-note" style={{ padding: "24px 9% 0" }}>{t(loadError)} {t("Run npm run dev in the project folder, then refresh.")}</p>}
        {!ready && <p className="loading-note">{t("Opening CAFEN…")}</p>}
        {page === "home" && <Home go={go} openPath={openPath} paths={paths} />}
        {page === "academy" && <Academy search={search} setSearch={setSearch} paths={filteredPaths} openPath={openPath} go={go} />}
        {page === "path" && <PathPage pathId={activePathId} version={version} go={go} onChange={refresh} onCheckout={startCheckout} onCertificate={openCertificate} />}
        {page === "dashboard" && user && <Dashboard user={user} paths={paths} openPath={openPath} onCertificate={openCertificate} />}
        {page === "settings" && user && <Settings user={user} onSaved={setUser} />}
        {page === "about" && <About />}
        {page === "heritage" && <Heritage go={go} />}
        {page === "guidance" && <Guidance />}
        {page === "community" && <Community user={user} askAuth={askAuth} />}
        {page === "membership" && <Membership user={user} />}
        {page === "verify" && <Verify seed={verifySeed} />}
        {page === "auth" && <Auth onSuccess={afterAuth} />}
        {page === "admin" && user?.role === "admin" && <Admin currentUserId={user.id} tab={adminTab} />}
        {page === "admin" && user && user.role !== "admin" && <div className="page-wrap"><div className="page-hero"><div className="section-kicker">{t("ADMIN")}</div><h1>{t("This account cannot manage accounts.")}</h1></div></div>}
      </main>
      <Footer go={(next) => { if (next === "verify") setVerifySeed(""); go(next); }} />
      {certificate && <CertificateModal certificate={certificate} onClose={() => setCertificate(null)} />}
      {checkout && <CheckoutModal payment={checkout} busy={checkoutBusy} error={checkoutError} onClose={() => setCheckout(null)} onConfirm={confirmPayment} />}
    </div>
  );
}

function Home({ go, openPath, paths }) {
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
          <button className="button button-primary" onClick={() => go("academy")}>{t("Explore learning paths")} <ArrowRight size={17} /></button>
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
      <div><div className="section-kicker light">{t("OUR SHARED MISSION")}</div><h2>{t("At CAFEN, we turn bold ambition into unstoppable capability.")}</h2><p>{t("By connecting women across China and ASEAN with AI driven business skills, vocational training, and a sisterhood of driven leaders, we help every woman claim her voice, her career, and her financial freedom.")}</p></div>
      <button className="button button-light" onClick={() => go("community")}>{t("Join our network")} <ArrowRight size={16} /></button>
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
      <div className="path-grid">{paths.slice(0, 3).map((path) => <PathCard key={path.id} path={path} progress={path.completedCount} onClick={() => openPath(path)} />)}</div>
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
    {loaded && !error && items.length === 0 && <p className="loading-note">{t("Nothing here yet.")}</p>}
    <div className="craft-grid">{items.map((item) => <article className="craft-card" key={item.id}>
      {(item.media || []).length > 0 && <div className="craft-media">{item.media.map((file) => file.kind === "video" ? <video key={file.url} src={file.url} controls playsInline /> : <img key={file.url} src={file.url} alt="" />)}</div>}
      <h3>{pick(item.title, item.titleZh)}</h3><p>{pick(item.body, item.bodyZh)}</p><button className="inline-link" onClick={() => go("community")}>{t("See upcoming sessions")} <ArrowUpRight size={16} /></button>
    </article>)}</div>
  </div>;
}

function PathCard({ path, onClick, progress = 0 }) {
  const { lang, t, pick } = useLang();
  const Icon = path.icon;
  const total = path.lessonCount || 0;
  return <article className="path-card">
    <div className="card-top"><span className={`path-icon ${path.color}`}><Icon size={20} /></span><span className="card-number">{path.number}</span></div>
    <div className="card-category">{t(path.category)} <span>·</span> {t(path.level)}</div>
    <h3>{pick(path.title, path.titleZh)}</h3>
    <p>{pick(path.description, path.descriptionZh)}</p>
    <div className="card-meta"><span><BookOpen size={14} /> {total} {t("lessons")}</span><span><Clock3 size={14} /> {hours(path.duration, lang)}</span></div>
    <div className="card-progress"><div><span>{t("YOUR PROGRESS")}</span><b>{progress}/{total}</b></div><div className="progress-track"><i style={{ width: `${total ? (progress / total) * 100 : 0}%` }}></i></div></div>
    <button className="card-link" onClick={onClick}>{t("Explore path")} <ArrowRight size={16} /></button>
  </article>;
}

function Academy({ search, setSearch, paths, openPath, go }) {
  const { lang, t } = useLang();
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("LEARN WITH CAFEN")}</div><h1>{lang === "zh" ? <>把远大的愿望变成<br /><em>切实的能力。</em></> : <>Turn bold ambition into<br /><em>unstoppable capability.</em></>}</h1><p>{t("Explore structured learning paths designed to bridge practical industry skills, digital innovation, and timeless cultural craft. Complete guided lessons, earn verifiable credentials, and track every milestone directly on your member account.")}</p></div>
    <div className="academy-toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("Search learning paths...")} /></div><span>{paths.length} {t("learning paths")}</span></div>
    <div className="path-grid academy-grid">{paths.map((path) => <PathCard key={path.id} path={path} progress={path.completedCount} onClick={() => openPath(path)} />)}</div>
    <div className="resource-panel"><div><div className="section-kicker">{t("Guidance")}</div><h2>{lang === "zh" ? <>课程之外的<br /><em>实用指南。</em></> : <>Guides for the work<br /><em>around the lessons.</em></>}</h2></div><button className="button button-primary" onClick={() => go("guidance")}>{t("Open the guidance library")} <ArrowRight size={16} /></button></div>
  </div>;
}

function PathPage({ pathId, version, go, onChange, onCheckout, onCertificate }) {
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
        {active && <LessonReader key={active.id} lesson={active} path={path} burst={burstId === active.id} onComplete={(answers) => completeLesson(active, answers)} onCertificate={onCertificate} onNext={nextLesson ? () => setActiveId(nextLesson.id) : null} />}
      </div>
      <aside className="certificate-side">
        <div className="certificate-mini"><div className="cert-mini-seal"><Award size={25} /></div><small>{path.certificate ? t("LEARNING PATH CERTIFICATE") : t("CAFEN ACADEMY")}</small><h3>{lang === "zh" ? (path.certificate ? <>证书<br /><em>已签发</em></> : <>结业<br /><em>证书</em></>) : (path.certificate ? <>Certificate<br /><em>issued</em></> : <>Certificate of<br /><em>Completion</em></>)}</h3><div className="cert-rule"></div><p>{path.certificate ? path.certificate.number : t("One active path certificate. Asking again returns the same number.")}</p></div>
        <h3>{path.canCertify ? t("Earn your path certificate") : t("Certificate access")}</h3>
        <p>{path.canCertify ? t("Finish every lesson, including the assessment. The certificate records your name, this path, the date and a unique number.") : t("Premium membership, or buying this path, includes its lesson and path certificates.")}</p>
        {actionError && <p className="form-error">{t(actionError)}</p>}
        <div className="stack-buttons">
          {!path.access && <button className="button button-primary full" onClick={() => onCheckout("path", path.id).catch((err) => setActionError(err.message))}>{t("Buy this path")} <ArrowRight size={16} /></button>}
          {!path.canCertify && <p className="price-note">{t("Membership is set by an administrator.")}</p>}
          {path.access && !path.canCertify && <button className="button button-outline full" onClick={() => onCheckout("path", path.id).catch((err) => setActionError(err.message))}>{t("Add certificates for this path")}</button>}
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

function LessonReader({ lesson, path, burst, onComplete, onCertificate, onNext }) {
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
    {locked ? <p className="price-note">{t("Membership is set by an administrator.")}</p> : <>
      <LessonBody value={pick(lesson.body, lesson.bodyZh)} />
      {(lesson.media || []).filter((item) => !String(pick(lesson.body, lesson.bodyZh) || "").includes(item.url)).map((item) => <div className="lesson-media" key={item.url}>{item.kind === "video"
        ? <video src={item.url} controls playsInline />
        : <img src={item.url} alt={item.name || ""} />}</div>)}
      {lesson.quiz && <div style={{ marginTop: 18 }}>
        {lesson.quiz.map((question) => <fieldset key={question.id} style={{ border: 0, padding: 0, margin: "0 0 14px" }}>
          <legend style={{ fontSize: 13, color: "#102544", marginBottom: 8 }}>{pick(question.prompt, question.promptZh)}</legend>
          {(pick(question.choices, question.choicesZh) || []).map((choice, index) => <button type="button" key={`${question.id}-${index}`} className={answers[question.id] === index ? "quiz-option selected" : "quiz-option"} onClick={() => setAnswers((current) => ({ ...current, [question.id]: index }))}>{choice}</button>)}
        </fieldset>)}
      </div>}
    </>}
    {result && !result.passed && <p className="form-error">{t("Score failed", { score: result.score, correct: result.correct, total: result.total })}</p>}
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
      <div><div className="section-kicker">{t("MEMBER SPACE")}</div><h1>{lang === "zh" ? <>欢迎回来，<br /><em>{user.fullName.split(" ")[0]}。</em></> : <>Welcome back,<br /><em>{user.fullName.split(" ")[0]}.</em></>}</h1><p>{t(TIER_LABEL[user.membershipTier])}. {t("Your lessons and certificates are stored on this account.")}</p></div>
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
        <div className="dashboard-paths">{paths.map((path) => <div className="dashboard-path" key={path.id}><span className={`path-icon ${path.color}`}><path.icon size={18} /></span><div className="dash-path-copy"><b>{pick(path.title, path.titleZh)}</b><small>{path.completedCount} {t("of")} {path.lessonCount} {t("lessons")} · {path.access ? t("open") : t("locked")}</small><div className="progress-track"><i style={{ width: `${path.lessonCount ? (path.completedCount / path.lessonCount) * 100 : 0}%` }} /></div></div><button className="icon-button" onClick={() => openPath(path)} aria-label={t("Explore path")}><ArrowUpRight size={17} /></button></div>)}</div>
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
  const { lang, t } = useLang();
  return <div className="page-wrap"><div className="page-hero"><div className="section-kicker">{t("ABOUT CAFEN")}</div><h1>{lang === "zh" ? <>一起更强。<br /><em>一起更远。</em></> : <>Stronger together.<br /><em>Further together.</em></>}</h1><p>{t("CAFEN (China–ASEAN Female Entrepreneurs Network) unites education and industry across borders, equipping women with practical skills, trusted mentorship, verifiable certification, and real enterprise opportunities.")}</p></div>
    <div className="about-story"><div className="about-logo"><img src="/cafen-logo.png" alt="CAFEN emblem" /></div><div><div className="section-kicker">{t("OUR STORY")}</div><h2>{lang === "zh" ? <>创办背后的<em>故事</em></> : <>Story behind the creation</>}</h2><p>{t("Across Asia, many talented women carry quiet pressures behind closed doors, holding back their ambitions for fear of judgment or lack of support. CAFEN was created to change that reality by proving that knowledge should do more than build businesses. CAFEN will honor their dignity and give every woman a confident voice.")}</p><p>{t("At CAFEN, we turn care into real capability. By connecting women across China and ASEAN with practical AI and vocational skills, trusted mentorship, and true financial freedom, we build a safe and respectful sisterhood where no woman ever has to walk her journey alone.")}</p></div></div>
    <div className="values-grid">{[[Target, "Our mission", "Make practical learning and business knowledge more accessible."], [Globe2, "Our reach", "Encourage exchange across China and ASEAN."], [HeartHandshake, "Our belief", "Progress grows when women learn, collaborate and support one another."]].map(([Icon, title, copy]) => <div className="value-card" key={title}><Icon /><h3>{t(title)}</h3><p>{t(copy)}</p></div>)}</div></div>;
}

function Guidance() {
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
    <div className="page-hero"><div className="section-kicker">{t("Guidance")}</div><h1>{lang === "zh" ? <>这周就能<br /><em>用上的建议。</em></> : <>Advice you can<br /><em>use this week.</em></>}</h1><p>{t("Short guides for learning, responsible AI, business readiness and one China–ASEAN market conversation. Basic membership and above opens the full text.")}</p></div>
    {error && <p className="form-error">{t(error)}</p>}
    <div className="guide-layout">
      <div>{guides.map((guide) => <button className={guide.id === activeId ? "guide-button active" : "guide-button"} key={guide.id} onClick={() => setActiveId(guide.id)}><small>{t(guide.tag)}</small><b>{pick(guide.title, guide.titleZh)}</b></button>)}</div>
      {active && <article className="guide-reader"><div className="section-kicker">{t(active.tag)}</div><h2>{pick(active.title, active.titleZh)}</h2>{active.locked ? <><p>{pick(active.summary, active.summaryZh)}</p><p>{t("Membership is set by an administrator.")}</p></> : pick(active.body, active.bodyZh).split("\n\n").map((paragraph) => <p key={paragraph.slice(0, 24)}>{paragraph}</p>)}</article>}
    </div>
  </div>;
}

function Community({ user, askAuth }) {
  const { lang, t, pick } = useLang();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/community").then(setData).catch((err) => setError(err.message));
  }, [user?.id]);
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("COMMUNITY & CONNECTION")}</div><h1>{lang === "zh" ? <>更好的连接。<br /><em>更大的可能。</em></> : <>Better connections.<br /><em>Bigger possibilities.</em></>}</h1><p>{t("Premium gatherings are marked on the calendar. The directory lists each company and what it does.")}</p></div>
    <div className="community-grid">
      <div className="community-feature"><Users size={28} /><div className="section-kicker light">{t("A NETWORK THAT CONNECTS")}</div><h2>{lang === "zh" ? <>想法在共同成长中<br />生长。</> : <>Ideas grow when<br />we grow together.</>}</h2><p>{t("Each listing names a company, then says what that company does.")}</p>{!user && <button className="button button-light" onClick={() => askAuth("login")}>{t("Log in")} <ArrowRight size={16} /></button>}</div>
      <div className="community-side">{(data?.events || []).map((event) => <div className="event-row" key={event.id}><b>{pick(event.title, event.titleZh)}</b><span>{formatDate(event.date, lang)} · {pick(event.location, event.locationZh)}</span>{event.locked ? <p>{t("Premium members can read the details.")}</p> : <p>{pick(event.summary, event.summaryZh)}</p>}</div>)}</div>
    </div>
    <div className="member-board">
      <div className="section-kicker">{t("MEMBER DIRECTORY")}</div>
      {error && <p className="form-error">{t(error)}</p>}
      {!user && <p className="price-note">{t("Log in to see members.")}</p>}
      {user && !(data?.members || []).length && <p className="price-note">{t("Companies appear here after an admin adds them.")}</p>}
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
    <label>{t("Full name")}</label>
    <input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" />
    <label>{t("Email")}</label>
    <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
    <label>{t("Country")}</label>
    <select value={country} onChange={(event) => setCountry(event.target.value)}>{COUNTRIES.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select>
    <label>{t("Current password")}</label>
    <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" />
    <label>{t("New password")}</label>
    <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" />
    {error && <p className="form-error">{t(error)}</p>}
    {message && <p className="price-note">{message}</p>}
    <button className="button button-primary" disabled={busy} type="submit">{t("Save")}</button>
  </form></div>;
}

function Membership({ user }) {
  const { lang, t, pick } = useLang();
  const [plans, setPlans] = useState([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/plans").then((data) => { setPlans(data.plans); setNote(data.priceNote); }).catch((err) => setError(err.message));
  }, []);
  const memberships = plans.filter((plan) => plan.code !== "path");
  return <div className="page-wrap">
    <div className="page-hero centered-hero"><div className="section-kicker">{t("BECOME PART OF CAFEN")}</div><h1>{lang === "zh" ? <>投资你的成长。<br /><em>拓展你的视野。</em></> : <>Invest in your growth.<br /><em>Expand your horizons.</em></>}</h1><p>{t("Basic opens the first path and the guides. Professional opens every path. Premium adds certificates and premium gatherings. A single path can also be bought on its own page.")}</p><p className="price-note">{t(note)}</p></div>
    {error && <p className="form-error">{t(error)}</p>}
    {user && <p className="price-note" style={{ textAlign: "center" }}>{lang === "zh" ? `${t("You are on")} ${t(TIER_LABEL[user.membershipTier])}。` : `${t("You are on")} ${t(TIER_LABEL[user.membershipTier])}.`}</p>}
    <div className="plan-grid">{memberships.map((plan) => {
      const features = lang === "zh" && plan.featuresZh ? plan.featuresZh : plan.features;
      return <article className={plan.code === "premium" ? "plan-card featured" : "plan-card"} key={plan.code}>
        <div className="section-kicker">{plan.code === "premium" ? t("RECOMMENDED") : t("Membership")}</div>
        <h2 style={{ fontSize: 32 }}>{pick(plan.name, plan.nameZh)}</h2>
        <div className="plan-price">{money(plan.priceCents, plan.currency)} <span>{t("sample")}</span></div>
        <p>{pick(plan.description, plan.descriptionZh)}</p>
        <ul>{features.map((feature) => <li key={feature}><CheckCircle2 size={15} /> {feature}</li>)}</ul>
      </article>;
    })}</div>
    <div className="membership-contact">
      <div className="section-kicker">{t("CONTACT")}</div>
      <h2>{t("Ask about a package")}</h2>
      <p>{t("These packages are an outline. Contact CAFEN to join. An administrator opens the account and sets the membership.")}</p>
      <a className="button button-primary" href="mailto:hello@cafen.asia">hello@cafen.asia</a>
    </div>
  </div>;
}

function Verify({ seed }) {
  const { lang, t, pick } = useLang();
  const [number, setNumber] = useState(seed || "");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const check = async (value) => {
    const clean = value.trim();
    if (!clean) return;
    setError("");
    try {
      const data = await api(`/api/verify/${encodeURIComponent(clean)}`);
      setResult(data);
      const url = new URL(window.location.href);
      url.searchParams.set("certificate", clean);
      window.history.replaceState({}, "", `${url.pathname}?${url.searchParams.toString()}`);
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => { if (seed) check(seed); }, [seed]);
  return <div className="page-wrap verify-wrap"><div className="verify-card">
    <span className="verify-icon"><ShieldCheck size={28} /></span>
    <div className="section-kicker">{t("CERTIFICATE AUTHENTICITY")}</div>
    <h1>{lang === "zh" ? <>核验一张<br /><em>CAFEN 证书。</em></> : <>Verify a<br /><em>CAFEN certificate.</em></>}</h1>
    <p>{t("Enter the number printed on the certificate, or open the link in its QR code. Revoked certificates stay on record and do not verify as valid.")}</p>
    <form onSubmit={(event) => { event.preventDefault(); check(number); }}>
      <label>{t("Certificate number")}</label>
      <input value={number} onChange={(event) => setNumber(event.target.value)} placeholder="e.g. CAFEN-2026-AI-000001" />
      <button className="button button-primary full" type="submit">{t("Verify certificate")} <ArrowRight size={16} /></button>
    </form>
    {error && <p className="form-error">{t(error)}</p>}
    {result && <div className={`verify-result ${result.status}`}><CircleHelp size={17} /><span><b>{result.status === "valid" ? t("Valid certificate") : result.status === "revoked" ? t("Revoked — not valid") : t("No certificate with that number")}</b>{result.holderName && <>{result.holderName}<br />{result.certType === "lesson" ? `${t("Lesson certificate")} · ${pick(result.lessonTitle, result.lessonTitleZh)}` : `${t("Learning path certificate")} · ${pick(result.pathTitle, result.pathTitleZh)}`}<br />{formatDate(result.issuedAt, lang)} · {result.number}</>}</span></div>}
  </div></div>;
}

function Auth({ onSuccess }) {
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
    <label>{t("Email")}</label>
    <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
    <label>{t("Password")}</label>
    <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
    {error && <p className="form-error">{t(error)}</p>}
    <button className="button button-primary full" disabled={busy} type="submit">{t("Log in")} <ArrowRight size={16} /></button>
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
    if (!draft?.id || !window.confirm(`${t("Delete")} ${draft.title}?`)) return;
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
          {draft.id && <button className="button button-outline" disabled={busy} type="button" onClick={remove}>{t("Delete path")}</button>}
        </div>
      </form>}
    </div>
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
    if (!draft?.id || !window.confirm(`${t("Delete")} ${draft.title}?`)) return;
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
          {draft.id && <button className="button button-outline" disabled={busy} type="button" onClick={remove}>{t("Delete")}</button>}
        </div>
      </form>}
    </div>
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
    if (!window.confirm(`${t("Delete")} ${account.fullName}?`)) return;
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
            <button className="text-button" disabled={account.id === currentUserId || savingId === account.id} onClick={() => remove(account)}>{t("Delete")}</button>
          </td>
        </tr>;
      })}
    </tbody></table></div>
    </>}
  </div>;
}

function CheckoutModal({ payment, busy, error, onClose, onConfirm }) {
  const { t, pick } = useLang();
  return <div className="modal-backdrop" onClick={onClose}><div className="lesson-modal" onClick={(event) => event.stopPropagation()}>
    <button className="modal-close" onClick={onClose}><X /></button>
    <div className="section-kicker">{t("SANDBOX PAYMENT")}</div>
    <h2>{pick(payment.planName, payment.planNameZh)}</h2>
    <p>{t("Order")} {payment.id} · {money(payment.amountCents, payment.currency)}. {t("Confirming records a paid order and opens the access it includes. No card number is taken, and no bank is charged. This is the local sandbox gateway, for sample prices only.")}</p>
    {error && <p className="form-error">{t(error)}</p>}
    <button className="button button-primary full" disabled={busy} onClick={onConfirm}>{t("Confirm order")} <Check size={16} /></button>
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

function Footer({ go }) {
  const { t } = useLang();
  return <footer className="footer"><div className="footer-main"><div className="footer-brand"><img src="/cafen-logo.png" alt="CAFEN logo" /><div><b>CAFEN</b><small>CHINA–ASEAN FEMALE ENTREPRENEURS NETWORK</small></div></div><p>{t("Empowering women. Connecting markets. Building the future.")}</p><div className="footer-links"><button onClick={() => go("about")}>{t("About")}</button><button onClick={() => go("heritage")}>{t("Heritage")}</button><button onClick={() => go("academy")}>{t("Academy")}</button><button onClick={() => go("guidance")}>{t("Guidance")}</button><button onClick={() => go("community")}>{t("Community")}</button><button onClick={() => go("verify")}>{t("Verify certificate")}</button></div></div><div className="footer-bottom"><span>© 2026 CAFEN</span><span>LEARN · CONNECT · GROW</span></div></footer>;
}

createRoot(document.getElementById("root")).render(<LanguageProvider><App /></LanguageProvider>);
