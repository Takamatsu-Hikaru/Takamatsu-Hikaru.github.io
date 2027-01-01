"use client";

import { Children, createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import About from "./about";
import { mountParticles } from "./particles";
import { mountShore } from "./shore";
import CommunityArt from "./community-art";
import articles from "../content/blog/articles.json";

const github = "https://github.com/Takamatsu-Hikaru";
const email = "zhubofan.ai@gmail.com";
const wechat = "zzz3118582688";

type Language = "zh" | "en";
const LanguageContext = createContext<Language>("en");
const useChinese = () => useContext(LanguageContext) === "zh";

const navigation = [
  ["top", "Home", "首页"], ["blog", "Blog", "个人博客"], ["notes", "Notes", "研究笔记"],
  ["research", "Research", "研究"], ["projects", "Projects", "项目"],
  ["community", "Community", "开源社区"], ["journey", "Experience", "个人经历"],
  ["about", "About Me", "自我介绍"],
] as const;

function useSiteLanguage() {
  const [lang, setLang] = useState<Language>("en");
  useLayoutEffect(() => {
    function read() {
      const param = new URLSearchParams(location.search).get("lang");
      let preferred: string | null = null;
      try {
        if (param === "zh" || param === "en") localStorage.setItem("bofan-language", param);
        preferred = localStorage.getItem("bofan-language");
      } catch { /* The URL still works with storage disabled. */ }
      const value = param === "zh" || param === "en" ? param : preferred === "zh" ? "zh" : "en";
      setLang(value);
    }
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("pageshow", read);
    };
  }, []);
  useLayoutEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);

  function toggleLanguage() {
    const next = lang === "en" ? "zh" : "en";
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    try { history.replaceState(history.state, "", url.href); } catch { /* file: preview */ }
    try { localStorage.setItem("bofan-language", next); } catch { /* Private mode */ }
    // Keep the current section in place when translated paragraphs reflow.
    const edge = document.querySelector(".masthead")?.getBoundingClientRect().bottom ?? 0;
    const reading = Array.from(document.querySelectorAll("main > section, #lighthouse"))
      .find(section => section.getBoundingClientRect().bottom > edge + 10);
    const before = reading?.getBoundingClientRect().top;
    flushSync(() => setLang(next));
    if (reading && before !== undefined) {
      const shift = reading.getBoundingClientRect().top - before;
      if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" });
    }
  }
  return { lang, toggleLanguage };
}

const research = [
  {
    title: "Spec2Repo",
    url: "https://openenvision.org/Spec2Repo/",
    credit: { en: "Co-author Benchmarking Repository Construction against Behavioral Specifications", zh: "共同作者 基于行为规范评测代码仓库构建能力" },
  },
  {
    title: "Real2SimHub",
    url: "https://real2simhub.github.io/",
    credit: { en: "Contributor Real2SimLab", zh: "贡献者 Real2SimLab" },
    acknowledgments: "https://arxiv.org/pdf/2611.34849#page=11",
  },
  {
    title: "Autoresearch for Diffusion Cache",
  },
];

const projects: [name: string, url: string, role: "Owner" | "Contributor", stars?: string][] = [
  ["AI Research Guide", github + "/AI-Research-Guide", "Owner", "250+ stars"],
  ["Nexus", github + "/NLI_Code", "Owner"],
  ["AI Island", github + "/AI-island", "Owner"],
  ["JaegerHarness", github + "/JeagerHarness", "Owner"],
  ["ClawMark", "https://github.com/evolvent-ai/ClawMark", "Contributor"],
  ["InstAgent", "https://instagent01.github.io/", "Contributor"],
  ["OpenWorld", "https://github.com/SihanXU/openworld", "Contributor"],
  ["Robots’ Last Exam", "https://robots-last-exam.com/", "Contributor"],
];

const communities = [
  {
    name: "UESTC AI Club",
    logo: "/blog/guide/logo-mark.png",
    description: "",
    links: [
      ["Website", "https://uestcai.top/"],
      ["Wiki", "https://wiki.uestcai.top/"],
    ],
  },
];

const experience = [
  {
    logo: "/experience/pku.webp",
    en: ["Oct 2026 – present", "Peking University", "Research Intern", "Embodied AI Visual Coding"],
    zh: ["2026 年 10 月至今", "北京大学", "实习", "具身智能与 Visual Coding"],
  },
  {
    logo: "/experience/huaxi.webp",
    en: ["Aug 2026 – present", "DealTech / Huaxi Shuyi", "Research Intern", "Agentic AI deployment", "Startup"],
    zh: ["2026 年 8 月至今", "德工智能 / 华西数医", "实习", "Agentic AI 产业落地", "初创公司"],
  },
  {
    logo: "/experience/shanghaitech.webp",
    en: ["Jun – Aug 2026", "ShanghaiTech University", "Research Intern", "Embodied Agents"],
    zh: ["2026 年 6 月至 8 月", "上海科技大学", "实习", "具身智能体"],
  },
  {
    logo: "/experience/sjtu.webp",
    en: ["Mar – Jul 2026", "Shanghai Jiao Tong University", "Research Intern", "Autoresearch for Diffusion Cache"],
    zh: ["2026 年 3 月至 7 月", "上海交通大学", "实习", "Diffusion Cache 的 Autoresearch"],
  },
  {
    logo: "/experience/uestc.webp",
    en: ["Sep 2025 – present", "University of Electronic Science and Technology of China", "B.Sc. in Computer Science, Honors College"],
    zh: ["2025 年 9 月至今", "电子科技大学", "本科 英才学院 计算机科学与技术"],
  },
];

const covers = new Map(articles.map(post => [post.slug, "/blog/" + post.image]));

const blogPosts = [
  {
    slug: "year-end-2026",
    date: "2027.01.01",
    zh: {
      href: "/blog/year-end-2026.html",
      title: "年终总结：天地如此浩瀚 如何自洽其中",
      summary: "从人生不必追求全局最优，到殊途而各有其乐；从不必成为 somebody，到认真地做事情；从技术浪潮中的虚无感，到依然愿意保留自己的爱、兴趣与温柔。",
    },
    en: {
      href: "/blog/year-end-2026-en.html",
      title: "Looking Back on 2026: How Do I Make Peace with Myself in a World So Vast?",
      summary: "On finding joy in different paths, doing good work without needing to be somebody, and holding on to what we love as technology upends our sense of purpose.",
    },
  },
  {
    slug: "leadership-learning-impact",
    date: "2026.10.21",
    zh: {
      href: "/blog/leadership-learning-impact.html",
      title: "从 Leadership 到 Learning，再到 Impact",
      summary: "办 AI 社比赛、建设 Wiki 和入门指南的经历，以及我对 Leadership、Learning 和 Impact 的思考。",
    },
    en: {
      href: "/blog/leadership-learning-impact-en.html",
      title: "From Leadership to Learning, and on to Impact",
      summary: "Running an AI club competition, building a Wiki and a getting-started guide, and thinking through leadership, learning, and impact.",
    },
  },
  {
    slug: "more-papers-now-what",
    date: "2026.10.05",
    zh: {
      href: "/blog/more-papers-now-what.html",
      title: "投稿越来越多，然后呢？",
      summary: "投稿、评审与职业回报怎样形成一个越转越快的循环；当六万篇都认真，研究、判断与生活又该怎么继续。",
    },
    en: {
      href: "/blog/more-papers-now-what-en.html",
      title: "More Papers. Now What?",
      summary: "How submissions, peer review, and career rewards feed an accelerating cycle—and what remains when all sixty thousand papers are earnest, solid work.",
    },
  },
  {
    slug: "embodied-notes",
    date: "2026.09.07",
    zh: {
      href: "/blog/embodied-notes.html",
      title: "具身智能随想",
      summary: "一些关于 VLA/WAM、coding agent 构建环境、具身 Harness、物理与语义 grounding 的阶段性想法。",
    },
    en: {
      href: "/blog/embodied-notes-en.html",
      title: "Notes on Embodied Intelligence: Thoughts in Progress",
      summary: "Working notes on VLA/WAM, coding agents as world builders, embodied harnesses, task-relevant physics, and semantic grounding.",
    },
  },
  {
    slug: "research-checkpoint",
    date: "2026.09.01",
    zh: {
      href: "/blog/research-checkpoint.html",
      title: "大一年终总结：顿觉天地宽",
      summary: "暑假一直在忙，一直想写这样的一个总结。见到很大的世界，思绪很多，所以写给自己，作为我 world model 的一个 checkpoint。",
    },
    en: {
      href: "/blog/research-checkpoint-en.html",
      title: "My Freshman-Year Review: The World Suddenly Opens Wide",
      summary: "I have been busy all summer and have long wanted to write a review like this. I am writing it for myself as a checkpoint of my world model.",
    },
  },
] as const;

function Arrow({ direction = "out" }: { direction?: "out" | "up" }) {
  return <svg aria-hidden="true" className="arrow" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
    <path d={direction === "out" ? "M3 13 13 3M4 3h9v9" : "M8 14V2m-5 5 5-5 5 5"} />
  </svg>;
}

// The original Hikaru signature, arranged in pen order. Each stroke has
// a writing time and an optional pause while the pen is lifted.
type PenStroke = {
  path: string;
  width: number;
  ink?: string;
  ms: number;
  lift?: number;
};

const hikaru: PenStroke[] = [
  { path: "M6 28 C12 22 26 7 29 9 C31 11 21 27 13 44", width: 1.57, ms: 145,
    ink: "M30 9 Q31 14 13 45 Q13 40 30 9" },
  { path: "M7 35 Q22 28 46 23", width: 1.15, ms: 90, lift: 30 },
  { path: "M55 7 C45 20 30 43 35 45 C40 47 53 32 57 28 C51 36 49 43 54 41", width: 1.58, ms: 158, lift: 34,
    ink: "M56 6 Q33 40 35 45 Q28 44 56 6" },
  { path: "M61 22 l1.6-2.4", width: 2, ms: 38, lift: 24 },
  { path: "M54 41 C63 37 81 14 80 10 C79 4 65 27 58 42 C64 33 73 25 76 27 C79 30 67 36 63 35 C68 36 71 47 80 37", width: 1.55, ms: 212, lift: 29 },
  { path: "M92 30 C91 26 82 30 78 37 C74 45 82 41 92 30 C86 39 86 46 102 28 L96 40 C100 33 107 27 109 28", width: 1.56, ms: 160, lift: 16 },
  { path: "M113 28 C102 45 108 45 122 28 C111 46 121 41 133 33", width: 1.58, ms: 120, lift: 15 },
  { path: "M26 52 Q68 43 117 44", width: 1, ms: 155, lift: 74 },
];

function Signature() {
  const zh = useChinese();
  const [take, setTake] = useState(0);
  return (
    <button type="button" className="signature" aria-label={zh ? "重写 Hikaru 签名" : "Replay Hikaru signature"}
      onClick={() => setTake((current) => current + 1)}>
      <span className="visually-hidden">Hikaru</span>
      <svg key={take} viewBox="0 0 136 56" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        {hikaru.map(({ path, ink, width, ms, lift }, index) => {
          const mask = "hikaru-stroke-" + index;
          const elapsed = hikaru.slice(0, index).reduce((t, s) => t + s.ms + (s.lift ?? 0), 0);
          const delay = (take ? 0 : 180) + elapsed + (lift ?? 0);
          return (
            <g key={mask}>
              <defs>
                <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="136" height="56">
                  <path className="pen-path" d={path} fill="none" stroke="white" strokeWidth="6"
                    pathLength="1" style={{ animationDuration: ms + "ms", animationDelay: delay + "ms" }} />
                </mask>
              </defs>
              <g mask={"url(#" + mask + ")"}>
                <path d={path} stroke="currentColor" strokeWidth={width} fill="none" />
                {ink && <path d={ink} fill="currentColor" />}
              </g>
            </g>
          );
        })}
      </svg>
    </button>
  );
}

function ThemeButton() {
  const zh = useChinese();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const media = matchMedia("(prefers-color-scheme: dark)");
    function sync() {
      const saved = localStorage.getItem("theme");
      const enabled = saved ? saved === "dark" : media.matches;
      root.dataset.theme = enabled ? "dark" : "light";
      setDark(enabled);
    }
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  function changeTheme() {
    const value = dark ? "light" : "dark";
    setDark(!dark);
    document.documentElement.dataset.theme = value;
    localStorage.setItem("theme", value);
  }
  return <button type="button" className="theme" aria-label={zh ? (dark ? "切换到浅色模式" : "切换到深色模式") : (dark ? "Switch to light mode" : "Switch to dark mode")} onClick={changeTheme}>
    <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      {dark ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></> :
        <path d="M20.4 14.2A9 9 0 0 1 9.8 3.6a8.7 8.7 0 1 0 10.6 10.6Z"/>}
    </svg>
  </button>;
}

type FoldId = "blog" | "notes" | "research" | "projects" | "journey";

function useFolds() {
  const [closed, setClosed] = useState<FoldId[]>([]);

  function reveal(id: string) {
    setClosed(old => old.some(key => key === id) ? old.filter(key => key !== id) : old);
  }

  useEffect(() => {
    // Back/forward navigation can target a chapter, a note, or the former #work anchor.
    function followHash() {
      const target = document.getElementById(window.location.hash.slice(1));
      const section = target?.closest<HTMLElement>(".foldable");
      if (!section?.classList.contains("folded")) return;
      reveal(section.id);
      if (target && target !== section) {
        requestAnimationFrame(() => target.scrollIntoView());
      }
    }
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, []);

  function toggle(id: FoldId) {
    setClosed(old => old.includes(id) ? old.filter(key => key !== id) : [...old, id]);
  }

  return { closed, toggle, reveal };
}

type FoldProps = { folds: ReturnType<typeof useFolds> };

function FoldChapter({ folds, id, unit, children }: FoldProps & {
  id: FoldId; unit: string; children: ReactNode;
}) {
  const zh = useChinese();
  const title = navigation.find(([key]) => key === id)![zh ? 2 : 1];
  const closed = folds.closed.includes(id);
  const count = Children.count(children);
  const countLabel = zh ? count + (id === "blog" || id === "notes" ? " 篇" : id === "journey" ? " 段" : " 项")
    : count + " " + (count === 1 ? unit : unit === "entry" ? "entries" : unit + "s");
  return (
    <section className={"chapter foldable" + (closed ? " folded" : "")} id={id}>
      <div className="chapter-label">
        <h2 id={id === "research" ? "work" : undefined}>
          <button type="button" className="chapter-toggle" aria-expanded={!closed}
            aria-controls={id + "-entries"} onClick={() => folds.toggle(id)}>
            {title}
            {closed && <span className="chapter-count">{countLabel}</span>}
          </button>
        </h2>
      </div>
      <div className="fold-panel" id={id + "-entries"} inert={closed} aria-hidden={closed}>
        <div className="fold-content">
          <div className={id === "blog" ? "entries essays" : "entries"}>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

function Header({ folds, toggleLanguage }: FoldProps & { toggleLanguage: () => void }) {
  const zh = useChinese();
  const [current, setCurrent] = useState("top");

  useEffect(() => {
    const sections = navigation.slice(1).map(([id]) => document.getElementById(id));
    function trackSection() {
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const marker = (document.querySelector(".masthead")?.getBoundingClientRect().bottom ?? 70) + 42;
      let active = "top";
      for (const section of sections) {
        if (!section || section.getBoundingClientRect().top > marker) break;
        active = section.id;
      }
      setCurrent(atEnd ? "about" : active);
    }
    const observer = new ResizeObserver(trackSection);
    for (const section of sections) if (section) observer.observe(section);
    trackSection();
    window.addEventListener("scroll", trackSection, { passive: true });
    window.addEventListener("resize", trackSection);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", trackSection);
      window.removeEventListener("resize", trackSection);
    };
  }, []);

  const languageLabel = zh ? "Switch to English" : "切换到中文";
  return (
    <header className="masthead">
      <div className="shell mast-inner">
        <nav id="navigation" aria-label={zh ? "主导航" : "Main navigation"}>
          {navigation.map(([id, label, chinese]) => (
            <a key={id} href={"#" + id} aria-current={current === id ? "location" : undefined}
              onClick={event => {
                if (!(event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)) folds.reveal(id);
              }}>{zh ? chinese : label}</a>
          ))}
        </nav>
        <div className="mast-tools">
          <button type="button" className="language-switch" onClick={toggleLanguage}
            aria-label={languageLabel} title={languageLabel} lang={zh ? "en" : "zh-CN"}>
            <span lang="zh-CN" className={zh ? "current" : ""}>中</span>
            <span className="language-divider" aria-hidden="true"> / </span>
            <span lang="en" className={zh ? "" : "current"}>EN</span>
          </button>
          <ThemeButton />
        </div>
      </div>
    </header>
  );
}

function WeChat() {
  const zh = useChinese();
  const [status, setStatus] = useState("");
  const copy = zh ? "复制微信号" : "Copy WeChat ID";

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(""), 2400);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copyId() {
    try {
      await navigator.clipboard.writeText(wechat);
      setStatus("Copied");
    } catch {
      setStatus("Select the ID to copy");
    }
  }

  return (
    <div className="wechat">
      {zh ? "微信" : "WeChat"} <span className="wechat-id">{wechat}</span>
      <button type="button" onClick={copyId} aria-label={copy} title={copy}>
        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <rect x="7" y="7" width="10.5" height="10.5" rx="2" />
          <path d="M12.5 5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v7A1.5 1.5 0 0 0 4 12.5h1" />
        </svg>
      </button>
      <span role="status">{zh && status ? (status === "Copied" ? "已复制" : "请选中微信号复制") : status}</span>
    </div>
  );
}

function Profile() {
  useEffect(() => mountParticles(document.getElementById("particle-demo")), []);
  const zh = useChinese();
  return (
    <section className="profile" aria-labelledby="name">
      <div className="identity">
        <div className="portrait">
          <Image unoptimized src="/hikaru-avatar-2026.jpg" width={940} height={940} priority alt="" />
        </div>
        <h1 id="name">
          <span lang={zh ? "zh-CN" : "en"}>{zh ? "朱柏帆" : "Bofan Zhu"}</span>{" "}
          <span lang={zh ? "en" : "zh-CN"}>{zh ? "Bofan Zhu" : "朱柏帆"}</span>
        </h1>
        <div className="profile-links">
          <div>
            <a href={"mailto:" + email}>{zh ? "邮箱" : "Email"} <Arrow /></a>
            <a href={github}>GitHub <Arrow /></a>
          </div>
          <div>
            <a href="https://x.com/ResearchHikaru">X <Arrow /></a>
            <a href="https://www.xiaohongshu.com/user/profile/633cd79e000000001802947c">{zh ? "小红书" : "RedNote"} <Arrow /></a>
          </div>
        </div>
        <WeChat />
        <Signature />
      </div>
      {/* Reserved for the particle artwork. Keep this column clear until a motif is chosen. */}
      <div className="profile-art" id="particle-demo" />
    </section>
  );
}

function Research({ folds }: FoldProps) {
  const zh = useChinese();
  return (
    <FoldChapter folds={folds} id="research" unit="entry">
      {research.map((item) => (
        <article key={item.title}>
          <h3>{item.url ? <a href={item.url}>{item.title} <Arrow /></a> : item.title}</h3>
          {item.credit && (
            <p className="detail">
              {item.credit[zh ? "zh" : "en"]}
              {item.acknowledgments && <>{" "}<a href={item.acknowledgments}>{zh ? "论文致谢" : "Acknowledgments"}</a></>}
            </p>
          )}
        </article>
      ))}
    </FoldChapter>
  );
}

function Projects({ folds }: FoldProps) {
  const zh = useChinese();
  return (
    <FoldChapter folds={folds} id="projects" unit="project">
      {projects.map(([name, url, role, stars]) => (
        <a className="project" key={url} href={url}>
          <div className="project-line">
            <h3>{name}</h3>
            <span className="project-meta">
              <span className="project-role">{zh ? (role === "Owner" ? "负责人" : "贡献者") : role}</span>
              {stars && <span className="project-stars" lang="en">{stars}</span>}
            </span>
          </div>
          <Arrow />
        </a>
      ))}
    </FoldChapter>
  );
}

function Community() {
  const zh = useChinese();
  return (
    <section className="chapter" id="community">
      <h2>{zh ? "开源社区" : <><span>Open-source</span> community</>}</h2>
      <div className="entries">
        {communities.map(({ name, logo, description, links }) => (
          <article className="community" key={name}>
            <div className="club-info">
              <Image unoptimized src={logo} alt="" width={80} height={80} />
              <div>
                <h3>{zh ? "UESTC AI 社" : name}</h3>
                {description && <p>{description}</p>}
                <div className="inline-links">
                  {links.map(([label, url]) => <a key={url} href={url}>{zh ? (label === "Website" ? "官网" : "知识库") : label} <Arrow /></a>)}
                </div>
              </div>
            </div>
            <CommunityArt zh={zh} />
          </article>
        ))}
      </div>
    </section>
  );
}

function Blog({ folds }: FoldProps) {
  const lang = useContext(LanguageContext);
  return (
    <FoldChapter folds={folds} id="blog" unit="post">
      {blogPosts.map((post) => {
        const copy = post[lang];
        return (
          <a key={post.slug} className="essay" href={copy.href}>
            <Image unoptimized className="mv-still" data-scene={post.slug} src={covers.get(post.slug)!}
              width={2400} height={1350} loading="lazy" alt="" />
            <div className="essay-copy">
              <h3>{lang === "zh" ? copy.title.split(/(?<=[，：])/u).map(part => (
                <span key={part} className="essay-clause">{part}</span>
              )) : copy.title}</h3>
              <p>{copy.summary}</p>
              <time dateTime={post.date.replaceAll(".", "-")}>{post.date}</time>
            </div>
            <Arrow />
          </a>
        );
      })}
    </FoldChapter>
  );
}

function Notes({ folds }: FoldProps) {
  const zh = useChinese();
  return (
    <FoldChapter folds={folds} id="notes" unit="note">
      <article id="guide">
        <h3>{zh ? "AI 科研入门指南" : "AI Research Guide"}</h3>
        <p>{zh ? "从第一门课和第一个项目讲起，聊聊怎样读论文、选题和开始做研究。"
          : "A guide for students starting out in AI, from first projects and core courses to reading papers and choosing a research question."}</p>
        <div className="inline-links">
          <a href={zh ? "/blog/guide/zh/index.html" : "/blog/guide/en/index.html"}>{zh ? "阅读指南" : "Read guide"} <Arrow /></a>
        </div>
      </article>
      <article id="paper-notes">
        <h3>SuperMimic</h3>
        <p>{zh ? "关于人形机器人控制、策略梯度与世界模型的论文精读笔记。"
          : "Reading notes on humanoid control, policy gradients, and world models."}</p>
        <div className="inline-links">
          <a href={zh ? "/paper-notes/supermimic/" : "/paper-notes/supermimic/en.html"}>{zh ? "阅读笔记" : "Read notes"} <Arrow /></a>
          <a href={zh ? "/paper-notes/supermimic/supermimic-notes-zh.pdf" : "/paper-notes/supermimic/supermimic-notes-en.pdf"}>PDF <Arrow /></a>
        </div>
      </article>
    </FoldChapter>
  );
}

export default function Home() {
  const folds = useFolds();
  useEffect(() => mountShore(), []);
  const { lang, toggleLanguage } = useSiteLanguage();
  const zh = lang === "zh";
  return (
    <LanguageContext.Provider value={lang}>
      <div id="top" lang={zh ? "zh-CN" : "en"}>
        <Header folds={folds} toggleLanguage={toggleLanguage} />
        <main className="shell">
          <Profile />
          <Blog folds={folds} />
          <Notes folds={folds} />
          <Research folds={folds} />
          <Projects folds={folds} />
          <Community />
          <FoldChapter folds={folds} id="journey" unit="entry">
            {experience.map((entry) => {
              const [date, place, role, focus, kind] = entry[lang];
              return (
                <article key={entry.logo}>
                  <Image unoptimized src={entry.logo} className="institution-mark" alt="" width={88} height={88} loading="lazy" />
                  <div className="experience-copy">
                    <p className="dates">{date}</p>
                    <h3>{place}{kind && <span className="place-kind"> {kind}</span>}</h3>
                    <p className="role">{role}{focus && <span> {focus}</span>}</p>
                  </div>
                </article>
              );
            })}
          </FoldChapter>
          <About zh={zh} />
        </main>
        <div id="lighthouse" className="shore"><canvas aria-hidden="true" /></div>
        <footer className="shell"><span>© 2026 Bofan Zhu</span>
          <time className="tidetime" id="shore-clock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 12V7.3" data-hh="" strokeWidth="1.7"/><path data-mm="" d="M12 12V4.3"/></svg><span>–:–</span></time>
          <a href="#top">{zh ? "回到顶部" : "Back to top"} <Arrow direction="up" /></a></footer>
      </div>
    </LanguageContext.Provider>
  );
}
