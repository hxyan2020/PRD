/**
 * Registered worldwide data sources for the simulation-evidence catalogue.
 * Covers encyclopedias, forums, and social discussion hubs across major languages.
 */

export type DataSourceKind =
  | "encyclopedia"
  | "forum"
  | "social"
  | "academia"
  | "news";

export type DataSourceDef = {
  id: string;
  name: string;
  kind: DataSourceKind;
  /** ISO 639 language codes this feed primarily covers. */
  languages: string[];
  homeUrl: string;
  /** Lightweight URL used for health probes. */
  probeUrl: string;
  /** Extra probe URLs tried if the primary probe fails or is blocked. */
  probeFallbacks?: string[];
  description: string;
};

const ALL_MAJOR = [
  "en",
  "zh",
  "hi",
  "es",
  "fr",
  "ar",
  "bn",
  "pt",
  "ru",
  "id",
  "de",
  "ja",
  "tr",
  "vi",
  "ko",
  "it",
  "th",
  "pl",
  "nl",
  "uk",
] as const;

function wiki(lang: string, name: string): DataSourceDef {
  return {
    id: `wikipedia-${lang}`,
    name: `Wikipedia (${name})`,
    kind: "encyclopedia",
    languages: [lang],
    homeUrl: `https://${lang}.wikipedia.org/`,
    probeUrl: `https://${lang}.wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*`,
    description: `Multilingual encyclopedic articles on simulation and related claims (${lang}).`,
  };
}

/** Curated scan targets — Wikipedia for every major UI language + social/forum hubs. */
export const DATA_SOURCES: DataSourceDef[] = [
  // —— Encyclopedias (one per major language) ——
  wiki("en", "English"),
  wiki("zh", "中文"),
  wiki("hi", "हिन्दी"),
  wiki("es", "Español"),
  wiki("fr", "Français"),
  wiki("ar", "العربية"),
  wiki("bn", "বাংলা"),
  wiki("pt", "Português"),
  wiki("ru", "Русский"),
  wiki("id", "Indonesia"),
  wiki("de", "Deutsch"),
  wiki("ja", "日本語"),
  wiki("tr", "Türkçe"),
  wiki("vi", "Tiếng Việt"),
  wiki("ko", "한국어"),
  wiki("it", "Italiano"),
  wiki("th", "ไทย"),
  wiki("pl", "Polski"),
  wiki("nl", "Nederlands"),
  wiki("uk", "Українська"),

  // —— Forums & discussion boards ——
  {
    id: "reddit-simulation-theory",
    name: "Reddit r/SimulationTheory",
    kind: "forum",
    languages: ["en"],
    homeUrl: "https://www.reddit.com/r/SimulationTheory/",
    probeUrl: "https://www.reddit.com/r/SimulationTheory.json",
    probeFallbacks: [
      "https://www.reddit.com/r/SimulationTheory/",
      "https://www.reddit.com/robots.txt",
    ],
    description: "English forum threads arguing we live in a simulation.",
  },
  {
    id: "reddit-simulations",
    name: "Reddit r/simulations",
    kind: "forum",
    languages: ["en"],
    homeUrl: "https://www.reddit.com/r/simulations/",
    probeUrl: "https://www.reddit.com/r/simulations.json",
    probeFallbacks: [
      "https://www.reddit.com/r/simulations/",
      "https://www.reddit.com/robots.txt",
    ],
    description: "Technical and speculative simulation discussion.",
  },
  {
    id: "reddit-askphilosophy",
    name: "Reddit r/askphilosophy",
    kind: "forum",
    languages: ["en"],
    homeUrl: "https://www.reddit.com/r/askphilosophy/",
    probeUrl: "https://www.reddit.com/r/askphilosophy.json",
    probeFallbacks: [
      "https://www.reddit.com/r/askphilosophy/",
      "https://www.reddit.com/robots.txt",
    ],
    description: "Philosophy Q&A including simulation-hypothesis threads.",
  },
  {
    id: "reddit-futurology",
    name: "Reddit r/Futurology",
    kind: "forum",
    languages: ["en"],
    homeUrl: "https://www.reddit.com/r/Futurology/",
    probeUrl: "https://www.reddit.com/r/Futurology.json",
    probeFallbacks: [
      "https://www.reddit.com/r/Futurology/",
      "https://www.reddit.com/robots.txt",
    ],
    description: "Future-tech community debating ancestor simulations.",
  },
  {
    id: "lesswrong",
    name: "LessWrong",
    kind: "forum",
    languages: ["en"],
    homeUrl: "https://www.lesswrong.com/",
    probeUrl: "https://www.lesswrong.com/feed.xml?view=community-rss&karmaThreshold=0",
    description: "Rationalist forum with long-form simulation and anthropic arguments.",
  },
  {
    id: "alignment-forum",
    name: "Alignment Forum",
    kind: "forum",
    languages: ["en"],
    homeUrl: "https://www.alignmentforum.org/",
    probeUrl: "https://www.alignmentforum.org/feed.xml?view=community-rss&karmaThreshold=0",
    description: "AI alignment researchers discussing simulated realities and decision theory.",
  },
  {
    id: "philosophy-se",
    name: "Philosophy Stack Exchange",
    kind: "forum",
    languages: ["en"],
    homeUrl: "https://philosophy.stackexchange.com/",
    probeUrl:
      "https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=activity&q=simulation%20hypothesis&site=philosophy&pagesize=1&filter=default",
    description: "Q&A threads on Bostrom, brain-in-a-vat, and related metaphysics.",
  },
  {
    id: "physics-se",
    name: "Physics Stack Exchange",
    kind: "forum",
    languages: ["en"],
    homeUrl: "https://physics.stackexchange.com/",
    probeUrl:
      "https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=activity&q=digital%20physics%20OR%20simulation%20hypothesis&site=physics&pagesize=1&filter=default",
    description: "Physics Q&A on digital physics and holographic arguments.",
  },
  {
    id: "zhihu-simulation",
    name: "Zhihu · 模拟宇宙",
    kind: "forum",
    languages: ["zh"],
    homeUrl: "https://www.zhihu.com/topic/19850684",
    probeUrl: "https://www.zhihu.com/topic/19850684",
    description: "Chinese Q&A community threads on the simulated-universe hypothesis.",
  },
  {
    id: "tieba-baidu",
    name: "Baidu Tieba · 模拟世界",
    kind: "forum",
    languages: ["zh"],
    homeUrl: "https://tieba.baidu.com/",
    probeUrl: "https://tieba.baidu.com/robots.txt",
    probeFallbacks: [
      "https://tieba.baidu.com/",
      "https://tieba.baidu.com/f?kw=%E6%A8%A1%E6%8B%9F%E4%B8%96%E7%95%8C",
    ],
    description: "Chinese bulletin-board discussions of simulated worlds.",
  },
  {
    id: "5ch-science",
    name: "5ch · 科学ニュース+",
    kind: "forum",
    languages: ["ja"],
    homeUrl: "https://menu.5ch.net/",
    probeUrl: "https://itest.5ch.net/subback/scienceplus",
    probeFallbacks: ["https://menu.5ch.net/", "https://agree.5ch.net/"],
    description: "Japanese anonymous forum threads on science and simulation claims.",
  },
  {
    id: "dcinside",
    name: "DC Inside · 철학 갤러리",
    kind: "forum",
    languages: ["ko"],
    homeUrl: "https://gall.dcinside.com/board/lists/?id=philosophy",
    probeUrl: "https://gall.dcinside.com/board/lists/?id=philosophy",
    description: "Korean community board for philosophy and simulation debates.",
  },
  {
    id: "habr-ru",
    name: "Habr · симуляция",
    kind: "forum",
    languages: ["ru"],
    homeUrl: "https://habr.com/ru/search/",
    probeUrl: "https://habr.com/ru/search/?q=%D1%81%D0%B8%D0%BC%D1%83%D0%BB%D1%8F%D1%86%D0%B8%D1%8F%20%D0%B2%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%BD%D0%BE%D0%B9&target_type=posts",
    description: "Russian tech-community essays on the simulation hypothesis.",
  },
  {
    id: "forum-hardware-fr",
    name: "Hardware.fr forum",
    kind: "forum",
    languages: ["fr"],
    homeUrl: "https://forum.hardware.fr/",
    probeUrl: "https://forum.hardware.fr/hfr/Discussions/Loisirs/hypothese-simulation-sujet_84805_1.htm",
    description: "French enthusiast forum threads on l’hypothèse de la simulation.",
  },
  {
    id: "forocoches",
    name: "ForoCoches",
    kind: "forum",
    languages: ["es"],
    homeUrl: "https://www.forocoches.com/",
    probeUrl: "https://www.forocoches.com/robots.txt",
    probeFallbacks: ["https://www.forocoches.com/", "https://www.forocoches.com/foro/"],
    description: "Spanish general forum where simulation-metaphor debates appear.",
  },
  {
    id: "kaskus",
    name: "Kaskus",
    kind: "forum",
    languages: ["id"],
    homeUrl: "https://www.kaskus.co.id/",
    probeUrl: "https://www.kaskus.co.id/robots.txt",
    probeFallbacks: ["https://www.kaskus.co.id/"],
    description: "Indonesian forum discussions of simulated-reality ideas.",
  },
  {
    id: "eksisozluk",
    name: "Ekşi Sözlük",
    kind: "forum",
    languages: ["tr"],
    homeUrl: "https://eksisozluk.com/",
    probeUrl: "https://eksisozluk.com/robots.txt",
    probeFallbacks: [
      "https://eksisozluk.com/",
      "https://eksisozluk.com/simulasyon-teorisi--2459209",
    ],
    description: "Turkish collaborative dictionary entries on simülasyon teorisi.",
  },
  {
    id: "voz-forums",
    name: "VOZ Forums",
    kind: "forum",
    languages: ["vi"],
    homeUrl: "https://voz.vn/",
    probeUrl: "https://voz.vn/",
    description: "Vietnamese tech/community forum threads on giả thuyết mô phỏng.",
  },
  {
    id: "pantip",
    name: "Pantip",
    kind: "forum",
    languages: ["th"],
    homeUrl: "https://pantip.com/",
    probeUrl: "https://pantip.com/",
    probeFallbacks: ["https://pantip.com/forum"],
    description: "Thai discussion board covering simulation-universe topics.",
  },
  {
    id: "wykop",
    name: "Wykop",
    kind: "forum",
    languages: ["pl"],
    homeUrl: "https://wykop.pl/",
    probeUrl: "https://wykop.pl/tag/symulacja",
    description: "Polish social-news forum tagging symulacja rzeczywistości.",
  },
  {
    id: "tweakers",
    name: "Tweakers Gathering",
    kind: "forum",
    languages: ["nl"],
    homeUrl: "https://tweakers.net/gathering/",
    probeUrl: "https://tweakers.net/gathering/",
    description: "Dutch tech forum discussions of simulatiehypothese.",
  },
  {
    id: "douban-group",
    name: "Douban groups",
    kind: "forum",
    languages: ["zh"],
    homeUrl: "https://www.douban.com/group/",
    probeUrl: "https://www.douban.com/robots.txt",
    probeFallbacks: [
      "https://www.douban.com/",
      "https://www.douban.com/group/search?q=%E6%A8%A1%E6%8B%9F%E5%AE%87%E5%AE%99",
    ],
    description: "Chinese interest groups debating simulated cosmology.",
  },
  {
    id: "quora-hi",
    name: "Quora (Hindi)",
    kind: "forum",
    languages: ["hi"],
    homeUrl: "https://hi.quora.com/",
    probeUrl: "https://hi.quora.com/robots.txt",
    probeFallbacks: ["https://hi.quora.com/", "https://www.quora.com/robots.txt"],
    description: "Hindi Quora answers on सिमुलेशन परिकल्पना.",
  },
  {
    id: "quora-ar",
    name: "Quora (Arabic)",
    kind: "forum",
    languages: ["ar"],
    homeUrl: "https://ar.quora.com/",
    probeUrl: "https://ar.quora.com/robots.txt",
    probeFallbacks: ["https://ar.quora.com/", "https://www.quora.com/robots.txt"],
    description: "Arabic Quora threads on فرضية المحاكاة.",
  },
  {
    id: "quora-bn",
    name: "Quora (Bengali)",
    kind: "forum",
    languages: ["bn"],
    homeUrl: "https://bn.quora.com/",
    probeUrl: "https://bn.quora.com/robots.txt",
    probeFallbacks: ["https://bn.quora.com/", "https://www.quora.com/robots.txt"],
    description: "Bengali Quora discussions of সিমুলেশন অনুমান.",
  },
  {
    id: "quora-pt",
    name: "Quora (Portuguese)",
    kind: "forum",
    languages: ["pt"],
    homeUrl: "https://pt.quora.com/",
    probeUrl: "https://pt.quora.com/robots.txt",
    probeFallbacks: ["https://pt.quora.com/", "https://www.quora.com/robots.txt"],
    description: "Portuguese Quora on hipótese da simulação.",
  },
  {
    id: "quora-it",
    name: "Quora (Italian)",
    kind: "forum",
    languages: ["it"],
    homeUrl: "https://it.quora.com/",
    probeUrl: "https://it.quora.com/robots.txt",
    probeFallbacks: ["https://it.quora.com/", "https://www.quora.com/robots.txt"],
    description: "Italian Quora on ipotesi della simulazione.",
  },
  {
    id: "quora-uk",
    name: "Quora (Ukrainian)",
    kind: "forum",
    languages: ["uk"],
    homeUrl: "https://uk.quora.com/",
    probeUrl: "https://uk.quora.com/robots.txt",
    probeFallbacks: ["https://uk.quora.com/", "https://www.quora.com/robots.txt"],
    description: "Ukrainian Quora on гіпотеза симуляції.",
  },

  // —— Social / link aggregators ——
  {
    id: "hacker-news",
    name: "Hacker News",
    kind: "social",
    languages: ["en"],
    homeUrl: "https://news.ycombinator.com/",
    probeUrl: "https://hn.algolia.com/api/v1/search?query=simulation%20hypothesis&tags=story&hitsPerPage=1",
    description: "HN story and comment debates on living in a simulation.",
  },
  {
    id: "lemmy-technology",
    name: "Lemmy · Technology",
    kind: "social",
    languages: ["en"],
    homeUrl: "https://lemmy.world/c/technology",
    probeUrl: "https://lemmy.world/api/v3/site",
    probeFallbacks: [
      "https://lemmy.world/api/v3/search?q=simulation%20hypothesis&type_=Posts&limit=1",
      "https://lemmy.world/",
    ],
    description: "Federated social posts about simulation arguments.",
  },
  {
    id: "mastodon-fediverse",
    name: "Mastodon (fediverse search)",
    kind: "social",
    languages: [...ALL_MAJOR],
    homeUrl: "https://mastodon.social/",
    probeUrl: "https://mastodon.social/api/v2/search?q=simulation%20hypothesis&type=statuses&limit=1",
    description: "Public fediverse posts across languages on simulation claims.",
  },
  {
    id: "youtube-discussions",
    name: "YouTube · simulation debates",
    kind: "social",
    languages: ["en", "es", "pt", "de", "fr", "ja", "ko", "zh", "hi", "ar", "ru", "id", "tr", "vi", "th", "pl", "nl", "uk", "it", "bn"],
    homeUrl: "https://www.youtube.com/results?search_query=simulation+hypothesis",
    probeUrl: "https://www.youtube.com/results?search_query=simulation+hypothesis",
    description: "Video essays and comment threads in major languages.",
  },
  {
    id: "bilibili",
    name: "Bilibili",
    kind: "social",
    languages: ["zh"],
    homeUrl: "https://search.bilibili.com/all?keyword=%E6%A8%A1%E6%8B%9F%E5%AE%87%E5%AE%99",
    probeUrl:
      "https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=%E6%A8%A1%E6%8B%9F&page=1",
    probeFallbacks: [
      "https://www.bilibili.com/robots.txt",
      "https://search.bilibili.com/all?keyword=%E6%A8%A1%E6%8B%9F%E5%AE%87%E5%AE%99",
    ],
    description: "Chinese video + comment discourse on 模拟宇宙.",
  },
  {
    id: "niconico",
    name: "Niconico",
    kind: "social",
    languages: ["ja"],
    homeUrl: "https://www.nicovideo.jp/search/%E3%82%B7%E3%83%9F%E3%83%A5%E3%83%AC%E3%83%BC%E3%82%B7%E3%83%A7%E3%83%B3%E4%BB%AE%E8%AA%AC",
    probeUrl: "https://www.nicovideo.jp/",
    description: "Japanese video community discussing シミュレーション仮説.",
  },
  {
    id: "vk-simulation",
    name: "VKontakte",
    kind: "social",
    languages: ["ru", "uk"],
    homeUrl: "https://vk.com/",
    probeUrl: "https://vk.com/search?c%5Bq%5D=%D0%B3%D0%B8%D0%BF%D0%BE%D1%82%D0%B5%D0%B7%D0%B0%20%D1%81%D0%B8%D0%BC%D1%83%D0%BB%D1%8F%D1%86%D0%B8%D0%B8&c%5Bsection%5D=auto",
    description: "Russian/Ukrainian social posts on гипотеза симуляции.",
  },
  {
    id: "weibo",
    name: "Weibo",
    kind: "social",
    languages: ["zh"],
    homeUrl: "https://s.weibo.com/",
    probeUrl: "https://passport.weibo.com/visitor/visitor",
    probeFallbacks: [
      "https://www.sina.com.cn/",
      "https://m.weibo.cn/",
      "https://weibo.com/",
    ],
    description: "Chinese microblog discourse on simulated-universe claims.",
  },

  // —— Academia / preprints ——
  {
    id: "arxiv",
    name: "arXiv",
    kind: "academia",
    languages: ["en"],
    homeUrl: "https://arxiv.org/",
    probeUrl: "https://export.arxiv.org/api/query?search_query=all:%22simulation+hypothesis%22&start=0&max_results=1",
    description: "Preprints on simulation arguments, digital physics, and anthropics.",
  },
  {
    id: "philpapers",
    name: "PhilPapers",
    kind: "academia",
    languages: ["en"],
    homeUrl: "https://philpapers.org/",
    probeUrl: "https://philpapers.org/robots.txt",
    probeFallbacks: [
      "https://philpapers.org/",
      "https://philpapers.org/s/simulation%20hypothesis",
    ],
    description: "Philosophy bibliography entries on the simulation hypothesis.",
  },
  {
    id: "semantic-scholar",
    name: "Semantic Scholar",
    kind: "academia",
    languages: ["en"],
    homeUrl: "https://www.semanticscholar.org/",
    probeUrl: "https://www.semanticscholar.org/robots.txt",
    probeFallbacks: [
      "https://www.semanticscholar.org/",
      "https://api.semanticscholar.org/graph/v1/paper/search?query=simulation%20hypothesis&limit=1&fields=title",
    ],
    description: "Scholarly paper index covering simulation-related research.",
  },

  // —— News / magazine commentary ——
  {
    id: "scientific-american",
    name: "Scientific American",
    kind: "news",
    languages: ["en"],
    homeUrl: "https://www.scientificamerican.com/",
    probeUrl: "https://www.scientificamerican.com/search/?q=simulation+hypothesis",
    description: "Popular-science coverage of living-in-a-simulation arguments.",
  },
  {
    id: "bbc-future",
    name: "BBC Future",
    kind: "news",
    languages: ["en"],
    homeUrl: "https://www.bbc.com/future",
    probeUrl: "https://www.bbc.com/search?q=simulation+hypothesis",
    description: "Long-form journalism on simulated-reality ideas.",
  },
];

export function dataSourceById(id: string): DataSourceDef | undefined {
  return DATA_SOURCES.find((s) => s.id === id);
}

export function dataSourcesForLanguage(lang: string): DataSourceDef[] {
  const code = lang.toLowerCase();
  return DATA_SOURCES.filter((s) => s.languages.some((l) => l.toLowerCase() === code));
}

export function dataSourceLanguageCoverage(): string[] {
  const set = new Set<string>();
  for (const s of DATA_SOURCES) for (const l of s.languages) set.add(l);
  return [...set].sort();
}
