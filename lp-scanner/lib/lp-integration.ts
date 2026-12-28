/**
 * Integration feasibility for recommended LPs:
 * commercial API availability, fee model, BD/sales contact paths.
 * Unknowns are explicit — never invent private emails.
 */

import { isZh } from "@/lib/i18n/locale";
import type { Locale, LpCategory, LpRecord } from "@/lib/types";

export type IntegrationApiInfo = {
  commercialReady: boolean | "unknown";
  protocols: string[];
  summary: string;
  docsUrl?: string;
  howToConfirm?: string;
};

export type IntegrationFeeInfo = {
  known: boolean;
  model: string;
  howCalculated: string;
  publicScheduleUrl?: string;
  howToGet?: string;
};

export type IntegrationContactInfo = {
  known: boolean;
  channel: string;
  emails?: string[];
  formUrl?: string;
  note: string;
  howToGet?: string;
};

export type LpIntegrationProfile = {
  slug: string;
  name: string;
  api: IntegrationApiInfo;
  fees: IntegrationFeeInfo;
  contact: IntegrationContactInfo;
  website?: string;
  readinessScore: number;
  readinessBand: "green" | "yellow" | "red";
  summary: string;
};

export type IntegrationFeasibility = {
  title: string;
  subtitle: string;
  profiles: LpIntegrationProfile[];
  overallNote: string;
};

type CatalogEntry = {
  api?: Partial<IntegrationApiInfo>;
  fees?: Partial<IntegrationFeeInfo>;
  contact?: Partial<IntegrationContactInfo>;
};

/** Public institutional / sales paths only — no invented personal inboxes. */
const CATALOG: Record<string, CatalogEntry> = {
  finalto: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "REST"],
      summary: "Institutional multi-asset PoP with FIX/REST; Demo/UAT via sales.",
      docsUrl: "https://finalto.com",
    },
    fees: {
      known: false,
      model: "Negotiated spread / markup + volume tiers",
      howCalculated:
        "All-in = executable spread + agreed markup + financing/swaps + any tech attach. Not published as a retail fee table.",
      howToGet: "Request a commercial term sheet from Finalto institutional sales.",
    },
    contact: {
      known: true,
      channel: "Institutional website / sales form",
      formUrl: "https://finalto.com",
      note: "Use Finalto site contact / institutional enquiry; contracting entity ≠ brand.",
    },
  },
  "cmc-markets": {
    api: {
      commercialReady: true,
      protocols: ["FIX", "REST", "CMC Connect API"],
      summary: "CMC Connect institutional API is commercially offered.",
      docsUrl: "https://www.cmcmarkets.com/en/institutional/cmc-markets-api",
    },
    fees: {
      known: false,
      model: "Institutional pricing by product mix / volume",
      howCalculated:
        "Typically spread/commission schedule negotiated per asset class; crypto subset priced separately.",
      howToGet: "Ask CMC institutional for a product-level fee schedule under NDA/volume bands.",
    },
    contact: {
      known: true,
      channel: "CMC institutional page",
      formUrl: "https://www.cmcmarkets.com/en/institutional/cmc-markets-api",
      note: "Contact via CMC Institutional / CMC Connect sales.",
    },
  },
  isprime: {
    api: {
      commercialReady: true,
      protocols: ["FIX"],
      summary: "Institutional FX/metals LP; FIX connectivity via sales onboarding.",
      docsUrl: "https://www.isprime.com",
    },
    fees: {
      known: false,
      model: "Negotiated spreads / volume tiers",
      howCalculated: "Relationship pricing; metals books often quote tighter under volume commitments.",
      howToGet: "Request iSPrime commercial proposal for target symbols/sizes.",
    },
    contact: {
      known: true,
      channel: "Website contact",
      formUrl: "https://www.isprime.com",
      note: "Reach institutional sales through the public site contact path.",
    },
  },
  lmax: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "ITCH/OUCH-style market data where applicable"],
      summary: "LMAX Exchange / institutional APIs are commercially available.",
      docsUrl: "https://www.lmax.com",
    },
    fees: {
      known: false,
      model: "Exchange / MTF fee schedule + negotiated brokerage where applicable",
      howCalculated: "Trading fees + connectivity; confirm venue (Exchange vs Digital) with sales.",
      howToGet: "Ask LMAX for the current institutional fee card for your legal entity.",
    },
    contact: {
      known: true,
      channel: "LMAX sales / website",
      formUrl: "https://www.lmax.com",
      note: "Institutional sales via LMAX public contact.",
    },
  },
  onezero: {
    api: {
      commercialReady: true,
      protocols: ["FIX hub", "Hub / bridging APIs"],
      summary: "Technology aggregator/hub — commercial platform licence + LP bridging.",
      docsUrl: "https://www.onezero.com",
    },
    fees: {
      known: false,
      model: "SaaS / connection / volume technology fees",
      howCalculated: "Platform fee often separate from underlying LP spreads.",
      howToGet: "Request oneZero commercial quote for hub seats + LP bridges.",
    },
    contact: {
      known: true,
      channel: "oneZero website",
      formUrl: "https://www.onezero.com",
      note: "Sales via oneZero public enquiry.",
    },
  },
  primexm: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "aggregation / bridge"],
      summary: "Liquidity aggregation technology with commercial connectors.",
      docsUrl: "https://primexm.com",
    },
    fees: {
      known: false,
      model: "Technology licence + per-connection fees",
      howCalculated: "Usually SaaS/setup + monthly; LP spreads billed by each LP.",
      howToGet: "Ask PrimeXM sales for licence tiers.",
    },
    contact: {
      known: true,
      channel: "PrimeXM website",
      formUrl: "https://primexm.com",
      note: "Commercial team via public site.",
    },
  },
  "soft-fx": {
    api: {
      commercialReady: true,
      protocols: ["FIX", "TickTrader APIs"],
      summary: "Broker tech / aggregation stack with commercial APIs.",
      docsUrl: "https://www.soft-fx.com",
    },
    fees: {
      known: false,
      model: "Platform licence",
      howCalculated: "Technology fee separate from LP liquidity cost.",
      howToGet: "Request Soft-FX commercial proposal.",
    },
    contact: {
      known: true,
      channel: "Soft-FX website",
      formUrl: "https://www.soft-fx.com",
      note: "Sales via Soft-FX contact form.",
    },
  },
  binance: {
    api: {
      commercialReady: true,
      protocols: ["REST", "WebSocket", "FIX (institutional where offered)"],
      summary: "Public spot/futures APIs; institutional/VIP for commercial brokerage use.",
      docsUrl: "https://binance-docs.github.io/apidocs/",
    },
    fees: {
      known: true,
      model: "Maker/taker + VIP tier schedule",
      howCalculated: "Fee = notional × maker/taker rate by 30d volume / BNB discount tier.",
      publicScheduleUrl: "https://www.binance.com/en/fee/schedule",
    },
    contact: {
      known: true,
      channel: "Binance institutional / VIP",
      formUrl: "https://www.binance.com/en/business",
      note: "Use Binance institutional / VIP onboarding — not retail support chat for LP terms.",
    },
  },
  bybit: {
    api: {
      commercialReady: true,
      protocols: ["REST", "WebSocket"],
      summary: "Exchange APIs publicly documented; institutional programmes for brokers.",
      docsUrl: "https://bybit-exchange.github.io/docs/",
    },
    fees: {
      known: true,
      model: "Maker/taker VIP schedule",
      howCalculated: "Notional × tiered maker/taker; confirm derivatives vs spot schedule.",
      publicScheduleUrl: "https://www.bybit.com/en/help-center/article/Trading-Fee-Structure",
    },
    contact: {
      known: true,
      channel: "Bybit institutional",
      formUrl: "https://www.bybit.com",
      note: "Institutional / VIP sales via Bybit business channels on the public site.",
    },
  },
  okx: {
    api: {
      commercialReady: true,
      protocols: ["REST", "WebSocket"],
      summary: "Documented trading APIs; broker/institutional programmes available.",
      docsUrl: "https://www.okx.com/docs-v5/en/",
    },
    fees: {
      known: true,
      model: "Maker/taker VIP schedule",
      howCalculated: "Notional × VIP maker/taker; spot vs swap schedules differ.",
      publicScheduleUrl: "https://www.okx.com/fees",
    },
    contact: {
      known: true,
      channel: "OKX institutional",
      formUrl: "https://www.okx.com",
      note: "Institutional sales / broker programme via OKX public business paths.",
    },
  },
  coinbase: {
    api: {
      commercialReady: true,
      protocols: ["REST", "FIX (Exchange/Prime)", "WebSocket"],
      summary: "Coinbase Exchange / Prime offer commercial institutional APIs.",
      docsUrl: "https://docs.cloud.coinbase.com/",
    },
    fees: {
      known: true,
      model: "Exchange fee tiers / Prime negotiated",
      howCalculated: "Advanced Trade / Exchange maker-taker by volume; Prime is relationship-priced.",
      publicScheduleUrl: "https://www.coinbase.com/advanced-fees",
    },
    contact: {
      known: true,
      channel: "Coinbase Institutional",
      formUrl: "https://www.coinbase.com/institutional",
      note: "Coinbase Institutional / Prime sales via public institutional page.",
    },
  },
  kraken: {
    api: {
      commercialReady: true,
      protocols: ["REST", "WebSocket", "FIX (institutional)"],
      summary: "Public APIs + Kraken Institutional offerings.",
      docsUrl: "https://docs.kraken.com/",
    },
    fees: {
      known: true,
      model: "Maker/taker volume schedule",
      howCalculated: "30-day volume tier × maker/taker; stablecoin pairs may differ.",
      publicScheduleUrl: "https://www.kraken.com/features/fee-schedule",
    },
    contact: {
      known: true,
      channel: "Kraken Institutional",
      formUrl: "https://www.kraken.com/institutions",
      note: "Institutional desk via Kraken Institutions page.",
    },
  },
  deribit: {
    api: {
      commercialReady: true,
      protocols: ["REST", "WebSocket"],
      summary: "Options/futures APIs are commercial for eligible entities.",
      docsUrl: "https://docs.deribit.com/",
    },
    fees: {
      known: true,
      model: "Derivatives trading fees",
      howCalculated: "Per-contract / notional fee schedule published for futures & options.",
      publicScheduleUrl: "https://www.deribit.com/pages/information/fees",
    },
    contact: {
      known: true,
      channel: "Deribit website",
      formUrl: "https://www.deribit.com",
      note: "Institutional enquiries via Deribit public contact.",
    },
  },
  b2c2: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "REST"],
      summary: "Crypto OTC / streaming LP — commercial API after KYC/credit.",
      docsUrl: "https://www.b2c2.com",
    },
    fees: {
      known: false,
      model: "Streamed bid/ask (spread) — OTC negotiated",
      howCalculated: "Effective cost in the streamed spread; volume/credit tiers via sales.",
      howToGet: "Request B2C2 commercial terms after onboarding.",
    },
    contact: {
      known: true,
      channel: "B2C2 website",
      formUrl: "https://www.b2c2.com",
      note: "Sales via B2C2 public contact / institutional form.",
    },
  },
  wintermute: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "API streaming"],
      summary: "Crypto market-maker liquidity — commercial after eligibility checks.",
      docsUrl: "https://www.wintermute.com",
    },
    fees: {
      known: false,
      model: "Streamed spread / OTC",
      howCalculated: "Cost embedded in quote; RFQ/OTC may differ from stream.",
      howToGet: "Ask Wintermute sales for product coverage + commercial terms.",
    },
    contact: {
      known: true,
      channel: "Wintermute website",
      formUrl: "https://www.wintermute.com",
      note: "Business development via public site.",
    },
  },
  cumberland: {
    api: {
      commercialReady: true,
      protocols: ["API / OTC desk"],
      summary: "Institutional crypto liquidity (DRW) — commercial onboarding required.",
      docsUrl: "https://cumberland.io",
    },
    fees: {
      known: false,
      model: "OTC / streamed spread",
      howCalculated: "Relationship pricing; not a public maker/taker card.",
      howToGet: "Request Cumberland institutional terms.",
    },
    contact: {
      known: true,
      channel: "Cumberland website",
      formUrl: "https://cumberland.io",
      note: "Institutional contact via Cumberland site.",
    },
  },
  ibkr: {
    api: {
      commercialReady: true,
      protocols: ["TWS API", "FIX (eligible)", "Web API"],
      summary: "Interactive Brokers commercial APIs for eligible accounts.",
      docsUrl: "https://www.interactivebrokers.com/en/trading/ib-api.php",
    },
    fees: {
      known: true,
      model: "IBKR published commissions + financing",
      howCalculated: "Per-product commission tiers + borrow/financing; FX markup where applicable.",
      publicScheduleUrl: "https://www.interactivebrokers.com/en/pricing/commissions-home.php",
    },
    contact: {
      known: true,
      channel: "IBKR institutional / website",
      formUrl: "https://www.interactivebrokers.com",
      note: "Institutional sales via IBKR public channels.",
    },
  },
  starprime: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "bridge (cBridge / Ultency / Centroid)"],
      summary:
        "Institutional CFD LP already on Vantage XAUUSD index / spread-monitor whitelist; FIX + broker-bridge paths via sales.",
      docsUrl: "https://www.starprime.com/",
    },
    fees: {
      known: false,
      model: "Negotiated spread / markup + volume tiers",
      howCalculated:
        "Relationship pricing across FX/metals/indices; no public retail maker/taker card for LP feeds.",
      howToGet: "Request STARPRIME / STARTRADER institutional term sheet for target symbols and ticket sizes.",
    },
    contact: {
      known: true,
      channel: "STARPRIME institutional website",
      formUrl: "https://www.starprime.com/",
      note: "Confirm contracting entity (STARTRADER group affiliates) with sales before go-live.",
    },
  },
  cme: {
    api: {
      commercialReady: true,
      protocols: ["iLink / market data", "clearing APIs via FCMs"],
      summary: "Exchange connectivity via FCM / vendor — not a direct retail REST LP.",
      docsUrl: "https://www.cmegroup.com/trading/market-tech-and-data-services.html",
    },
    fees: {
      known: true,
      model: "Exchange + clearing + FCM fees",
      howCalculated: "CME fee schedule + FCM commission; connectivity (Colo/GLink) separate.",
      publicScheduleUrl: "https://www.cmegroup.com/company/proprietary-trading-tools.html",
      howToGet: "Confirm FCM path and fee stack with your clearer.",
    },
    contact: {
      known: true,
      channel: "CME / FCM",
      formUrl: "https://www.cmegroup.com",
      note: "Exchange sales + your FCM relationship manager.",
    },
  },
  "cboe-fx": {
    api: {
      commercialReady: true,
      protocols: ["FIX / venue protocols"],
      summary: "Cboe FX institutional venue connectivity.",
      docsUrl: "https://www.cboe.com/fx/",
    },
    fees: {
      known: false,
      model: "Venue fee schedule",
      howCalculated: "Trading + market-data fees per Cboe FX schedule / membership.",
      howToGet: "Request Cboe FX fee card from venue sales.",
    },
    contact: {
      known: true,
      channel: "Cboe FX",
      formUrl: "https://www.cboe.com/fx/",
      note: "Venue sales via Cboe FX page.",
    },
  },
  b2broker: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "REST", "MetaTrader bridges"],
      summary: "B2Broker liquidity / tech stack — commercial packages.",
      docsUrl: "https://b2broker.com",
    },
    fees: {
      known: false,
      model: "Negotiated LP + technology package",
      howCalculated: "Often bundled: liquidity markup + platform fees.",
      howToGet: "Request B2Broker commercial offer for target products.",
    },
    contact: {
      known: true,
      channel: "B2Broker website",
      formUrl: "https://b2broker.com",
      note: "Sales via B2Broker contact / demo request.",
    },
  },
  saxo: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "OpenAPI"],
      summary: "Saxo Bank OpenAPI / institutional connectivity.",
      docsUrl: "https://www.home.saxo",
    },
    fees: {
      known: false,
      model: "Institutional commissions / financing",
      howCalculated: "Published retail cards ≠ institutional; request white-label/LP terms.",
      howToGet: "Ask Saxo institutional for broker/LP fee schedule.",
    },
    contact: {
      known: true,
      channel: "Saxo institutional",
      formUrl: "https://www.home.saxo",
      note: "Institutional sales via Saxo public site.",
    },
  },
  marex: {
    api: {
      commercialReady: true,
      protocols: ["FIX"],
      summary: "Marex institutional execution / clearing connectivity.",
      docsUrl: "https://www.marex.com",
    },
    fees: {
      known: false,
      model: "Negotiated brokerage / clearing",
      howCalculated: "Product-dependent; ask for metals/FX institutional schedule.",
      howToGet: "Request Marex institutional commercials.",
    },
    contact: {
      known: true,
      channel: "Marex website",
      formUrl: "https://www.marex.com",
      note: "Sales via Marex contact.",
    },
  },
  stonex: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "institutional APIs"],
      summary: "StoneX institutional markets connectivity.",
      docsUrl: "https://www.stonex.com",
    },
    fees: {
      known: false,
      model: "Negotiated institutional pricing",
      howCalculated: "Spread/commission by product; financing separate.",
      howToGet: "Request StoneX institutional fee proposal.",
    },
    contact: {
      known: true,
      channel: "StoneX website",
      formUrl: "https://www.stonex.com",
      note: "Institutional sales via StoneX site.",
    },
  },
  swissquote: {
    api: {
      commercialReady: true,
      protocols: ["FIX", "REST"],
      summary: "Swissquote institutional / white-label APIs.",
      docsUrl: "https://www.swissquote.com",
    },
    fees: {
      known: false,
      model: "Institutional pricing",
      howCalculated: "Negotiated; retail tariff ≠ broker LP terms.",
      howToGet: "Ask Swissquote Partners / institutional sales.",
    },
    contact: {
      known: true,
      channel: "Swissquote website",
      formUrl: "https://www.swissquote.com",
      note: "Partners / institutional contact on public site.",
    },
  },
  mahifx: {
    api: {
      commercialReady: true,
      protocols: ["FIX aggregation", "bridge"],
      summary: "Liquidity aggregation technology — commercial licence.",
      docsUrl: "https://www.mahifx.com",
    },
    fees: {
      known: false,
      model: "Technology licence",
      howCalculated: "Platform fee; LP costs billed by each connected LP.",
      howToGet: "Request MahiFX commercial quote.",
    },
    contact: {
      known: true,
      channel: "MahiFX website",
      formUrl: "https://www.mahifx.com",
      note: "Sales via MahiFX contact.",
    },
  },
};

function categoryDefaults(category: LpCategory): CatalogEntry {
  if (category === "crypto") {
    return {
      api: {
        commercialReady: true,
        protocols: ["REST", "WebSocket"],
        summary: "Exchange-style public APIs usually exist; broker/LP use still needs institutional terms.",
      },
      fees: {
        known: false,
        model: "Maker/taker or streamed spread",
        howCalculated: "Confirm published VIP schedule or OTC stream economics with sales.",
        howToGet: "Pull public fee schedule if any; otherwise request institutional pricing.",
      },
      contact: {
        known: false,
        channel: "Public website / institutional form",
        note: "No verified BD email in repository.",
        howToGet: "Use the LP website institutional / sales enquiry form; ask for broker coverage manager.",
      },
    };
  }
  if (category === "technology") {
    return {
      api: {
        commercialReady: true,
        protocols: ["FIX hub", "bridge APIs"],
        summary: "Technology layer with commercial connectors — not a liquidity book by itself.",
      },
      fees: {
        known: false,
        model: "SaaS / connection fees",
        howCalculated: "Licence + monthly; underlying LP spreads billed separately.",
        howToGet: "Request technology fee card from vendor sales.",
      },
      contact: {
        known: false,
        channel: "Vendor website",
        note: "No verified BD email in repository.",
        howToGet: "Submit sales form on the vendor site; ask for solutions engineer + commercials.",
      },
    };
  }
  return {
    api: {
      commercialReady: "unknown",
      protocols: ["FIX (typical)"],
      summary: "Traditional/hybrid LPs usually offer FIX after KYC/credit — confirm per entity.",
      howToConfirm: "Ask sales for Demo/UAT FIX specs, symbol map, and production IPs.",
    },
    fees: {
      known: false,
      model: "Negotiated spread / markup",
      howCalculated:
        "All-in ≈ spread + markup + swaps/financing + reject/last-look impact (needs TCA).",
      howToGet: "Request a written commercial term sheet for your target symbols and monthly volume.",
    },
    contact: {
      known: false,
      channel: "Website / LinkedIn sales",
      note: "No verified BD email stored in this app.",
      howToGet: "Use the LP website contact form or institutional sales page; verify contracting entity.",
    },
  };
}

function mergeEntry(lp: LpRecord): Required<{
  api: IntegrationApiInfo;
  fees: IntegrationFeeInfo;
  contact: IntegrationContactInfo;
}> {
  const base = categoryDefaults(lp.category);
  const over = CATALOG[lp.slug] ?? {};
  const api: IntegrationApiInfo = {
    commercialReady: over.api?.commercialReady ?? base.api!.commercialReady!,
    protocols: over.api?.protocols ?? base.api!.protocols!,
    summary: over.api?.summary ?? base.api!.summary!,
    docsUrl: over.api?.docsUrl ?? lp.website,
    howToConfirm: over.api?.howToConfirm ?? base.api?.howToConfirm,
  };
  const fees: IntegrationFeeInfo = {
    known: over.fees?.known ?? base.fees!.known!,
    model: over.fees?.model ?? base.fees!.model!,
    howCalculated: over.fees?.howCalculated ?? base.fees!.howCalculated!,
    publicScheduleUrl: over.fees?.publicScheduleUrl,
    howToGet: over.fees?.howToGet ?? base.fees?.howToGet,
  };
  const contact: IntegrationContactInfo = {
    known: over.contact?.known ?? base.contact!.known!,
    channel: over.contact?.channel ?? base.contact!.channel!,
    emails: over.contact?.emails,
    formUrl: over.contact?.formUrl ?? lp.website,
    note: over.contact?.note ?? base.contact!.note!,
    howToGet: over.contact?.howToGet ?? base.contact?.howToGet,
  };
  return { api, fees, contact };
}

function readiness(
  api: IntegrationApiInfo,
  fees: IntegrationFeeInfo,
  contact: IntegrationContactInfo,
): { score: number; band: "green" | "yellow" | "red" } {
  let score = 40;
  if (api.commercialReady === true) score += 30;
  else if (api.commercialReady === "unknown") score += 10;
  if (fees.known) score += 15;
  else if (fees.howToGet) score += 5;
  if (contact.known && (contact.formUrl || contact.emails?.length)) score += 15;
  else if (contact.formUrl || contact.howToGet) score += 5;
  score = Math.max(0, Math.min(100, score));
  const band = score >= 80 ? "green" : score >= 60 ? "yellow" : "red";
  return { score, band };
}

function localizeProfile(
  locale: Locale,
  lp: LpRecord,
  raw: ReturnType<typeof mergeEntry>,
  score: number,
  band: "green" | "yellow" | "red",
): LpIntegrationProfile {
  const zh = isZh(locale);
  const tw = locale === "zh-TW";

  const apiSummary = tw
    ? raw.api.commercialReady === true
      ? `可商用接口：是（${raw.api.protocols.join(" / ")}）。${raw.api.summary}`
      : raw.api.commercialReady === false
        ? `可商用接口：否。${raw.api.summary}`
        : `可商用接口：待確認。${raw.api.summary}`
    : zh
      ? raw.api.commercialReady === true
        ? `可商用接口：是（${raw.api.protocols.join(" / ")}）。${raw.api.summary}`
        : raw.api.commercialReady === false
          ? `可商用接口：否。${raw.api.summary}`
          : `可商用接口：待确认。${raw.api.summary}`
      : raw.api.commercialReady === true
        ? `Commercial API: yes (${raw.api.protocols.join(" / ")}). ${raw.api.summary}`
        : raw.api.commercialReady === false
          ? `Commercial API: no. ${raw.api.summary}`
          : `Commercial API: unconfirmed. ${raw.api.summary}`;

  const feeLine = raw.fees.known
    ? tw
      ? `費用模型：${raw.fees.model}。計算方式：${raw.fees.howCalculated}`
      : zh
        ? `费用模型：${raw.fees.model}。计算方式：${raw.fees.howCalculated}`
        : `Fee model: ${raw.fees.model}. Calculation: ${raw.fees.howCalculated}`
    : tw
      ? `費用：無法從公開源確定精確費率（模型：${raw.fees.model}）。${raw.fees.howToGet ?? "請向對方銷售索取書面報價單。"}`
      : zh
        ? `费用：无法从公开源确定精确费率（模型：${raw.fees.model}）。${raw.fees.howToGet ?? "请向对方销售索取书面报价单。"}`
        : `Fees: exact rates not public (model: ${raw.fees.model}). ${raw.fees.howToGet ?? "Request a written fee schedule from sales."}`;

  const contactBits = [
    raw.contact.channel,
    raw.contact.formUrl,
    ...(raw.contact.emails ?? []),
  ]
    .filter(Boolean)
    .join(" · ");

  const contactLine = raw.contact.known
    ? tw
      ? `商務聯繫：${contactBits}。無已驗證個人郵箱時，請走公開機構銷售表單；簽約主體需另行核對。`
      : zh
        ? `商务联系：${contactBits}。无已验证个人邮箱时，请走公开机构销售表单；签约主体需另行核对。`
        : `BD contact: ${contactBits}. No verified personal inbox stored — use the public institutional sales path; confirm contracting entity.`
    : tw
      ? `商務聯繫：無法獲取已驗證郵箱。${raw.contact.howToGet ?? "請在對方官網機構/銷售入口提交詢盤。"}`
      : zh
        ? `商务联系：无法获取已验证邮箱。${raw.contact.howToGet ?? "请在对方官网机构/销售入口提交询盘。"}`
        : `BD contact: no verified email on file. ${raw.contact.howToGet ?? "Submit an enquiry via the LP’s institutional/sales web form."}`;

  return {
    slug: lp.slug,
    name: lp.name,
    api: {
      ...raw.api,
      summary: apiSummary,
    },
    fees: {
      ...raw.fees,
      howCalculated: feeLine,
    },
    contact: {
      ...raw.contact,
      note: contactLine,
    },
    website: lp.website,
    readinessScore: score,
    readinessBand: band,
    summary: [apiSummary, feeLine, contactLine].join(" "),
  };
}

/** Commercial API connectability for table columns. */
export type ApiConnectStatus = "yes" | "no" | "unknown";

export function lookupLpApiConnect(lp: LpRecord): {
  status: ApiConnectStatus;
  protocols: string[];
  docsUrl?: string;
  summary: string;
} {
  const raw = mergeEntry(lp);
  const status: ApiConnectStatus =
    raw.api.commercialReady === true
      ? "yes"
      : raw.api.commercialReady === false
        ? "no"
        : "unknown";
  return {
    status,
    protocols: raw.api.protocols,
    docsUrl: raw.api.docsUrl ?? lp.website,
    summary: raw.api.summary,
  };
}

/**
 * Build integration feasibility for the recommended (priority) LPs.
 */
export function buildIntegrationFeasibility(args: {
  locale: Locale;
  product?: string;
  lps: LpRecord[];
}): IntegrationFeasibility {
  const { locale, product, lps } = args;
  const zh = isZh(locale);
  const tw = locale === "zh-TW";

  const profiles = lps.map((lp) => {
    const raw = mergeEntry(lp);
    const { score, band } = readiness(raw.api, raw.fees, raw.contact);
    return localizeProfile(locale, lp, raw, score, band);
  });

  const missingFees = profiles.filter((p) => !p.fees.known).length;
  const missingContactEmail = profiles.filter((p) => !p.contact.emails?.length).length;

  return {
    title: tw
      ? "接入可行性分析"
      : zh
        ? "接入可行性分析"
        : "Integration feasibility",
    subtitle: tw
      ? `針對建議 LP（${product ?? "標的"}）：可商用接口、費用計算方式、商務聯繫路徑`
      : zh
        ? `针对建议 LP（${product ?? "标的"}）：可商用接口、费用计算方式、商务联系路径`
        : `For recommended LPs (${product ?? "product"}): commercial API, fee calculation, BD contact path`,
    profiles,
    overallNote: tw
      ? `${missingFees} 家費用未公開精確數字；${missingContactEmail} 家無已驗證商務郵箱（僅公開表單/官網）。正式條款以對方銷售書面為準。`
      : zh
        ? `${missingFees} 家费用未公开精确数字；${missingContactEmail} 家无已验证商务邮箱（仅公开表单/官网）。正式条款以对方销售书面为准。`
        : `${missingFees} LPs lack public exact fee numbers; ${missingContactEmail} lack a verified BD email (public form/site only). Written sales terms control.`,
  };
}
