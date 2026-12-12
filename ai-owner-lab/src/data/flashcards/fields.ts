import { aiArchitectureCards } from './aiArchitecture'
import { dataArchitectureCards } from './dataArchitecture'
import { devopsCards } from './devops'
import { exchangeInfraCards } from './exchangeInfra'
import { legalComplianceCards } from './legalCompliance'
import { cfdPricingCards } from './cfdPricing'
import { equityTradingCards } from './equityTrading'
import { perpsRiskCards } from './perpsRisk'
import { productOwnershipCards } from './productOwnership'
import { tokenizedAssetsCards } from './tokenizedAssets'
import { quantTradingCards } from './quantTrading'
import type { FlashcardField } from './types'

export const flashcardFields: FlashcardField[] = [
  {
    id: 'devops',
    theme: 'teal',
    available: true,
    targetCount: 100,
    titleEn: 'DevOps',
    titleZh: 'DevOps',
    blurbEn: 'Enterprise DevOps & DevSecOps — 100 core Q&A covering Git, CI/CD, containers, K8s, AWS, release, SRE.',
    blurbZh: '企业级 DevOps / DevSecOps 100 问：Git、CI/CD、容器、K8s、AWS、发布与 SRE。',
    cards: devopsCards,
  },
  {
    id: 'data-architecture',
    theme: 'ocean',
    available: true,
    targetCount: 100,
    titleEn: 'Data & system architecture',
    titleZh: '数据与系统架构',
    blurbEn:
      'Enterprise data foundations, storage, APIs, AWS networking, performance, resilience, governance, and AI/KB — 100 Q&A.',
    blurbZh: '企业数据基础、存储、API、AWS 网络、性能、稳定性、治理与 AI/KB —— 100 问。',
    cards: dataArchitectureCards,
  },
  {
    id: 'exchange-infra',
    theme: 'rose',
    available: true,
    targetCount: 100,
    titleEn: 'Exchange infrastructure',
    titleZh: '交易所基础设施',
    blurbEn:
      'CEX architecture, matching, microstructure, perps, ledger, market makers, surveillance, and production stability — 100 Q&A.',
    blurbZh: '中心化交易所架构、撮合、微观结构、永续、账本、做市、监察与生产稳定性 —— 100 问。',
    cards: exchangeInfraCards,
  },
  {
    id: 'ai-architecture',
    theme: 'amber',
    available: true,
    targetCount: 100,
    titleEn: 'AI engineering & product',
    titleZh: 'AI 工程与产品',
    blurbEn:
      'ML, LLM, RAG, MCP, agents, evals, security, and enterprise AI ops — 100 Q&A.',
    blurbZh: '机器学习、LLM、RAG、MCP、Agent、评测、安全与企业 AI 运维 —— 100 问。',
    cards: aiArchitectureCards,
  },
  {
    id: 'product-ownership',
    theme: 'ocean',
    available: true,
    targetCount: 100,
    titleEn: 'Product management & delivery',
    titleZh: '产品开发与产品管理',
    blurbEn:
      'From pain points to PRD, delivery, UAT, BAU and ownership — 100 Q&A.',
    blurbZh: '从业务痛点到 PRD、交付、UAT、BAU 与 Ownership —— 100 问。',
    cards: productOwnershipCards,
  },
  {
    id: 'legal-compliance',
    theme: 'rose',
    available: true,
    targetCount: 100,
    titleEn: 'Legal & compliance',
    titleZh: '法务与合规',
    blurbEn:
      'Licensing, regulation, AML, market abuse, and RegTech for exchanges, brokers and CFDs — 100 Q&A.',
    blurbZh: '交易所、券商与 CFD 的牌照、监管、AML、市场滥用与 RegTech —— 100 问。',
    cards: legalComplianceCards,
  },
  {
    id: 'perps-risk',
    theme: 'amber',
    available: true,
    targetCount: 100,
    titleEn: 'Perpetual futures risk',
    titleZh: '永续合约风控',
    blurbEn:
      'Perpetual futures product, margin, mark/funding, liquidation, insurance/ADL, surveillance and risk systems — 100 Q&A.',
    blurbZh: '永续合约产品、保证金、Mark/Funding、强平、保险基金/ADL、监察与风控体系 —— 100 问。',
    cards: perpsRiskCards,
  },
  {
    id: 'cfd-pricing',
    theme: 'teal',
    available: true,
    targetCount: 100,
    titleEn: 'CFD pricing & dealing',
    titleZh: 'CFD 报价与交易',
    blurbEn:
      'CFD broker economics, LPs, pricing engines, MT/bridge, OZ/MAHI, routing, hedging and dealing risk — 100 Q&A.',
    blurbZh: 'CFD 商业模式、LP、定价引擎、MT/Bridge、OZ/MAHI、路由、对冲与交易风险 —— 100 问。',
    cards: cfdPricingCards,
  },
  {
    id: 'equity-trading',
    theme: 'ocean',
    available: true,
    targetCount: 100,
    titleEn: 'Equity trading & brokerage',
    titleZh: '股票交易与证券券商',
    blurbEn:
      'Equities products, market access, clearing/settlement, corporate actions, margin/shorting, 23/5 trading and brokerage risk — 100 Q&A.',
    blurbZh: '股票产品、市场接入、清算交割、公司行动、融资融券、23/5交易与券商风控 —— 100 问。',
    cards: equityTradingCards,
  },
  {
    id: 'tokenized-assets',
    theme: 'amber',
    available: true,
    targetCount: 100,
    titleEn: 'Tokenized assets & RWA',
    titleZh: 'Tokenised Assets / RWA',
    blurbEn:
      'Asset tokenization, blockchain custody, mint/redemption, broker-custodian reconciliation and RWA risk — 100 Q&A.',
    blurbZh: '资产代币化、链上托管、Mint/赎回、Broker/Custodian对账与RWA风控 —— 100 问。',
    cards: tokenizedAssetsCards,
  },
  {
    id: 'quant-trading',
    theme: 'teal',
    available: true,
    targetCount: 100,
    titleEn: 'Quant trading & portfolio',
    titleZh: '量化交易与组合管理',
    blurbEn:
      'Quantitative trading, factor research, backtesting, portfolio construction, live execution and buy-side risk — 100 Q&A.',
    blurbZh: '量化交易、因子研究、回测、组合构建、实盘执行与买方风控 —— 100 问。',
    cards: quantTradingCards,
  },
  {
    id: 'rag-agents',
    theme: 'rose',
    available: false,
    targetCount: 100,
    titleEn: 'RAG & agents',
    titleZh: 'RAG 与智能体',
    blurbEn: 'Retrieval, tools, memory, and agent failure modes — coming next.',
    blurbZh: '检索、工具、记忆与智能体故障模式——下一组题库。',
    cards: [],
  },
]
