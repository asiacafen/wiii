import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LanguageProvider, LanguageSwitch, useLang } from "./i18n.jsx";
import { createRoot } from "react-dom/client";
import {
  ArrowRight, ArrowUpRight, Award, BookOpen, BriefcaseBusiness, Check,
  CheckCircle2, ChevronRight, CircleHelp, Clock3, Compass, Download, Globe2,
  Eye, EyeOff, GraduationCap, HeartHandshake, LockKeyhole, Menu, Play, QrCode, Search, StickyNote,
  ShieldCheck, Sparkles, Target, Users, Video, X, ChartNoAxesCombined
} from "lucide-react";
import { api, downloadCertificate } from "./api.js";
import { readDocx } from "./docx.js";
import { lessonIsHtml, sanitizeLessonHtml, sanitizePastedHtml } from "./html.js";
import "./styles.css";

const ICONS = { sparkles: Sparkles, chart: ChartNoAxesCombined, target: Target, globe: Globe2, video: Video };
const COUNTRIES = ["China", "Brunei", "Cambodia", "Indonesia", "Laos", "Malaysia", "Myanmar", "Philippines", "Singapore", "Thailand", "Vietnam", "Other"];
const CONTACT_EMAIL = "dannyngtw@gmail.com";
const JOIN_CLOSES_AT = "2026-12-30T23:59:00+08:00";
const PARTNERS = [
  { name: "Guangdong Women Polytechnic", nameZh: "广东女子职业技术学院", src: "/partners/gdwp.png" },
  { name: "APR Electronic Services Sdn Bhd", src: "/partners/apr.jpg" },
  { name: "Lingnan Artisan Polytechnic", nameZh: "岭南工匠学院", src: "/partners/lingnan-seal.png" },
  { name: "Branding Association of Malaysia", nameZh: "马来西亚品牌协会", src: "/partners/bam.jpg" },
  { name: "International Women's Federation of Commerce and Industry", nameZh: "国际妇女商业与工业联合会", src: "/partners/iwfci.png" },
  { name: "Association of Corporate Sustainability and Upcycling Network", nameZh: "企业可持续与升级再造网络协会", src: "/partners/csun.png?v=1" },
  { name: "TAR UMT SME Centre", src: "/partners/sme-centre.png" },
  { name: "New Era University College", nameZh: "新纪元大学学院", src: "/partners/new-era.jpg" },
  { name: "E3 Malaysia", src: "/partners/e3.png?v=1" }
];
const PARTNER_CHAPTERS = [
  {
    id: "apr",
    title: "APR Electronic Services Sdn Bhd",
    src: "/partners/apr.jpg",
    paragraphs: [
      ["Don't just learn about digital transformation. Equip your business for it.", "不要只是了解数字化转型。要让你的生意真正用得上。"],
      ["Every day, competitors are automating, digitising, and reaching customers you haven't met yet. The businesses that win are not the ones that wait to feel ready. They are the ones that act while the opportunity is open.", "每一天，竞争对手都在自动化、数字化，并接触到你还没见过的客户。赢的不是那些等到自己觉得准备好的人。赢的是那些在机会还开着的时候就行动的人。"],
      ["Through our collaboration with APR Electronic Services Sdn Bhd, CAFEN gives Malaysian women entrepreneurs a real competitive edge. This partnership is built around practical, hands-on workshops and international trips, including our programme in Guangzhou, where you will see digital transformation at work and leave with solutions you can apply to your own business.", "通过与 APR Electronic Services Sdn Bhd 的合作，CAFEN 让马来西亚女性创业者拿到真正的竞争优势。这项合作围绕实操工作坊和国际行程展开，包括我们在广州的项目。你将看见数字化转型如何运作，并带走可以立刻用在自己生意上的办法。"],
      ["As a CAFEN member, you unlock an exclusive 20% discount on high-impact workshops and international trips. That means you can upgrade your digital infrastructure and sharpen your skills while keeping costs under control. Every ringgit saved on training is a ringgit you can reinvest in growth.", "成为 CAFEN 会员，即可解锁高影响力工作坊和国际行程的专属八折。你可以升级数字基础设施、磨练技能，同时把成本控住。培训上省下的每一令吉，都可以再投回增长。"],
      ["This is your chance to implement industry-ready solutions, expand your global reach, and do it all with significant savings. CAFEN members are already using their 20% discount to upgrade their digital infrastructure and skills, while those outside the network pay full price for the same workshops and trips. Every programme you attend without membership is a saving you cannot claim back.", "这是你落地行业级方案、把生意做到更远的机会，而且能省下一大笔。CAFEN 会员已经在用这八折升级数字基础设施和技能，网络之外的人参加同样的工作坊和行程则要付全价。每一次不以会员身份参加项目，都是一笔无法追回的节省。"],
      ["The tools are ready. The discount is waiting. The only missing piece is you.", "工具已经备好。折扣正在等你。缺的只有你。"]
    ]
  },
  {
    id: "sustainability",
    title: "Association of Corporate Sustainability and Upcycling Network",
    titleZh: "企业可持续与升级再造网络协会",
    src: "/partners/csun.png?v=1",
    paragraphs: [
      ["Build a future-ready, eco-conscious business without stretching your budget.", "建立一家面向未来、有生态意识的企业，而不必把预算拉满。"],
      ["Customers, partners, and markets are changing. More and more consumers choose brands that respect people and the planet, and businesses that adapt early are the ones that earn their loyalty. Sustainability is no longer a \"nice to have.\" It is a growth strategy.", "客户、伙伴和市场都在变。越来越多的消费者选择尊重人和地球的品牌，早点适应的企业才会赢得他们的忠诚。可持续不再是「有了更好」。它是增长策略。"],
      ["Through our partnership with the Association of Corporate Sustainability and Upcycling Network, CAFEN members enjoy an exclusive 20% discount on all future workshops and retreats. You will gain practical skills to reduce waste, upcycle resources, and open the door to the fast-growing eco-conscious market.", "通过与企业可持续与升级再造网络协会的合作，CAFEN 会员可享未来所有工作坊和退修营的专属八折。你将学到减少浪费、把资源升级再造的实操技能，并打开快速增长的生态消费市场。"],
      ["You do not have to choose between doing good and doing well. Sustainable growth is smart, it is profitable, and with CAFEN membership, it is affordable. While other businesses wait, CAFEN members are already learning to cut waste, upcycle resources, and win over eco-conscious customers, at 20% less. The longer you wait, the more future workshops and retreats you will pay full price for.", "你不必在做好事和把生意做好之间二选一。可持续的增长是聪明的，也是能赚钱的；有了 CAFEN 会员，它也负担得起。别人还在等的时候，CAFEN 会员已经在以八折学习减少浪费、升级再造资源，并赢得有生态意识的客户。你等得越久，以后就要为越多的工作坊和退修营付全价。"],
      ["Lead the change your industry is moving toward. Start with a membership that pays you back.", "去引领你的行业正在走向的变化。从一份会回馈你的会员身份开始。"]
    ]
  },
  {
    id: "e3",
    title: "E3 Malaysia (Entrepreneurs Empowering Entrepreneurs)",
    titleZh: "E3 Malaysia（创业者成就创业者）",
    src: "/partners/e3.png?v=1",
    paragraphs: [
      ["Accelerate your growth with premium mentorship at a price that delivers real value.", "用真正有价值的价格，以高阶指导加快你的成长。"],
      ["Scaling a business across Asia is difficult to do alone. The right guidance at the right moment can save you years of trial and error, and it can turn a promising idea into a thriving enterprise.", "要把生意做到亚洲各地，一个人很难。在对的时刻得到对的指引，可以省下多年的试错，也可以把一个有希望的想法变成一家兴旺的企业。"],
      ["CAFEN partners with E3 Malaysia to give you the toolkit you need to scale. This partnership offers hands-on mentorship and market access for startups and SMEs, supported by expert guidance and business health checks that show you where your business stands and where it can go next.", "CAFEN 与 E3 Malaysia 合作，给你扩大规模所需要的一套方法。这项合作为初创企业和中小企业提供实操指导和市场通道，并有专家指引和企业体检，让你看清生意现在站在哪里、下一步可以去哪里。"],
      ["When you join CAFEN, you secure an exclusive 20% discount on high-impact workshops, international delegations, and trips. You get affordable access to the mentors, training, and market connections that can propel your enterprise further and faster, at a fraction of the cost.", "加入 CAFEN，即可锁定高影响力工作坊、国际代表团和行程的专属八折。你能以低得多的成本，接触到导师、培训和市场关系，让企业走得更远、更快。"],
      ["Other founders in the network are already receiving mentorship, business health checks, and market access at 20% less. Every workshop or trip you book without membership is a chance to learn faster that you either pay more for or miss entirely.", "网络里的其他创始人已经在以八折获得指导、企业体检和市场通道。每一次不以会员身份报名的工作坊或行程，都是一次要么多付钱、要么完全错过的更快学习的机会。"],
      ["Your business deserves more than guesswork. Give it expert guidance and a clear path to scale.", "你的生意值得的不只是猜测。给它专家指引，和一条清楚的扩大路径。"]
    ]
  },
  {
    id: "iwfci",
    title: "IWFCI Malaysia",
    titleZh: "IWFCI Malaysia（国际妇女商业与工业联合会）",
    src: "/partners/iwfci.png",
    paragraphs: [
      ["Your next major breakthrough depends on who you know.", "你的下一个重大突破，取决于你认识谁。"],
      ["Behind every successful business is a network that opened the right door at the right time. Great products matter, but relationships are what carry them across borders.", "每一家成功的企业背后，都有一张在对的时间打开对的门的网络。好产品很重要，但把产品带过边境的，是关系。"],
      ["CAFEN joins forces with IWFCI Malaysia (International Women's Federation of Commerce and Industry) to give you direct access to a powerful network of women leaders, policymakers, and trade experts. Through initiatives such as the Programme on Digital Capacity Building for Malaysian Women Entrepreneurs, we foster international collaboration and trade among women business leaders.", "CAFEN 与 IWFCI Malaysia（国际妇女商业与工业联合会）携手，让你直接接触由女性领袖、政策制定者和贸易专家组成的有力网络。通过马来西亚女性创业者数字能力建设计划等项目，我们促进女性商业领袖之间的国际协作与贸易。"],
      ["Join CAFEN and build meaningful connections with influential entrepreneurs and global industry voices. These are the relationships that open doors to cross-border partnerships and new international markets.", "加入 CAFEN，与有影响力的创业者和全球行业声音建立真正的关系。这些关系会打开跨境合作和新国际市场的门。"],
      ["This is more than a membership. It is an invitation to a sisterhood of leaders committed to elevating your business on the world stage. The women leaders, policymakers, and trade experts in this network are already meeting, collaborating, and opening doors for one another. Partnerships begin with the people in the room, and every month you spend outside it is a connection you have not yet made.", "这不只是一份会员。这是一份邀请，邀请你进入一个致力于把你的生意带到世界舞台的领袖姐妹网络。这个网络里的女性领袖、政策制定者和贸易专家已经在见面、协作，并为彼此开门。合作从房间里的人开始。你在门外多待一个月，就多一个月还没结识的人。"],
      ["The right room is waiting for you. Step inside.", "对的房间正在等你。走进去。"]
    ]
  },
  {
    id: "bam",
    title: "Branding Association of Malaysia (BAM)",
    titleZh: "马来西亚品牌协会（BAM）",
    src: "/partners/bam.jpg",
    paragraphs: [
      ["Turn your homegrown brand into a global icon.", "把你土生土长的品牌，做成全球的标志。"],
      ["A great product is not enough if the right people never see it. Visibility, credibility, and strong relationships are what separate brands that stay local from brands that travel the world.", "如果对的人看不见，好产品也不够。能见度、信誉和牢固的关系，把留在本地的品牌和走向世界的品牌分开。"],
      ["CAFEN partners with the Branding Association of Malaysia (BAM) to put you in the room with top branding experts, media partners, and industry influencers. These are the people who understand what it takes to build a brand with prestige and make it stand out on the world stage.", "CAFEN 与马来西亚品牌协会（BAM）合作，让你和顶尖品牌专家、媒体伙伴、行业影响者坐在同一间房间里。他们懂得怎样建立有声望的品牌，并让它在世界舞台上站出来。"],
      ["As a CAFEN member, you build strategic alliances and high-level connections you need to gain visibility, earn credibility, and develop the cross-border networks essential for scaling your brand internationally.", "作为 CAFEN 会员，你将建立战略联盟和高层次的关系。你需要这些，才能获得能见度、赢得信誉，并发展把品牌做到国际所必需的跨境网络。"],
      ["The branding experts, media partners, and influencers in this network are already connecting with member brands. The brands that gain visibility first are the ones already in the room, so do not let a competitor take your place.", "这个网络里的品牌专家、媒体伙伴和影响者已经在与会员品牌建立联系。先被看见的，是已经在房间里的品牌。不要让竞争对手占走你的位置。"],
      ["Your brand has a story worth telling. Let CAFEN help you tell it to the world.", "你的品牌有一个值得被讲述的故事。让 CAFEN 帮你讲给世界听。"]
    ]
  }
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
function useCountdown(end) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const left = Math.max(0, end - now);
  return {
    open: left > 0,
    days: Math.floor(left / 86400000),
    hours: Math.floor((left % 86400000) / 3600000),
    minutes: Math.floor((left % 3600000) / 60000),
    seconds: Math.floor((left % 60000) / 1000)
  };
}
function motion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}
const focusLesson = { id: null };
function featuredPaths(paths) {
  const active = paths.filter((path) => path.reading || (path.completedCount > 0 && path.nextLesson));
  const foundation = paths.find((path) => path.id === "AI-FOUNDATION");
  const ordered = [...paths].sort((a, b) => String(a.number).localeCompare(String(b.number)));
  const chosen = [];
  for (const path of [...active, foundation, ...ordered].filter(Boolean)) {
    if (chosen.some((item) => item.id === path.id)) continue;
    chosen.push(path);
    if (chosen.length === 3) break;
  }
  return chosen;
}
function attachPoster(video) {
  if (!video || video.dataset.posted) return;
  video.dataset.posted = "1";
  video.preload = "metadata";
  const draw = () => {
    if (!video.videoWidth) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
      video.poster = canvas.toDataURL("image/jpeg", 0.72);
      video.currentTime = 0;
    } catch { /* the browser keeps the frame it already showed */ }
  };
  video.addEventListener("loadeddata", () => { video.currentTime = Math.min(0.1, video.duration || 0.1); }, { once: true });
  video.addEventListener("seeked", draw, { once: true });
}
function viewsFor(role) {
  if (role === "admin") return ["member", "mentor", "admin"];
  if (role === "mentor") return ["member", "mentor"];
  return ["member"];
}

function storedView(person) {
  if (!person) return null;
  try {
    const saved = localStorage.getItem(`cafen-view:${person.id}`);
    return viewsFor(person.role).includes(saved) ? saved : null;
  } catch {
    return null;
  }
}

const ENTER_AS = { member: "Enter as a member", mentor: "Enter as a mentor", admin: "Enter as an admin" };

function App() {
  const { lang, t } = useLang();
  const [page, setPage] = useState(initialLocation.page);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [tight, setTight] = useState(false);
  const navMode = useRef("full");
  const menuRef = useRef(null);
  const roleRef = useRef(null);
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
  const [view, setView] = useState("member");
  const [viewReady, setViewReady] = useState(false);
  const [choosingRole, setChoosingRole] = useState(false);
  const [roleMenu, setRoleMenu] = useState(false);
  const [authMode, setAuthMode] = useState("login");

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
    if (!user) {
      setView("member");
      setChoosingRole(false);
      setViewReady(false);
      return;
    }
    const saved = storedView(user);
    if (saved) {
      setView(saved);
      setChoosingRole(false);
    } else if (viewsFor(user.role).length < 2) {
      setView("member");
      setChoosingRole(false);
    } else {
      setChoosingRole(true);
    }
    setViewReady(true);
  }, [user]);

  useEffect(() => {
    if (!viewReady || !user || choosingRole || page !== "admin") return;
    const allowed = (view === "admin" && user.role === "admin") || (view === "mentor" && (user.role === "mentor" || user.role === "admin"));
    if (!allowed) go("dashboard");
  }, [viewReady, user, choosingRole, view, page]);

  useEffect(() => {
    if (!roleMenu) return;
    const onPointer = (event) => {
      if (roleRef.current && !roleRef.current.contains(event.target)) setRoleMenu(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [roleMenu]);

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
    window.scrollTo({ top: 0, behavior: motion() });
  };

  const setAcademySearch = (value) => {
    setSearch(value);
    const href = value ? `/academy?q=${encodeURIComponent(value)}` : "/academy";
    if (`${window.location.pathname}${window.location.search}` !== href) window.history.replaceState({}, "", href);
  };

  const openPath = (path, lessonId = null) => {
    focusLesson.id = lessonId || null;
    go("path", { pathId: path.id });
  };

  const askAuth = (mode = "login") => {
    setAuthMode(mode === "register" ? "register" : "login");
    go("auth");
  };

  const openCourseAsMember = (path) => {
    if (user) {
      try { localStorage.setItem(`cafen-view:${user.id}`, "member"); } catch { /* the choice still applies for this visit */ }
      setView("member");
    }
    setChoosingRole(false);
    openPath({ id: path.id });
  };

  const enterAs = (next, person = user) => {
    if (!person) return;
    const choice = viewsFor(person.role).includes(next) ? next : "member";
    try { localStorage.setItem(`cafen-view:${person.id}`, choice); } catch { /* the choice still applies for this visit */ }
    setView(choice);
    setChoosingRole(false);
    setRoleMenu(false);
    if (choice === "admin") {
      setAdminTab("accounts");
      go("admin");
    } else if (choice === "mentor") {
      setAdminTab("paths");
      go("admin");
    } else {
      go("dashboard");
    }
  };

  const afterAuth = async () => {
    const nextUser = await refresh();
    const saved = storedView(nextUser);
    if (viewsFor(nextUser?.role).length > 1 && !saved) {
      setChoosingRole(true);
      go("home");
      return nextUser;
    }
    enterAs(saved || "member", nextUser);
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

  const resume = user ? (paths.find((item) => item.reading) || resumePath(paths)) : null;
  const primaryLabel = t(user ? "Continue learning" : "Browse courses");
  const primaryAction = () => (user && resume ? openPath(resume, resume.reading?.id) : go("academy"));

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
  }, [lang, user, primaryLabel, page, adminTab, view, choosingRole]);

  const staff = user?.role === "admin" || user?.role === "mentor";
  const mentorView = view === "mentor" && (user?.role === "mentor" || user?.role === "admin");
  const roleViews = user ? viewsFor(user.role) : ["member"];
  const workspace = Boolean(user) && !choosingRole && ["dashboard", "academy", "path", "community", "guidance", "settings", "admin"].includes(page);
  const memberNav = [
    [t("My learning"), () => go("dashboard"), page === "dashboard"],
    [t("Courses"), () => go("academy"), page === "academy" || page === "path"],
    [t("Community"), () => go("community"), page === "community"],
    [t("Guidance"), () => go("guidance"), page === "guidance"]
  ];
  const navItems = !workspace
    ? [
        [t("Home"), () => go("home"), page === "home"],
        [t("About CAFEN"), () => go("about"), page === "about"],
        [t("Community"), () => go("community"), page === "community"],
        [t("Academy"), () => go("academy"), page === "academy" || page === "path"],
        [t("Heritage"), () => go("heritage"), page === "heritage"]
      ]
    : view === "admin" && user.role === "admin"
      ? [
          [t("Accounts"), () => enterAs("admin"), page === "admin" && adminTab === "accounts"],
          [t("Learning paths"), () => { setAdminTab("paths"); go("admin"); }, page === "admin" && adminTab === "paths"],
          [t("Heritage"), () => { setAdminTab("heritage"); go("admin"); }, page === "admin" && adminTab === "heritage"]
        ]
      : [
          ...memberNav,
          ...(mentorView ? [
            [t("Your courses"), () => enterAs("mentor"), page === "admin" && adminTab !== "progress"],
            [t("Progress"), () => { setAdminTab("progress"); go("admin"); }, page === "admin" && adminTab === "progress"]
          ] : [])
        ];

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
            {navItems.map(([label, action, active]) => <button key={label} className={active ? "nav-link active" : "nav-link"} onClick={action}>{label}</button>)}
          </nav>
        </div>
        <div className="top-right">
          <LanguageSwitch />
          {!workspace && <button className="button button-primary button-small" onClick={primaryAction}>{primaryLabel} <ArrowUpRight size={15} /></button>}
          {user && roleViews.length > 1 && <div className="role-switch" ref={roleRef}>
            <button type="button" className="nav-link" aria-expanded={roleMenu} aria-label={t("Switch role")} onClick={() => setRoleMenu((open) => !open)}>{t(view === "admin" ? "Admin" : view === "mentor" ? "Mentor" : "Member")}</button>
            {roleMenu && <div className="more-menu role-menu">{roleViews.map((item) => <button key={item} type="button" className={item === view ? "active" : ""} onClick={() => enterAs(item)}>{t(ENTER_AS[item])}</button>)}</div>}
          </div>}
          {user ? <button className={`nav-link account-name${page === "dashboard" ? " active" : ""}`} onClick={() => enterAs(view)}>{user.fullName}</button> : <button className={page === "auth" ? "nav-link active" : "nav-link"} onClick={() => askAuth("login")}>{t("Log in")}</button>}
          {user && <button className={page === "settings" ? "nav-link active" : "nav-link"} onClick={() => go("settings")}>{t("Settings")}</button>}
          {user && <button className="nav-link" onClick={logout}>{t("Log out")}</button>}
          <div className="menu-wrap" ref={menuRef}>
            <button className="menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={t("Menu")} aria-expanded={mobileOpen}>{mobileOpen ? <X /> : <Menu />}</button>
            {mobileOpen && <div className="more-menu">
              <div className="menu-pages">
                {navItems.map(([label, action, active]) => <button key={label} className={active ? "active" : ""} onClick={action}>{label}</button>)}
              </div>
              <div className="menu-account">
                {!workspace && <button onClick={primaryAction}>{primaryLabel}</button>}
                {user && roleViews.length > 1 && roleViews.map((item) => <button key={item} className={item === view ? "active" : ""} onClick={() => enterAs(item)}>{t(ENTER_AS[item])}</button>)}
                {user ? <button className={page === "dashboard" ? "active" : ""} onClick={() => enterAs(view)}>{user.fullName}</button> : <button className={page === "auth" ? "active" : ""} onClick={() => askAuth("login")}>{t("Log in")}</button>}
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
        {ready && choosingRole && user && <RoleChoice onChoose={(next) => enterAs(next)} views={roleViews} />}
        {ready && !choosingRole && page === "home" && <Home go={go} openPath={openPath} paths={paths} user={user} startLabel={primaryLabel} onStart={primaryAction} onJoin={() => askAuth("register")} />}
        {ready && !choosingRole && page === "missing" && <Missing go={go} />}
        {ready && !choosingRole && page === "academy" && <Academy search={search} setSearch={setAcademySearch} paths={paths} openPath={openPath} go={go} signedIn={Boolean(user)} />}
        {ready && !choosingRole && page === "path" && <PathPage pathId={activePathId} version={version} go={go} onChange={refresh} onCertificate={openCertificate} signedIn={Boolean(user)} />}
        {ready && !choosingRole && page === "dashboard" && user && <Dashboard user={user} paths={paths} openPath={openPath} onCertificate={openCertificate} go={go} view={view} />}
        {ready && !choosingRole && page === "settings" && user && <Settings user={user} onSaved={setUser} />}
        {ready && !choosingRole && page === "about" && <About />}
        {ready && !choosingRole && page === "heritage" && <Heritage go={go} />}
        {ready && !choosingRole && page === "guidance" && <Guidance go={go} user={user} view={view} />}
        {ready && !choosingRole && page === "contact" && <Contact noteSeed={contactNote} />}
        {ready && !choosingRole && page === "community" && <Community user={user} go={go} />}
        {ready && !choosingRole && page === "verify" && <Verify seed={verifySeed} />}
        {ready && !choosingRole && page === "auth" && <Auth onSuccess={afterAuth} go={go} mode={authMode} setMode={setAuthMode} />}
        {ready && !choosingRole && page === "admin" && (mentorView || (view === "admin" && user?.role === "admin")) && <Admin currentUserId={user.id} tab={adminTab} role={mentorView ? "mentor" : "admin"} onOpenCourse={openCourseAsMember} />}
        {ready && !choosingRole && page === "admin" && user && !staff && <div className="page-wrap"><div className="page-hero"><div className="section-kicker">{t("ADMIN")}</div><h1>{t("This account cannot manage accounts.")}</h1></div></div>}
      </main>
      <Footer go={go} user={user} />
      {certificate && <CertificateModal certificate={certificate} onClose={() => setCertificate(null)} />}
    </div>
  );
}

function RoleChoice({ views, onChoose }) {
  const { lang, t } = useLang();
  return <div className="page-wrap verify-wrap"><div className="verify-card auth-card">
    <div className="section-kicker">{t("WELCOME BACK")}</div>
    <h1>{lang === "zh" ? <>选择<br /><em>进入的身份。</em></> : <>Choose how<br /><em>to enter.</em></>}</h1>
    <p>{t("You can switch this later from your name.")}</p>
    <div className="role-choices">{views.map((item) => <button key={item} type="button" className="button button-outline full" onClick={() => onChoose(item)}>{t(ENTER_AS[item])}</button>)}</div>
  </div></div>;
}

function Home({ go, openPath, paths, user, startLabel, onStart, onJoin }) {
  const { lang, t, pick } = useLang();
  const countdown = useCountdown(Date.parse(JOIN_CLOSES_AT));
  const coCertified = PARTNERS.slice(0, 3);
  const supporting = PARTNERS.slice(3);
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
          <button className="button button-primary" onClick={onStart}>{startLabel} <ArrowRight size={17} /></button>
          <button className="button button-outline" onClick={() => go("about")}>{t("Discover our vision")}</button>
        </div>
        <div className="hero-proof"><div className="proof-avatars" aria-label={t("China, Malaysia, and ASEAN")}><span title={t("China")}>中</span><span title={t("Malaysia")}>马</span><span title={t("ASEAN")}>东</span></div><span>{t("Learn locally. Connect globally.")} {t("China, Malaysia, and ASEAN")}.</span></div>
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
          <p>{t("Together with Guangdong Women Polytechnic, APR Electronic Services Sdn Bhd, Lingnan Artisan Polytechnic, Branding Association of Malaysia, International Women's Federation of Commerce and Industry, the Association of Corporate Sustainability and Upcycling Network, TAR UMT SME Centre, New Era University College, and E3 Malaysia, we turn shared knowledge into lasting cross border partnerships.")}</p>
        </div>
      </div>
    </section>
    <section className="section join-close">
      <div className="section-kicker">{t("JOIN FREE")}</div>
      <h2>{lang === "zh" ? <>12 月 30 日前<br /><em>自己注册。</em></> : <>Register yourself<br /><em>by 30 December.</em></>}</h2>
      {countdown.open ? <>
        <p>{t("Until 30 December 2026 at 23:59, Malaysia time, create an account and you are a member. The published courses, the guides, the community introduction, and the certificate after you finish are included.")}</p>
        <div className="countdown" aria-label={t("Time left to register")}>
          {[["Days", countdown.days], ["Hours", countdown.hours], ["Minutes", countdown.minutes], ["Seconds", countdown.seconds]].map(([label, value]) => <div key={label}><b>{String(value).padStart(2, "0")}</b><span>{t(label)}</span></div>)}
        </div>
        {!user && <button className="button button-primary" type="button" onClick={onJoin}>{t("Create account")} <ArrowRight size={16} /></button>}
      </> : <p>{t("Registration has closed. Contact CAFEN to open an account.")}</p>}
      <p className="price-note">{t("After 30 December, new accounts are opened by CAFEN. A member who registered in time stays a member.")}</p>
      <div className="member-promises">
        <p>{t("Future learning programmes, 20% less.")}</p>
        <p>{t("Future study trips, 20% less.")}</p>
      </div>
      <p className="price-note">{t("Those two reductions are for later programmes and trips. They are not a discount on the eight courses already here.")}</p>
    </section>
    <section className="section">
      <div className="section-kicker">{t("CO-CERTIFIED")}</div>
      <h2>{lang === "zh" ? <>证书上的<em>三个章。</em></> : <>Three seals<br /><em>on the certificate.</em></>}</h2>
      <ul className="partner-row">{coCertified.map((partner) => <li key={partner.src}><img src={partner.src} alt={pick(partner.name, partner.nameZh)} /><span>{pick(partner.name, partner.nameZh)}</span></li>)}</ul>
    </section>
    <section className="section paths-section">
      <div className="section-kicker">{t("WITH THESE ORGANISATIONS")}</div>
      <h2>{lang === "zh" ? <>一起把这件事<em>做成。</em></> : <>With the people<br /><em>already on this corridor.</em></>}</h2>
      <ul className="partner-row">{supporting.map((partner) => <li key={partner.src}><img src={partner.src} alt={pick(partner.name, partner.nameZh)} /><span>{pick(partner.name, partner.nameZh)}</span></li>)}</ul>
    </section>
    {PARTNER_CHAPTERS.map((chapter, index) => (
      <section className={`partner-chapter${index % 2 ? " is-dark" : ""}`} key={chapter.id}>
        <div className="partner-chapter-mark">
          <span>{String(index + 1).padStart(2, "0")}</span>
          <img src={chapter.src} alt="" />
        </div>
        <div className="partner-chapter-copy">
          <h2>{pick(chapter.title, chapter.titleZh)}</h2>
          {chapter.paragraphs.map((paragraph, paragraphIndex) => <p className={paragraphIndex === 0 ? "partner-lead" : undefined} key={paragraphIndex}>{pick(paragraph[0], paragraph[1])}</p>)}
          {!user && <button className={index % 2 ? "button button-light" : "button button-primary"} type="button" onClick={onJoin}>{t("Become a Member Now")} <ArrowRight size={16} /></button>}
        </div>
      </section>
    ))}
    <section className="section">
      <div className="section-kicker">{t("WHAT YOU CAN HOLD")}</div>
      <h2>{lang === "zh" ? <>三件能<em>碰到的事。</em></> : <>Three things<br /><em>you can hold.</em></>}</h2>
      <div className="pillars-grid">
        <button className="pillar" type="button" onClick={() => go("heritage")}><h3>{t("A craft, in the hand")}</h3><p>{t("Paper cutting, embroidery, rosewood. Watch a hand finish what a machine only repeats.")}</p></button>
        <button className="pillar" type="button" onClick={() => go("academy")}><h3>{t("A page you keep")}</h3><p>{t("A trust report. A path from the first look to the next order. One page of the money. One product, one country.")}</p></button>
        <button className="pillar" type="button" onClick={() => go("academy")}><h3>{t("The academies on the certificate")}</h3><p>{t("Guangdong Women Polytechnic and Lingnan Artisan Polytechnic are on the certificate anyone can check. The lessons are written to that standard.")}</p></button>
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
      <div className="path-grid">{featuredPaths(paths).map((path) => <PathCard key={path.id} path={path} progress={path.completedCount} signedIn={Boolean(user)} onClick={() => openPath(path, path.reading?.id)} />)}</div>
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
  const [gallery, setGallery] = useState(null);
  useEffect(() => {
    api("/api/heritage").then((data) => setItems(data.items)).catch((err) => setError(err.message)).finally(() => setLoaded(true));
  }, []);
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("INTANGIBLE CULTURAL HERITAGE")}</div><h1>{lang === "zh" ? <>非物质文化遗产</> : <>Intangible cultural <em>heritage.</em></>}</h1></div>
    {error && <p className="form-error">{t(error)}</p>}
    {loaded && !error && items.length === 0 && <div className="access-note"><p>{t("These crafts are published by an administrator. Contact CAFEN to ask about one.")}</p><button type="button" className="button button-outline" onClick={() => go("contact")}>{t("Contact CAFEN")} <ArrowRight size={16} /></button></div>}
    <div className="craft-grid">{items.map((item) => {
      const title = pick(item.title, item.titleZh);
      const photos = (item.media || []).filter((file) => file.kind !== "video");
      return <article className="craft-card" key={item.id}>
        {(item.media || []).length > 0 && <div className="craft-media">{item.media.map((file) => file.kind === "video" ? <LessonVideo key={file.url} src={file.url} /> : <button type="button" className="craft-photo" key={file.url} onClick={() => setGallery({ photos, title, index: Math.max(0, photos.findIndex((photo) => photo.url === file.url)) })}><img src={file.url} alt={title} /></button>)}</div>}
        <h3>{title}</h3><p>{pick(item.body, item.bodyZh)}</p>
      </article>;
    })}</div>
    {gallery && <GalleryViewer gallery={gallery} setGallery={setGallery} />}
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
    <div className="card-top"><span className={`path-icon ${path.color}`}><Icon size={20} /></span><span className="card-number">{path.number}</span>{path.id === "SHARP-READING" && <span className="edition-tag">{t("Full reading edition")}</span>}</div>
    <div className="card-category">{t(path.category)} <span>·</span> {t(path.level)}</div>
    <h3>{pick(path.title, path.titleZh)}</h3>
    <p>{pick(path.description, path.descriptionZh)}</p>
    <div className="card-meta"><span><BookOpen size={14} /> {total} {t("lessons")}</span><span><Clock3 size={14} /> {hours(path.duration, lang)}</span></div>
    {path.reading && <p className="card-reading">{t("Reading now")}: {pick(path.reading.title, path.reading.titleZh)}</p>}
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
  const [level, setLevel] = useState("all");
  const categories = FILTER_GROUPS.find((item) => item[0] === group)?.[2];
  const visible = paths.filter((path) => {
    const text = `${path.title} ${path.titleZh || ""} ${path.description || ""} ${path.descriptionZh || ""} ${path.category} ${path.lessonText || ""}`.toLowerCase();
    const matchesSearch = text.includes(search.toLowerCase());
    const matchesGroup = !categories || categories.includes(path.category);
    const matchesLevel = level === "all" || path.level === level;
    return matchesSearch && matchesGroup && matchesLevel;
  });
  const clear = () => {
    setSearch("");
    setGroup("all");
    setLevel("all");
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
    <div className="filter-row" role="group" aria-label={t("Level")}>
      {[["all", "All levels"], ["Foundation", "Foundation"], ["Intermediate", "Intermediate"]].map(([id, label]) => <button type="button" key={id} className={level === id ? "active" : ""} aria-pressed={level === id} onClick={() => setLevel(id)}>{t(label)}</button>)}
    </div>
    {visible.length === 0 ? <div className="empty-search"><p>{t("No matching paths.")}</p><button type="button" className="button button-outline" onClick={clear}>{t("Clear search")}</button></div> : <div className="path-grid academy-grid">{visible.map((path) => <PathCard key={path.id} path={path} progress={path.completedCount} signedIn={signedIn} onClick={() => openPath(path, path.reading?.id)} />)}</div>}
    <div className="resource-panel"><div><div className="section-kicker">{t("Guidance")}</div><h2>{lang === "zh" ? <>课程之外的<br /><em>实用指南。</em></> : <>Guides for the work<br /><em>around the lessons.</em></>}</h2></div><button className="button button-primary" onClick={() => go("guidance")}>{t("Open the guidance library")} <ArrowRight size={16} /></button></div>
  </div>;
}

function PathPage({ pathId, version, go, onChange, onCertificate, signedIn }) {
  const { lang, t, pick } = useLang();
  const [path, setPath] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [burstId, setBurstId] = useState("");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [tocOpen, setTocOpen] = useState(false);
  const [note, setNote] = useState("");
  const [noteState, setNoteState] = useState("");
  const [noteAway, setNoteAway] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const noteRef = useRef(null);
  const dockRef = useRef(null);
  const noteWasOpen = useRef(false);

  useEffect(() => {
    if (!pathId) return;
    let live = true;
    api(`/api/paths/${pathId}`).then((data) => {
      if (!live) return;
      const next = decorate(data.path);
      setPath(next);
      setNote(next.note || "");
      const focus = focusLesson.id;
      focusLesson.id = null;
      setActiveId((current) => {
        if (focus && next.lessons.some((item) => item.id === focus)) return focus;
        return current && next.lessons.some((item) => item.id === current) ? current : (next.lessons.find((item) => !item.completed) || next.lessons[0])?.id || null;
      });
    }).catch((err) => { if (live) setError(err.message); });
    return () => { live = false; };
  }, [pathId, version]);

  const saveNote = async () => {
    if (!path?.id) return;
    setNoteState("");
    try {
      await api(`/api/paths/${path.id}/note`, { method: "PUT", body: { body: note } });
      setNoteState("saved");
    } catch (err) {
      setNoteState(err.message);
    }
  };

  useEffect(() => {
    const node = noteRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      const away = !entry.isIntersecting;
      setNoteAway(away);
      if (!away) setNoteOpen(false);
    }, { threshold: 0 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [path?.id, signedIn, path?.access]);

  useEffect(() => {
    if (!noteOpen) return;
    dockRef.current?.focus();
    const onKey = (event) => { if (event.key === "Escape") setNoteOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [noteOpen]);

  useEffect(() => {
    if (noteWasOpen.current && !noteOpen) saveNote();
    noteWasOpen.current = noteOpen;
  }, [noteOpen, note, path?.id]);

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
  const prevLesson = [...path.lessons].reverse().find((item) => item.index < (active?.index ?? 0));
  const nextLesson = path.lessons.find((item) => item.index > (active?.index ?? -1));
  const noteLabel = path.id === "DIGITAL-TRUST" ? "Your trust report" : path.id === "PRODUCT-MARKET" ? "Your blueprint" : path.id === "DIGITAL-BIZ" ? "Your conversion path" : path.id === "BIZ-GROWTH" ? "Your financial dashboard" : "Your notes";
  const noteHint = path.id === "DIGITAL-TRUST" ? "One partner. The official source, the phone you found, and whether the three names match. This is your record, not a CAFEN clearance." : path.id === "DIGITAL-BIZ" ? "Four boxes: see, act, trust, and buy again." : path.id === "BIZ-GROWTH" ? "Amount left on each order, orders needed, late payment, and a 10% price cut." : "Keep this with the course. It stays after the assessment.";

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
      <aside className={tocOpen ? "path-sidebar is-open" : "path-sidebar"}>
        <div className="path-track-head">
          <span>{t("PATH PROGRESS")}</span>
          <b>{percent}<small>%</small></b>
          <div className={burstId ? "path-track-bar growing" : "path-track-bar"}><i style={{ width: `${percent}%` }} /></div>
          <small>{count} {t("of")} {total} {t("lessons completed")}</small>
        </div>
        <button type="button" className="toc-toggle" aria-expanded={tocOpen} onClick={() => setTocOpen((open) => !open)}>{t("Lesson position", { current: (active?.index ?? 0) + 1, total })}</button>
        <div className="part-jump">
          <button type="button" disabled={!prevLesson} onClick={() => { if (!prevLesson) return; setActiveId(prevLesson.id); setTocOpen(false); }}>{t("Previous part")}</button>
          <button type="button" disabled={!nextLesson} onClick={() => { if (!nextLesson) return; setActiveId(nextLesson.id); setTocOpen(false); }}>{t("Next part")}</button>
        </div>
        <div className="module-track">
          <span className="module-line" aria-hidden="true"><i style={{ height: `${percent}%` }} /></span>
          {path.lessons.map((item) => {
            const partway = item.readMark && ((item.readMark.en || 0) > 0 || (item.readMark.zh || 0) > 0);
            const state = [item.id === active?.id ? "active" : "", item.completed ? "done" : "", item.id === burstId ? "burst" : ""].filter(Boolean).join(" ");
            return <button className={`module-node ${state}`} key={item.id} onClick={() => { setActiveId(item.id); setTocOpen(false); }}>
              <span className="module-dot">{item.completed ? <Check size={15} /> : String(item.index + 1).padStart(2, "0")}</span>
              <span className="module-copy"><b>{pick(item.title, item.titleZh)}</b><small>{!path.access ? t("LOCKED") : item.kind === "assessment" ? t("Assessment") : item.completed ? t("COMPLETED") : partway ? t("Partway") : t("START")}</small></span>
            </button>;
          })}
        </div>
      </aside>
      <div className="path-reader-column">
        {signedIn && path.access && <form ref={noteRef} className="course-note" onSubmit={(event) => { event.preventDefault(); saveNote(); }}>
          <label htmlFor="course-note">{t(noteLabel)}</label>
          <textarea id="course-note" value={note} onChange={(event) => { setNote(event.target.value); setNoteState(""); }} onBlur={saveNote} rows={6} placeholder={t(noteHint)} />
          <button className="button button-outline button-small" type="submit">{t("Save")}</button>
          {noteState === "saved" && <p className="price-note">{t("Place saved")}</p>}
          {noteState && noteState !== "saved" && <p className="form-error">{t(noteState)}</p>}
        </form>}
        {signedIn && path.access && noteAway && !noteOpen && <button type="button" className="note-bubble" onClick={() => setNoteOpen(true)} aria-label={t("Open your notes")}><StickyNote size={22} /></button>}
        {signedIn && path.access && noteAway && noteOpen && <form className="note-dock" role="dialog" aria-label={t(noteLabel)} onSubmit={(event) => { event.preventDefault(); saveNote(); }}>
          <button type="button" className="note-dock-close" onClick={() => setNoteOpen(false)} aria-label={t("Close")}>×</button>
          <label htmlFor="course-note-dock">{t(noteLabel)}</label>
          <textarea ref={dockRef} id="course-note-dock" value={note} onChange={(event) => { setNote(event.target.value); setNoteState(""); }} onBlur={saveNote} rows={8} placeholder={t(noteHint)} />
          <button className="button button-outline button-small" type="submit">{t("Save")}</button>
          {noteState === "saved" && <p className="price-note">{t("Place saved")}</p>}
          {noteState && noteState !== "saved" && <p className="form-error">{t(noteState)}</p>}
        </form>}
        {active && <LessonReader key={active.id} lesson={active} path={path} burst={burstId === active.id} go={go} signedIn={signedIn} onComplete={(answers) => completeLesson(active, answers)} onCertificate={onCertificate} onNext={nextLesson ? () => setActiveId(nextLesson.id) : null} onPrevious={prevLesson ? () => setActiveId(prevLesson.id) : null} />}
      </div>
      <aside className={done ? "certificate-side is-ready" : "certificate-side"}>
        <div className="mobile-progress" aria-hidden="true"><i style={{ width: `${percent}%` }} /><span>{percent}%</span></div>
        <div className="certificate-mini"><div className="cert-mini-seal"><Award size={25} /></div><small>{path.certificate ? t("LEARNING PATH CERTIFICATE") : t("CAFEN ACADEMY")}</small><h3>{lang === "zh" ? (path.certificate ? <>证书<br /><em>已签发</em></> : <>结业<br /><em>证书</em></>) : (path.certificate ? <>Certificate<br /><em>issued</em></> : <>Certificate of<br /><em>Completion</em></>)}</h3><div className="cert-rule"></div><p>{path.certificate ? path.certificate.number : t("One active path certificate. Asking again returns the same number.")}</p></div>
        <h3>{path.canCertify ? t("Earn your path certificate") : t("Certificate access")}</h3>
        <p className="cert-copy">{path.canCertify ? t("Finish every lesson, including the assessment. The certificate records your name, this path, the date and a unique number.") : t("Certificates for this path are opened by CAFEN. Contact us and we will arrange it.")}</p>
        {done && path.canCertify && !path.certificate && <p className="cert-ready-note">{t("Your certificate is ready.")}</p>}
        {actionError && <p className="form-error">{t(actionError)}</p>}
        <div className="stack-buttons">
          {!path.access && !signedIn && <button className="button button-primary full" type="button" onClick={() => go("auth")}>{t("Log in to read this")} <ArrowRight size={16} /></button>}
          {!path.access && signedIn && <button className="button button-primary full" type="button" onClick={() => go("contact", { note: t("Please open this path for me: {title}", { title: pick(path.title, path.titleZh) }) })}>{t("Ask CAFEN to open this path")} <ArrowRight size={16} /></button>}
          {path.access && !path.canCertify && <AccessNote go={go} />}
          {path.access && !path.canCertify && <button className="button button-outline full" type="button" onClick={() => go("contact", { note: t("Please turn on certificates for this path: {title}", { title: pick(path.title, path.titleZh) }) })}>{t("Ask CAFEN about certificates")}</button>}
          {path.access && <button className="button button-primary full" disabled={!done || !path.canCertify} onClick={issue}>{path.certificate ? t("View certificate") : done ? t("Generate certificate") : t("Complete all lessons first")} <ArrowRight size={16} /></button>}
        </div>
      </aside>
    </div>
  </div>;
}

function LessonBody({ value, bodyRef }) {
  if (!value) return null;
  if (!lessonIsHtml(value)) {
    const parts = String(value).split(/\n{2,}|\n/).map((part) => part.trim()).filter(Boolean);
    return <div className="lesson-body" ref={bodyRef}>{parts.map((part, index) => <p key={index}>{part}</p>)}</div>;
  }
  return <div className="lesson-body" ref={bodyRef} dangerouslySetInnerHTML={{ __html: sanitizeLessonHtml(value) }} />;
}

function AccessNote({ go, note }) {
  const { t } = useLang();
  return <div className="access-note">
    <p>{note || t("An administrator opens each account and turns on the paths it includes. Write to CAFEN and we will set this up.")}</p>
    <button type="button" className="button button-outline" onClick={() => go("contact")}>{t("Contact CAFEN")} <ArrowRight size={16} /></button>
  </div>;
}

function LessonVideo({ src }) {
  const ref = useRef(null);
  useEffect(() => { attachPoster(ref.current); }, [src]);
  return <video ref={ref} src={src} controls playsInline preload="metadata" />;
}

function LessonReader({ lesson, path, burst, go, signedIn, onComplete, onCertificate, onNext, onPrevious }) {
  const { t, pick, lang } = useLang();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [away, setAway] = useState(false);
  const [pinComplete, setPinComplete] = useState(false);
  const bodyRef = useRef(null);
  const readAt = useRef(0);
  const jumpRef = useRef(() => {});
  const doneRef = useRef(lesson.completed);
  doneRef.current = lesson.completed;
  const locked = !path.access;
  const label = t("You left off here");
  const markForLang = (lang === "zh" ? lesson.readMark?.zh : lesson.readMark?.en) || 0;

  useEffect(() => {
    const root = bodyRef.current;
    root?.querySelectorAll("video").forEach(attachPoster);
    if (!root || !signedIn || locked || lesson.completed || lesson.kind === "assessment") return;
    readAt.current = markForLang;
    const blocks = () => [...root.children];
    const place = (index) => {
      const items = blocks();
      items.forEach((block) => block.classList.remove("is-read-mark"));
      const target = items[index];
      if (index > 0 && target && items.length >= 4) {
        target.classList.add("is-read-mark");
        target.dataset.readLabel = label;
      }
    };
    const measure = () => {
      const items = blocks();
      if (!items.length) return 0;
      let index = 0;
      items.forEach((block, itemIndex) => {
        if (block.getBoundingClientRect().top < 110) index = itemIndex;
      });
      if (items.length < 4) {
        const seen = items.some((block) => {
          const box = block.getBoundingClientRect();
          return box.bottom > 80 && box.top < window.innerHeight;
        });
        return seen ? Math.max(index, 1) : 0;
      }
      const nearEnd = items[items.length - 1].getBoundingClientRect().top < window.innerHeight * 0.92;
      setPinComplete((current) => current === nearEnd ? current : nearEnd);
      return index;
    };
    const openedAt = readAt.current;
    if (openedAt > 0 && openedAt < blocks().length && blocks().length >= 4) {
      place(openedAt);
      blocks()[openedAt]?.scrollIntoView({ block: "start", behavior: motion() });
    }
    let timer = 0;
    let noteTimer = 0;
    const send = (index, keepalive) => api(`/api/paths/${path.id}/lessons/${lesson.id}/mark`, { method: "PUT", body: { block: index, lang: lang === "zh" ? "zh" : "en" }, keepalive }).then(() => true).catch(() => false);
    const remember = (index, keepalive = false) => {
      if (doneRef.current || index <= readAt.current) return;
      readAt.current = index;
      if (openedAt > 0 && index > openedAt && blocks().length >= 4) {
        root.querySelector(".is-read-mark")?.classList.remove("is-read-mark");
        setAway(true);
      }
      send(index, keepalive).then((ok) => {
        if (keepalive) return;
        if (!ok) {
          setSaveError(true);
          setSavedNote(false);
          return;
        }
        setSaveError(false);
        setSavedNote(true);
        window.clearTimeout(noteTimer);
        noteTimer = window.setTimeout(() => setSavedNote(false), 5000);
      });
    };
    jumpRef.current = () => {
      place(openedAt);
      blocks()[openedAt]?.scrollIntoView({ block: "start", behavior: motion() });
      setAway(false);
    };
    const onScroll = () => {
      measure();
      window.clearTimeout(timer);
      timer = window.setTimeout(() => remember(measure()), 2500);
    };
    const flush = () => remember(measure(), true);
    const frame = window.requestAnimationFrame(() => measure());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", flush);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(noteTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [signedIn, locked, lesson.completed, lesson.kind, lesson.id, path.id, label, lang, markForLang]);

  const submit = async () => {
    if (lesson.quiz) {
      const missing = lesson.quiz.filter((question) => answers[question.id] == null);
      if (missing.length) {
        setError(t("Questions left", { count: missing.length }));
        document.getElementById(`quiz-${missing[0].id}`)?.scrollIntoView({ block: "center", behavior: motion() });
        return;
      }
    }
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

  const outcome = result || (lesson.completed ? { passed: lesson.kind !== "assessment" || lesson.score == null || lesson.score >= 60, score: lesson.score, correct: lesson.score === 100 ? lesson.questionCount : null, total: lesson.score === 100 ? lesson.questionCount : null } : null);
  const showResult = Boolean(outcome && (lesson.kind === "assessment" || lesson.completed));
  const hideReview = lesson.kind === "assessment" && lesson.completed;

  return <article className="path-reader">
    {burst && <div className="part-complete" role="status"><CheckCircle2 size={18} /> {t("Part complete")}</div>}
    <div className="section-kicker">{t(path.category)} · {t("LESSON")} {lesson.index + 1}</div>
    <h2>{pick(lesson.title, lesson.titleZh)}</h2>
    {savedNote && <p className="place-saved" role="status">{t("Place saved")}</p>}
    {saveError && <p className="form-error" role="status">{t("The place could not be saved.")}</p>}
    {away && <button type="button" className="text-button read-return" onClick={() => jumpRef.current()}>{t("Back to your place")}</button>}
    {showResult && <div className={outcome.passed ? "result-card" : "result-card failed"} role="status">
      {outcome.score != null && <b className="result-score">{outcome.score}</b>}
      <div>
        <strong>{outcome.passed ? t("Passed") : t("Not yet")}</strong>
        {outcome.correct != null && outcome.total ? <p>{t("Correct count", { correct: outcome.correct, total: outcome.total })}</p> : null}
        <p>{outcome.passed ? t("This lesson is already on your record") : t("Change your answers and submit again.")}</p>
      </div>
    </div>}
    {locked ? (signedIn ? <AccessNote go={go} /> : <button type="button" className="button button-primary" onClick={() => go("auth")}>{t("Log in to read this")}</button>) : <>
      {!hideReview && <LessonBody value={pick(lesson.body, lesson.bodyZh)} bodyRef={bodyRef} />}
      {(lesson.media || []).filter((item) => !String(pick(lesson.body, lesson.bodyZh) || "").includes(item.url)).map((item) => <div className="lesson-media" key={item.url}>{item.kind === "video"
        ? <LessonVideo src={item.url} />
        : <img src={item.url} alt={item.name || ""} />}</div>)}
      {lesson.quiz && <div style={{ marginTop: 18 }}>
        {lesson.quiz.map((question) => {
          const missed = Boolean(result && !result.passed && (result.missed || []).includes(question.id));
          return <fieldset id={`quiz-${question.id}`} key={question.id} className={missed ? "quiz-question missed" : "quiz-question"}>
            <legend>{pick(question.prompt, question.promptZh)}</legend>
            {(pick(question.choices, question.choicesZh) || []).map((choice, index) => <button type="button" key={`${question.id}-${index}`} className={answers[question.id] === index ? "quiz-option selected" : "quiz-option"} onClick={() => setAnswers((current) => ({ ...current, [question.id]: index }))}>{choice}</button>)}
            {missed && <p className="form-error">{t("This answer is not right.")}</p>}
          </fieldset>;
        })}
      </div>}
    </>}
    {error && <p className="form-error">{t(error)}</p>}
    {lesson.review && <div className="quiz-review">{lesson.review.questions.map((question) => {
      const missed = Array.isArray(lesson.review.missed) && lesson.review.missed.includes(question.id);
      const choices = pick(question.choices, question.choicesZh) || question.choices || [];
      return <fieldset key={question.id} className={missed ? "quiz-question missed" : "quiz-question"}><legend>{pick(question.prompt, question.promptZh)}</legend>{choices.map((choice, index) => <p key={index} className={index === question.answer ? "review-right" : ""}>{index === question.answer ? "✓ " : ""}{choice}</p>)}{missed && <p>{t("This answer was not right.")}</p>}</fieldset>;
    })}</div>}
    {!locked && <div className="part-jump">
      <button type="button" disabled={!onPrevious} onClick={onPrevious || undefined}>{t("Previous part")}</button>
      <button type="button" disabled={!onNext} onClick={onNext || undefined}>{t("Next part")}</button>
    </div>}
    {!locked && <div className={pinComplete ? "lesson-actions is-ready" : "lesson-actions"}>
      {!lesson.completed && <button className="button button-primary" disabled={busy} onClick={submit}>{lesson.kind === "assessment" ? t("Submit assessment") : t("Mark lesson as complete")} <Check size={16} /></button>}
      {lesson.completed && onNext && <button className="button button-outline" onClick={onNext}>{t("Next part")} <ArrowRight size={16} /></button>}
      {lesson.completed && path.canCertify && <button className="button button-outline" onClick={() => onCertificate({ type: "lesson", lessonId: lesson.id }).catch((err) => setError(err.message))}>{t("Get the lesson certificate")} <Award size={16} /></button>}
    </div>}
  </article>;
}

function Dashboard({ user, paths, openPath, onCertificate, go, view }) {
  const { lang, t, pick } = useLang();
  const [certificates, setCertificates] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/api/certificates").then((data) => setCertificates(data.certificates)).catch((err) => setError(err.message));
  }, [user.id]);
  const completed = paths.reduce((sum, path) => sum + (path.completedCount || 0), 0);
  const total = paths.reduce((sum, path) => sum + (path.lessonCount || 0), 0);
  const active = certificates.filter((item) => item.status === "valid").length;
  const continuePath = [...paths].filter((path) => path.reading).sort((a, b) => String(b.reading.at).localeCompare(String(a.reading.at)))[0]
    || paths.find((path) => path.access && path.nextLesson);
  const startHere = !continuePath && paths.find((path) => path.id === "AI-FOUNDATION" && path.access);
  const orderedPaths = [...paths].sort((a, b) => {
    const rank = (item) => {
      if (item.reading) return 0;
      if (item.access && item.completedCount > 0 && item.completedCount < item.lessonCount) return 1;
      if (startHere && item.id === startHere.id) return 2;
      if (item.access) return 3;
      return 4;
    };
    return rank(a) - rank(b) || String(a.number).localeCompare(String(b.number));
  });
  const lessonName = continuePath ? pick(continuePath.reading?.title || continuePath.nextLesson?.title, continuePath.reading?.titleZh || continuePath.nextLesson?.titleZh) : "";
  const openContinue = () => continuePath ? openPath(continuePath, continuePath.reading?.id) : go("academy");
  const pathCerts = certificates.filter((item) => item.certType === "path");
  const lessonCerts = certificates.filter((item) => item.certType !== "path");
  const certButton = (item) => <button className="guide-button" key={item.number} onClick={() => onCertificate({ number: item.number })}><small className={item.status === "valid" ? "status-valid" : "status-revoked"}>{t(item.status)}</small><b>{item.number}</b><span>{item.certType === "path" ? pick(item.pathTitle, item.pathTitleZh) : pick(item.lessonTitle, item.lessonTitleZh)}</span><small>{formatDate(item.issuedAt, lang)}</small></button>;
  return <div className="page-wrap dashboard-wrap">
    <div className="dashboard-welcome">
      <div><div className="section-kicker">{t("MEMBER SPACE")}</div><h1>{lang === "zh" ? <>欢迎回来，<br /><em>{user.fullName}。</em></> : <>Welcome back,<br /><em>{user.fullName}.</em></>}</h1><p>{t("You are a member. Your lessons and certificates are stored on this account.")}</p>{view === "mentor" && <button type="button" className="button button-outline button-small" onClick={() => go("admin")}>{t("Your courses")}</button>}{view === "admin" && <button type="button" className="button button-outline button-small" onClick={() => go("admin")}>{t("Admin")}</button>}</div>
      <div className="member-chip"><span className="member-avatar">{user.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><div><b>{user.fullName}</b><small>{t(user.country)} · {t("Member")}</small></div></div>
    </div>
    {continuePath && <button type="button" className="continue-card" onClick={openContinue}><span>{t("Continue learning")}</span><b>{pick(continuePath.title, continuePath.titleZh)}</b><p>{lessonName}</p>{continuePath.reading && <small>{t("You left off here")}</small>}</button>}
    <div className="stats-row">
      <button type="button" className="stat-card" onClick={openContinue}><span>{t("LESSONS COMPLETED")}</span><b>{completed}<small> / {total}</small></b><BookOpen size={19} /></button>
      <button type="button" className="stat-card" onClick={() => go("academy")}><span>{t("ACTIVE LEARNING PATHS")}</span><b>{paths.filter((path) => path.completedCount > 0).length}<small> / {paths.length}</small></b><Compass size={19} /></button>
      <button type="button" className="stat-card" onClick={() => document.getElementById("your-certificates")?.scrollIntoView({ behavior: motion(), block: "start" })}><span>{t("CERTIFICATES EARNED")}</span><b>{active}</b><Award size={19} /></button>
    </div>
    <div className="dashboard-columns">
      <section className="dashboard-panel">
        <div className="panel-heading"><div><div className="section-kicker">{t("CONTINUE LEARNING")}</div><h2>{t("Your learning paths")}</h2></div></div>
        <div className="dashboard-paths">{orderedPaths.map((path) => <button type="button" className="dashboard-path" key={path.id} onClick={() => openPath(path, path.reading?.id)}><span className={`path-icon ${path.color}`}><path.icon size={18} /></span><span className="dash-path-copy"><b>{pick(path.title, path.titleZh)}</b><small>{startHere && path.id === startHere.id ? t("Start here") : path.reading ? `${t("Reading now")}: ${pick(path.reading.title, path.reading.titleZh)}` : `${path.completedCount} ${t("of")} ${path.lessonCount} ${t("lessons")}`} · {path.access ? t("open") : t("locked")}</small><span className="progress-track"><i style={{ width: `${path.lessonCount ? (path.completedCount / path.lessonCount) * 100 : 0}%` }}></i></span></span><span className="icon-button" aria-hidden="true"><ArrowUpRight size={17} /></span></button>)}</div>
      </section>
      <aside className="dashboard-panel achievement-panel" id="your-certificates">
        <div className="section-kicker">{t("YOUR CERTIFICATES")}</div>
        {error && <p className="form-error">{t(error)}</p>}
        {certificates.length === 0 && <p>{t("Finish a path, then generate its certificate. A second click will not create another number.")}</p>}
        {pathCerts.length > 0 && <h3>{t("Path certificates")}</h3>}
        {pathCerts.map(certButton)}
        {lessonCerts.length > 0 && <h3>{t("Lesson certificates")}</h3>}
        {lessonCerts.map(certButton)}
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

function GuideBody({ text }) {
  return text.split("\n\n").map((paragraph, index) => {
    const trimmed = paragraph.trim();
    if (trimmed.startsWith("## ")) return <h3 key={index}>{trimmed.slice(3)}</h3>;
    return <p key={index}>{trimmed}</p>;
  });
}

function Guidance({ go, user, view }) {
  const { lang, t, pick } = useLang();
  const [guides, setGuides] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [error, setError] = useState("");
  const showMentor = user?.role === "mentor" || (user?.role === "admin" && view === "mentor");
  useEffect(() => {
    api("/api/guidance").then((data) => {
      setGuides(data.guides || []);
      setActiveId((current) => current || data.guides?.[0]?.id || null);
    }).catch((err) => setError(err.message));
  }, [user?.id, user?.role]);
  const visible = guides.filter((guide) => guide.audience !== "mentor" || showMentor);
  const memberGuides = visible.filter((guide) => guide.audience !== "mentor");
  const mentorGuides = visible.filter((guide) => guide.audience === "mentor");
  const active = visible.find((guide) => guide.id === activeId) || visible[0];
  const guideButton = (guide) => <button className={guide.id === active?.id ? "guide-button active" : "guide-button"} key={guide.id} onClick={() => setActiveId(guide.id)}><small>{t(guide.tag)}</small><b>{pick(guide.title, guide.titleZh)}</b></button>;
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("Guidance")}</div><h1>{lang === "zh" ? <>不会的时候<br /><em>先看这里。</em></> : <>Read this<br /><em>when you are unsure.</em></>}</h1><p>{t("Members can read how the site and the courses work. A mentor also has a first-week guide.")}</p></div>
    {error && <p className="form-error">{t(error)}</p>}
    <div className="guide-layout">
      <div>
        {memberGuides.length > 0 && <p className="guide-group">{t("For members")}</p>}
        {memberGuides.map(guideButton)}
        {mentorGuides.length > 0 && <p className="guide-group">{t("For mentors")}</p>}
        {mentorGuides.map(guideButton)}
      </div>
      {active && <article className="guide-reader"><div className="section-kicker">{t(active.tag)}</div><h2>{pick(active.title, active.titleZh)}</h2>{active.locked ? <><p>{pick(active.summary, active.summaryZh)}</p>{!user ? <button type="button" className="button button-primary" onClick={() => go("auth")}>{t("Log in to read this")}</button> : <AccessNote go={go} />}</> : <GuideBody text={pick(active.body, active.bodyZh)} />}</article>}
    </div>
  </div>;
}

function Community({ user, go }) {
  const { lang, t, pick } = useLang();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [headline, setHeadline] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [introNote, setIntroNote] = useState("");
  const [introError, setIntroError] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    api("/api/community").then((next) => {
      setData(next);
      setHeadline(next.introduction?.headline || "");
      setLookingFor(next.introduction?.lookingFor || "");
    }).catch((err) => setError(err.message));
  }, [user?.id]);
  const saveIntro = async (event) => {
    event.preventDefault();
    setIntroError("");
    setIntroNote("");
    try {
      const saved = await api("/api/community/introduction", { method: "POST", body: { headline, lookingFor } });
      setIntroNote(t("Your introduction is in the directory."));
      const next = await api("/api/community");
      setData({ ...next, introduction: saved.introduction });
    } catch (err) {
      setIntroError(err.message);
    }
  };
  return <div className="page-wrap">
    <div className="page-hero"><div className="section-kicker">{t("THE NEXT STEP")}</div><h1>{lang === "zh" ? <>来参加下一次<br /><em>对接。</em></> : <>Join the next<br /><em>introduction.</em></>}</h1><p>{t("The next introduction is a small room. Each person brings one request: a buyer, a supplier, or a partner. The list on this page names the gatherings, with the date and place. Contact CAFEN for a seat.")}</p></div>
    <div className="community-grid">
      <div className="community-feature"><Users size={28} /><div className="section-kicker light">{t("THE NEXT STEP")}</div><h2>{lang === "zh" ? <>每人带一个<br />请求。</> : <>Each person brings<br />one request.</>}</h2><p>{t("Tell CAFEN the buyer, supplier, or partner you want to meet. We open a seat when the next gathering is set.")}</p><button className="button button-light" onClick={() => go("contact", { note: t("I would like a seat at the next introduction. I want to meet: ") })}>{t("Join our network")} <ArrowRight size={16} /></button></div>
      <div className="community-side"><div className="section-kicker">{t("THE GATHERINGS")}</div><h2>{t("These are the introductions")}</h2>{data && data.events.length === 0 && <div className="price-note">{t("No gatherings are listed yet.")}</div>}{[t("Upcoming"), t("Finished gatherings")].map((label) => {
        const today = new Date().toISOString().slice(0, 10);
        const rows = (data?.events || []).filter((event) => (label === t("Upcoming") ? String(event.date || "") >= today : String(event.date || "") < today));
        if (!rows.length) return null;
        return <div key={label}><h3>{label}</h3>{rows.map((event) => <div className="event-row" key={event.id}><b>{pick(event.title, event.titleZh)}</b><span>{formatDate(event.date, lang)} · {pick(event.location, event.locationZh)}</span>{event.locked ? <button type="button" className="text-button" onClick={() => go("contact")}>{t("Ask CAFEN to join")}</button> : <p>{pick(event.summary, event.summaryZh)}</p>}</div>)}</div>;
      })}</div>
    </div>
    <div className="member-board">
      <div className="section-kicker">{t("MEMBER DIRECTORY")}</div>
      {error && <p className="form-error">{t(error)}</p>}
      {user && <form className="intro-form" onSubmit={saveIntro}>
        <label htmlFor="intro-who">{t("Who you want to meet")}</label>
        <input id="intro-who" value={headline} onChange={(event) => setHeadline(event.target.value)} required />
        <label htmlFor="intro-offer">{t("What you can offer")}</label>
        <textarea id="intro-offer" value={lookingFor} onChange={(event) => setLookingFor(event.target.value)} required rows={3} />
        {introError && <p className="form-error">{t(introError)}</p>}
        {introNote && <p className="price-note">{introNote}</p>}
        <button className="button button-primary" type="submit">{t("Save introduction")}</button>
      </form>}
      {!user && <><p className="price-note">{t("The directory lists member companies after an administrator opens the account. Contact CAFEN and we will set this up.")}</p><button type="button" className="button button-outline" onClick={() => go("contact")}>{t("Contact CAFEN")} <ArrowRight size={16} /></button></>}
      {user && <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search the directory")} /></label>}
      {user && !(data?.members || []).length && <p className="price-note">{t("Companies appear here after an admin adds them.")}</p>}
      <div className="member-list">{(data?.members || []).filter((member) => {
        const hay = `${member.companyName} ${member.country} ${member.companyAbout} ${member.headline}`.toLowerCase();
        return hay.includes(query.trim().toLowerCase());
      }).map((member) => <article className="member-row" key={member.id}><b>{member.companyName || member.headline}</b>{member.country && <small>{t(member.country)}</small>}{member.headline && member.companyName && <p>{member.headline}</p>}{member.lookingFor && <p>{member.lookingFor}</p>}{member.companyAbout && <p>{member.companyAbout}</p>}</article>)}</div>
    </div>
  </div>;
}

function Settings({ user, onSaved }) {
  const { lang, t } = useLang();
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [country, setCountry] = useState(user.country);
  const [companyName, setCompanyName] = useState(user.companyName || "");
  const [companyAbout, setCompanyAbout] = useState(user.companyAbout || "");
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
      const data = await api("/api/account", { method: "PATCH", body: { fullName, email, country, companyName, companyAbout, currentPassword, newPassword } });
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
    <label htmlFor="settings-company">{t("Company")}</label>
    <input id="settings-company" value={companyName} onChange={(event) => setCompanyName(event.target.value)} />
    <label htmlFor="settings-about">{t("What the company does")}</label>
    <textarea id="settings-about" value={companyAbout} onChange={(event) => setCompanyAbout(event.target.value)} rows={3} />
    <label htmlFor="settings-current">{t("Current password")}</label>
    <SecretField id="settings-current" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" />
    <label htmlFor="settings-new">{t("New password")}</label>
    <SecretField id="settings-new" value={newPassword} onChange={setNewPassword} autoComplete="new-password" />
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

function SecretField({ id, value, onChange, autoComplete, required = false, minLength }) {
  const { t } = useLang();
  const [show, setShow] = useState(false);
  const Icon = show ? EyeOff : Eye;
  return <div className="secret-field"><input id={id} type={show ? "text" : "password"} value={value} onChange={(event) => onChange(event.target.value)} autoComplete={autoComplete} required={required} minLength={minLength} /><button type="button" onClick={() => setShow((current) => !current)} aria-label={show ? t("Hide") : t("Show")}><Icon size={18} /></button></div>;
}

function Auth({ onSuccess, go, mode, setMode }) {
  const { lang, t } = useLang();
  const countdown = useCountdown(Date.parse(JOIN_CLOSES_AT));
  const register = mode === "register" && countdown.open;
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [country, setCountry] = useState("China");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (register) await api("/api/auth/register", { method: "POST", body: { fullName, email, password, country } });
      else await api("/api/auth/login", { method: "POST", body: { email, password } });
      await onSuccess();
    } catch (err) {
      const known = t(err.message);
      setError(lang === "zh" && known === err.message ? "登录没有成功。请再试一次。" : known);
    } finally {
      setBusy(false);
    }
  };
  return <div className="page-wrap verify-wrap"><form className="verify-card auth-card" onSubmit={submit}>
    <div className="section-kicker">{register ? t("JOIN FREE") : t("WELCOME BACK")}</div>
    <h1>{register ? (lang === "zh" ? <>注册<br /><em>成为会员。</em></> : <>Create your<br /><em>account.</em></>) : (lang === "zh" ? <>登录<br /><em>你的空间。</em></> : <>Log in to<br /><em>your space.</em></>)}</h1>
    <p>{register ? t("Your account opens now. You are a member. No waiting for a letter.") : t("Log in with your email. A member sees every published course.")}</p>
    {register && <><label htmlFor="join-name">{t("Full name")}</label><input id="join-name" value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" required /></>}
    <label htmlFor="login-email">{t("Email")}</label>
    <input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
    <label htmlFor="login-password">{t("Password")}</label>
    <SecretField id="login-password" value={password} onChange={setPassword} autoComplete={register ? "new-password" : "current-password"} required={register} minLength={register ? 8 : undefined} />
    {register && <><label htmlFor="join-country">{t("Country")}</label><select id="join-country" value={country} onChange={(event) => setCountry(event.target.value)}>{COUNTRIES.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></>}
    {error && <p className="form-error">{t(error)}</p>}
    <button className="button button-primary full" disabled={busy} type="submit">{register ? t("Create account") : t("Log in")} <ArrowRight size={16} /></button>
    {countdown.open && <p className="auth-reset"><button type="button" className="inline-link" onClick={() => { setError(""); setMode(register ? "login" : "register"); }}>{register ? t("Log in") : t("Create account")}</button></p>}
    {!countdown.open && <p className="price-note">{t("Registration has closed. Contact CAFEN to open an account.")}</p>}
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
  return { id: null, title: "", titleZh: "", description: "", descriptionZh: "", category: "TECHNOLOGY", level: "Foundation", duration: "", status: "draft", lessons: [blankLesson()] };
}

function PathAdmin({ ownOnly = false, onOpenCourse }) {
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
  const [preview, setPreview] = useState(null);
  const editorRef = useRef(null);
  const filled = useRef("");
  const clean = useRef(true);

  const load = async (keepId) => {
    const data = await api(ownOnly ? "/api/admin/paths?scope=own" : "/api/admin/paths");
    setPaths(data.paths);
    if (keepId) {
      const match = data.paths.find((item) => item.id === keepId);
      if (match) setDraft(structuredClone(match));
      setLoaded((value) => value + 1);
    }
  };

  useEffect(() => {
    setDraft(null);
    clean.current = true;
    load().catch((err) => setError(err.message));
  }, [ownOnly]);

  useEffect(() => {
    const onLeave = (event) => {
      if (clean.current) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, []);

  const leaveDraft = () => {
    if (clean.current) return true;
    const ok = window.confirm(t("You have unsaved changes."));
    if (ok) clean.current = true;
    return ok;
  };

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

  const save = async (status) => {
    const next = { ...draftWithPage(), status };
    if (!String(next.title || "").trim()) {
      setError("Enter a title.");
      return;
    }
    setDraft(next);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const data = await api(next.id ? `/api/admin/paths/${next.id}` : "/api/admin/paths", {
        method: next.id ? "PATCH" : "POST",
        body: next
      });
      setMessage(`${data.path.title} ${status === "published" ? t("was published.") : t("was saved as a draft.")}`);
      clean.current = true;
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
        <button className="button button-primary button-small" type="button" onClick={() => { if (!leaveDraft()) return; clean.current = false; setDraft(blankPath()); setPageIndex(0); setDocLang("en"); setRenaming(false); setMessage(""); setError(""); }}>{t("Add a course")}</button>
        {(draft && !draft.id ? [draft] : []).concat([...paths].sort((a, b) => Number(a.status !== "draft") - Number(b.status !== "draft"))).map((item) => {
          const open = draft && (draft.id ? draft.id === item.id : item === draft);
          const lessons = open ? draft.lessons : [];
          return <div key={item.id || "new-path"}>
            <button type="button" className={open ? "guide-button active" : "guide-button"} onClick={() => { if (open || !leaveDraft()) return; setDraft(item === draft ? item : structuredClone(paths.find((path) => path.id === item.id) || item)); setPageIndex(0); setDocLang("en"); setRenaming(false); setMessage(""); setError(""); }}><b>{item.title || t("Add a course")}</b><span>{item.titleZh}</span><small className={item.status === "draft" ? "path-status is-draft" : "path-status"}>{item.status === "published" ? t("Published") : t("Draft")}</small></button>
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
      {draft && <form className="path-editor" onInput={() => { clean.current = false; }} onSubmit={(event) => { event.preventDefault(); save("published"); }}>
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
              <label className="media-picker">{t("Import")}<input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file || !editorRef.current) return;
                setError("");
                try {
                  editorRef.current.innerHTML = sanitizePastedHtml(await readDocx(file));
                  clean.current = false;
                } catch (err) {
                  setError(err.message || "That document could not be read.");
                }
              }} /></label>
            </div>
            <div ref={editorRef} className="word-page" contentEditable role="textbox" aria-label={t("Lesson notes")} data-placeholder={t("Write here. Put a photo or video wherever the cursor is.")} suppressContentEditableWarning onPaste={(event) => {
              const html = event.clipboardData?.getData("text/html");
              const plain = event.clipboardData?.getData("text/plain");
              if (!html && !plain) return;
              event.preventDefault();
              const source = html || String(plain).split(/\n{2,}/).map((part) => `<p>${part.replace(/\n/g, "<br>")}</p>`).join("");
              document.execCommand("insertHTML", false, sanitizePastedHtml(source));
              clean.current = false;
            }} />
            <div className="sheet-bar">
              <div className="sheet-langs">
                <button type="button" className={docLang === "en" ? "sheet active" : "sheet"} onClick={() => openLang("en")}>English</button>
                <button type="button" className={docLang === "zh" ? "sheet active" : "sheet"} onClick={() => openLang("zh")}>中文</button>
              </div>
            </div>
          </div>}
        </>}
        <div className="path-editor-actions">
          <button className="button button-outline" disabled={busy} type="button" onClick={() => {
            const next = draftWithPage();
            const lesson = next?.lessons?.[pageIndex];
            if (!lesson) return;
            setPreview({ title: docLang === "zh" ? (lesson.titleZh || lesson.title) : lesson.title, html: docLang === "zh" ? lesson.bodyZh : lesson.body });
          }}>{t("Preview this part")}</button>
          <button className="button button-outline" disabled={busy} type="button" onClick={() => save("draft")}>{t("Save draft")}</button>
          <button className="button button-primary" disabled={busy} type="submit">{t("Publish")}</button>
          {draft.id && draft.status === "published" && <button className="button button-outline" disabled={busy} type="button" onClick={() => onOpenCourse?.(draft)}>{t("Open as a member")}</button>}
          {draft.id && <button className="button button-outline" disabled={busy} type="button" onClick={() => setAskDelete(true)}>{t("Delete path")}</button>}
        </div>
        <p className="price-note">{draft.status === "published" ? t("Published") : t("Draft")}. {t("A draft stays hidden until you publish it.")}</p>
      </form>}
    </div>
    {askDelete && draft?.id && <ConfirmDialog title={`${t("Delete")} ${draft.title}?`} body={t("This cannot be undone.")} busy={busy} onCancel={() => setAskDelete(false)} onConfirm={remove} />}
    {preview && <div className="modal-backdrop" onClick={() => setPreview(null)}><div className="lesson-modal" onClick={(event) => event.stopPropagation()}><button type="button" className="modal-close" onClick={() => setPreview(null)} aria-label={t("Close")}>×</button><h2>{preview.title}</h2><LessonBody value={preview.html} /></div></div>}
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

function MentorProgress() {
  const { t } = useLang();
  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const [course, setCourse] = useState("all");
  const [unfinished, setUnfinished] = useState(false);
  useEffect(() => {
    api("/api/mentor/progress").then((data) => setMembers(data.members || [])).catch((err) => setError(err.message));
  }, []);
  const courses = [];
  for (const member of members) {
    for (const path of member.paths || []) {
      if (!courses.some((item) => item.id === path.id)) courses.push({ id: path.id, title: path.title });
    }
  }
  const shown = members.map((member) => ({
    ...member,
    paths: (member.paths || []).filter((path) => (course === "all" || path.id === course) && (!unfinished || path.completedCount < path.lessonCount))
  })).filter((member) => member.paths.length > 0);
  return <div>
    {error && <p className="form-error">{t(error)}</p>}
    <div className="filter-row">
      <select value={course} onChange={(event) => setCourse(event.target.value)} aria-label={t("Filter by course")}>
        <option value="all">{t("All courses")}</option>
        {courses.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
      <button type="button" className={unfinished ? "active" : ""} aria-pressed={unfinished} onClick={() => setUnfinished((value) => !value)}>{t("Not finished")}</button>
    </div>
    {!error && members.length === 0 && <p className="price-note">{t("No members are assigned to you yet.")}</p>}
    {members.length > 0 && shown.length === 0 && <p className="price-note">{t("Nothing matches this filter.")}</p>}
    {shown.map((member) => <section className="progress-member" key={member.id}>
      <h2>{member.fullName}</h2>
      <p className="price-note">{t(member.country)}</p>
      {member.paths.map((path) => <div className="progress-path" key={path.id}>
        <b>{path.title}</b>
        <small>{path.completedCount} {t("of")} {path.lessonCount} {t("lessons")}{path.status === "draft" ? ` · ${t("Draft")}` : ""}{path.certificate ? ` · ${path.certificate.number}` : ""}</small>
        <ul>{path.lessons.map((lesson) => <li key={lesson.id}>{lesson.completed ? "✓" : "·"} {lesson.title}{lesson.score != null ? ` · ${lesson.score}%` : ""}{lesson.stopped ? ` · ${t("Stopped here")}` : ""}</li>)}</ul>
      </div>)}
    </section>)}
  </div>;
}

function Admin({ currentUserId, tab, role, onOpenCourse }) {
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
  const [newRole, setNewRole] = useState("member");
  const [creating, setCreating] = useState(false);
  const [pendingAccount, setPendingAccount] = useState(null);
  const [memberQuery, setMemberQuery] = useState("");
  const load = async (value = query) => {
    const data = await api(`/api/admin/users?q=${encodeURIComponent(value)}`);
    setAccounts(data.accounts);
    setDrafts(Object.fromEntries(data.accounts.map((account) => [account.id, { membershipTier: account.membershipTier, role: account.role, companyName: account.companyName || "", companyAbout: account.companyAbout || "", memberIds: account.memberIds || [] }])));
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
      const data = await api(`/api/admin/users/${account.id}`, { method: "PATCH", body: { ...draft, membershipTier: "premium" } });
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
      const data = await api("/api/admin/users", { method: "POST", body: { fullName, email, password, country, membershipTier: "premium", role: newRole } });
      setFullName("");
      setEmail("");
      setPassword("");
      setMembershipTier("free");
      setNewRole("member");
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
  const mentor = role === "mentor";
  const shown = mentor ? (tab === "progress" ? "progress" : "paths") : tab;
  const memberIdsOf = (list) => [...(list || [])].map(Number).sort((a, b) => a - b).join(",");
  return <div className="page-wrap admin-page">
    <div className="page-hero"><div className="section-kicker">{mentor ? t("Mentor") : t("ADMIN")}</div><h1>{mentor ? (lang === "zh" ? <>你的课程<br /><em>和学员进度。</em></> : <>Your courses<br /><em>and learner progress.</em></>) : (lang === "zh" ? <>管理<br /><em>账号与课程。</em></> : <>Manage<br /><em>accounts and paths.</em></>)}</h1><p>{mentor ? t("Save a course as a draft, or publish it for members. You can edit courses you created. Progress appears for the members an administrator assigned to you.") : t("Create an account, set the company shown in the directory, or change a membership. Add, edit, or delete a learning path and its lessons. The heritage page works the same way.")}</p></div>
    {shown === "paths" ? <PathAdmin ownOnly={mentor} onOpenCourse={onOpenCourse} /> : shown === "heritage" ? <HeritageAdmin /> : shown === "progress" ? <MentorProgress /> : <>
    {error && <p className="form-error">{t(error)}</p>}
    {message && <p className="price-note">{message}</p>}
    <form className="admin-create" onSubmit={createAccount}>
      <div><label>{t("Full name")}</label><input value={fullName} onChange={(event) => setFullName(event.target.value)} required /></div>
      <div><label>{t("Email")}</label><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
      <div><label>{t("Password")}</label><SecretField id="admin-password" value={password} onChange={setPassword} autoComplete="new-password" required minLength={8} /></div>
      <div><label>{t("Country")}</label><select value={country} onChange={(event) => setCountry(event.target.value)}>{COUNTRIES.map((item) => <option key={item} value={item}>{t(item)}</option>)}</select></div>
      <div><label>{t("Role")}</label><select value={newRole} onChange={(event) => setNewRole(event.target.value)}><option value="member">{t("Member")}</option><option value="mentor">{t("Mentor")}</option><option value="admin">{t("Admin")}</option></select></div>
      <button className="button button-primary" disabled={creating} type="submit">{t("Create account")}</button>
    </form>
    <form className="academy-toolbar" onSubmit={(event) => { event.preventDefault(); load().catch((err) => setError(err.message)); }}>
      <div className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Search by name or email")} /></div>
      <button className="button button-outline button-small" type="submit">{t("Search")}</button>
    </form>
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{t("Name")}</th><th>{t("Company")}</th><th>{t("What the company does")}</th><th>{t("Role")}</th><th></th></tr></thead><tbody>
      {accounts.map((account) => {
        const draft = drafts[account.id] || account;
        const changed = draft.role !== account.role || draft.companyName !== (account.companyName || "") || draft.companyAbout !== (account.companyAbout || "") || memberIdsOf(draft.memberIds) !== memberIdsOf(account.memberIds);
        const members = accounts.filter((item) => item.role === "member");
        return <React.Fragment key={account.id}>
        <tr>
          <td>{account.fullName}{account.id === currentUserId ? <small> · {t("You")}</small> : ""}<br /><small>{account.email}</small></td>
          <td><input value={draft.companyName || ""} onChange={(event) => setDrafts((current) => ({ ...current, [account.id]: { ...draft, companyName: event.target.value } }))} /></td>
          <td><textarea value={draft.companyAbout || ""} onChange={(event) => setDrafts((current) => ({ ...current, [account.id]: { ...draft, companyAbout: event.target.value } }))} /></td>
          <td><select value={draft.role} disabled={account.id === currentUserId} onChange={(event) => setDrafts((current) => ({ ...current, [account.id]: { ...draft, role: event.target.value } }))}><option value="member">{t("Member")}</option><option value="mentor">{t("Mentor")}</option><option value="admin">{t("Admin")}</option></select></td>
          <td>
            <button className="text-button" disabled={!changed || savingId === account.id} onClick={() => save(account)}>{t("Save")}</button>
            <button className="text-button" disabled={account.id === currentUserId || savingId === account.id} onClick={() => setPendingAccount(account)}>{t("Delete")}</button>
          </td>
        </tr>
        {(draft.role === "mentor" || draft.role === "admin") && <tr><td colSpan={6}><fieldset className="mentor-assign"><legend>{t("Can view progress of")}</legend>{members.length === 0 ? <p>{t("No member accounts yet.")}</p> : <><input className="member-filter" value={memberQuery} onChange={(event) => setMemberQuery(event.target.value)} placeholder={t("Filter by name")} /><div>{members.filter((member) => member.fullName.toLowerCase().includes(memberQuery.trim().toLowerCase())).map((member) => <label key={member.id}><input type="checkbox" checked={(draft.memberIds || []).map(Number).includes(member.id)} onChange={(event) => {
          const currentIds = new Set((draft.memberIds || []).map(Number));
          if (event.target.checked) currentIds.add(member.id); else currentIds.delete(member.id);
          setDrafts((current) => ({ ...current, [account.id]: { ...draft, memberIds: [...currentIds] } }));
        }} />{member.fullName}</label>)}</div></>}</fieldset></td></tr>}
        </React.Fragment>;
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

function GalleryViewer({ gallery, setGallery }) {
  const { t } = useLang();
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setGallery(null);
      if (event.key === "ArrowLeft" && gallery.photos.length > 1) setGallery((current) => ({ ...current, index: (current.index + current.photos.length - 1) % current.photos.length }));
      if (event.key === "ArrowRight" && gallery.photos.length > 1) setGallery((current) => ({ ...current, index: (current.index + 1) % current.photos.length }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gallery.photos.length, setGallery]);
  return <div className="modal-backdrop" onClick={() => setGallery(null)}>
    <div className="photo-viewer" onClick={(event) => event.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setGallery(null)} aria-label={t("Close")}>×</button>
      <img src={gallery.photos[gallery.index]?.url} alt={gallery.title || ""} />
      {gallery.photos.length > 1 && <div className="photo-nav"><button type="button" onClick={() => setGallery((current) => ({ ...current, index: (current.index + current.photos.length - 1) % current.photos.length }))}>‹</button><button type="button" onClick={() => setGallery((current) => ({ ...current, index: (current.index + 1) % current.photos.length }))}>›</button></div>}
    </div>
  </div>;
}

function CertificateModal({ certificate, onClose }) {
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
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
    <p>{t("Tell us what you need.")} {t("A short note is enough. We read every message.")} {t("Please send this to dannyngtw@gmail.com.")}</p>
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
      <p>{t("The letter is ready. Copy it, or open it in your email app.")}</p>
      <a id="contact-send" className="button button-primary" href={mailHref}>{t("Send message")}</a>
      <textarea id="contact-draft" readOnly value={draft} rows={8} aria-label={t("Message to copy")} />
      <button type="button" className="button button-outline" onClick={copyDraft}>{copied ? t("Copied") : t("Copy message")}</button>
      {copyHint && <p className="price-note">{t("Select the message above and copy it.")}</p>}
    </div>}
  </form></div>;
}

function Footer({ go, user }) {
  const { t } = useLang();
  return <footer className="footer"><div className="footer-main"><div className="footer-brand"><img src="/favicon.png?v=4" alt="CAFEN logo" /><div><b>CAFEN</b><small>CHINA–ASEAN FEMALE ENTREPRENEURS NETWORK</small></div></div><p>{t("Empowering women. Connecting markets. Building the future.")}</p><div className="footer-links">{user && <button onClick={() => go("home")}>{t("Back to the website")}</button>}<button onClick={() => go("about")}>{t("About")}</button><button onClick={() => go("heritage")}>{t("Heritage")}</button><button onClick={() => go("academy")}>{t("Academy")}</button><button onClick={() => go("guidance")}>{t("Guidance")}</button><button onClick={() => go("community")}>{t("Community")}</button><button onClick={() => go("contact")}>{t("Contact")}</button><button onClick={() => go("verify")}>{t("Verify certificate")}</button><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></div></div><div className="footer-bottom"><span>© 2026 CAFEN</span><span>LEARN · CONNECT · GROW</span></div></footer>;
}

createRoot(document.getElementById("root")).render(<LanguageProvider><App /></LanguageProvider>);
