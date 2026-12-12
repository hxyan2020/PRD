import type { Flashcard } from './types'

export const equityTradingCards: Flashcard[] = [
  {
    id: 'equity-001',
    question: '什么是 Stock（股票）？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Retail / Institutional Investor"] --&gt; B["Broker App / API"]\n B --&gt; C["Account &amp; Pre-trade Risk"]\n C --&gt; D["OMS / Smart Order Router"]\n D --&gt; E["Stock Exchange"]\n D --&gt; F["ATS / Market Maker"]\n E --&gt; G["Execution Report"]\n F --&gt; G\n G --&gt; H["Clearing Broker / CCP"]\n H --&gt; I["CSD / Settlement"]\n I --&gt; J["Custodian / Client Ledger"]\n J --&gt; K["Corporate Action &amp; Tax"]\n J --&gt; L["Withdrawal / Asset Transfer"]\n M["Market Data Provider"] --&gt; D\n M --&gt; B\n C --&gt; R["Risk Monitoring"]\n G --&gt; R\n H --&gt; R\n J --&gt; R\n R --&gt; S["Alert / SOP / Escalation"]</code></pre>',
      '<p>股票代表投资者对一家公司的股权权益。</p>',
      '<p>持有真实股票，通常意味着投资者通过直接登记或托管安排拥有相关股东经济权益，可能包括股息、投票权及其他公司行动权益。</p>',
      '<p>股票不是单纯追踪价格变化的金融合约，这也是它与CFD及永续合约的根本区别。</p>',
    ].join(''),
  },
  {
    id: 'equity-002',
    question: 'Real Stock、Stock CFD、Perpetual和Stock Token有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Real Stock</th><th>Stock CFD</th><th>Stock Perpetual</th><th>Stock Token</th></tr></thead><tbody><tr><td>持有股票权益</td><td>通常有</td><td>无</td><td>无</td><td>视法律结构</td></tr><tr><td>股息</td><td>有权获得适用股息</td><td>合同调整</td><td>视合约规则</td><td>视发行条款</td></tr><tr><td>投票权</td><td>视持有结构</td><td>无</td><td>无</td><td>视结构</td></tr><tr><td>杠杆</td><td>可融资</td><td>常见</td><td>常见</td><td>视产品</td></tr><tr><td>持仓费用</td><td>融资时可能有</td><td>Swap等</td><td>Funding</td><td>视产品</td></tr><tr><td>清算交割</td><td>证券结算体系</td><td>Broker账务</td><td>合约账务</td><td>视结构</td></tr><tr><td>24/7交易</td><td>尚未普遍实现</td><td>部分支持</td><td>部分支持</td><td>部分支持</td></tr></tbody></table>',
      '<p>Token价格跟踪Apple股票，不代表Token持有人一定拥有Apple股票的直接股东权益。</p>',
    ].join(''),
  },
  {
    id: 'equity-003',
    question: '什么是 Common Stock、Preferred Stock、ETF和ADR？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>产品</th><th>核心性质</th></tr></thead><tbody><tr><td>Common Stock</td><td>普通股</td></tr><tr><td>Preferred Stock</td><td>优先股，具有特定分配权利</td></tr><tr><td>ETF</td><td>在交易所交易的基金</td></tr><tr><td>ADR</td><td>美国存托凭证，代表相关外国证券权益</td></tr><tr><td>REIT</td><td>房地产投资信托</td></tr><tr><td>Closed-end Fund</td><td>封闭式基金</td></tr><tr><td>Fractional Share</td><td>不足一整股的股票权益</td></tr></tbody></table>',
      '<p>ADR、ETF及普通股虽然都可以通过证券券商交易，但其费用、公司行动和权益处理机制可能不同。</p>',
    ].join(''),
  },
  {
    id: 'equity-004',
    question: '股票券商如何赚钱？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>收入来源</th><th>商业逻辑</th></tr></thead><tbody><tr><td>Commission</td><td>股票交易手续费</td></tr><tr><td>Margin Interest</td><td>融资融券利息</td></tr><tr><td>Net Interest Income</td><td>现金及资金安排产生的净利息</td></tr><tr><td>FX Conversion</td><td>跨币种交易兑换费用</td></tr><tr><td>Securities Lending</td><td>出借证券产生的收入</td></tr><tr><td>PFOF</td><td>部分市场允许的订单流相关报酬</td></tr><tr><td>Subscription</td><td>高级行情及分析工具订阅</td></tr><tr><td>Wealth Management</td><td>财富管理及基金相关收入</td></tr><tr><td>IPO Services</td><td>发行、分销及相关服务</td></tr></tbody></table>',
      '<p>零佣金券商并不意味着没有收入，其盈利可能主要来自利息、融资、订单执行及其他增值服务。</p>',
    ].join(''),
  },
  {
    id: 'equity-005',
    question: 'Stock Broker与Stock Exchange是什么关系？',
    answer: [
      '<p>Stock Broker负责客户账户、资金、订单及交易服务。</p>',
      '<p>Stock Exchange负责提供证券交易场所、市场规则、撮合及相关市场数据。</p>',
      '<p>例如用户通过IBKR买入Apple股票，IBKR是券商，Nasdaq是Apple的主要上市市场，但订单不一定最终在Nasdaq成交。</p>',
      '<p>券商可以通过其他合格交易场所或执行机构完成订单。</p>',
    ].join(''),
  },
  {
    id: 'equity-006',
    question: '什么是 Introducing Broker、Executing Broker和Clearing Broker？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>角色</th><th>核心职责</th></tr></thead><tbody><tr><td>Introducing Broker</td><td>获取客户及提供约定服务</td></tr><tr><td>Executing Broker</td><td>执行或安排客户订单</td></tr><tr><td>Clearing Broker</td><td>处理交易清算、资金及账户支持</td></tr><tr><td>Carrying Broker</td><td>持有及维护客户账户与资产记录</td></tr><tr><td>Custodian</td><td>保管证券及相关资产</td></tr><tr><td>Prime Broker</td><td>为机构提供融资、托管及综合交易服务</td></tr></tbody></table>',
      '<p>一家金融科技公司可以自行开发交易App，但将清算和托管交给第三方专业机构。</p>',
    ].join(''),
  },
  {
    id: 'equity-007',
    question: '股票券商是否承担客户交易的方向风险？',
    answer: [
      '<p>普通代理执行型股票券商通常不会因为客户买入股票，就自动承担等量股票空头风险。</p>',
      '<p>这与作为客户直接交易对手的B-book CFD Broker存在区别。</p>',
      '<p>不过股票券商仍可能承担：</p>',
      '<p>融资信用风险、客户违约风险、清算风险、库存风险、订单执行风险，以及自营或Principal Trading产生的市场风险。</p>',
    ].join(''),
  },
  {
    id: 'equity-008',
    question: '什么是 Direct Market Access（DMA）？',
    answer: [
      '<p>DMA允许客户通过券商的交易基础设施，直接向外部交易场所发送订单。</p>',
      '<p>机构客户可以使用FIX API、算法交易系统等接入市场。</p>',
      '<p>即使采用DMA，券商仍需要实施适用的交易前风险检查，包括信用限额、最大订单数量、价格保护及交易权限控制。</p>',
      '<p>DMA不意味着绕过券商和交易所的风控。</p>',
    ].join(''),
  },
  {
    id: 'equity-009',
    question: '什么是 Full-service Broker、Discount Broker和Neo Broker？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>特点</th><th>代表性品牌</th></tr></thead><tbody><tr><td>Full-service</td><td>综合投资、研究、财富管理</td><td>Morgan Stanley、UBS</td></tr><tr><td>Discount Broker</td><td>自主交易、较低交易成本</td><td>IBKR、Charles Schwab</td></tr><tr><td>Neo Broker</td><td>移动端体验、低门槛交易</td><td>Robinhood、Moomoo、Trade Republic</td></tr><tr><td>Institutional Broker</td><td>机构执行、算法交易及研究</td><td>Goldman Sachs等</td></tr></tbody></table>',
      '<p>这些是商业模式分类，并非严格的监管牌照类别，同一家机构可能同时提供多种服务。</p>',
    ].join(''),
  },
  {
    id: 'equity-010',
    question: '股票交易行业有哪些核心参与者？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>行业角色</th><th>代表性机构</th></tr></thead><tbody><tr><td>Exchange</td><td>NYSE、Nasdaq、HKEX、SGX</td></tr><tr><td>Retail Broker</td><td>IBKR、Fidelity、Robinhood、Moomoo</td></tr><tr><td>Market Maker</td><td>Citadel Securities、Virtu</td></tr><tr><td>ATS</td><td>Blue Ocean ATS、Bruce ATS等</td></tr><tr><td>Clearing</td><td>NSCC、LCH、HKSCC</td></tr><tr><td>Central Depository</td><td>DTC、CDP、Euroclear</td></tr><tr><td>Custodian</td><td>BNY、State Street、Citi</td></tr><tr><td>Market Data</td><td>Bloomberg、LSEG、交易所</td></tr><tr><td>Corporate Action Data</td><td>SIX、FactSet、LSEG</td></tr><tr><td>Brokerage Infrastructure</td><td>Apex Fintech Solutions、DriveWealth</td></tr></tbody></table>',
      '<p>理解各参与者的角色，是理解股票交易全链路的第一步。</p>',
    ].join(''),
  },
  {
    id: 'equity-011',
    question: '全球主要股票交易市场有哪些？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>国家或地区</th><th>主要交易所</th><th>市场特点</th></tr></thead><tbody><tr><td>美国</td><td>NYSE、Nasdaq、Cboe</td><td>全球化资本市场、科技股、ETF</td></tr><tr><td>中国大陆</td><td>SSE、SZSE、BSE</td><td>A股、主板、科创板、创业板</td></tr><tr><td>香港</td><td>HKEX</td><td>中国企业、国际资本及Stock Connect</td></tr><tr><td>新加坡</td><td>SGX</td><td>REIT、金融股、区域投资</td></tr><tr><td>日本</td><td>JPX / TSE</td><td>日本大型企业及制造业</td></tr><tr><td>英国</td><td>LSE</td><td>国际上市企业及金融服务</td></tr><tr><td>德国</td><td>Deutsche Börse / Xetra</td><td>欧洲股票及ETF</td></tr><tr><td>欧洲多国</td><td>Euronext</td><td>泛欧洲证券市场</td></tr><tr><td>澳大利亚</td><td>ASX</td><td>矿业、金融及资源企业</td></tr><tr><td>印度</td><td>NSE、BSE</td><td>印度本土股票及衍生品</td></tr><tr><td>韩国</td><td>KRX</td><td>半导体、制造业及科技企业</td></tr><tr><td>台湾</td><td>TWSE</td><td>半导体及电子产业</td></tr><tr><td>沙特</td><td>Saudi Exchange</td><td>能源、金融及中东市场</td></tr><tr><td>阿联酋</td><td>ADX、DFM</td><td>海湾地区股票市场</td></tr></tbody></table>',
      '<p>一家全球股票券商需要适配不同市场的交易规则、货币、税务、交易时间、公司行动及交割机制。</p>',
    ].join(''),
  },
  {
    id: 'equity-012',
    question: '全球股票券商需要申请哪些交易牌照？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>地区</th><th>主要监管机构</th><th>相关许可</th></tr></thead><tbody><tr><td>美国</td><td>SEC、FINRA</td><td>Broker-Dealer Registration及适用会员资格</td></tr><tr><td>新加坡</td><td>MAS</td><td>CMS — Dealing in Securities</td></tr><tr><td>香港</td><td>SFC</td><td>Type 1 — Dealing in Securities</td></tr><tr><td>英国</td><td>FCA</td><td>相应投资服务授权</td></tr><tr><td>欧盟</td><td>成员国监管机构</td><td>MiFID II投资公司授权</td></tr><tr><td>澳大利亚</td><td>ASIC</td><td>AFSL及相关业务权限</td></tr><tr><td>日本</td><td>JFSA</td><td>Type I Financial Instruments Business等</td></tr><tr><td>印度</td><td>SEBI</td><td>Stock Broker Registration</td></tr><tr><td>中国大陆</td><td>CSRC</td><td>相应证券业务许可</td></tr><tr><td>DIFC</td><td>DFSA</td><td>相应证券交易及投资服务许可</td></tr><tr><td>ADGM</td><td>FSRA</td><td>Financial Services Permission</td></tr></tbody></table>',
      '<p>证券经纪、托管、融资、投资咨询和交易所运营可能属于不同许可范围。</p>',
      '<p>获得证券交易牌照，不代表可以自由开展股票永续合约、Crypto Exchange或资产管理业务。</p>',
    ].join(''),
  },
  {
    id: 'equity-013',
    question: '如果想从零成立一家股票券商，应该如何申请牌照？',
    answer: [
      '<p>典型流程包括法律实体设立、受监管活动分析、资本准备、管理层适格性审查、商业计划、AML制度、客户资产保护、技术系统建设、清算及托管合作、正式申请和监管审查。</p>',
      '<p>股票券商还需要解决以下行业特有问题：</p>',
      '<table class="notebook-table"><thead><tr><th>基础设施</th><th>关键要求</th></tr></thead><tbody><tr><td>Exchange Access</td><td>如何接入目标证券市场</td></tr><tr><td>Clearing Arrangement</td><td>谁负责交易清算</td></tr><tr><td>Custody</td><td>客户股票存放在哪里</td></tr><tr><td>Settlement Funding</td><td>如何支付交割资金</td></tr><tr><td>Corporate Action</td><td>谁处理股息及其他权益</td></tr><tr><td>Regulatory Reporting</td><td>如何提交交易及客户报告</td></tr><tr><td>Capital Management</td><td>如何满足持续监管资本要求</td></tr></tbody></table>',
      '<p>不一定所有能力都要自建，但必须有合规、可靠的合作安排。</p>',
    ].join(''),
  },
  {
    id: 'equity-014',
    question: '美国主要股票券商有哪些？各自亮点是什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>玩家</th><th>产品及业务亮点</th><th>典型定位</th></tr></thead><tbody><tr><td>Interactive Brokers</td><td>全球市场、多资产、API、专业订单类型</td><td>全球及专业交易</td></tr><tr><td>Charles Schwab</td><td>财富管理、ETF、thinkorswim</td><td>综合零售券商</td></tr><tr><td>Fidelity Investments</td><td>股票、基金、退休账户</td><td>长期投资及财富管理</td></tr><tr><td>Robinhood</td><td>移动端、碎股、延长交易时段</td><td>数字化零售投资</td></tr><tr><td>E*TRADE</td><td>股票、期权、员工股权计划</td><td>综合线上券商</td></tr><tr><td>Webull</td><td>技术分析、行情及活跃交易</td><td>主动交易用户</td></tr><tr><td>tastytrade</td><td>期权及衍生品交易工具</td><td>专业衍生品交易</td></tr><tr><td>TradeStation</td><td>策略开发、自动化交易工具</td><td>技术型交易者</td></tr></tbody></table>',
      '<p>IBKR官方资料显示其股票服务覆盖90多个市场中心，并支持部分碎股交易；Schwab则通过thinkorswim提供部分证券的隔夜交易。Interactive Brokers LLC +2</p>',
    ].join(''),
  },
  {
    id: 'equity-015',
    question: '新加坡主要股票券商有哪些？各自有什么优势？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>玩家</th><th>产品及业务亮点</th></tr></thead><tbody><tr><td>IBKR Singapore</td><td>全球证券市场、多币种及专业交易</td></tr><tr><td>Moomoo Singapore</td><td>行情分析、投资社区、碎股及美股延长交易</td></tr><tr><td>Tiger Brokers Singapore</td><td>多市场、行情工具及美股延长交易</td></tr><tr><td>DBS Vickers</td><td>银行体系整合及本地证券服务</td></tr><tr><td>POEMS / Phillip Securities</td><td>本地及国际证券、多资产服务</td></tr><tr><td>FSMOne</td><td>基金、债券、股票及财富管理</td></tr><tr><td>UOB Kay Hian</td><td>区域证券经纪及研究服务</td></tr><tr><td>Saxo</td><td>多资产及跨市场交易平台</td></tr></tbody></table>',
      '<p>MAS官方名录可确认以下实体拥有相关证券业务许可：</p>',
      '<table class="notebook-table"><thead><tr><th>法律实体</th><th>相关牌照</th></tr></thead><tbody><tr><td>Interactive Brokers Singapore Pte. Ltd.</td><td>CMS — Securities</td></tr><tr><td>Moomoo Financial Singapore Pte. Ltd.</td><td>CMS — Securities</td></tr><tr><td>Tiger Brokers (Singapore) Pte. Ltd.</td><td>CMS — Securities</td></tr></tbody></table>',
      '<p>eservices.mas.gov.sg +2</p>',
      '<p>Moomoo及Tiger也已经将碎股、市场数据工具和延长交易时段作为重要产品能力。moomoo.com +1</p>',
    ].join(''),
  },
  {
    id: 'equity-016',
    question: '香港、中国、日本及其他亚洲市场有哪些主要券商？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>地区</th><th>代表性玩家</th><th>产品亮点</th></tr></thead><tbody><tr><td>香港</td><td>Futu、IBKR HK、BOCHK Securities</td><td>港美股、Stock Connect、跨境投资</td></tr><tr><td>中国大陆</td><td>中信证券、华泰证券、国泰海通、东方财富</td><td>A股、基金、投行及财富管理</td></tr><tr><td>日本</td><td>SBI Securities、Rakuten Securities、Nomura</td><td>日本股票、美股、NISA投资账户</td></tr><tr><td>韩国</td><td>Mirae Asset、Kiwoom Securities</td><td>韩国股票及海外交易</td></tr><tr><td>印度</td><td>Zerodha、Groww、Upstox</td><td>本地股票、ETF、衍生品及低成本交易</td></tr><tr><td>台湾</td><td>元大证券、富邦证券、永丰金证券</td><td>台股及海外证券服务</td></tr></tbody></table>',
      '<p>香港Futu Securities International (Hong Kong) Limited公开披露其SFC中央编号为AZT137，并拥有包括Type 1在内的多项许可。印度Zerodha Broking Limited则可以通过SEBI股票券商名录查询。futuhk.com +1</p>',
    ].join(''),
  },
  {
    id: 'equity-017',
    question: '欧洲、澳大利亚及中东有哪些主要股票券商？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>地区</th><th>代表性玩家</th><th>产品定位</th></tr></thead><tbody><tr><td>英国</td><td>Hargreaves Lansdown、AJ Bell、Trading 212</td><td>股票、基金、ISA及养老金</td></tr><tr><td>欧盟</td><td>Trade Republic、DEGIRO、Saxo</td><td>低成本投资、全球股票及储蓄计划</td></tr><tr><td>欧洲及国际</td><td>eToro</td><td>股票、社交投资及多资产服务</td></tr><tr><td>澳大利亚</td><td>CommSec、Stake、Selfwealth</td><td>本地及海外股票</td></tr><tr><td>中东</td><td>Baraka、Sarwa、地区银行券商</td><td>美国股票及数字化投资服务</td></tr></tbody></table>',
      '<p>需要注意，eToro、Saxo等多资产品牌可能同时提供真实股票及CFD。实际购买的是什么产品，应根据客户合同、交易界面及签约实体确认。</p>',
    ].join(''),
  },
  {
    id: 'equity-018',
    question: 'IBKR、Robinhood、Moomoo和Tiger的商业竞争力有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>IBKR</th><th>Robinhood</th><th>Moomoo</th><th>Tiger</th></tr></thead><tbody><tr><td>核心定位</td><td>全球专业交易</td><td>大众数字投资</td><td>数据及社区</td><td>跨市场数字券商</td></tr><tr><td>全球市场</td><td>广泛</td><td>依地区及实体</td><td>较广</td><td>较广</td></tr><tr><td>API及专业工具</td><td>核心优势</td><td>非主要定位</td><td>提供相关能力</td><td>提供相关能力</td></tr><tr><td>碎股交易</td><td>支持部分产品</td><td>支持部分产品</td><td>支持部分产品</td><td>支持部分产品</td></tr><tr><td>投资社区</td><td>非主要定位</td><td>非主要定位</td><td>核心特色</td><td>重要特色</td></tr><tr><td>延长交易时段</td><td>支持部分证券</td><td>24 Hour Market</td><td>支持部分证券</td><td>支持部分证券</td></tr></tbody></table>',
      '<p>这属于产品定位比较，不是交易质量、资产安全或盈利能力排名。</p>',
      '<p>各平台不同国家的客户权限、费用和产品范围可能不同。Interactive Brokers LLC +3</p>',
    ].join(''),
  },
  {
    id: 'equity-019',
    question: '股票券商如何建立自己的竞争壁垒？',
    answer: [
      '<p>主要来自以下能力：</p>',
      '<p>市场接入数量、自研OMS及SOR、清算能力、资金成本、风险控制、客户资产规模、用户体验、行情授权、研究能力和牌照布局。</p>',
      '<p>对于大型全球券商，自建清算及托管基础设施可能改善长期成本和控制能力。</p>',
      '<p>对于新兴券商，通过第三方Brokerage Infrastructure可以加快上线速度，但需要承担供应商依赖及运营风险。</p>',
    ].join(''),
  },
  {
    id: 'equity-020',
    question: '如何确认一家股票券商真正持牌？',
    answer: [
      '<p>应该检查具体签约实体、监管编号、Licence Status、Permitted Activities、客户资产安排及投资者保护范围。</p>',
      '<p>常用官方查询入口：</p>',
      '<table class="notebook-table"><thead><tr><th>地区</th><th>查询渠道</th></tr></thead><tbody><tr><td>美国</td><td>FINRA BrokerCheck</td></tr><tr><td>新加坡</td><td>MAS Financial Institutions Directory</td></tr><tr><td>香港</td><td>SFC Public Register</td></tr><tr><td>英国</td><td>FCA Register</td></tr><tr><td>澳大利亚</td><td>ASIC</td></tr><tr><td>印度</td><td>SEBI</td></tr></tbody></table>',
      '<p>品牌持有某个国家的牌照，并不意味着全球所有集团实体及产品都受到该牌照保护。</p>',
    ].join(''),
  },
  {
    id: 'equity-021',
    question: '一个用户从开户到卖出股票并提现的完整流程是什么？',
    answer: [
      '<p>用户从开户到卖出股票并提现的完整流程：</p>',
      '<table class="notebook-table"><thead><tr><th>步骤</th><th>环节</th><th>内容</th></tr></thead><tbody><tr><td>01</td><td>Onboarding</td><td>注册、KYC、税务身份及开户审批</td></tr><tr><td>02</td><td>Account Setup</td><td>选择Cash Account或Margin Account</td></tr><tr><td>03</td><td>Deposit &amp; FX</td><td>充值、银行对账及货币兑换</td></tr><tr><td>04</td><td>Market Data</td><td>查询股票报价、市场状态及深度</td></tr><tr><td>05</td><td>Order Submission</td><td>提交订单、资金及权限检查</td></tr><tr><td>06</td><td>Order Routing</td><td>券商选择交易场所或执行机构</td></tr><tr><td>07</td><td>Execution</td><td>成交、部分成交或未成交</td></tr><tr><td>08</td><td>Clearing &amp; Settlement</td><td>清算及证券资金交割</td></tr><tr><td>09</td><td>Custody &amp; Asset Servicing</td><td>持有股票、股息、公司行动及投票</td></tr><tr><td>10</td><td>Sell &amp; Withdrawal</td><td>卖出股票、结算、兑换货币及提现</td></tr></tbody></table>',
      '<p>股票成交只是整个生命周期的一部分，后续证券交割、客户权益和公司行动同样重要。</p>',
    ].join(''),
  },
  {
    id: 'equity-022',
    question: '股票开户时，券商需要收集什么信息？',
    answer: [
      '<p>包括身份信息、居住地址、税务居民身份、职业、资金来源、投资经验、风险承受能力、银行账户及产品交易权限。</p>',
      '<p>跨境券商还需要考虑适用的FATCA、CRS及税务文件。</p>',
      '<p>如果客户申请Margin Account、Options或复杂产品权限，通常还需要额外评估。</p>',
    ].join(''),
  },
  {
    id: 'equity-023',
    question: 'Cash Account和Margin Account有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Cash Account</th><th>Margin Account</th></tr></thead><tbody><tr><td>买入资金</td><td>主要使用自有资金</td><td>可以使用获准融资</td></tr><tr><td>做空股票</td><td>通常不支持</td><td>视证券可借情况</td></tr><tr><td>融资利息</td><td>通常无</td><td>可能产生</td></tr><tr><td>强制平仓</td><td>普通全额付款股票通常无</td><td>存在</td></tr><tr><td>风险复杂度</td><td>较低</td><td>较高</td></tr><tr><td>交割资金约束</td><td>较强</td><td>有条件使用融资及购买力</td></tr></tbody></table>',
      '<p>Margin Account需要持续监控权益、借款、购买力、抵押品及维持保证金。</p>',
    ].join(''),
  },
  {
    id: 'equity-024',
    question: '新加坡用户充值SGD后买入美股，后台发生什么？',
    answer: [
      '<p>假设用户充值10,000 SGD，并兑换USD购买美国股票。</p>',
      '<p>后台涉及银行入金确认、客户资金Ledger更新、FX报价及兑换、USD余额更新、购买力计算、订单资金预留、成交、外部清算及交割。</p>',
      '<p>券商还要管理两个市场的节假日和资金截止时间。</p>',
      '<p>股票已经成交，但FX资金尚未完成交割，可能产生跨币种资金缺口。</p>',
    ].join(''),
  },
  {
    id: 'equity-025',
    question: '什么是 Buying Power、Settled Cash和Available Cash？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>字段</th><th>含义</th></tr></thead><tbody><tr><td>Cash Balance</td><td>账面现金余额</td></tr><tr><td>Settled Cash</td><td>已完成交割的现金</td></tr><tr><td>Unsettled Cash</td><td>尚未交割的资金</td></tr><tr><td>Buying Power</td><td>在当前规则下可购买证券的额度</td></tr><tr><td>Available Cash</td><td>可用于特定业务的资金</td></tr><tr><td>Withdrawable Cash</td><td>满足提现条件的资金</td></tr></tbody></table>',
      '<p>例如用户今天卖出股票获得10,000 USD，在券商允许的情况下可能可以立即购买其他股票，但这不代表10,000 USD已经可以提现。</p>',
    ].join(''),
  },
  {
    id: 'equity-026',
    question: '一笔股票买单提交前，券商需要执行哪些风控检查？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>检查</th><th>风控目的</th></tr></thead><tbody><tr><td>Account Status</td><td>账户是否正常</td></tr><tr><td>Product Permission</td><td>是否有交易权限</td></tr><tr><td>Trading Session</td><td>市场是否开放</td></tr><tr><td>Buying Power</td><td>资金或融资额度</td></tr><tr><td>Price Band</td><td>防止异常价格</td></tr><tr><td>Quantity Limit</td><td>防止错误数量</td></tr><tr><td>Position Limit</td><td>控制持仓集中度</td></tr><tr><td>Restricted List</td><td>受限制证券</td></tr><tr><td>Short Locate</td><td>适用卖空的证券可借要求</td></tr><tr><td>Order Rate Limit</td><td>防止系统过载</td></tr></tbody></table>',
      '<p>资金预留及并发检查需要确保客户不会重复使用同一笔购买力。</p>',
    ].join(''),
  },
  {
    id: 'equity-027',
    question: '用户下单100股Apple，券商如何处理订单？',
    answer: [
      '<p>假设用户提交100股限价买单，限价200 USD。</p>',
      '<p>券商首先进行账户和购买力检查，预留约20,000 USD及适用费用，然后通过OMS向SOR提交订单。</p>',
      '<p>SOR决定交易场所，交易场所或做市商返回接受、拒绝及成交结果。</p>',
      '<p>如果40股先成交，OMS需要保留剩余60股订单状态，并正确更新资金预留和持仓。</p>',
    ].join(''),
  },
  {
    id: 'equity-028',
    question: '用户为什么能立即看到股票持仓，但证券还没有完成交割？',
    answer: [
      '<p>因为Trade Date Accounting与Settlement Date Accounting不同。</p>',
      '<p>交易成交之后，券商可以在用户界面显示已成交持仓，同时后台记录待交割证券及待支付资金。</p>',
      '<p>直到交割完成，中央存管及托管系统才完成对应的证券和资金转移。</p>',
      '<p>因此后台需要区分：</p>',
      '<p>Trade Position、Settled Position、Unsettled Position及Available-to-sell Quantity。</p>',
    ].join(''),
  },
  {
    id: 'equity-029',
    question: '用户如何计算股票交易盈亏？',
    answer: [
      '<p>假设买入100股股票，价格200 USD，之后以210 USD卖出。</p>',
      '<p>GrossPNL=100\\times(210-200)=1000</p>',
      '<p>再减去交易手续费、融资利息、适用税费及货币兑换成本。</p>',
      '<p>如果用户以SGD衡量财富，还需要考虑USD/SGD的汇率变化。</p>',
      '<p>美元股票盈利，不一定代表以新加坡元计算的最终收益也相同。</p>',
    ].join(''),
  },
  {
    id: 'equity-030',
    question: '股票投资者最常见的交易痛点是什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>用户痛点</th><th>券商需要改善的能力</th></tr></thead><tbody><tr><td>成交价格偏离看到的报价</td><td>实时行情及执行质量</td></tr><tr><td>美股交易时间不方便</td><td>延长交易时段</td></tr><tr><td>卖出后无法立即提现</td><td>交割状态透明</td></tr><tr><td>股票突然除权</td><td>Corporate Action通知</td></tr><tr><td>持仓成本错误</td><td>Cost Basis计算</td></tr><tr><td>股息金额与预期不同</td><td>税务及费用明细</td></tr><tr><td>碎股无法转仓</td><td>产品限制说明</td></tr><tr><td>保证金突然不足</td><td>实时风险预警</td></tr><tr><td>股票停牌无法卖出</td><td>Halt状态及风险管理</td></tr><tr><td>跨境转仓耗时</td><td>Custody及Transfer流程</td></tr></tbody></table>',
      '<p>这些痛点都可以转化为产品需求、风险指标及运营SOP。</p>',
    ].join(''),
  },
  {
    id: 'equity-031',
    question: '股票交易所如何撮合订单？',
    answer: [
      '<p>大多数电子股票交易场所使用中央限价订单簿（CLOB）或其他指定撮合机制。</p>',
      '<p>假设Apple股票订单簿如下：</p>',
      '<table class="notebook-table"><thead><tr><th>Bid Quantity</th><th>Bid Price</th><th>Ask Price</th><th>Ask Quantity</th></tr></thead><tbody><tr><td>500</td><td>199.99</td><td>200.01</td><td>200</td></tr><tr><td>800</td><td>199.98</td><td>200.02</td><td>400</td></tr><tr><td>1,200</td><td>199.97</td><td>200.03</td><td>800</td></tr></tbody></table>',
      '<p>用户提交买入300股的市价单，假设订单簿没有发生变化，将先成交200股@200.01，再成交100股@200.02。</p>',
      '<p>许多交易场所采用Price-Time Priority，即价格优先、时间优先，但也存在其他撮合规则及订单优先级安排。</p>',
    ].join(''),
  },
  {
    id: 'equity-032',
    question: '什么是 Opening Auction、Closing Auction和Continuous Trading？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>交易机制</th><th>含义</th></tr></thead><tbody><tr><td>Opening Auction</td><td>开盘集合竞价</td></tr><tr><td>Continuous Trading</td><td>连续竞价</td></tr><tr><td>Closing Auction</td><td>收盘集合竞价</td></tr><tr><td>Volatility Auction</td><td>波动保护期间的集合竞价</td></tr><tr><td>Reopening Auction</td><td>停牌恢复后的集合竞价</td></tr></tbody></table>',
      '<p>集合竞价通常根据多个订单集中确定成交价格，而不是每收到一笔订单就立即进行撮合。</p>',
      '<p>收盘集合竞价对指数基金、ETF、机构投资组合估值及基准价格尤其重要。</p>',
    ].join(''),
  },
  {
    id: 'equity-033',
    question: '股票交易有哪些常用Order Type？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>执行机制</th></tr></thead><tbody><tr><td>Market Order</td><td>尽快按可获得价格执行</td></tr><tr><td>Limit Order</td><td>不突破指定价格成交</td></tr><tr><td>Stop Order</td><td>达到条件后触发交易</td></tr><tr><td>Stop Limit</td><td>达到条件后提交限价单</td></tr><tr><td>Trailing Stop</td><td>根据价格变化调整触发价</td></tr><tr><td>MOC</td><td>Market on Close，收盘市价单</td></tr><tr><td>LOC</td><td>Limit on Close，收盘限价单</td></tr><tr><td>IOC</td><td>立即成交，取消剩余</td></tr><tr><td>FOK</td><td>全部立即成交，否则取消</td></tr><tr><td>GTC</td><td>按规则持续有效直至成交或取消</td></tr><tr><td>DAY</td><td>在规定交易日或时段内有效</td></tr></tbody></table>',
      '<p>延长交易时段可能只支持部分Order Type，不能默认所有日间订单都可以在夜间自动执行。</p>',
    ].join(''),
  },
  {
    id: 'equity-034',
    question: '什么是 NBBO（National Best Bid and Offer）？',
    answer: [
      '<p>NBBO是美国证券市场根据适用报价规则形成的全国最佳买卖报价。</p>',
      '<p>例如：</p>',
      '<table class="notebook-table"><thead><tr><th>Venue</th><th>Bid</th><th>Ask</th></tr></thead><tbody><tr><td>Nasdaq</td><td>199.98</td><td>200.03</td></tr><tr><td>NYSE Arca</td><td>199.99</td><td>200.02</td></tr><tr><td>Cboe</td><td>199.97</td><td>200.01</td></tr></tbody></table>',
      '<p>在这些报价均符合相关条件的假设下，最佳Bid为199.99，最佳Ask为200.01。</p>',
      '<p>NBBO是分析订单执行质量的重要参考，但不能保证任意数量的订单均可按最佳价格全部成交。</p>',
    ].join(''),
  },
  {
    id: 'equity-035',
    question: '什么是 SIP、Direct Feed和Consolidated Market Data？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>含义</th></tr></thead><tbody><tr><td>SIP</td><td>Securities Information Processor，整合适用市场报价及成交信息</td></tr><tr><td>Direct Feed</td><td>交易所直接提供的专有行情</td></tr><tr><td>Consolidated Feed</td><td>综合多个市场的数据</td></tr><tr><td>Level 1</td><td>最佳报价及成交等基础行情</td></tr><tr><td>Level 2</td><td>多档订单簿深度</td></tr><tr><td>Level 3</td><td>更细粒度订单数据，视市场而定</td></tr></tbody></table>',
      '<p>Direct Feed可能具备更丰富的信息及较低延迟，但需要单独连接、授权和维护。</p>',
      '<p>对于23/5交易，综合行情是否同步延长服务时间，是市场能否稳定运行的重要依赖。</p>',
    ].join(''),
  },
  {
    id: 'equity-036',
    question: '什么是 ATS、ECN和Dark Pool？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>机制</th><th>主要特点</th></tr></thead><tbody><tr><td>ATS</td><td>Alternative Trading System，另类交易系统</td></tr><tr><td>ECN</td><td>电子化连接及撮合交易参与者</td></tr><tr><td>Dark Pool</td><td>通常不公开展示完整交易前订单信息</td></tr><tr><td>Lit Exchange</td><td>具有公开报价及订单簿的交易市场</td></tr><tr><td>Wholesaler</td><td>为券商提供订单执行的批发做市商</td></tr></tbody></table>',
      '<p>ATS不一定是Dark Pool。</p>',
      '<p>过去美国股票夜间交易主要依赖部分ATS及执行机构；随着主要交易所延长交易时间，夜间市场的执行渠道也进一步扩大。</p>',
    ].join(''),
  },
  {
    id: 'equity-037',
    question: '股票券商的Smart Order Router如何工作？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Client Order"] --&gt; B["Pre-trade Risk"]\n B --&gt; C["Eligible Venue Filter"]\n C --&gt; D["Price / Depth / Fee / Fill Probability"]\n D --&gt; E["Routing Decision"]\n E --&gt; F[Exchange]\n E --&gt; G[ATS]\n E --&gt; H["Market Maker"]\n F --&gt; I["Execution Reports"]\n G --&gt; I\n H --&gt; I\n I --&gt; J["OMS / Position / Clearing"]</code></pre>',
      '<p>股票SOR与CFD的LP Router原理有相似性，但股票需要额外考虑市场交易规则、Best Execution、证券借贷、清算安排及交易场所权限。</p>',
    ].join(''),
  },
  {
    id: 'equity-038',
    question: '什么是 Best Execution和Payment for Order Flow？',
    answer: [
      '<p>Best Execution要求券商根据适用规则，合理寻找有利于客户的交易执行结果。</p>',
      '<p>PFOF则是券商可能因向特定执行机构发送订单而获得的报酬。</p>',
      '<p>两者之间存在潜在利益冲突，因此需要建立执行质量评估、路由治理和相关披露。</p>',
      '<p>美国SEC修订后的Rule 605订单执行披露要求于2026年8月1日进入主要合规实施阶段，进一步扩大相关执行质量信息覆盖，包括部分碎股和Odd Lot订单。SEC +1</p>',
    ].join(''),
  },
  {
    id: 'equity-039',
    question: '如何衡量股票交易执行质量？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>含义</th></tr></thead><tbody><tr><td>Fill Rate</td><td>订单成交比例</td></tr><tr><td>Time to Fill</td><td>成交耗时</td></tr><tr><td>Price Improvement</td><td>相对于参考报价的价格改善</td></tr><tr><td>Effective Spread</td><td>实际成交成本相对于Mid的度量</td></tr><tr><td>Implementation Shortfall</td><td>相对于投资决策价格的总体执行成本</td></tr><tr><td>Market Impact</td><td>订单对市场价格的影响</td></tr><tr><td>Reject Rate</td><td>拒单率</td></tr><tr><td>Markout</td><td>成交后市场价格变化</td></tr></tbody></table>',
      '<p>例如NBBO为199.98/200.02，买单实际成交价200.01，则相对于最佳卖价获得每股0.01 USD的价格改善。</p>',
    ].join(''),
  },
  {
    id: 'equity-040',
    question: '股票行情需要购买哪些数据授权？',
    answer: [
      '<p>股票市场数据并不一定可以自由接入、使用和重新分发。</p>',
      '<table class="notebook-table"><thead><tr><th>授权类别</th><th>使用场景</th></tr></thead><tbody><tr><td>Display</td><td>向用户展示行情</td></tr><tr><td>Non-display</td><td>算法、风控、自动化计算</td></tr><tr><td>Redistribution</td><td>向其他系统或客户重新分发</td></tr><tr><td>Professional</td><td>专业投资者或机构使用</td></tr><tr><td>Non-professional</td><td>符合条件的普通投资者</td></tr><tr><td>Derived Data</td><td>使用原始行情生成衍生数据</td></tr></tbody></table>',
      '<p>如果券商将NYSE或Nasdaq行情发送给AI Agent进行自动分析，也需要检查相应数据合同是否允许这种使用方式。</p>',
    ].join(''),
  },
  {
    id: 'equity-041',
    question: 'Trade Execution、Clearing、Settlement和Custody有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>环节</th><th>核心作用</th></tr></thead><tbody><tr><td>Execution</td><td>确定成交价格和数量</td></tr><tr><td>Clearing</td><td>确认、计算及管理交易义务</td></tr><tr><td>Settlement</td><td>实际完成证券及资金交割</td></tr><tr><td>Custody</td><td>持续保管证券及管理相关权益</td></tr><tr><td>Asset Servicing</td><td>处理股息、投票及公司行动</td></tr></tbody></table>',
      '<p>例如用户买入100股Apple：</p>',
      '<p>成交确认并不代表卖方证券已经完成交付。后续仍需经过清算、资金支付和证券交割。</p>',
    ].join(''),
  },
  {
    id: 'equity-042',
    question: '什么是 DTCC、NSCC和DTC？',
    answer: [
      '<p>这是美国股票交易后台最重要的基础设施体系之一。</p>',
      '<table class="notebook-table"><thead><tr><th>机构</th><th>职责</th></tr></thead><tbody><tr><td>DTCC</td><td>集团层面的金融市场基础设施服务</td></tr><tr><td>NSCC</td><td>证券清算、净额计算及中央对手方等服务</td></tr><tr><td>DTC</td><td>证券中央存管及相关结算服务</td></tr><tr><td>FICC</td><td>固定收益证券相关清算服务</td></tr></tbody></table>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n A["Broker / Execution Venue"] --&gt; B[NSCC]\n B --&gt; C["Netting &amp; Risk Management"]\n C --&gt; D[DTC]\n D --&gt; E["Securities Settlement"]\n D --&gt; F["Cash Settlement Arrangements"]\n E --&gt; G["Custodian / Broker Ledger"]</code></pre>',
      '<p>NSCC负责符合条件交易的清算及净额处理，DTC提供相关证券转移和结算服务。DTCC +1</p>',
    ].join(''),
  },
  {
    id: 'equity-043',
    question: '什么是 CCP（Central Counterparty）？',
    answer: [
      '<p>CCP是中央对手方，在符合条件的交易中，根据相关法律及清算规则介入交易双方之间。</p>',
      '<p>其作用包括集中管理交易对手风险、净额结算、清算保证金和违约处理。</p>',
      '<p>但CCP并不会消除所有风险。</p>',
      '<p>券商仍需准备清算保证金、流动性及违约应对机制。</p>',
    ].join(''),
  },
  {
    id: 'equity-044',
    question: '什么是 CSD（Central Securities Depository）？',
    answer: [
      '<p>CSD是中央证券存管机构，负责相关证券的集中登记、保管及交割支持。</p>',
      '<table class="notebook-table"><thead><tr><th>市场</th><th>代表性基础设施</th></tr></thead><tbody><tr><td>美国</td><td>DTC</td></tr><tr><td>新加坡</td><td>CDP</td></tr><tr><td>香港</td><td>HKSCC / CCASS</td></tr><tr><td>欧洲</td><td>Euroclear、Clearstream等</td></tr><tr><td>中国大陆</td><td>ChinaClear</td></tr><tr><td>印度</td><td>NSDL、CDSL</td></tr><tr><td>澳大利亚</td><td>ASX相关存管及结算设施</td></tr></tbody></table>',
      '<p>全球券商可能通过当地Custodian和Sub-custodian间接接入这些市场基础设施。</p>',
    ].join(''),
  },
  {
    id: 'equity-045',
    question: '什么是 T+1、T+2和T+0？',
    answer: [
      '<p>T代表交易日，T+1表示下一交易结算工作日完成标准交割。</p>',
      '<p>截至2026年12月12日：</p>',
      '<table class="notebook-table"><thead><tr><th>市场</th><th>主要标准交割周期</th></tr></thead><tbody><tr><td>美国</td><td>T+1</td></tr><tr><td>加拿大</td><td>T+1</td></tr><tr><td>印度</td><td>主要为T+1，部分交易有可选T+0安排</td></tr><tr><td>新加坡</td><td>T+2</td></tr><tr><td>香港</td><td>T+2</td></tr><tr><td>日本</td><td>T+2</td></tr><tr><td>欧盟</td><td>T+2</td></tr><tr><td>英国</td><td>T+2</td></tr><tr><td>澳大利亚</td><td>T+2</td></tr></tbody></table>',
      '<p>美国已于2024年5月28日切换至T+1；欧盟计划于2027年10月11日实施T+1。香港最新公布的目标则调整为2028年下半年，而不是此前咨询阶段的2027年第四季度。SEC +3</p>',
      '<p>实际交割周期还需根据证券类型、市场及特殊交易安排判断。</p>',
    ].join(''),
  },
  {
    id: 'equity-046',
    question: '什么是 DVP（Delivery versus Payment）？',
    answer: [
      '<p>DVP指券款对付，通过相关结算安排，使证券交付与资金支付相互关联，以降低本金风险。</p>',
      '<p>例如买方需要支付20,000 USD，卖方需要交付100股Apple。</p>',
      '<p>DVP旨在避免一方已经交付全部资产，另一方却没有履行相应义务。</p>',
      '<p>与之对应的FOP（Free of Payment）则是不附带对应资金支付条件的证券转移，常用于某些证券转仓等场景。</p>',
    ].join(''),
  },
  {
    id: 'equity-047',
    question: '什么是 Netting？为什么清算机构需要它？',
    answer: [
      '<p>假设一家券商当天发生以下交易：</p>',
      '<table class="notebook-table"><thead><tr><th>客户交易</th><th>Apple股票数量</th></tr></thead><tbody><tr><td>客户A买入</td><td>1,000股</td></tr><tr><td>客户B买入</td><td>800股</td></tr><tr><td>客户C卖出</td><td>1,500股</td></tr><tr><td>客户D卖出</td><td>200股</td></tr><tr><td>净买入义务</td><td>100股</td></tr></tbody></table>',
      '<p>在符合净额结算条件的情况下，券商对清算机构的最终证券交割义务可能只剩100股净买入。</p>',
      '<p>这能够显著降低资金及证券交割需求。</p>',
      '<p>但是客户层面的每笔交易和权益仍然需要独立记录，不能因为净额结算就丢失原始交易。</p>',
    ].join(''),
  },
  {
    id: 'equity-048',
    question: '什么是 Settlement Failure？',
    answer: [
      '<p>Settlement Failure指证券或资金未能按照规定日期完成交割。</p>',
      '<p>主要原因包括：</p>',
      '<p>证券不足、融资资金不到位、FX交割失败、托管指令错误、交易确认不一致、节假日计算错误和系统故障。</p>',
      '<p>券商应监控Fail Count、Fail Notional、Fail Age、原因分类及潜在赔偿或资金成本。</p>',
    ].join(''),
  },
  {
    id: 'equity-049',
    question: '什么是 Omnibus Account、Segregated Account和Beneficial Owner？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Omnibus Account</td><td>多名客户证券在上层机构集中持有</td></tr><tr><td>Segregated Account</td><td>按规定将相关资产独立隔离或登记</td></tr><tr><td>Beneficial Owner</td><td>实际享有相关证券经济权益的所有人</td></tr><tr><td>Nominee</td><td>代持或名义登记主体</td></tr><tr><td>Sub-custodian</td><td>下级或当地托管机构</td></tr></tbody></table>',
      '<p>例如券商可能在DTC参与者或当地托管机构持有集中账户，再通过内部Ledger记录每个客户的证券权益。</p>',
      '<p>Omnibus不等于客户资产和公司自有资产混在一起，仍需满足适用的隔离、权属及对账要求。</p>',
    ].join(''),
  },
  {
    id: 'equity-050',
    question: '如何监控股票清算及托管风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>监控指标</th><th>风险目的</th></tr></thead><tbody><tr><td>Unmatched Trade</td><td>未匹配交易</td></tr><tr><td>Unaffirmed Trade</td><td>未完成确认的交易</td></tr><tr><td>Settlement Failure</td><td>交割失败</td></tr><tr><td>Settlement Funding Gap</td><td>交割资金缺口</td></tr><tr><td>Custody Position Break</td><td>托管持仓差异</td></tr><tr><td>Cash Reconciliation Break</td><td>资金对账差异</td></tr><tr><td>Securities Shortfall</td><td>证券资产不足</td></tr><tr><td>Clearing Margin Utilization</td><td>清算保证金使用情况</td></tr><tr><td>Counterparty Exposure</td><td>清算及托管对手方风险</td></tr><tr><td>Pending Transfer Aging</td><td>转仓积压时间</td></tr></tbody></table>',
      '<p>股票券商必须分别维护客户账本、托管账本及清算记录，并建立多方独立对账。</p>',
      '<p>这是传统股票交易区别于CFD和Crypto Perpetual最重要的业务模块之一。</p>',
    ].join(''),
  },
  {
    id: 'equity-051',
    question: '什么是 Corporate Action（公司行动）？',
    answer: [
      '<p>Corporate Action是上市公司或相关证券发行人实施、可能改变证券数量、价格、股东权利或现金权益的事件。</p>',
      '<table class="notebook-table"><thead><tr><th>类型</th><th>示例</th></tr></thead><tbody><tr><td>Cash Dividend</td><td>现金股息</td></tr><tr><td>Stock Dividend</td><td>股票股息</td></tr><tr><td>Stock Split</td><td>拆股</td></tr><tr><td>Reverse Split</td><td>合股</td></tr><tr><td>Rights Issue</td><td>供股</td></tr><tr><td>Spin-off</td><td>分拆上市或分配证券</td></tr><tr><td>Merger</td><td>公司合并</td></tr><tr><td>Acquisition</td><td>收购</td></tr><tr><td>Tender Offer</td><td>要约收购</td></tr><tr><td>Symbol Change</td><td>股票代码变更</td></tr><tr><td>Delisting</td><td>退市</td></tr></tbody></table>',
      '<p>Corporate Action可能同时影响Position、Price、Cost Basis、Open Order、Margin、Ledger、Tax和Client Notification。</p>',
    ].join(''),
  },
  {
    id: 'equity-052',
    question: '什么是 Mandatory和Voluntary Corporate Action？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>含义</th><th>示例</th></tr></thead><tbody><tr><td>Mandatory</td><td>符合条件的持仓自动参加</td><td>普通现金股息、拆股</td></tr><tr><td>Voluntary</td><td>客户需要主动决定是否参加</td><td>部分要约收购</td></tr><tr><td>Mandatory with Choice</td><td>事件自动适用，但客户可选择处理方式</td><td>部分现金或股票股息选择</td></tr></tbody></table>',
      '<p>Voluntary Corporate Action需要额外建设Election Workflow，即客户选择、资格核验、截止时间、托管指令及结果确认。</p>',
    ].join(''),
  },
  {
    id: 'equity-053',
    question: 'Announcement Date、Ex-date、Record Date和Payment Date有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>日期</th><th>含义</th></tr></thead><tbody><tr><td>Announcement Date</td><td>公司正式公布事件</td></tr><tr><td>Ex-dividend Date</td><td>除息日</td></tr><tr><td>Record Date</td><td>确认相关权益的登记日期</td></tr><tr><td>Payment Date</td><td>实际支付股息日期</td></tr><tr><td>Election Deadline</td><td>客户选择参与方式的截止时间</td></tr><tr><td>Effective Date</td><td>公司行动正式生效日期</td></tr></tbody></table>',
      '<p>在美国当前T+1制度下，普通股票股息的Ex-date通常与Record Date相同；如果Record Date不是工作日，则可能按规定提前。特殊股息及特殊公司行动可能适用不同安排。investor.gov</p>',
      '<p>因此不能继续将旧T+2时代的固定日期逻辑硬编码在系统中。</p>',
    ].join(''),
  },
  {
    id: 'equity-054',
    question: '股票现金分红如何入账？',
    answer: [
      '<p>假设用户持有100股某美国股票，公司每股派发1 USD股息。</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>金额</th></tr></thead><tbody><tr><td>Eligible Shares</td><td>100</td></tr><tr><td>Dividend per Share</td><td>$1</td></tr><tr><td>Gross Dividend</td><td>$100</td></tr><tr><td>假设预扣税30%</td><td>−$30</td></tr><tr><td>Net Dividend</td><td>$70</td></tr></tbody></table>',
      '<p>券商需要根据权益快照、适用税率、托管机构支付记录及客户身份进行计算。</p>',
      '<p>30%仅是本案例假设，不代表所有投资者及所有股票股息都适用该税率。</p>',
    ].join(''),
  },
  {
    id: 'equity-055',
    question: 'Stock Split（拆股）如何影响持仓和价格？',
    answer: [
      '<p>Stock Split（拆股）影响持仓和价格的教学模拟：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>原持仓</td><td>示例按拆股比例调整</td></tr><tr><td>拆股比例示例</td><td>2:1 / 4:1 / 10:1 / 1:10合股</td></tr><tr><td>调整后数量（4:1示例，原100股@$200）</td><td>400股</td></tr><tr><td>理论调整后价格</td><td>$50.00</td></tr><tr><td>调整前总市值</td><td>$20,000</td></tr><tr><td>理论调整后总市值</td><td>$20,000</td></tr></tbody></table>',
      '<p>不考虑市场波动、碎股现金补偿及税务影响。</p>',
      '<p>拆股本身通常不会创造额外经济价值，但会改变持仓数量及每股成本。</p>',
      '<p>系统如果只调整股数却没有同步调整价格及成本，可能产生虚假盈利或错误保证金。</p>',
    ].join(''),
  },
  {
    id: 'equity-056',
    question: 'Reverse Split、Rights Issue和Spin-off如何处理？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>事件</th><th>系统处理</th></tr></thead><tbody><tr><td>Reverse Split</td><td>减少股数，提高理论每股价格</td></tr><tr><td>Rights Issue</td><td>分配适用认购权并管理参与选择</td></tr><tr><td>Spin-off</td><td>向符合条件客户分配新公司证券</td></tr><tr><td>Stock Dividend</td><td>增加证券数量</td></tr><tr><td>Merger</td><td>将旧证券转换为现金、新证券或组合</td></tr></tbody></table>',
      '<p>例如客户持有105股，发生1:10合股，理论结果为10.5股。</p>',
      '<p>实际可能保留10.5股，或按规定获得10股及0.5股对应现金补偿（Cash in Lieu）。</p>',
      '<p>必须按照具体事件条款处理。</p>',
    ].join(''),
  },
  {
    id: 'equity-057',
    question: '什么是 Symbol Change、ISIN Change和Delisting？',
    answer: [
      '<p>Ticker是交易代码，ISIN是国际证券识别编号。</p>',
      '<p>公司可能因为更名、重组、合并或其他事件改变Ticker、ISIN或相关证券标识。</p>',
      '<p>证券系统不应该只使用Ticker作为永久唯一标识，否则名称变化可能导致：</p>',
      '<p>持仓丢失、历史价格断裂、未成交订单失效、成本计算错误及公司行动无法正确关联。</p>',
      '<p>退市时还需要处理存量持仓、残余权益及可用的后续交易渠道。</p>',
    ].join(''),
  },
  {
    id: 'equity-058',
    question: 'Corporate Action全链路如何运行？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Issuer / Exchange Announcement"] --&gt; B["Corporate Action Data Feed"]\n B --&gt; C["Event Validation &amp; Normalization"]\n C --&gt; D["Eligibility / Position Snapshot"]\n D --&gt; E{Mandatory or Voluntary}\n E --&gt;|Mandatory| F["Automatic Entitlement"]\n E --&gt;|Voluntary| G["Client Election"]\n G --&gt; H["Custodian Instruction"]\n F --&gt; I["Position / Cash Adjustment"]\n H --&gt; I\n I --&gt; J["Tax / Cost Basis / Margin Update"]\n J --&gt; K["Custody Reconciliation"]\n K --&gt; L["Client Notification &amp; Audit"]</code></pre>',
      '<p>建议每个事件设置唯一Corporate Action ID，并保存事件版本、状态、关键日期、原始来源及调整结果。</p>',
    ].join(''),
  },
  {
    id: 'equity-059',
    question: '什么是 Dividend Withholding Tax、Capital Gains Tax和W-8BEN？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Dividend Withholding Tax</td><td>股息预扣税</td></tr><tr><td>Capital Gains Tax</td><td>资本利得相关税务</td></tr><tr><td>Stamp Duty</td><td>部分证券交易印花税</td></tr><tr><td>W-8BEN</td><td>美国税务体系下个人外国身份等相关证明</td></tr><tr><td>FATCA</td><td>美国海外账户税务合规制度</td></tr><tr><td>CRS</td><td>共同申报准则</td></tr></tbody></table>',
      '<p>跨境股票券商需要维护客户税务身份、税收协定待遇、证券所属市场及适用税率。</p>',
      '<p>不能对所有客户采用同一套固定税率，也不能将一般投资税务规则直接用于所有专业交易者。</p>',
    ].join(''),
  },
  {
    id: 'equity-060',
    question: 'Corporate Action最容易出现哪些风控问题？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险场景</th><th>防御及监控措施</th></tr></thead><tbody><tr><td>股息重复发放</td><td>Event ID及幂等检查</td></tr><tr><td>股息漏发</td><td>权益快照与托管记录对账</td></tr><tr><td>错误拆股比例</td><td>多来源事件审核</td></tr><tr><td>旧订单未调整</td><td>Open Order检查</td></tr><tr><td>成本价格错误</td><td>Cost Basis独立计算</td></tr><tr><td>碎股处理错误</td><td>Rounding及Cash in Lieu验证</td></tr><tr><td>事件生效时间错误</td><td>Market Calendar及Trade Date控制</td></tr><tr><td>股息税率错误</td><td>Tax Rule Engine</td></tr><tr><td>自愿事件错过截止</td><td>Election Deadline监控</td></tr><tr><td>公司行动后错误强平</td><td>Margin及Risk重新计算</td></tr></tbody></table>',
      '<p>Corporate Action尤其需要使用独立的测试数据和历史事件回放验证，不能只检查客户最终持仓数量。</p>',
    ].join(''),
  },
  {
    id: 'equity-061',
    question: '什么是 Margin Trading（融资交易）？',
    answer: [
      '<p>融资交易是用户使用自有资金及券商提供的借款购买证券。</p>',
      '<p>例如用户投入10,000 USD，向券商借款10,000 USD，买入20,000 USD股票。</p>',
      '<p>券商从中获得融资利息，同时承担客户信用及抵押品风险。</p>',
      '<p>如果股票下跌，客户权益会以更高比例减少。</p>',
    ].join(''),
  },
  {
    id: 'equity-062',
    question: '股票融资保证金与CFD保证金有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>股票融资</th><th>CFD</th></tr></thead><tbody><tr><td>基础机制</td><td>借款购买股票</td><td>使用保证金交易合约</td></tr><tr><td>股票资产</td><td>通常实际持有</td><td>不直接持有</td></tr><tr><td>利息</td><td>对融资借款计算</td><td>Swap或相关融资费用</td></tr><tr><td>抵押品</td><td>股票及其他获准资产</td><td>账户保证金</td></tr><tr><td>风险来源</td><td>客户贷款及抵押品风险</td><td>合约敞口及保证金风险</td></tr><tr><td>强平目的</td><td>维护借款及保证金安全</td><td>降低合约风险</td></tr></tbody></table>',
      '<p>股票融资业务对券商而言，本质上也包含信用风险管理。</p>',
    ].join(''),
  },
  {
    id: 'equity-063',
    question: '如何计算股票融资账户的Margin Call价格？',
    answer: [
      '<p>假设客户持有100股股票，买入价200 USD，融资借款10,000 USD，维持保证金率25%。</p>',
      '<p>账户权益：</p>',
      '<p><code>Equity = Q×P − D</code></p>',
      '<p>当权益等于维持保证金要求时：</p>',
      '<p><code>Q×P − D = m×Q×P</code></p>',
      '<p>因此：</p>',
      '<p><code>P_threshold = D / (Q×(1−m))</code></p>',
      '<p>教学示例：当前股价$150，融资借款$10,000，维持保证金率25%。</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>证券市值</td><td>$15,000</td></tr><tr><td>账户权益</td><td>$5,000</td></tr><tr><td>维持保证金要求</td><td>$3,750</td></tr><tr><td>保证金临界股价</td><td>$133.33</td></tr><tr><td>保证金盈余 / 缺口</td><td>$1,250</td></tr></tbody></table>',
      '<p>单一股票融资模型。实际券商可能提高保证金要求，也可能按照协议直接处置持仓。</p>',
      '<p>美国传统Regulation T框架下，符合条件股票的一般初始融资比例可达到50%，相关基础维持保证金要求通常为25%，券商可以设置更严格的House Margin。</p>',
    ].join(''),
  },
  {
    id: 'equity-064',
    question: '什么是 Short Selling（卖空）？',
    answer: [
      '<p>卖空是通过借入股票等适用安排，将股票卖出并在未来买回或归还证券。</p>',
      '<p>例如借入100股股票，以200 USD卖出，之后以180 USD买回归还。</p>',
      '<p>未计费用的盈亏：</p>',
      '<p>PNL=100\\times(200-180)=2000</p>',
      '<p>卖空还需要承担借券费用、股息补偿、股票召回和股价上涨造成的损失。</p>',
      '<p>股票上涨理论上没有固定上限，因此空头风险可能非常大。</p>',
    ].join(''),
  },
  {
    id: 'equity-065',
    question: '什么是 Locate、Borrow和Hard-to-Borrow？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Locate</td><td>在卖空前确认具有合理可借证券依据等适用要求</td></tr><tr><td>Borrow</td><td>实际建立借券安排</td></tr><tr><td>ETB</td><td>Easy-to-Borrow，较容易借入</td></tr><tr><td>HTB</td><td>Hard-to-Borrow，借券较困难</td></tr><tr><td>Borrow Rate</td><td>借券费用</td></tr><tr><td>Recall</td><td>出借方要求归还证券</td></tr></tbody></table>',
      '<p>美国Regulation SHO包含卖空订单标记、Locate、适用价格限制及未交割仓位Close-out等要求。SEC</p>',
      '<p>Locate不完全等于已经完成证券借入。</p>',
    ].join(''),
  },
  {
    id: 'equity-066',
    question: '什么是 Securities Lending（证券借贷）？',
    answer: [
      '<p>证券借贷是证券持有人按照约定将证券借给其他市场参与者，并获得借券收入。</p>',
      '<p>券商可能提供客户证券出借计划，但需要获得必要授权并落实相关资产保护。</p>',
      '<p>风控重点包括抵押品、借券对手方、Borrow Rate、Recall、股息补偿及借券到期管理。</p>',
    ].join(''),
  },
  {
    id: 'equity-067',
    question: '什么是 Short Squeeze和Buy-in？',
    answer: [
      '<p>Short Squeeze指股票上涨等因素迫使大量空头平仓，进一步推动价格上涨的市场现象。</p>',
      '<p>Buy-in则是根据相关合同或市场规则，通过买入证券处理借券召回、交割失败等情况。</p>',
      '<p>券商应监控Short Interest、Available-to-Borrow、Utilization、Borrow Cost、Recall及集中空头仓位。</p>',
      '<p>不能仅凭市场出现Short Squeeze，就认定发生了市场操纵。</p>',
    ].join(''),
  },
  {
    id: 'equity-068',
    question: '什么是 PDT Rule？2026年美国发生了什么变化？',
    answer: [
      '<p>传统Pattern Day Trader规则对符合定义的美国保证金账户设置25,000 USD最低账户权益等要求。</p>',
      '<p>2026年6月4日，美国FINRA新的Intraday Margin Requirements已经生效，用于替代原有日内交易保证金制度，包括PDT相关要求。</p>',
      '<p>不过券商可在过渡期内完成迁移，最晚至2027年10月20日。</p>',
      '<p>因此当前不同券商可能处于不同实施阶段，不能简单判断所有美国股票账户已经取消原PDT限制。investor.gov +2</p>',
      '<p>对于全球股票券商，这是一项涉及客户购买力、实时风险计算、日内敞口及监管配置的系统改造项目。</p>',
    ].join(''),
  },
  {
    id: 'equity-069',
    question: '股票券商应该如何开展压力测试？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>压力情景</th><th>风险输出</th></tr></thead><tbody><tr><td>大盘下跌20%</td><td>融资账户权益及强平规模</td></tr><tr><td>单股暴跌80%</td><td>客户负权益及信用损失</td></tr><tr><td>个股上涨100%</td><td>空头账户风险</td></tr><tr><td>大型股票停牌</td><td>无法及时处置的抵押品</td></tr><tr><td>清算保证金翻倍</td><td>券商流动性需求</td></tr><tr><td>借券大规模召回</td><td>空头Buy-in风险</td></tr><tr><td>USD汇率剧烈变化</td><td>跨币种资产负债缺口</td></tr><tr><td>夜间深度下降90%</td><td>清算执行成本</td></tr></tbody></table>',
      '<p>应该同时测试客户层面、券商层面和清算会员层面的风险。</p>',
    ].join(''),
  },
  {
    id: 'equity-070',
    question: '股票交易与永续合约最大的风控区别是什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险</th><th>股票券商</th><th>永续合约交易所</th></tr></thead><tbody><tr><td>标的资产持有</td><td>涉及真实证券</td><td>通常不涉及</td></tr><tr><td>证券交割</td><td>T+1/T+2等</td><td>主要为内部合约结算</td></tr><tr><td>公司行动</td><td>核心业务</td><td>通常仅按合约调整</td></tr><tr><td>保证金</td><td>融资、借券及组合风险</td><td>IM/MM及合约风险</td></tr><tr><td>价格参考</td><td>市场行情及估值</td><td>Index、Mark、Last</td></tr><tr><td>强平</td><td>信用及抵押品管理</td><td>合约保证金管理</td></tr><tr><td>极端损失</td><td>客户信用、清算等风险安排</td><td>保险基金、ADL等</td></tr><tr><td>托管</td><td>多层证券存管</td><td>钱包及平台账本</td></tr><tr><td>税务</td><td>股息、资本利得等</td><td>视合约及辖区而定</td></tr></tbody></table>',
      '<p>如果你已经掌握永续合约Margin Engine，那么进入股票券商风险领域时，最值得补齐的是 Post-trade、Securities Lending、Corporate Action及Clearing Liquidity Risk。</p>',
      '<p>这是目前全球股票交易行业最值得关注的基础设施变革之一，也是传统证券券商与Crypto Exchange逐渐产生技术能力重叠的地方。</p>',
    ].join(''),
  },
  {
    id: 'equity-071',
    question: '什么是 Regular Trading、Extended Hours、24/5和24/7？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>交易模式</th><th>含义</th></tr></thead><tbody><tr><td>Regular Trading Hours</td><td>正常交易时段</td></tr><tr><td>Pre-market</td><td>盘前交易</td></tr><tr><td>After-hours</td><td>盘后交易</td></tr><tr><td>Overnight Trading</td><td>隔夜交易</td></tr><tr><td>23/5</td><td>每天23小时，每周5天</td></tr><tr><td>24/5</td><td>工作周内接近全天候交易</td></tr><tr><td>24/7</td><td>每周7天、每天24小时持续交易</td></tr></tbody></table>',
      '<p>股票券商宣传24 Hour Trading，并不一定意味着真正的24/7。</p>',
      '<p>很多服务仍然受到周末、节假日、可交易证券名单及订单类型限制。</p>',
    ].join(''),
  },
  {
    id: 'equity-072',
    question: '截至2026年12月，美国股票23/5交易发展到什么程度？',
    answer: [
      '<p>美国股票全天候交易基础设施发展（截至2026年12月参考日期）：</p>',
      '<table class="notebook-table"><thead><tr><th>时间</th><th>变化</th></tr></thead><tbody><tr><td>2023年及之后</td><td>Robinhood、IBKR等券商逐步扩大通过隔夜执行场所提供的美股交易服务</td></tr><tr><td>2024年5月28日</td><td>美国多数适用证券交易正式切换至T+1交割</td></tr><tr><td>2026年6月28日至29日</td><td>NSCC正式启动24/5清算服务</td></tr><tr><td>2026年12月6日</td><td>Nasdaq及NYSE Arca正式启动23/5股票交易</td></tr><tr><td>未来发展方向</td><td>进一步扩大夜间流动性、产品覆盖及跨市场服务时间；完整24/7尚未普遍实现</td></tr></tbody></table>',
      '<p>NYSE主板交易所本身并未同步改为23/5，但其上市股票可以通过NYSE Arca等适用交易场所进行夜间交易。</p>',
    ].join(''),
  },
  {
    id: 'equity-073',
    question: '美国23/5交易的具体交易时间是什么？',
    answer: [
      '<p>以NYSE Arca的新交易时间安排为例（教学整理）：</p>',
      '<table class="notebook-table"><thead><tr><th>Session</th><th>美国东部时间</th><th>新加坡时间</th></tr></thead><tbody><tr><td>Overnight</td><td>21:00–04:00</td><td>10:00–17:00</td></tr><tr><td>Pre-market</td><td>04:00–09:30</td><td>17:00–22:30</td></tr><tr><td>Regular</td><td>09:30–16:00</td><td>22:30–05:00</td></tr><tr><td>After-hours</td><td>16:00–20:00</td><td>05:00–09:00</td></tr><tr><td>Pause</td><td>20:00–21:00</td><td>09:00–10:00</td></tr></tbody></table>',
      '<p>每日交易周期按美国东部时间定义，跨午夜时涉及不同自然日。交易周从美国周日晚开始，周五晚结束；节假日及提前收市另有安排。</p>',
      '<p>对亚洲用户而言，最重要的变化是可以在新加坡白天直接参与更多美国股票的交易。</p>',
    ].join(''),
  },
  {
    id: 'equity-074',
    question: '为什么股票市场不能像Crypto一样立即实现24/7？',
    answer: [
      '<p>因为股票市场存在大量需要多个外部机构协调的业务。</p>',
      '<table class="notebook-table"><thead><tr><th>障碍</th><th>原因</th></tr></thead><tbody><tr><td>Settlement</td><td>资金及证券交割仍有规定周期</td></tr><tr><td>Corporate Action</td><td>拆股、分红等需要统一生效时间</td></tr><tr><td>Banking</td><td>银行资金服务未必全天候运行</td></tr><tr><td>Custody</td><td>托管机构需要完成资产处理</td></tr><tr><td>Reference Data</td><td>商品及风险参数更新</td></tr><tr><td>Market Surveillance</td><td>需要持续市场监察</td></tr><tr><td>Issuer Disclosure</td><td>上市公司信息披露安排</td></tr><tr><td>System Maintenance</td><td>系统升级及灾难恢复</td></tr><tr><td>Human Operations</td><td>需要全球轮班及业务支持</td></tr><tr><td>Regulation</td><td>交易规则及基础设施需要协调</td></tr></tbody></table>',
      '<p>Crypto Exchange可以相对集中地管理内部合约、撮合及账本；股票市场则需要跨交易所、券商、清算机构、银行、托管方及发行人协调。</p>',
    ].join(''),
  },
  {
    id: 'equity-075',
    question: '为什么夜间股票交易流动性通常更差？',
    answer: [
      '<p>因为传统机构、做市商、ETF套利机构及主要投资者的交易活动仍然集中在核心交易时段。</p>',
      '<p>即使交易场所已经开放，也不意味着对应时段存在足够流动性。</p>',
      '<p>23/5上线首周的公开报道仍指出，夜间交易活跃度及流动性是市场需要继续面对的问题。MarketWatch</p>',
    ].join(''),
  },
  {
    id: 'equity-076',
    question: '夜间股票交易有哪些特殊风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险</th><th>典型场景</th></tr></thead><tbody><tr><td>Low Liquidity</td><td>大额订单无法成交</td></tr><tr><td>Wide Spread</td><td>买卖价差扩大</td></tr><tr><td>Price Dislocation</td><td>夜间价格偏离其他参考市场</td></tr><tr><td>Higher Market Impact</td><td>较小订单引起明显价格变化</td></tr><tr><td>Fragmentation</td><td>不同场所流动性不一致</td></tr><tr><td>Stale Price</td><td>参考价格过期</td></tr><tr><td>News Shock</td><td>财报或新闻引起剧烈波动</td></tr><tr><td>Limited Order Type</td><td>某些止损及市价单不支持</td></tr><tr><td>System Dependency</td><td>行情或清算系统未同步开放</td></tr><tr><td>Operational Risk</td><td>夜班人员及供应商支持不足</td></tr></tbody></table>',
      '<p>对于Risk Owner，需要将Overnight Session作为独立风险市场状态，而不是直接延用Regular Session的全部阈值。</p>',
    ].join(''),
  },
  {
    id: 'equity-077',
    question: '股票23/5交易如何处理Corporate Action？',
    answer: [
      '<p>美国交易所每天保留的一个小时暂停窗口，有助于完成参考数据更新及相关公司行动处理。</p>',
      '<p>例如股票发生4:1拆股：</p>',
      '<p>如果某个交易场所已经将价格和数量调整，而另一个系统仍使用旧数据，就可能造成错误估值、错误订单和保证金计算问题。</p>',
      '<p>因此需要确保：</p>',
      '<table class="notebook-table"><thead><tr><th>系统</th><th>必须同步的内容</th></tr></thead><tbody><tr><td>Security Master</td><td>商品及证券标识</td></tr><tr><td>Market Data</td><td>新参考价格及精度</td></tr><tr><td>OMS</td><td>未成交订单处理</td></tr><tr><td>Position</td><td>持仓数量</td></tr><tr><td>Risk Engine</td><td>保证金及风险限额</td></tr><tr><td>Ledger</td><td>成本及资产记录</td></tr><tr><td>Custodian</td><td>公司行动权益</td></tr><tr><td>Client App</td><td>持仓和价格展示</td></tr></tbody></table>',
      '<p>真正的24/7系统未来需要从依赖固定夜间批处理，逐步转向具备版本控制的连续事件处理架构。</p>',
    ].join(''),
  },
  {
    id: 'equity-078',
    question: '夜间交易发生在午夜之前，Trade Date应该如何记录？',
    answer: [
      '<p>Trade Date不一定等于用户下单时的当地自然日期。</p>',
      '<p>例如美国星期日晚上21:30成交的一笔股票交易，按照适用交易场所规则，可能属于星期一的交易日，并于星期二进行标准T+1交割。</p>',
      '<p>交易系统必须分别保存：</p>',
      '<table class="notebook-table"><thead><tr><th>字段</th><th>含义</th></tr></thead><tbody><tr><td>Execution Timestamp</td><td>实际成交时间</td></tr><tr><td>UTC Timestamp</td><td>统一时间标准</td></tr><tr><td>Local Date</td><td>用户或市场当地自然日期</td></tr><tr><td>Trading Session</td><td>所属交易时段</td></tr><tr><td>Trade Date</td><td>交易规则定义的交易日</td></tr><tr><td>Settlement Date</td><td>预计证券交割日期</td></tr><tr><td>Business Calendar Version</td><td>使用的业务日历版本</td></tr></tbody></table>',
      '<p>24X公开规则说明，夜间21:00至23:59的交易会被分配到下一交易日的清算日期。24X Equities</p>',
      '<p>这是23/5系统开发中非常容易被低估的技术问题。</p>',
    ].join(''),
  },
  {
    id: 'equity-079',
    question: '交易时间延长之后，清算和资金系统如何配合？',
    answer: [
      '<p>NSCC已经在2026年6月启动24/5清算服务，为美国股票隔夜交易提供基础设施支持。DTCC +1</p>',
      '<p>但需要特别区分：</p>',
      '<ul><li>Trading Availability：用户能否交易。</li><li>Clearing Availability：交易能否进入清算系统。</li><li>Settlement Availability：证券和资金能否实际完成交割。</li><li>Banking Availability：银行资金能否及时调拨。</li><li>Withdrawal Availability：客户能否即时提现。</li></ul>',
      '<p>24/5清算不等于24/5实时完成所有资金与证券交割。</p>',
    ].join(''),
  },
  {
    id: 'equity-080',
    question: '股票券商应该如何设计23/5或24/7风险保护？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>控制层</th><th>保护机制</th></tr></thead><tbody><tr><td>Product</td><td>限定可交易证券及订单类型</td></tr><tr><td>Pricing</td><td>独立夜间价格质量检查</td></tr><tr><td>Liquidity</td><td>最低可执行深度要求</td></tr><tr><td>Execution</td><td>夜间SOR及价格保护</td></tr><tr><td>Margin</td><td>独立的风险估值及保证金政策</td></tr><tr><td>Surveillance</td><td>全天候市场行为监察</td></tr><tr><td>Corporate Action</td><td>生效时间及状态同步</td></tr><tr><td>Settlement</td><td>Trade Date及资金需求管理</td></tr><tr><td>Technology</td><td>滚动升级、HA及Failover</td></tr><tr><td>Operations</td><td>Follow-the-sun全球轮班</td></tr><tr><td>Customer Protection</td><td>风险披露及异常事件处理</td></tr></tbody></table>',
      '<p>目前部分美国延长交易市场采用夜间静态价格保护区间，与核心交易时段的波动保护机制存在区别。Nasdaq +1</p>',
      '<p>所以不能直接将Crypto的24/7交易规则复制到股票市场。</p>',
    ].join(''),
  },
  {
    id: 'equity-081',
    question: '股票券商最重要的风险分类有哪些？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险类型</th><th>主要场景</th></tr></thead><tbody><tr><td>Market Risk</td><td>自营库存及抵押品价值变化</td></tr><tr><td>Credit Risk</td><td>客户融资违约</td></tr><tr><td>Settlement Risk</td><td>证券或资金交割失败</td></tr><tr><td>Liquidity Risk</td><td>清算保证金及交割资金不足</td></tr><tr><td>Custody Risk</td><td>客户证券资产缺口</td></tr><tr><td>Execution Risk</td><td>错误路由、滑点及拒单</td></tr><tr><td>Corporate Action Risk</td><td>股息、拆股及权益错误</td></tr><tr><td>Operational Risk</td><td>人工及流程错误</td></tr><tr><td>Technology Risk</td><td>系统延迟及故障</td></tr><tr><td>Conduct Risk</td><td>不公平执行及利益冲突</td></tr><tr><td>Regulatory Risk</td><td>违反证券交易及报告要求</td></tr><tr><td>Market Abuse Risk</td><td>内幕交易及市场操纵</td></tr></tbody></table>',
      '<p>其中Settlement、Custody和Corporate Action是从Crypto或CFD进入真实股票业务时需要额外重视的领域。</p>',
    ].join(''),
  },
  {
    id: 'equity-082',
    question: 'Market Data应该监控哪些指标？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>Metric</th><th>风险含义</th></tr></thead><tbody><tr><td>Feed Connection Status</td><td>行情连接故障</td></tr><tr><td>Quote Age</td><td>行情过期</td></tr><tr><td>Sequence Gap</td><td>行情数据缺失</td></tr><tr><td>NBBO Deviation</td><td>最优报价计算差异</td></tr><tr><td>Crossed Market</td><td>买卖盘异常交叉</td></tr><tr><td>Abnormal Spread</td><td>价差异常</td></tr><tr><td>Price Spike</td><td>价格插针</td></tr><tr><td>Trading Halt Status</td><td>停牌状态错误</td></tr><tr><td>Session Status</td><td>交易时段不一致</td></tr><tr><td>Corporate Action Price Mismatch</td><td>除权价格错误</td></tr></tbody></table>',
      '<p>股票行情监控需要区分正常价格跳变和Corporate Action导致的价格调整。</p>',
    ].join(''),
  },
  {
    id: 'equity-083',
    question: 'OMS和Order Routing应该监控什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>Metric</th><th>监控目的</th></tr></thead><tbody><tr><td>Order Request Rate</td><td>订单请求负载</td></tr><tr><td>Order Acknowledgement Latency</td><td>订单确认延迟</td></tr><tr><td>Order Reject Rate</td><td>异常拒单</td></tr><tr><td>Venue Selection Share</td><td>执行场所分布</td></tr><tr><td>Fill Rate</td><td>成交比例</td></tr><tr><td>Cancel Latency</td><td>撤单延迟</td></tr><tr><td>Duplicate Execution</td><td>重复成交</td></tr><tr><td>Order State Mismatch</td><td>订单状态不一致</td></tr><tr><td>Best Execution Exception</td><td>潜在执行质量问题</td></tr><tr><td>Unknown Order Status</td><td>订单状态未知</td></tr></tbody></table>',
      '<p>与CFD的LP Router类似，股票SOR需要保存决策时的市场行情、可选Venue及选择依据。</p>',
    ].join(''),
  },
  {
    id: 'equity-084',
    question: '股票券商如何监控融资融券风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>Metric</th><th>风险含义</th></tr></thead><tbody><tr><td>Margin Loan Balance</td><td>客户融资余额</td></tr><tr><td>Margin Deficit</td><td>保证金缺口</td></tr><tr><td>Collateral Concentration</td><td>抵押品集中度</td></tr><tr><td>Near-liquidation Exposure</td><td>潜在强平风险</td></tr><tr><td>Negative Equity</td><td>客户信用损失</td></tr><tr><td>Short Position Exposure</td><td>空头风险</td></tr><tr><td>Available-to-Borrow</td><td>剩余可借证券</td></tr><tr><td>Borrow Utilization</td><td>借券使用率</td></tr><tr><td>Borrow Rate Spike</td><td>借券成本异常</td></tr><tr><td>Recall Backlog</td><td>待处理召回</td></tr><tr><td>Forced Liquidation Failure</td><td>强制处置失败</td></tr></tbody></table>',
      '<p>尤其需要监控高度集中的客户融资账户，因为单只股票停牌或暴跌可能令券商无法及时处置抵押品。</p>',
    ].join(''),
  },
  {
    id: 'equity-085',
    question: '清算、托管及Corporate Action应该如何建立统一监控？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>模块</th><th>核心监控</th></tr></thead><tbody><tr><td>Clearing</td><td>未匹配交易、清算保证金</td></tr><tr><td>Settlement</td><td>失败金额、交割资金缺口</td></tr><tr><td>Custody</td><td>客户证券与托管余额差异</td></tr><tr><td>Corporate Action</td><td>未处理事件、权益错误</td></tr><tr><td>Dividend</td><td>应收股息与已发股息差异</td></tr><tr><td>Securities Lending</td><td>借券及召回状态</td></tr><tr><td>Finance</td><td>PNL、费用及资金对账</td></tr><tr><td>Regulatory Reporting</td><td>报告完整性及时效性</td></tr></tbody></table>',
      '<p>这些指标需要绑定Legal Entity、Custodian、Market、Security ID及Trade Date。</p>',
      '<p>这比单纯按Symbol建设交易监控更加复杂。</p>',
    ].join(''),
  },
  {
    id: 'equity-086',
    question: '股票市场有哪些常见异常交易及操纵风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险行为</th><th>监察重点</th></tr></thead><tbody><tr><td>Insider Trading</td><td>非公开重大信息及关联交易</td></tr><tr><td>Spoofing</td><td>缺乏真实成交意图的异常订单证据</td></tr><tr><td>Layering</td><td>多层级误导性订单</td></tr><tr><td>Wash Trading</td><td>缺乏真实风险转移的成交</td></tr><tr><td>Pump and Dump</td><td>价格、成交量及相关宣传行为</td></tr><tr><td>Front-running</td><td>不当利用客户订单信息</td></tr><tr><td>Marking the Close</td><td>不合理影响收盘价格</td></tr><tr><td>Benchmark Manipulation</td><td>不当影响估值基准</td></tr><tr><td>Account Takeover</td><td>未授权账户交易</td></tr><tr><td>Employee Dealing Abuse</td><td>员工违反个人交易政策</td></tr></tbody></table>',
      '<p>市场监察必须区分统计异常和实际违法行为，最终结论需要基于完整证据及适用法律。</p>',
    ].join(''),
  },
  {
    id: 'equity-087',
    question: '股票交易有哪些正常套利及策略相关风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>策略</th><th>经济逻辑</th><th>主要风险</th></tr></thead><tbody><tr><td>ETF Arbitrage</td><td>ETF与资产篮子价格差异</td><td>执行及申赎风险</td></tr><tr><td>ADR Arbitrage</td><td>ADR与原市场证券差异</td><td>FX、转换及交易时段</td></tr><tr><td>Cross-listed Arbitrage</td><td>双重上市证券价格差异</td><td>证券转移限制</td></tr><tr><td>Index Arbitrage</td><td>指数相关资产价格差异</td><td>Basis Risk</td></tr><tr><td>Merger Arbitrage</td><td>并购对价及市场价格差异</td><td>交易失败</td></tr><tr><td>Statistical Arbitrage</td><td>统计关系及价格收敛</td><td>模型失效</td></tr><tr><td>Market Making</td><td>提供流动性获取价差</td><td>库存及Adverse Selection</td></tr></tbody></table>',
      '<p>券商主要需要管理这些策略产生的融资、流动性、交易执行和仓位风险。</p>',
      '<p>合法套利有助于市场价格发现，不应与系统漏洞滥用或操纵行为混为一谈。</p>',
    ].join(''),
  },
  {
    id: 'equity-088',
    question: '如何排查一笔股票交易全链路故障？',
    answer: [
      '<p>以用户买入100股Apple，但前端显示未成交为例：</p>',
      '<table class="notebook-table"><thead><tr><th>#</th><th>节点</th><th>检查内容</th></tr></thead><tbody><tr><td>1</td><td>Client App / API</td><td>是否正确提交请求，是否仅前端显示异常？</td></tr><tr><td>2</td><td>Account &amp; Risk Engine</td><td>购买力、权限及风险检查是否通过？</td></tr><tr><td>3</td><td>OMS</td><td>是否生成Order ID及正确订单状态？</td></tr><tr><td>4</td><td>SOR</td><td>是否选择有效交易场所并成功发送？</td></tr><tr><td>5</td><td>Exchange / ATS</td><td>是否实际接受、拒绝或成交？</td></tr><tr><td>6</td><td>Execution Gateway</td><td>成交回报是否丢失或重复？</td></tr><tr><td>7</td><td>Position &amp; Ledger</td><td>持仓及资金是否正确更新？</td></tr><tr><td>8</td><td>Clearing &amp; Custody</td><td>是否成功进入后续清算及交割？</td></tr></tbody></table>',
      '<p>尤其重要的是：前端未收到成交结果，不等于外部交易场所没有成交。</p>',
      '<p>必须确认真实订单状态，防止客户或系统重复提交交易。</p>',
    ].join(''),
  },
  {
    id: 'equity-089',
    question: '如何使用AI优化股票券商风控？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>场景</th><th>推荐技术</th></tr></thead><tbody><tr><td>报价异常</td><td>MAD、EWMA、跨场所比较</td></tr><tr><td>融资风险预测</td><td>ML及压力测试模型</td></tr><tr><td>成交概率预测</td><td>Logistic Regression、Gradient Boosting</td></tr><tr><td>客户异常行为</td><td>Clustering及Anomaly Detection</td></tr><tr><td>未知风险发现</td><td>多变量异常检测</td></tr><tr><td>Corporate Action公告解析</td><td>LLM辅助结构化提取</td></tr><tr><td>公司行动独立计算</td><td>确定性程序</td></tr><tr><td>监管文件更新</td><td>RAG及LLM</td></tr><tr><td>复杂事件调查</td><td>AI Agent、SQL及MCP</td></tr><tr><td>生产订单及资金操作</td><td>确定性系统及授权控制</td></tr></tbody></table>',
      '<p>特别值得开发的是 Corporate Action AI Agent。</p>',
      '<p>它可以读取发行人公告、识别事件类型、提取关键日期、比较多个数据源、发现参数差异并生成审核报告。</p>',
      '<p>但是最终权益计算、证券数量变更及资金入账必须使用经过验证的确定性服务。</p>',
    ].join(''),
  },
  {
    id: 'equity-090',
    question: '如何建立股票券商Risk Command Center？',
    answer: [
      '<p>Equity Brokerage Risk Dashboard（模拟数据教学示例）：</p>',
      '<table class="notebook-table"><thead><tr><th>KPI</th><th>数值</th><th>备注</th></tr></thead><tbody><tr><td>Client Assets</td><td>$12.8B</td><td>客户资产规模</td></tr><tr><td>Margin Loans</td><td>$386M</td><td>融资借款余额</td></tr><tr><td>Settlement Pending</td><td>$124M</td><td>待交割金额</td></tr><tr><td>Margin Deficit</td><td>$420K</td><td>客户保证金缺口</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>Market</th><th>Daily Volume</th><th>Risk</th></tr></thead><tbody><tr><td>US Equity</td><td>$682M</td><td>Normal</td></tr><tr><td>Hong Kong</td><td>$128M</td><td>Normal</td></tr><tr><td>Singapore</td><td>$42M</td><td>Normal</td></tr><tr><td>US Overnight</td><td>$18M</td><td>Low Liquidity</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>系统</th><th>状态</th></tr></thead><tbody><tr><td>Market Data</td><td>Healthy</td></tr><tr><td>Order Routing</td><td>Healthy</td></tr><tr><td>Settlement Failure</td><td>3 Pending</td></tr><tr><td>Custody Reconciliation</td><td>1 Break</td></tr><tr><td>Corporate Action</td><td>12 Upcoming</td></tr><tr><td>Short Borrow Recall</td><td>2 Pending</td></tr><tr><td>Clearing Margin</td><td>68% Utilized</td></tr></tbody></table>',
      '<p>与CFD Broker Dashboard相比，这里增加了证券托管、交割失败、融资借款、Corporate Action、证券借贷及清算保证金风险模块。</p>',
    ].join(''),
  },
  {
    id: 'equity-091',
    question: '股票券商未来最重要的行业趋势是什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>行业趋势</th><th>核心变化</th></tr></thead><tbody><tr><td>Extended Trading</td><td>从传统时段向23/5及24/7发展</td></tr><tr><td>Fractional Shares</td><td>降低投资门槛</td></tr><tr><td>Tokenized Securities</td><td>证券权益数字化</td></tr><tr><td>T+1 / T+0</td><td>缩短证券交割周期</td></tr><tr><td>Multi-asset Platform</td><td>股票、期权、基金及Crypto整合</td></tr><tr><td>Global Market Access</td><td>跨国家投资</td></tr><tr><td>AI Investment Tools</td><td>智能研究及客户服务</td></tr><tr><td>AI Risk Management</td><td>风险预测及事件调查</td></tr><tr><td>Embedded Brokerage</td><td>将证券交易嵌入其他应用</td></tr><tr><td>Real-time Post-trade</td><td>连续清算、对账及风险计算</td></tr></tbody></table>',
      '<p>竞争正在从单纯的低佣金，逐渐扩展至产品覆盖、基础设施能力、资金效率和全球交易体验。</p>',
    ].join(''),
  },
  {
    id: 'equity-092',
    question: '什么是 Fractional Shares？券商如何支持碎股交易？',
    answer: [
      '<p>碎股交易允许用户买入不足一整股的股票权益。</p>',
      '<p>例如某股票价格200 USD，用户仅投入50 USD，即可获得0.25股的相关权益。</p>',
      '<p>券商可能通过内部聚合、Principal Execution或其他执行安排管理碎股。</p>',
      '<p>风险包括：</p>',
      '<table class="notebook-table"><thead><tr><th>风险</th><th>原因</th></tr></thead><tbody><tr><td>Fractional Position Mismatch</td><td>客户碎股与上层托管数量不一致</td></tr><tr><td>Rounding Error</td><td>数量及现金舍入</td></tr><tr><td>Corporate Action</td><td>拆股或合股产生额外碎股</td></tr><tr><td>Dividend Allocation</td><td>股息比例计算</td></tr><tr><td>Transfer Limitation</td><td>碎股未必支持外部转仓</td></tr><tr><td>Execution Risk</td><td>部分市场不直接支持碎股撮合</td></tr></tbody></table>',
      '<p>交易所支持23/5，并不意味着券商的碎股交易也一定同步支持所有时段。</p>',
    ].join(''),
  },
  {
    id: 'equity-093',
    question: '什么是 Tokenized Stock？目前发展到什么阶段？',
    answer: [
      '<p>Tokenized Stock是通过区块链或其他分布式账本技术表示股票相关权益。</p>',
      '<p>必须区分三种产品：</p>',
      '<table class="notebook-table"><thead><tr><th>类型</th><th>法律及经济性质</th></tr></thead><tbody><tr><td>Native Tokenized Security</td><td>证券本身以数字化形式发行</td></tr><tr><td>Tokenized Security Entitlement</td><td>对传统托管证券相关权益的数字化表示</td></tr><tr><td>Synthetic Stock Token</td><td>追踪股票价格的合约或代币</td></tr></tbody></table>',
      '<p>截至2026年12月，传统证券基础设施已经开始进行实际部署。</p>',
      '<p>DTCC旗下DTC于2026年10月28日正式启动DTCC Tokenization Service，依据2025年12月获得的SEC No-Action Letter，在规定授权范围内开展符合条件的证券权益代币化服务。</p>',
      '<p>2026年12月7日，DTCC又宣布与Broadridge合作推进相关链上资产服务，初期重点包括投票治理。DTCC +2</p>',
      '<p>这表明股票代币化已经不只是Crypto平台的产品尝试，而是在逐步进入传统证券存管及资产服务体系。</p>',
    ].join(''),
  },
  {
    id: 'equity-094',
    question: 'Tokenized Stock能否解决24/7股票交易的全部问题？',
    answer: [
      '<p>不能。</p>',
      '<table class="notebook-table"><thead><tr><th>问题</th><th>Tokenization可能带来的改善</th></tr></thead><tbody><tr><td>证券转移</td><td>提高资产转移效率</td></tr><tr><td>权益记录</td><td>支持可编程及可追踪记录</td></tr><tr><td>抵押品调度</td><td>提高资产流动性</td></tr><tr><td>Settlement</td><td>支持更灵活的交割机制</td></tr><tr><td>Corporate Action</td><td>有机会自动化部分处理</td></tr></tbody></table>',
      '<p>但仍然需要解决：</p>',
      '<p>法律权属、价格发现、市场流动性、资金交割、投资者保护、证券发行人义务、监管许可及智能合约风险。</p>',
      '<p>区块链能够24/7运行，不代表相关证券市场和底层资产也能够24/7无风险交易。</p>',
    ].join(''),
  },
  {
    id: 'equity-095',
    question: '什么是 Brokerage-as-a-Service（BaaS）？',
    answer: [
      '<p>BaaS是通过API及金融基础设施，为其他企业提供证券账户、交易执行、清算、托管和相关服务。</p>',
      '<p>代表性供应商包括Apex Fintech Solutions、DriveWealth及Alpaca等。</p>',
      '<p>例如一家Crypto Exchange希望增加真实美股产品，可以评估通过持牌券商及BaaS合作方接入，而不必立即自建全部证券基础设施。</p>',
      '<table class="notebook-table"><thead><tr><th>自建</th><th>使用BaaS</th></tr></thead><tbody><tr><td>控制力较高</td><td>上线通常更快</td></tr><tr><td>初始投入较大</td><td>初始投入可能较低</td></tr><tr><td>自行承担技术维护</td><td>依赖第三方系统</td></tr><tr><td>长期具有定制空间</td><td>受到API及合同限制</td></tr><tr><td>需要完整能力建设</td><td>仍需要相应监管及治理</td></tr></tbody></table>',
      '<p>BaaS不意味着合作企业自动获得供应商的牌照授权。</p>',
    ].join(''),
  },
  {
    id: 'equity-096',
    question: '如果一家CFD Broker或Crypto Exchange要上线真实股票，哪些系统可以复用？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>系统模块</th><th>可复用程度</th><th>需要补齐的能力</th></tr></thead><tbody><tr><td>Account / KYC</td><td>高</td><td>证券客户准入及税务文件</td></tr><tr><td>Client App</td><td>高</td><td>股票权益及交割状态</td></tr><tr><td>Market Data</td><td>中高</td><td>证券行情授权及综合行情</td></tr><tr><td>OMS</td><td>中高</td><td>股票订单类型及市场规则</td></tr><tr><td>Router</td><td>中</td><td>Exchange / ATS接入</td></tr><tr><td>Risk Engine</td><td>中</td><td>股票融资及借券风险</td></tr><tr><td>Pricing Engine</td><td>部分</td><td>真实股票行情及证券估值</td></tr><tr><td>Ledger</td><td>中</td><td>证券数量及交割账务</td></tr><tr><td>Wallet</td><td>部分</td><td>银行资金及证券转仓</td></tr><tr><td>Custody</td><td>较低</td><td>CSD及证券托管</td></tr><tr><td>Clearing</td><td>较低</td><td>CCP及证券交割</td></tr><tr><td>Corporate Action</td><td>较低</td><td>股息、拆股及股东权益</td></tr><tr><td>Monitor &amp; AI</td><td>高</td><td>新业务指标及数据源</td></tr></tbody></table>',
      '<p>这也是Multi-asset Broker扩展真实股票业务时最重要的架构Gap Analysis。</p>',
    ].join(''),
  },
  {
    id: 'equity-097',
    question: '如何从零建设股票交易产品？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Business Model &amp; Licensing"] --&gt; B["Market / Clearing / Custody Partners"]\n B --&gt; C["Security Master &amp; Market Data"]\n C --&gt; D["Account / Cash / FX"]\n D --&gt; E["OMS / SOR / Execution"]\n E --&gt; F["Position &amp; Margin Engine"]\n F --&gt; G["Clearing / Settlement / Custody"]\n G --&gt; H["Corporate Action &amp; Tax"]\n H --&gt; I["Reconciliation &amp; Risk Monitoring"]\n I --&gt; J["UAT / Stress Test / Regulatory Review"]\n J --&gt; K["Production Launch"]\n K --&gt; L["BAU &amp; Continuous Optimization"]</code></pre>',
      '<p>如果采用第三方清算及托管方案，MVP可以先上线全额付款的真实股票及ETF交易，再逐步扩展融资融券、碎股、期权和延长交易时段。</p>',
      '<p>但是基础合规、客户资产保护、清算对账和公司行动不能作为可有可无的后续功能。</p>',
    ].join(''),
  },
  {
    id: 'equity-098',
    question: '股票交易平台上线前需要完成哪些UAT？',
    answer: [
      '<p>股票交易平台上线前UAT检查清单（通用参考，正式上线需证据与审批）：</p>',
      '<table class="notebook-table"><thead><tr><th>类别</th><th>检查项</th></tr></thead><tbody><tr><td>Trading &amp; Market Access</td><td>股票买入、卖出、撤单及部分成交</td></tr><tr><td>Trading &amp; Market Access</td><td>不同Order Type及交易场所路由</td></tr><tr><td>Trading &amp; Market Access</td><td>集合竞价、停牌及恢复</td></tr><tr><td>Trading &amp; Market Access</td><td>盘前、盘后及隔夜交易</td></tr><tr><td>Trading &amp; Market Access</td><td>行情、证券标识及价格保护</td></tr><tr><td>Cash &amp; Margin</td><td>充值、提现及多币种FX</td></tr><tr><td>Cash &amp; Margin</td><td>购买力、冻结及资金释放</td></tr><tr><td>Cash &amp; Margin</td><td>融资利息及保证金计算</td></tr><tr><td>Cash &amp; Margin</td><td>卖空、Locate及借券费用</td></tr><tr><td>Cash &amp; Margin</td><td>强制平仓及极端价格跳空</td></tr><tr><td>Post-trade &amp; Asset Servicing</td><td>T+1/T+2及跨时区Trade Date</td></tr><tr><td>Post-trade &amp; Asset Servicing</td><td>证券清算及交割失败</td></tr><tr><td>Post-trade &amp; Asset Servicing</td><td>Custody Position及现金对账</td></tr><tr><td>Post-trade &amp; Asset Servicing</td><td>股息、拆股、合股及权益处理</td></tr><tr><td>Post-trade &amp; Asset Servicing</td><td>自愿公司行动及税务计算</td></tr><tr><td>Technology &amp; Governance</td><td>重复成交及异常订单恢复</td></tr><tr><td>Technology &amp; Governance</td><td>系统容量、压力测试及Failover</td></tr><tr><td>Technology &amp; Governance</td><td>监管报告及审计记录</td></tr><tr><td>Technology &amp; Governance</td><td>数据权限及安全控制</td></tr><tr><td>Technology &amp; Governance</td><td>24/7 SOP及跨部门应急演练</td></tr></tbody></table>',
    ].join(''),
  },
  {
    id: 'equity-099',
    question: '如何设计完整的股票券商风控体系？',
    answer: [
      '<p>建议分为三个递进阶段建设股票券商风控体系。</p>',
      '<table class="notebook-table"><thead><tr><th>阶段</th><th>重点</th><th>核心能力</th></tr></thead><tbody><tr><td>Phase 1 — Trading Risk Foundation</td><td>基础风险控制及客户资产保护</td><td>Market Data、Pre-trade Risk、Order Routing、Position/Margin、Settlement、Custody、Corporate Action、Reconciliation、Regulatory Control、24/7 SOP、L1 Monitoring</td></tr><tr><td>Phase 2 — Integrated Risk</td><td>跨系统及跨市场风险监控</td><td>L2聚合、中间态、Best Execution、Credit Risk、Clearing Liquidity、Collateral Stress、Overnight Risk、Market Surveillance、Global Risk Command Center</td></tr><tr><td>Phase 3 — Risk Intelligence</td><td>预测及智能分析</td><td>未知风险发现、Credit Risk Forecast、AI Corporate Action、Intelligent TCA、Liquidity Forecast、AI Investigation、KB/Skills/MCP、Cross-asset Risk、持续改进</td></tr></tbody></table>',
      '<p>异常发现 → 独立验证 → 审批 → 风险控制优化。</p>',
      '<p>对于已经拥有CFD及Crypto业务的集团，L1/L2、告警、事件管理、RBAC、AI基础设施和中间态框架均有机会复用。</p>',
      '<p>真正需要单独建设的是股票业务规则及风险计算，包括清算、托管、融资融券和Corporate Action。</p>',
    ].join(''),
  },
  {
    id: 'equity-100',
    question: '如何成为真正的 Equity Trading & Brokerage Risk Expert？',
    answer: [
      '<p>需要能够独立掌握以下专业领域。</p>',
      '<table class="notebook-table"><thead><tr><th>能力</th><th>具体要求</th></tr></thead><tbody><tr><td>Industry Knowledge</td><td>全球证券市场及主要玩家</td></tr><tr><td>Licensing</td><td>证券经纪及相关业务许可</td></tr><tr><td>Product Knowledge</td><td>股票、ETF、ADR及碎股</td></tr><tr><td>Trading Mechanism</td><td>撮合、订单类型及交易时段</td></tr><tr><td>Execution</td><td>SOR、Best Execution及TCA</td></tr><tr><td>Market Data</td><td>NBBO、SIP及行情授权</td></tr><tr><td>Post-trade</td><td>Clearing、Settlement及Netting</td></tr><tr><td>Custody</td><td>客户资产及证券权益管理</td></tr><tr><td>Corporate Action</td><td>股息、拆股、并购及供股</td></tr><tr><td>Credit Risk</td><td>客户融资及抵押品</td></tr><tr><td>Securities Lending</td><td>借券、卖空及Recall</td></tr><tr><td>Liquidity Risk</td><td>清算保证金及资金调度</td></tr><tr><td>24/7 Infrastructure</td><td>全天候市场运营及业务连续性</td></tr><tr><td>Market Surveillance</td><td>异常交易及市场操纵识别</td></tr><tr><td>AI &amp; Technology</td><td>风险发现、监控优化及调查</td></tr><tr><td>Product Ownership</td><td>需求、设计、开发、验收及上线</td></tr></tbody></table>',
      '<p>真正的股票券商风险负责人，必须能够理解一笔股票交易从开户、下单、成交，到证券交割、托管、融资、股息、公司行动及最终卖出提现的完整过程。</p>',
    ].join(''),
  }
]
