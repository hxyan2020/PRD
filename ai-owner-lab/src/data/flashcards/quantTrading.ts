import type { Flashcard } from './types'

export const quantTradingCards: Flashcard[] = [
  {
    id: 'qt-001',
    question: '什么是 Quantitative Trading（量化交易）？',
    answer: [
      '<p>量化交易是通过数学、统计、数据分析及计算机程序形成交易决策，并按照系统化规则执行交易。</p>',
      '<p>例如利用过去12个月的股票收益率建立Momentum排名，买入排名较高的股票，并按照固定周期重新调整投资组合。</p>',
      '<p>量化交易不一定需要AI，也不一定属于高频交易。</p>',
    ].join(''),
  },
  {
    id: 'qt-002',
    question: 'Quantitative Trading、Algorithmic Trading和HFT有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>核心目标</th></tr></thead><tbody><tr><td>Quantitative Trading</td><td>通过数据及模型形成交易决策</td></tr><tr><td>Systematic Trading</td><td>按照明确、可重复的规则交易</td></tr><tr><td>Algorithmic Trading</td><td>使用算法自动执行交易</td></tr><tr><td>High-frequency Trading</td><td>利用低延迟系统进行高频交易</td></tr><tr><td>Discretionary Trading</td><td>由交易员主观判断并执行</td></tr></tbody></table>',
      '<p>一个每月只交易一次的股票因子策略，也可以是量化策略。</p>',
      '<p>一个帮助基金执行大额订单的TWAP算法属于Algorithmic Trading，但不一定负责产生投资Alpha。</p>',
    ].join(''),
  },
  {
    id: 'qt-003',
    question: 'Hedge Fund、Prop Trading Firm和Asset Manager有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Hedge Fund</th><th>Prop Trading</th><th>Asset Manager</th></tr></thead><tbody><tr><td>资金来源</td><td>外部投资者</td><td>公司自有资金</td><td>外部客户</td></tr><tr><td>收益来源</td><td>管理费及业绩报酬等</td><td>交易利润</td><td>管理费等</td></tr><tr><td>投资目标</td><td>绝对收益或特定目标</td><td>风险调整后交易利润</td><td>投资授权及Benchmark</td></tr><tr><td>风险承担</td><td>基金投资者等</td><td>公司自身</td><td>客户投资组合</td></tr><tr><td>策略范围</td><td>多种策略</td><td>做市、套利、方向交易</td><td>主动及被动投资</td></tr></tbody></table>',
      '<p>不同机构对杠杆、回撤、资金流动性及策略容量有不同要求。</p>',
    ].join(''),
  },
  {
    id: 'qt-004',
    question: '全球量化交易行业有哪些代表性玩家？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>机构</th><th>主要业务定位</th></tr></thead><tbody><tr><td>Renaissance Technologies</td><td>系统化投资及统计研究</td></tr><tr><td>Two Sigma</td><td>数据科学及系统化投资</td></tr><tr><td>D. E. Shaw</td><td>量化及多策略投资</td></tr><tr><td>AQR Capital Management</td><td>因子投资及系统化资产管理</td></tr><tr><td>Citadel</td><td>多策略投资管理</td></tr><tr><td>Citadel Securities</td><td>电子做市</td></tr><tr><td>Jane Street</td><td>ETF、量化交易及做市</td></tr><tr><td>Jump Trading</td><td>自营交易及低延迟交易</td></tr><tr><td>Optiver</td><td>衍生品及电子做市</td></tr><tr><td>IMC Trading</td><td>全球电子做市</td></tr><tr><td>XTX Markets</td><td>算法化流动性提供</td></tr><tr><td>Man Group</td><td>系统化及主动投资</td></tr></tbody></table>',
      '<p>这是行业代表性机构名单，并非最新资产规模或收益率排名。多数机构的具体交易策略及真实绩效并不完整公开。</p>',
    ].join(''),
  },
  {
    id: 'qt-005',
    question: 'Quant Researcher、Quant Trader和Quant Developer分别做什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>岗位</th><th>核心职责</th></tr></thead><tbody><tr><td>Quant Researcher</td><td>数据研究、Alpha发现及模型验证</td></tr><tr><td>Quant Trader</td><td>策略运行、执行及实时风险管理</td></tr><tr><td>Quant Developer</td><td>研究框架及生产交易系统</td></tr><tr><td>Portfolio Manager</td><td>策略组合、资金分配及投资决策</td></tr><tr><td>Execution Trader</td><td>优化成交质量及交易成本</td></tr><tr><td>Quant Risk Manager</td><td>风险模型、限额、压力测试</td></tr><tr><td>Data Engineer</td><td>数据采集、清洗及存储</td></tr><tr><td>Trading Operations</td><td>交易对账、账户及异常处理</td></tr></tbody></table>',
      '<p>小型量化团队可能由同一个人承担多个角色，大型机构通常有较明确的职责分离。</p>',
    ].join(''),
  },
  {
    id: 'qt-006',
    question: '什么是 Alpha和Beta？',
    answer: [
      '<p>Beta代表投资组合对市场或特定系统性风险因子的暴露。</p>',
      '<p>Alpha代表在指定模型及风险调整口径下，无法由这些风险因子解释的超额收益。</p>',
      '<p>R_p-R_f=\\alpha+\\beta(R_m-R_f)+\\epsilon</p>',
      '<p>例如股票市场上涨15%，某基金上涨18%，不能直接认定其Alpha为3%。</p>',
      '<p>如果基金承担了更高的市场Beta，实际风险调整后Alpha可能为零甚至为负。</p>',
    ].join(''),
  },
  {
    id: 'qt-007',
    question: '什么是 Trading Signal、Strategy和Portfolio？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Signal</td><td>买入、卖出或目标仓位的判断信息</td></tr><tr><td>Strategy</td><td>将信号转化为交易的完整规则</td></tr><tr><td>Portfolio</td><td>多个资产及策略的持仓组合</td></tr><tr><td>Execution</td><td>将目标仓位转换为真实成交</td></tr><tr><td>Risk Management</td><td>控制资金、敞口及损失</td></tr></tbody></table>',
      '<p>一个预测准确的Signal，不一定能够形成盈利的Strategy，因为交易成本、仓位管理及执行质量可能消耗全部收益。</p>',
    ].join(''),
  },
  {
    id: 'qt-008',
    question: '量化策略如何产生收益？',
    answer: [
      '<p>主要经济来源包括：</p>',
      '<table class="notebook-table"><thead><tr><th>收益来源</th><th>解释</th></tr></thead><tbody><tr><td>Risk Premium</td><td>承担特定风险获得补偿</td></tr><tr><td>Behavioural Bias</td><td>利用市场参与者行为偏差</td></tr><tr><td>Information Advantage</td><td>更有效地处理公开或合法获得的信息</td></tr><tr><td>Liquidity Provision</td><td>提供流动性获得收益</td></tr><tr><td>Market Inefficiency</td><td>市场价格关系暂时偏离</td></tr><tr><td>Structural Flow</td><td>被动投资、再平衡等结构性资金流</td></tr><tr><td>Execution Efficiency</td><td>降低成交及对冲成本</td></tr></tbody></table>',
      '<p>好的策略需要具有合理经济解释，而不仅是历史数据中偶然发现的统计关系。</p>',
    ].join(''),
  },
  {
    id: 'qt-009',
    question: '量化交易适用于哪些资产？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>Asset Class</th><th>常见策略</th></tr></thead><tbody><tr><td>Equity</td><td>Value、Momentum、Statistical Arbitrage</td></tr><tr><td>FX</td><td>Carry、Trend Following</td></tr><tr><td>Futures</td><td>CTA、Trend、Calendar Spread</td></tr><tr><td>Options</td><td>Volatility Trading、Delta Hedging</td></tr><tr><td>Fixed Income</td><td>Relative Value、Yield Curve</td></tr><tr><td>Crypto</td><td>Funding、Basis、Market Making</td></tr><tr><td>Commodities</td><td>Trend、Seasonality、Term Structure</td></tr><tr><td>Multi-asset</td><td>Risk Parity、Global Macro</td></tr></tbody></table>',
      '<p>不同资产需要不同的数据、合约定义、执行规则及风险模型。</p>',
    ].join(''),
  },
  {
    id: 'qt-010',
    question: '为什么大部分历史表现优秀的策略无法长期盈利？',
    answer: [
      '<p>常见原因包括Overfitting、Look-ahead Bias、交易成本低估、市场结构变化、策略拥挤、资金规模过大及真实执行能力不足。</p>',
      '<p>量化研究最困难的部分，不是证明一个策略过去能够赚钱，而是判断其收益是否具有可持续的经济来源。</p>',
    ].join(''),
  },
  {
    id: 'qt-011',
    question: '量化交易主要有哪些策略类别？各自表现如何？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>策略</th><th>收益来源</th><th>典型表现特征</th><th>主要风险</th></tr></thead><tbody><tr><td>Trend Following</td><td>持续价格趋势</td><td>趋势市场较好</td><td>震荡反复亏损</td></tr><tr><td>Mean Reversion</td><td>价格回归</td><td>稳定震荡市场较好</td><td>结构性价格突破</td></tr><tr><td>Statistical Arbitrage</td><td>相对价格偏离</td><td>收益可能较平滑</td><td>模型关系失效</td></tr><tr><td>Factor Investing</td><td>系统性风险溢价</td><td>长期持有、周期明显</td><td>因子长期失效</td></tr><tr><td>Market Making</td><td>买卖价差</td><td>高频小额收益</td><td>库存及逆向选择</td></tr><tr><td>Carry Trading</td><td>持仓收益差异</td><td>收益可能长期稳定</td><td>极端尾部损失</td></tr><tr><td>Volatility Trading</td><td>波动率定价差异</td><td>取决于波动率结构</td><td>Gamma及尾部风险</td></tr><tr><td>Event-driven</td><td>公司及市场事件</td><td>收益具有事件依赖性</td><td>跳空及事件失败</td></tr><tr><td>HFT</td><td>短期市场微结构</td><td>单笔收益小、频率高</td><td>延迟及技术竞争</td></tr><tr><td>Global Macro</td><td>跨资产宏观变化</td><td>市场周期依赖性强</td><td>宏观模型失效</td></tr></tbody></table>',
      '<p>不存在一种在所有市场环境下都表现最好的量化策略。</p>',
    ].join(''),
  },
  {
    id: 'qt-012',
    question: '什么是 Trend Following（趋势跟踪）？',
    answer: [
      '<p>Trend Following假设价格趋势可能持续一段时间。</p>',
      '<p>典型信号包括Moving Average Crossover、Time-series Momentum、Donchian Channel及Breakout。</p>',
      '<p>模拟趋势跟踪信号：短期均线上穿长期均线后形成多头信号。</p>',
      '<p>趋势策略往往具有较低或中等胜率，但可能通过少数大型盈利交易弥补多次小额亏损。</p>',
      '<p>学术研究发现，Time-series Momentum在多个资产类别及历史时期具有一定实证支持，但不保证未来持续盈利。aqr.com +1</p>',
    ].join(''),
  },
  {
    id: 'qt-013',
    question: '什么是 Mean Reversion（均值回归）？',
    answer: [
      '<p>Mean Reversion假设价格或价差偏离合理水平之后，具有回归历史均值或模型均衡值的倾向。</p>',
      '<p>常见指标：</p>',
      '<p>Z_t=\\frac{P_t-\\mu_t}{\\sigma_t}</p>',
      '<p>例如某个价差显著高于近期均值，策略可能建立相应的反向风险敞口。</p>',
      '<p>这类策略通常适合具有相对稳定统计结构的市场。</p>',
      '<p>最大的风险是历史均值已经失去经济意义，策略却继续将结构性变化当作短期异常。</p>',
    ].join(''),
  },
  {
    id: 'qt-014',
    question: '什么是 Statistical Arbitrage和Pairs Trading？',
    answer: [
      '<p>Pairs Trading通过研究两个资产之间的相对价格关系，构建方向风险相对抵消的交易组合。</p>',
      '<p>Spread_t=P_{A,t}-\\beta P_{B,t}</p>',
      '<p>如果价差具有相对稳定的统计性质，可以研究偏离及收敛机会。</p>',
      '<p>主要工具包括Correlation、Cointegration、OLS、Kalman Filter及Z-score。</p>',
      '<p>相关性高不代表存在可交易的长期均衡关系。Statistical Arbitrage也不是真正意义上的无风险套利。</p>',
    ].join(''),
  },
  {
    id: 'qt-015',
    question: '什么是 Factor Investing（因子投资）？',
    answer: [
      '<p>因子投资通过具有统计或经济解释的资产特征进行选股及资产配置。</p>',
      '<table class="notebook-table"><thead><tr><th>因子</th><th>常见定义</th></tr></thead><tbody><tr><td>Value</td><td>估值较低</td></tr><tr><td>Momentum</td><td>近期相对表现较强</td></tr><tr><td>Quality</td><td>盈利能力及资产负债表质量</td></tr><tr><td>Size</td><td>企业市值大小</td></tr><tr><td>Low Volatility</td><td>历史波动相对较低</td></tr><tr><td>Carry</td><td>持仓相关收益</td></tr><tr><td>Growth</td><td>收入及盈利增长</td></tr></tbody></table>',
      '<p>历史研究发现Value和Momentum在多个资产类别存在收益溢价，但因子表现具有明显周期性，也可能经历多年回撤。aqr.com +1</p>',
    ].join(''),
  },
  {
    id: 'qt-016',
    question: '什么是 Market Making Strategy？',
    answer: [
      '<p>Market Making通过持续提供买卖报价获取交易价差，并管理库存及成交风险。</p>',
      '<p>理论收入可表示为：</p>',
      '<p>NetPNL=SpreadCapture+Rebates-ExecutionCost-InventoryLoss-AdverseSelectionLoss</p>',
      '<p>做市策略的最大问题是，可能长期赚取小额价差，却在市场剧烈变化时一次性产生较大库存损失。</p>',
      '<p>因此需要实时管理Inventory、Quote Age、Markout、Hedge Ratio及NOP。</p>',
      '<p>这与你之前研究的CFD Pricing和Dealing具有较强的知识复用关系。</p>',
    ].join(''),
  },
  {
    id: 'qt-017',
    question: '什么是 Carry、Basis和Funding策略？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>策略</th><th>收益来源</th></tr></thead><tbody><tr><td>FX Carry</td><td>不同货币之间的持有收益差异</td></tr><tr><td>Futures Carry</td><td>期货期限结构</td></tr><tr><td>Bond Carry</td><td>债券持仓收益及融资成本差异</td></tr><tr><td>Cash-and-Carry</td><td>现货与期货基差</td></tr><tr><td>Funding Strategy</td><td>永续合约资金费率差异</td></tr></tbody></table>',
      '<p>这类策略可能在较长时期内产生稳定收益，但在市场压力下出现集中平仓、基差扩大及融资成本上升。</p>',
      '<p>因此历史波动率较低不代表尾部风险较低。</p>',
    ].join(''),
  },
  {
    id: 'qt-018',
    question: '什么是 Volatility Trading？',
    answer: [
      '<p>波动率交易主要研究资产价格波动的定价，而非单纯预测上涨或下跌。</p>',
      '<p>常见概念包括：</p>',
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Implied Volatility</td><td>从期权价格推导的隐含波动率</td></tr><tr><td>Realized Volatility</td><td>实际历史价格波动</td></tr><tr><td>Volatility Risk Premium</td><td>隐含与实际波动之间的相关风险溢价</td></tr><tr><td>Delta</td><td>对标的价格的敏感度</td></tr><tr><td>Gamma</td><td>Delta对标的价格的敏感度</td></tr><tr><td>Vega</td><td>对隐含波动率的敏感度</td></tr><tr><td>Theta</td><td>对时间流逝的敏感度</td></tr></tbody></table>',
      '<p>Short Volatility策略可能呈现较高胜率，但承担重大尾部损失风险；Long Volatility则可能长期支付持有成本，在重大波动期间获得收益。</p>',
    ].join(''),
  },
  {
    id: 'qt-019',
    question: '什么是 Event-driven、News Trading和Global Macro？',
    answer: [
      '<p>Event-driven关注并购、财报、公司行动等特定事件。</p>',
      '<p>News Trading通过公开新闻及数据变化产生交易信号。</p>',
      '<p>Global Macro则研究利率、通胀、央行政策、经济增长及跨资产关系。</p>',
      '<p>这些策略可以采用规则、统计模型或NLP技术，但对事件发布时间、数据修订和真实执行延迟有很高要求。</p>',
    ].join(''),
  },
  {
    id: 'qt-020',
    question: '如何比较不同策略的绩效及适用市场？',
    answer: [
      '<p>不能只比较Annual Return或Win Rate，需要同时比较交易成本、回撤、尾部风险、资金容量及不同市场状态下的表现。</p>',
      '<p>以下是一组纯教学模拟数据，不代表任何真实基金或策略历史业绩。</p>',
      '<table class="notebook-table"><thead><tr><th>Strategy</th><th>年化收益</th><th>年化波动</th><th>Sharpe*</th><th>Max DD</th></tr></thead><tbody><tr><td>Trend Following</td><td>12%</td><td>15%</td><td>0.80</td><td>22%</td></tr><tr><td>Mean Reversion</td><td>10%</td><td>9%</td><td>1.11</td><td>15%</td></tr><tr><td>Statistical Arbitrage</td><td>15%</td><td>10%</td><td>1.50</td><td>18%</td></tr><tr><td>Factor Investing</td><td>14%</td><td>18%</td><td>0.78</td><td>30%</td></tr><tr><td>Market Making</td><td>18%</td><td>12%</td><td>1.50</td><td>20%</td></tr><tr><td>Carry</td><td>11%</td><td>8%</td><td>1.38</td><td>25%</td></tr></tbody></table>',
      '<p>*为简化计算，假设无风险利率为零，且收益列使用算术年化收益。</p>',
      '<p>真正的策略选择必须基于风险预算、投资目标、可交易资金规模及基础设施，而不是直接选择表中收益率最高的策略。</p>',
    ].join(''),
  },
  {
    id: 'qt-021',
    question: '量化交易需要哪些类型的数据？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>数据类别</th><th>典型字段</th></tr></thead><tbody><tr><td>OHLCV</td><td>Open、High、Low、Close、Volume</td></tr><tr><td>Tick Data</td><td>每笔成交及报价</td></tr><tr><td>Order Book</td><td>Bid、Ask、Depth</td></tr><tr><td>Fundamental Data</td><td>收入、盈利、负债、估值</td></tr><tr><td>Corporate Action</td><td>股息、拆股、合并</td></tr><tr><td>Macro Data</td><td>CPI、GDP、利率</td></tr><tr><td>Derivatives Data</td><td>Funding、OI、IV、Greeks</td></tr><tr><td>Alternative Data</td><td>新闻、网络及其他合法数据</td></tr><tr><td>Execution Data</td><td>订单、成交、费用、滑点</td></tr><tr><td>Reference Data</td><td>合约参数、交易日历及证券ID</td></tr></tbody></table>',
      '<p>所需数据频率取决于策略持仓周期。月度选股并不需要保存每一个订单簿更新事件。</p>',
    ].join(''),
  },
  {
    id: 'qt-022',
    question: '行业常用的量化数据来源有哪些？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>数据用途</th><th>代表性供应商或来源</th></tr></thead><tbody><tr><td>全球金融市场</td><td>Bloomberg、LSEG、FactSet</td></tr><tr><td>股票历史研究</td><td>CRSP、Compustat、WRDS</td></tr><tr><td>股票及期货Tick</td><td>交易所、Databento</td></tr><tr><td>期权研究</td><td>OptionMetrics、交易所数据</td></tr><tr><td>宏观经济</td><td>FRED、IMF、World Bank</td></tr><tr><td>加密资产</td><td>Kaiko、Coin Metrics、交易所API</td></tr><tr><td>链上数据</td><td>Dune、Glassnode、Coin Metrics</td></tr><tr><td>新闻</td><td>Reuters、Dow Jones、授权新闻源</td></tr><tr><td>因子数据</td><td>Kenneth French Data Library、AQR</td></tr><tr><td>实盘成交</td><td>Broker及Exchange Execution Reports</td></tr></tbody></table>',
      '<p>CRSP、Compustat、TAQ和OptionMetrics是传统金融研究中常见的专业数据集。libguides.princeton.edu +2</p>',
    ].join(''),
  },
  {
    id: 'qt-023',
    question: '免费数据和付费数据有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>免费数据</th><th>专业付费数据</th></tr></thead><tbody><tr><td>历史覆盖</td><td>可能有限</td><td>通常更完整</td></tr><tr><td>Tick及深度</td><td>经常缺失</td><td>可以获得专业数据</td></tr><tr><td>Point-in-time</td><td>不一定支持</td><td>部分供应商支持</td></tr><tr><td>退市股票</td><td>可能缺失</td><td>专业数据通常覆盖更好</td></tr><tr><td>质量保障</td><td>不一定有SLA</td><td>依合同提供</td></tr><tr><td>商业使用</td><td>需要检查许可</td><td>按数据授权范围使用</td></tr></tbody></table>',
      '<p>免费数据适合学习及初步研究，但不能未经验证就作为大规模真实交易的唯一数据来源。</p>',
    ].join(''),
  },
  {
    id: 'qt-024',
    question: '什么是 OHLCV、Tick、L1、L2和L3 Data？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>粒度</th></tr></thead><tbody><tr><td>OHLCV</td><td>固定周期价格及成交量</td></tr><tr><td>Trade Tick</td><td>单笔成交事件</td></tr><tr><td>Quote Tick</td><td>报价更新事件</td></tr><tr><td>L1</td><td>最优买卖价及相关数量</td></tr><tr><td>L2</td><td>多价位市场深度</td></tr><tr><td>L3</td><td>更细粒度的订单级数据，视交易场所而定</td></tr></tbody></table>',
      '<p>分钟K线足以支持部分中低频策略，却通常不足以精确模拟Market Making或低延迟订单排队。</p>',
    ].join(''),
  },
  {
    id: 'qt-025',
    question: '什么是 Point-in-time Data？',
    answer: [
      '<p>Point-in-time Data表示在某个历史时点，交易者当时真正能够获得的信息。</p>',
      '<p>例如某公司2025年第四季度财报于2026年2月公布。</p>',
      '<p>策略不能在2025年12月31日的回测中使用这份尚未公布的财报数据。</p>',
      '<p>应保存Data Period、Publication Timestamp、Ingestion Timestamp及Revision Version。</p>',
    ].join(''),
  },
  {
    id: 'qt-026',
    question: '什么是 Adjusted Price和Total Return？',
    answer: [
      '<p>股票发生股息、拆股、合股等公司行动时，原始价格可能出现机械变化。</p>',
      '<p>Adjusted Price用于按照指定规则调整历史价格序列。</p>',
      '<p>Total Return则考虑股息等经济收益。</p>',
      '<p>量化研究通常需要调整后的连续价格或总收益数据；真实订单执行及资金计算则需要实际交易价格。</p>',
      '<p>不能直接使用后复权价格模拟实际历史成交金额。</p>',
    ].join(''),
  },
  {
    id: 'qt-027',
    question: '什么是 Feature Engineering？',
    answer: [
      '<p>Feature Engineering是将原始数据转化为模型可以使用的特征。</p>',
      '<p>例如：</p>',
      '<table class="notebook-table"><thead><tr><th>原始数据</th><th>Feature</th></tr></thead><tbody><tr><td>历史价格</td><td>Momentum、Return</td></tr><tr><td>Bid/Ask</td><td>Spread、Imbalance</td></tr><tr><td>成交量</td><td>Volume Z-score</td></tr><tr><td>财务报表</td><td>ROE、Earnings Yield</td></tr><tr><td>Funding Rate</td><td>Funding Differential</td></tr><tr><td>新闻文本</td><td>Sentiment Score</td></tr><tr><td>波动率</td><td>Volatility Regime</td></tr></tbody></table>',
      '<p>好的Feature需要具备经济解释、数据稳定性及实盘可获得性。</p>',
    ].join(''),
  },
  {
    id: 'qt-028',
    question: '如何判断一个因子是否有预测能力？',
    answer: [
      '<p>常用方法是Information Coefficient（IC）。</p>',
      '<p>IC_t=Corr(Factor_{i,t},FutureReturn_{i,t+h})</p>',
      '<p>Rank IC则通常采用Spearman等级相关系数。</p>',
      '<p>例如研究500只股票的Momentum得分与未来一个月收益的相关性。</p>',
      '<p>除了平均IC，还需要观察IC稳定性、正IC比例、不同市场状态及扣除交易成本后的实际组合表现。</p>',
    ].join(''),
  },
  {
    id: 'qt-029',
    question: '什么是 Factor Neutralization和Orthogonalization？',
    answer: [
      '<p>Factor Neutralization用于减少某个因子对行业、市值、市场Beta或其他已知风险因子的暴露。</p>',
      '<p>例如一个表面上表现很好的Quality Factor，可能实际上只是集中持有大型科技股。</p>',
      '<p>可以通过回归、分组或优化方法去除相关暴露，再判断该因子是否仍具有独立预测能力。</p>',
      '<p>但过度中性化也可能去除真实经济收益来源。</p>',
    ].join(''),
  },
  {
    id: 'qt-030',
    question: '如何建设可靠的Quant Data Pipeline？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n A["Vendor / Broker / Exchange"] --&gt; B["Data Ingestion"]\n B --&gt; C["Raw Data Storage"]\n C --&gt; D["Quality Validation"]\n D --&gt; E[Normalization]\n E --&gt; F["Point-in-time Data"]\n F --&gt; G["Feature Store"]\n G --&gt; H["Research / Backtest"]\n G --&gt; I["Production Signal"]</code></pre>',
      '<p>关键数据质量控制包括Missing Data、Duplicate、Timestamp、Staleness、Outlier、Corporate Action、Schema及Symbol Mapping。</p>',
      '<p>研究和实盘应尽可能共享相同的数据定义和Feature计算逻辑，避免Training-serving Skew。</p>',
    ].join(''),
  },
  {
    id: 'qt-031',
    question: '什么是 Backtesting（回测）？',
    answer: [
      '<p>Backtesting是使用历史市场数据模拟某个交易策略在过去的表现。</p>',
      '<p>完整回测至少包含：</p>',
      '<p>Signal Generation、Position Sizing、Order Simulation、Transaction Cost、Portfolio Valuation、Cash Management及Performance Analysis。</p>',
      '<p>回测的目标不是单纯生成收益曲线，而是评估策略在现实交易约束下是否具有潜在经济价值。</p>',
    ].join(''),
  },
  {
    id: 'qt-032',
    question: 'Vectorized Backtesting和Event-driven Backtesting有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Vectorized</th><th>Event-driven</th></tr></thead><tbody><tr><td>实现方式</td><td>NumPy、pandas批量计算</td><td>逐事件模拟</td></tr><tr><td>运行速度</td><td>通常较快</td><td>相对较慢</td></tr><tr><td>开发难度</td><td>较低</td><td>较高</td></tr><tr><td>订单状态模拟</td><td>较简单</td><td>较完整</td></tr><tr><td>部分成交</td><td>较难精确处理</td><td>可以模拟</td></tr><tr><td>延迟及订单排队</td><td>较弱</td><td>可以进一步建模</td></tr><tr><td>适用场景</td><td>因子及中低频研究</td><td>实盘验证及微结构策略</td></tr></tbody></table>',
      '<p>可以先用Vectorized Backtesting筛选候选策略，再用Event-driven Backtesting进行更深入的执行验证。</p>',
    ].join(''),
  },
  {
    id: 'qt-033',
    question: '什么是 Look-ahead Bias？',
    answer: [
      '<p>Look-ahead Bias指策略在历史时点使用了当时尚未获得的未来信息。</p>',
      '<p>例如使用当天收盘价计算交易信号，却假设自己可以按照同一个收盘价完成全部交易。</p>',
      '<p>如果无法在收盘前获得完整信号，就应使用下一可执行时点，或者建立真实的收盘竞价参与模型。</p>',
      '<p>这种错误可能显著夸大策略表现。</p>',
    ].join(''),
  },
  {
    id: 'qt-034',
    question: '什么是 Survivorship Bias？',
    answer: [
      '<p>Survivorship Bias指研究样本只包含当前仍然存在的资产或基金，而忽略已经退市、破产或关闭的对象。</p>',
      '<p>例如用今天的标普500成分股名单回测过去20年。</p>',
      '<p>这会排除部分历史表现较差的公司，并提前知道哪些公司最终进入指数。</p>',
      '<p>正确做法是使用历史成分股记录、退市数据及Point-in-time Universe。</p>',
    ].join(''),
  },
  {
    id: 'qt-035',
    question: '什么是 Overfitting和Data Mining Bias？',
    answer: [
      '<p>Overfitting指模型过度拟合历史数据中的噪音，而不是捕捉可持续的经济规律。</p>',
      '<p>例如测试1,000组均线参数，最后只展示历史收益最高的一组。</p>',
      '<p>即使所有策略都没有真实Alpha，也可能由于随机性找到历史表现优秀的组合。</p>',
      '<p>学术研究提出了Probability of Backtest Overfitting及Deflated Sharpe Ratio等方法，用于评估多重测试及策略筛选造成的偏差。escholarship.org +1</p>',
    ].join(''),
  },
  {
    id: 'qt-036',
    question: '什么是 In-sample、Out-of-sample和Walk-forward Testing？',
    answer: [
      '<p>Walk-forward Validation按时间顺序滚动训练及验证，而不是随机打乱金融时间序列。</p>',
      '<table class="notebook-table"><thead><tr><th>Fold</th><th>说明</th></tr></thead><tbody><tr><td>Fold 1–4</td><td>训练窗口随后接未来测试窗口，按时间向前滚动</td></tr></tbody></table>',
      '<p>In-sample用于开发模型，Out-of-sample用于检验未参与开发的数据。</p>',
      '<p>Walk-forward则模拟策略在未来不断更新和运行的过程。</p>',
      '<p>如果交易标签跨越多个时间点，还需要考虑Purging及Embargo，防止训练样本与测试样本发生信息重叠。</p>',
    ].join(''),
  },
  {
    id: 'qt-037',
    question: '回测应该如何计算交易成本？',
    answer: [
      '<p>完整交易成本包括：</p>',
      '<table class="notebook-table"><thead><tr><th>成本</th><th>含义</th></tr></thead><tbody><tr><td>Commission</td><td>券商或交易所手续费</td></tr><tr><td>Bid-Ask Spread</td><td>买卖价差</td></tr><tr><td>Slippage</td><td>实际成交与参考价格差异</td></tr><tr><td>Market Impact</td><td>自身交易造成的价格变化</td></tr><tr><td>Borrow Fee</td><td>借券费用</td></tr><tr><td>Funding</td><td>永续合约资金费用</td></tr><tr><td>Financing</td><td>融资成本</td></tr><tr><td>FX Cost</td><td>跨币种兑换成本</td></tr><tr><td>Tax</td><td>适用交易税费</td></tr><tr><td>Opportunity Cost</td><td>未完成订单造成的机会成本</td></tr></tbody></table>',
      '<p>如果策略每笔交易的预期Alpha只有5bps，但完整交易成本达到7bps，即使价格预测方向正确，策略也可能亏损。</p>',
    ].join(''),
  },
  {
    id: 'qt-038',
    question: '什么是 Market Impact和Strategy Capacity？',
    answer: [
      '<p>Market Impact指自身订单对市场价格及实际成交成本的影响。</p>',
      '<p>Strategy Capacity指在给定执行成本及风险目标下，策略能够合理承载的资金规模。</p>',
      '<p>模拟资金规模扩大后，交易成本侵蚀策略收益。</p>',
      '<p>一个适用于100,000 USD账户的策略，不一定能够承载100M USD基金资金。</p>',
    ].join(''),
  },
  {
    id: 'qt-039',
    question: '如何判断策略是否Robust（稳健）？',
    answer: [
      '<p>需要进行参数敏感性测试、不同资产测试、不同时间段测试、成本压力测试、市场状态测试及独立样本验证。</p>',
      '<p>例如均线周期从20天调整至19天或21天，策略绩效就从盈利变为严重亏损，这通常值得警惕。</p>',
      '<p>稳健策略不一定在某一组参数下表现最好，但应该在合理参数范围内具备相对稳定的经济逻辑。</p>',
    ].join(''),
  },
  {
    id: 'qt-040',
    question: '一个量化策略达到什么标准才可以进入Paper Trading？',
    answer: [
      '<p>应至少具备明确的经济解释、可靠数据、独立样本结果、合理交易成本模型、可执行的交易规则及明确风险限额。</p>',
      '<p>还需要完成代码审查、资金账本验证、Broker接口准备及应急机制测试。</p>',
      '<p>不能仅因为回测Sharpe超过2，就自动批准策略进入实盘。</p>',
    ].join(''),
  },
  {
    id: 'qt-041',
    question: '什么是 Total Return、Annualized Return和CAGR？',
    answer: [
      '<p>假设初始账户资金100,000 USD，三年后增加至150,000 USD，没有外部入金或出金。</p>',
      '<p>TotalReturn=\\frac{150000}{100000}-1=50\\%CAGR=(1.5)^{1/3}-1=14.47\\%</p>',
      '<p>CAGR是复合年化增长率，不等于每年收益率的算术平均值。</p>',
      '<p>如果账户存在额外入金或提现，则需要使用适当的现金流调整方法。</p>',
    ].join(''),
  },
  {
    id: 'qt-042',
    question: '什么是 Sharpe Ratio？',
    answer: [
      '<p>Sharpe Ratio衡量每单位总波动风险对应的超额收益。</p>',
      '<p><code>Sharpe = (E[R_p] − R_f) / σ(R_p − R_f)</code></p>',
      '<p>教学示例（简化年化，假设无风险利率已知）：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>年化算术收益率</td><td>15%</td></tr><tr><td>年化波动率</td><td>10%</td></tr><tr><td>年化无风险利率</td><td>3%</td></tr><tr><td>简化年化Sharpe Ratio</td><td>1.20</td></tr></tbody></table>',
      '<p>Sharpe越高通常意味着单位波动风险的收益越高，但仍需考虑尾部风险、样本长度及收益自相关。</p>',
      '<p>实务中通常使用日度或其他周期超额收益计算Sharpe，再根据适用假设进行年化。不能无条件使用平方根时间法则。</p>',
    ].join(''),
  },
  {
    id: 'qt-043',
    question: '什么是 Sortino Ratio？',
    answer: [
      '<p>Sortino Ratio只使用低于目标收益的下行偏差作为风险分母。</p>',
      '<p>Sortino=\\frac{R_p-MAR}{DownsideDeviation}</p>',
      '<p>其中MAR为Minimum Acceptable Return。</p>',
      '<p>与Sharpe相比，Sortino不会将大幅正收益和负收益完全视为相同类型的风险。</p>',
      '<p>但它仍然可能低估历史样本中没有出现的重大尾部损失。</p>',
    ].join(''),
  },
  {
    id: 'qt-044',
    question: '什么是 Maximum Drawdown（MDD）？',
    answer: [
      '<p>Maximum Drawdown是投资组合从历史高点到随后低点的最大跌幅。</p>',
      '<p><code>Drawdown_t = 1 − NAV_t / max_{s≤t} NAV_s</code></p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>最终收益</td><td>+30%</td></tr><tr><td>最大回撤</td><td>20%</td></tr><tr><td>低点至恢复所需涨幅</td><td>25%</td></tr></tbody></table>',
      '<p>最大回撤是路径相关指标。两个最终收益完全相同的策略，持仓体验及资金风险可能截然不同。</p>',
    ].join(''),
  },
  {
    id: 'qt-045',
    question: '什么是 Calmar Ratio？',
    answer: [
      '<p>Calmar=\\frac{CAGR}{MaximumDrawdown}</p>',
      '<p>例如策略CAGR为18%，最大回撤为12%，Calmar为1.5。</p>',
      '<p>它适合衡量复合收益相对于历史最大回撤的表现。</p>',
      '<p>需要使用一致的观察期间，因为较长回测可能经历更多市场压力情景。</p>',
    ].join(''),
  },
  {
    id: 'qt-046',
    question: '什么是 Win Rate、Profit Factor和Expectancy？',
    answer: [
      '<p>胜率、盈亏比与交易成本共同决定期望收益（教学模拟器）：</p>',
      '<table class="notebook-table"><thead><tr><th>指标</th><th>计算方式</th></tr></thead><tbody><tr><td>Win Rate</td><td>盈利交易数 ÷ 总交易数</td></tr><tr><td>Payoff Ratio</td><td>平均盈利 ÷ 平均亏损绝对值</td></tr><tr><td>Profit Factor</td><td>总盈利 ÷ 总亏损绝对值</td></tr><tr><td>Expectancy</td><td>单笔交易的统计期望收益</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>输入 / 输出</th><th>数值</th></tr></thead><tbody><tr><td>胜率</td><td>45%</td></tr><tr><td>平均盈利</td><td>$200</td></tr><tr><td>平均亏损</td><td>$100</td></tr><tr><td>每笔平均成本</td><td>$5</td></tr><tr><td>单笔期望净收益</td><td>+$30.00</td></tr><tr><td>成本前Profit Factor</td><td>1.64</td></tr><tr><td>盈亏比</td><td>2.00x</td></tr><tr><td>成本后盈亏平衡胜率</td><td>35.0%</td></tr></tbody></table>',
      '<p>胜率45%的策略可以盈利，胜率90%的策略也可能亏损。关键是盈利、亏损和交易成本的整体分布。</p>',
    ].join(''),
  },
  {
    id: 'qt-047',
    question: '什么是 Information Ratio、Tracking Error和Jensen’s Alpha？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>含义</th></tr></thead><tbody><tr><td>Information Ratio</td><td>相对于Benchmark的超额收益除以Tracking Error</td></tr><tr><td>Tracking Error</td><td>主动收益的波动率</td></tr><tr><td>Jensen’s Alpha</td><td>CAPM框架下风险调整后的超额收益</td></tr><tr><td>Beta</td><td>对市场收益变化的敏感度</td></tr></tbody></table>',
      '<p>Information Ratio更适合评估具有明确Benchmark的主动资产管理策略。</p>',
      '<p>Sharpe则更常用于评估相对于无风险收益的整体风险调整表现。</p>',
    ].join(''),
  },
  {
    id: 'qt-048',
    question: '什么是 VaR、Expected Shortfall和Tail Risk？',
    answer: [
      '<p>假设某账户一日99% VaR为100,000 USD。</p>',
      '<p>这意味着按照所用模型，正常假设下约有1%的交易日损失可能超过100,000 USD。</p>',
      '<p>Expected Shortfall（ES）则衡量超过该VaR分位点之后的平均损失。</p>',
      '<p>VaR不是最大可能损失。</p>',
      '<p>量化基金还需要通过历史危机、假设情景及流动性压力测试评估模型无法充分覆盖的风险。</p>',
    ].join(''),
  },
  {
    id: 'qt-049',
    question: '什么是 Turnover和Trading Efficiency？',
    answer: [
      '<p>Turnover衡量投资组合在一定期间内的交易或持仓更换程度。</p>',
      '<p>常见分析指标包括Annual Turnover、Average Holding Period、Cost per Trade、Cost per Million、Alpha per Unit Turnover及Net PNL per Trade。</p>',
      '<p>高Turnover意味着策略更依赖成交质量。</p>',
      '<p>高频策略即使拥有很高Gross PNL，也可能因为手续费及Market Impact而拥有很低Net PNL。</p>',
    ].join(''),
  },
  {
    id: 'qt-050',
    question: '如何建立完整的Strategy Performance Dashboard？',
    answer: [
      '<p>Quant Strategy Performance Dashboard（模拟教学数据）：</p>',
      '<table class="notebook-table"><thead><tr><th>KPI</th><th>数值</th></tr></thead><tbody><tr><td>Current NAV</td><td>$1.24M</td></tr><tr><td>Cumulative Return</td><td>+24.0%</td></tr><tr><td>CAGR</td><td>11.36%</td></tr><tr><td>Annualized Sharpe</td><td>1.42</td></tr><tr><td>Maximum Drawdown</td><td>8.7%</td></tr><tr><td>Annualized Volatility</td><td>7.4%</td></tr><tr><td>Win Rate</td><td>54.2%</td></tr><tr><td>Profit Factor</td><td>1.68x</td></tr><tr><td>Total Net PNL</td><td>+$240,000</td></tr><tr><td>Total Trading Cost</td><td>$38,200</td></tr><tr><td>Gross Exposure / NAV</td><td>1.45x</td></tr><tr><td>Current Drawdown</td><td>0.0%</td></tr></tbody></table>',
      '<p>教学Dashboard，部分统计假设来自未展示的逐日数据，并非真实策略业绩。</p>',
      '<p>实际绩效平台需要同时展示Gross PNL、Net PNL、Realized PNL、Unrealized PNL、Benchmark、Exposure及历史回撤。</p>',
    ].join(''),
  },
  {
    id: 'qt-051',
    question: '什么是 Initial Capital、Account Balance、Equity和NAV？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>字段</th><th>含义</th></tr></thead><tbody><tr><td>Initial Capital</td><td>初始投入资金</td></tr><tr><td>Cash Balance</td><td>当前现金余额</td></tr><tr><td>Account Equity</td><td>按账户规则计算的资产净值</td></tr><tr><td>NAV</td><td>总资产公允价值减总负债</td></tr><tr><td>Available Funds</td><td>可用于指定交易的资金</td></tr><tr><td>Buying Power</td><td>根据保证金规则可建立的仓位额度</td></tr><tr><td>Used Margin</td><td>已占用保证金</td></tr><tr><td>Free Margin</td><td>剩余可用保证金额度</td></tr><tr><td>Withdrawable Cash</td><td>满足提现条件的现金</td></tr></tbody></table>',
      '<p>例如账户拥有20,000 USD现金及90,000 USD股票，同时有10,000 USD融资负债，则NAV为100,000 USD。</p>',
      '<p>账户资产市值、现金余额、购买力和实际净资产是四个不同概念。</p>',
    ].join(''),
  },
  {
    id: 'qt-052',
    question: '量化交易团队如何组织Account Money？',
    answer: [
      '<p>机构通常会按照基金、交易账户、策略及风险预算管理资金。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Fund / Proprietary Capital"] --&gt; B["Master Portfolio"]\n B --&gt; C["Strategy A"]\n B --&gt; D["Strategy B"]\n B --&gt; E["Strategy C"]\n B --&gt; F["Cash Reserve"]\n C --&gt; G["Broker Account 1"]\n D --&gt; G\n D --&gt; H["Broker Account 2"]\n E --&gt; I["Exchange Account"]\n G --&gt; J["Central Ledger &amp; Risk Engine"]\n H --&gt; J\n I --&gt; J</code></pre>',
      '<p>策略资金分配可以通过真实Sub-account实现，也可以通过内部Virtual Portfolio记录。</p>',
      '<p>关键是能够准确识别每个策略的资金使用、持仓、费用、盈亏及风险贡献。</p>',
      '<p>如果多个策略共享同一个Broker账户，还需要防止重复使用购买力。</p>',
    ].join(''),
  },
  {
    id: 'qt-053',
    question: '什么是 Position Sizing（仓位管理）？',
    answer: [
      '<p>Position Sizing决定每笔交易投入多少资金或建立多少风险敞口。</p>',
      '<p>常见方法：</p>',
      '<table class="notebook-table"><thead><tr><th>方法</th><th>原理</th></tr></thead><tbody><tr><td>Fixed Quantity</td><td>固定交易数量</td></tr><tr><td>Fixed Notional</td><td>固定名义金额</td></tr><tr><td>Fixed Percentage</td><td>使用账户净值的一定比例</td></tr><tr><td>Risk-based Sizing</td><td>根据预期损失计算数量</td></tr><tr><td>Volatility Scaling</td><td>根据波动率调整仓位</td></tr><tr><td>Kelly Criterion</td><td>根据估计收益概率及盈亏比分配</td></tr><tr><td>Portfolio Optimization</td><td>从组合角度决定仓位</td></tr></tbody></table>',
      '<p>例如某策略允许单笔交易承担500 USD计划风险，入场价和风险退出价之间相差5 USD，则简化仓位为100股。</p>',
      '<p>实际还需要考虑跳空、滑点、相关风险和订单规模限制。止损距离不代表最大可能损失。</p>',
    ].join(''),
  },
  {
    id: 'qt-054',
    question: '什么是 Kelly Criterion？',
    answer: [
      '<p>Kelly Criterion用于在特定概率及收益假设下，寻找使长期预期对数财富增长最大化的资金比例。</p>',
      '<p>简化二元模型：</p>',
      '<p><code>f* = (b p − q) / b</code></p>',
      '<ul><li><code>p</code>：盈利概率</li><li><code>q</code>：亏损概率</li><li><code>b</code>：盈利与投入风险资金的净赔率</li></ul>',
      '<p>假设胜率55%，盈利与亏损金额相同，则理论Full Kelly为10%。</p>',
      '<p>实盘中，概率和收益分布并不稳定，因此Full Kelly可能产生难以接受的风险。还需要考虑估计误差、策略相关性、尾部损失及其他持仓。</p>',
    ].join(''),
  },
  {
    id: 'qt-055',
    question: '什么是 Gross Exposure、Net Exposure和Leverage？',
    answer: [
      '<p>假设一个NAV为1M USD的股票投资组合：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>金额</th></tr></thead><tbody><tr><td>Long Positions</td><td>$1.2M</td></tr><tr><td>Short Positions（绝对值）</td><td>$0.8M</td></tr><tr><td>Gross Exposure</td><td>$2.0M</td></tr><tr><td>Net Exposure</td><td>$0.4M</td></tr><tr><td>Gross Leverage</td><td>2.0x</td></tr><tr><td>Net Exposure / NAV</td><td>40%</td></tr></tbody></table>',
      '<p>净敞口较低不代表风险一定较低。</p>',
      '<p>如果多头和空头分别集中在不同产业，仍可能存在很大的Sector Risk、Basis Risk及Short Squeeze Risk。</p>',
    ].join(''),
  },
  {
    id: 'qt-056',
    question: '什么是 Portfolio Diversification？',
    answer: [
      '<p>Diversification通过组合不同资产及风险来源降低集中风险。</p>',
      '<p>两资产组合方差：</p>',
      '<p><code>σ_p² = w₁²σ₁² + w₂²σ₂² + 2 w₁ w₂ ρ σ₁ σ₂</code></p>',
      '<p>教学模拟：资产A年化波动20%，资产B年化波动15%，各50%权重，相关性0.2。</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>资产A权重</td><td>50%</td></tr><tr><td>资产B权重</td><td>50%</td></tr><tr><td>资产相关性</td><td>0.2</td></tr><tr><td>理论组合年化波动率</td><td>13.65%</td></tr></tbody></table>',
      '<p>假设相关性及波动率保持稳定。市场危机中相关性可能显著变化。</p>',
      '<p>真正的分散不是持有很多个Ticker，而是持有不同风险来源。</p>',
    ].join(''),
  },
  {
    id: 'qt-057',
    question: '什么是 Mean-Variance Optimization和Risk Parity？',
    answer: [
      '<p>Mean-Variance Optimization根据预期收益、协方差及风险目标寻找组合权重。</p>',
      '<p>一种经典优化目标为：</p>',
      '<p>\\max_w\\left(w^\\top\\mu-\\frac{\\lambda}{2}w^\\top\\Sigma w\\right)</p>',
      '<p>Risk Parity则尝试根据各资产对组合风险的贡献进行分配，而不是简单平均分配资金。</p>',
      '<table class="notebook-table"><thead><tr><th>方法</th><th>主要依赖</th></tr></thead><tbody><tr><td>Equal Weight</td><td>相同资金权重</td></tr><tr><td>Minimum Variance</td><td>协方差结构</td></tr><tr><td>Mean-Variance</td><td>收益预测及协方差</td></tr><tr><td>Risk Parity</td><td>风险贡献</td></tr><tr><td>Black-Litterman</td><td>市场均衡及投资观点</td></tr><tr><td>Hierarchical Risk Parity</td><td>层级聚类及相关结构</td></tr></tbody></table>',
      '<p>数学优化结果仍需要加入杠杆、流动性、换手率及交易成本约束。</p>',
    ].join(''),
  },
  {
    id: 'qt-058',
    question: '什么是 Volatility Targeting和Risk Budget？',
    answer: [
      '<p>Volatility Targeting通过调整风险敞口，使组合波动率接近指定目标。</p>',
      '<p>简化模型：</p>',
      '<p>ScalingFactor=\\frac{TargetVolatility}{EstimatedVolatility}</p>',
      '<p>例如目标波动率10%，当前预计波动率20%，理论风险缩放比例为0.5。</p>',
      '<p>Risk Budget则为每个资产、策略、交易台或Portfolio Manager分配允许承担的风险。</p>',
      '<p>资金分配相同，不代表风险贡献相同。</p>',
    ].join(''),
  },
  {
    id: 'qt-059',
    question: '如何正确计算账户入金、出金及策略收益？',
    answer: [
      '<p>假设一个账户：</p>',
      '<table class="notebook-table"><thead><tr><th>事件</th><th>账户净值</th></tr></thead><tbody><tr><td>初始资金</td><td>$100,000</td></tr><tr><td>策略盈利</td><td>+$10,000</td></tr><tr><td>额外入金</td><td>+$50,000</td></tr><tr><td>最终净值</td><td>$160,000</td></tr></tbody></table>',
      '<p>账户净值增加60%，但策略并没有盈利60%。</p>',
      '<p>如果入金发生在盈利之后，且此后没有交易收益，该策略收益实际上是10%。</p>',
      '<p>常用方法包括：</p>',
      '<ul><li>TWR（Time-weighted Return）：尽量消除外部现金流影响，适合评价管理策略。</li><li>MWR（Money-weighted Return）：反映投资者实际资金投入时间及收益体验。</li></ul>',
      '<p>量化系统必须将Trading PNL和Capital Flow分开记录。</p>',
    ].join(''),
  },
  {
    id: 'qt-060',
    question: '如何管理多个策略之间的资金分配？',
    answer: [
      '<p>不应只按照最近一个月收益率进行排名和分配。</p>',
      '<p>需要综合考虑长期风险调整收益、策略相关性、资金容量、尾部风险、交易成本、模型置信度及当前市场环境。</p>',
      '<p>例如：</p>',
      '<p>一个假设性多策略资金组合，仅用于演示资金分配结构，不构成实际投资组合建议。</p>',
      '<p>还要检查不同策略是否同时承担相同风险因子。例如五个不同股票策略可能都具有较大的科技股Beta。</p>',
    ].join(''),
  },
  {
    id: 'qt-061',
    question: 'Backtesting、Paper Trading和Live Trading有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Backtesting</th><th>Paper Trading</th><th>Live Trading</th></tr></thead><tbody><tr><td>行情</td><td>历史数据</td><td>当前市场数据或模拟行情</td><td>真实市场数据</td></tr><tr><td>资金</td><td>虚拟</td><td>虚拟</td><td>真实</td></tr><tr><td>成交</td><td>历史模拟</td><td>实时模拟</td><td>真实执行</td></tr><tr><td>交易成本</td><td>模型假设</td><td>部分模拟</td><td>实际发生</td></tr><tr><td>市场冲击</td><td>模拟</td><td>通常不真实</td><td>实际存在</td></tr><tr><td>资金损失</td><td>无</td><td>无</td><td>有</td></tr><tr><td>主要目的</td><td>研究策略</td><td>验证系统及实时表现</td><td>实现真实收益及风险管理</td></tr></tbody></table>',
      '<p>Paper Trading是回测与实盘之间的重要环节，但不能代替实盘执行验证。</p>',
    ].join(''),
  },
  {
    id: 'qt-062',
    question: '为什么Paper Trading表现很好，Live Trading却可能亏损？',
    answer: [
      '<p>主要原因包括订单排队位置、实际可执行深度、真实滑点、部分成交、拒单、市场冲击、行情延迟、资金限制及融资费用。</p>',
      '<p>例如IBKR官方明确说明，其Paper Trading的成交属于模拟结果，部分成交模拟基于Top of Book，某些订单行为与生产账户不同。Interactive Brokers FAQ +2</p>',
      '<p>因此模拟账户显示成交1,000股，不代表真实市场中可以按照相同价格成交1,000股。</p>',
    ].join(''),
  },
  {
    id: 'qt-063',
    question: '什么是 Shadow Trading？',
    answer: [
      '<p>Shadow Trading是策略使用真实市场数据实时计算交易信号、目标仓位及订单，但不向真实Broker发送交易指令。</p>',
      '<table class="notebook-table"><thead><tr><th>模式</th><th>订单处理</th></tr></thead><tbody><tr><td>Backtest</td><td>历史订单模拟</td></tr><tr><td>Shadow</td><td>生成实时订单意图</td></tr><tr><td>Paper Trading</td><td>将订单送至模拟执行环境</td></tr><tr><td>Live Trading</td><td>将订单送至真实交易环境</td></tr></tbody></table>',
      '<p>Shadow Trading适合验证信号时效性、模型稳定性、决策逻辑及新旧策略之间的差异。</p>',
      '<p>它也适合用于验证交易系统升级，而不会产生重复真实交易。</p>',
    ].join(''),
  },
  {
    id: 'qt-064',
    question: '什么是 Small-capital Live Trading？',
    answer: [
      '<p>Small-capital Live Trading是使用受限真实资金及仓位，验证策略的生产行为和实际成交表现。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n A[Backtest] --&gt; B[Paper]\n B --&gt; C[Shadow]\n C --&gt; D["Limited Live Pilot"]\n D --&gt; E["Execution &amp; Risk Review"]\n E --&gt; F["Controlled Scaling"]</code></pre>',
      '<p>需要重点验证Signal-to-order Latency、Fill Rate、Slippage、Actual Cost、Position Accuracy、Broker Reconciliation及Kill Switch。</p>',
      '<p>资金扩大应以验证结果及风险审批为依据，而不是仅根据短期盈利表现。</p>',
    ].join(''),
  },
  {
    id: 'qt-065',
    question: '量化团队常用哪些Broker及交易接口？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>交易类别</th><th>代表性平台或接口</th></tr></thead><tbody><tr><td>全球股票、期权、期货</td><td>Interactive Brokers</td></tr><tr><td>股票API交易</td><td>Alpaca等</td></tr><tr><td>期货及专业交易</td><td>机构Broker、交易所连接</td></tr><tr><td>Crypto Spot</td><td>Binance、OKX、Coinbase等</td></tr><tr><td>Crypto Perpetual</td><td>具备适用授权的衍生品交易平台</td></tr><tr><td>机构FX</td><td>Prime Broker、PoP及FIX连接</td></tr><tr><td>研究及交易框架</td><td>QuantConnect LEAN等</td></tr></tbody></table>',
      '<p>常用通信方式包括REST API、WebSocket、FIX Protocol及供应商SDK。</p>',
      '<p>选择平台时需要确认地区准入、产品权限、市场数据费用、API限制、托管安排及真实执行质量。</p>',
    ].join(''),
  },
  {
    id: 'qt-066',
    question: '什么是 Target Position、Current Position和Order Quantity？',
    answer: [
      '<p>假设策略计算出某股票的目标仓位为1,000股。</p>',
      '<p>当前持仓600股，另有200股已提交但尚未成交的买单。</p>',
      '<p>在假设剩余挂单仍有效的情况下：</p>',
      '<p>NewOrderQty=1000-600-200=200</p>',
      '<p>系统不能每次都直接发送400股买单，否则可能发生重复建仓。</p>',
      '<p>因此必须同时维护Target、Filled Position、Working Orders及Pending Cancel状态。</p>',
    ].join(''),
  },
  {
    id: 'qt-067',
    question: '什么是 VWAP、TWAP和POV执行算法？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>算法</th><th>执行逻辑</th></tr></thead><tbody><tr><td>TWAP</td><td>将订单按时间分配</td></tr><tr><td>VWAP</td><td>根据预计市场成交量分布执行</td></tr><tr><td>POV</td><td>按市场实际成交量的一定比例参与</td></tr><tr><td>Implementation Shortfall</td><td>平衡即时执行成本与等待风险</td></tr><tr><td>Smart Order Routing</td><td>选择合适执行场所</td></tr></tbody></table>',
      '<p>例如机构需要买入大量股票，可以将订单分拆执行，以减少部分市场冲击。</p>',
      '<p>这些算法属于Execution Strategy，未必负责判断应该买入还是卖出股票。</p>',
    ].join(''),
  },
  {
    id: 'qt-068',
    question: '什么是 Maker、Taker及Queue Position？',
    answer: [
      '<p>Maker通过挂单提供流动性，Taker通过主动成交消耗流动性。</p>',
      '<p>Queue Position指限价订单在相同价格或适用优先级规则下的排队位置。</p>',
      '<p>即使市场成交价格已经达到你的限价，也不代表你的订单一定成交，因为前面可能还有大量其他订单。</p>',
      '<p>这就是使用OHLCV数据回测Market Making策略时，容易产生不真实成交结果的原因之一。</p>',
    ].join(''),
  },
  {
    id: 'qt-069',
    question: '如何计算 Live Trading Slippage？',
    answer: [
      '<p>假设策略决定买入1,000股股票：</p>',
      '<table class="notebook-table"><thead><tr><th>环节</th><th>价格</th></tr></thead><tbody><tr><td>Signal Price</td><td>$100.00</td></tr><tr><td>Order Arrival Price</td><td>$100.05</td></tr><tr><td>Actual Fill Price</td><td>$100.12</td></tr></tbody></table>',
      '<p>则：</p>',
      '<p>Signal至Arrival价格变化成本为50 USD。</p>',
      '<p>Arrival至Fill执行成本为70 USD。</p>',
      '<p>相对于Signal Price的总价格成本为120 USD，不含佣金。</p>',
      '<p>将执行成本分阶段归因，有助于判断问题发生在模型、网络、订单路由还是市场本身。</p>',
    ].join(''),
  },
  {
    id: 'qt-070',
    question: '如何进行 Backtest vs Paper vs Live Performance Attribution？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>Backtest</th><th>Paper</th><th>Live</th></tr></thead><tbody><tr><td>Gross Return</td><td>18%</td><td>16%</td><td>15%</td></tr><tr><td>Transaction Cost Drag</td><td>2%</td><td>2.5%</td><td>5%</td></tr><tr><td>Net Return</td><td>16%</td><td>13.5%</td><td>10%</td></tr><tr><td>Fill Rate</td><td>100%</td><td>98%</td><td>90%</td></tr><tr><td>Average Slippage</td><td>1bps</td><td>2bps</td><td>5bps</td></tr></tbody></table>',
      '<p>以上是假设同一观察口径下的模拟对比。</p>',
      '<p>实际分析时需要进一步拆解Data Difference、Signal Timing、Position Difference、Unfilled Order、Fee及Market Impact。</p>',
      '<p>如果三个结果差异很大，不能直接认定策略Alpha已经消失，也可能是回测和实盘执行机制不一致。</p>',
    ].join(''),
  },
  {
    id: 'qt-071',
    question: '一个完整的 Quant Trading System有哪些核心组件？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Exchange / Vendor Market Data"] --&gt; B["Market Data Gateway"]\n B --&gt; C["Data Normalization &amp; Cache"]\n C --&gt; D["Feature / Signal Engine"]\n D --&gt; E["Portfolio Construction"]\n E --&gt; F["Order Generation"]\n F --&gt; G["Pre-trade Risk Engine"]\n G --&gt; H["OMS / EMS / SOR"]\n H --&gt; I["Broker Gateway"]\n I --&gt; J[Exchange]\n J --&gt; K["Execution Reports"]\n K --&gt; L["Position Engine"]\n K --&gt; M["Cash &amp; Ledger"]\n L --&gt; N["Portfolio Valuation"]\n M --&gt; N\n N --&gt; O["Risk &amp; Performance Dashboard"]\n O --&gt; P["Alert / Kill Switch / SOP"]</code></pre>',
      '<p>核心实时链路应该尽可能独立于研究平台、历史数据分析、LLM及非必要报表。</p>',
    ].join(''),
  },
  {
    id: 'qt-072',
    question: '量化交易常用哪些编程语言和Framework？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>技术</th><th>主要用途</th></tr></thead><tbody><tr><td>Python</td><td>策略研究、回测、ML及中低频交易</td></tr><tr><td>C++</td><td>低延迟交易及高性能核心组件</td></tr><tr><td>Rust</td><td>高性能及内存安全相关系统</td></tr><tr><td>Java</td><td>企业交易基础设施</td></tr><tr><td>SQL</td><td>数据查询、账务及风险分析</td></tr><tr><td>pandas / NumPy</td><td>数据处理及数学计算</td></tr><tr><td>Polars</td><td>高性能表格数据处理</td></tr><tr><td>scikit-learn</td><td>传统机器学习</td></tr><tr><td>PyTorch</td><td>深度学习</td></tr><tr><td>QuantLib</td><td>金融工具定价及量化计算</td></tr><tr><td>LEAN / Backtrader</td><td>策略研究及回测框架</td></tr></tbody></table>',
      '<p>Python通常足以完成多数中低频策略的研究及初期部署。</p>',
      '<p>只有当延迟、吞吐或稳定性成为明确瓶颈时，才需要考虑将关键组件迁移至其他语言。</p>',
    ].join(''),
  },
  {
    id: 'qt-073',
    question: '量化数据应该存放在什么Database？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>技术</th><th>适用场景</th></tr></thead><tbody><tr><td>PostgreSQL</td><td>订单、成交、账户及配置</td></tr><tr><td>TimescaleDB</td><td>时间序列数据</td></tr><tr><td>ClickHouse</td><td>大规模行情及分析查询</td></tr><tr><td>kdb+</td><td>高频金融时间序列研究</td></tr><tr><td>Redis</td><td>实时缓存及临时状态</td></tr><tr><td>Parquet + S3</td><td>大规模历史行情存储</td></tr><tr><td>DuckDB</td><td>本地及研究型分析</td></tr><tr><td>Kafka</td><td>实时事件传输</td></tr></tbody></table>',
      '<p>不需要把所有数据都存入同一个数据库。</p>',
      '<p>历史Tick Data、实时Position State及财务Ledger具有完全不同的查询和一致性要求。</p>',
    ].join(''),
  },
  {
    id: 'qt-074',
    question: '什么是 Event-driven Architecture？',
    answer: [
      '<p>Event-driven Architecture通过事件传递不同系统之间的状态变化。</p>',
      '<p>典型事件包括MarketDataEvent、SignalEvent、OrderEvent、ExecutionEvent、PositionEvent及RiskEvent。</p>',
      '<p>例如Broker返回成交报告后，同时触发仓位更新、风险重算、资金更新和监控记录。</p>',
      '<p>系统需要使用Event ID、Sequence、Idempotency及持久化机制，防止重复处理和遗漏成交。</p>',
    ].join(''),
  },
  {
    id: 'qt-075',
    question: 'Cloud Trading和Co-location有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Cloud / VPS</th><th>Co-location</th></tr></thead><tbody><tr><td>部署位置</td><td>公有云或托管服务器</td><td>靠近交易场所核心设施</td></tr><tr><td>延迟</td><td>受网络路径影响</td><td>通常具有更低延迟潜力</td></tr><tr><td>成本</td><td>相对灵活</td><td>基础设施成本可能较高</td></tr><tr><td>部署复杂度</td><td>较低</td><td>较高</td></tr><tr><td>适用策略</td><td>中低频及部分日内</td><td>延迟敏感型交易</td></tr><tr><td>运维</td><td>云服务及标准工具</td><td>专业网络及硬件管理</td></tr></tbody></table>',
      '<p>一个每天重新平衡一次的股票策略，通常没有必要为微秒级延迟建设昂贵基础设施。</p>',
      '<p>Market Making和部分HFT策略则可能非常依赖机房位置及网络路径。</p>',
    ].join(''),
  },
  {
    id: 'qt-076',
    question: '什么是 End-to-end Trading Latency？',
    answer: [
      '<p>End-to-end Trading Latency表示从市场事件发生到完成对应交易处理的整体耗时。</p>',
      '<p>模拟串行链路（教学示例）：</p>',
      '<table class="notebook-table"><thead><tr><th>环节</th><th>耗时</th></tr></thead><tbody><tr><td>Market Data Reception</td><td>2ms</td></tr><tr><td>Data Processing</td><td>1ms</td></tr><tr><td>Signal Calculation</td><td>4ms</td></tr><tr><td>Risk Validation</td><td>1ms</td></tr><tr><td>OMS / Routing</td><td>3ms</td></tr><tr><td>Broker / Exchange RTT</td><td>20ms</td></tr><tr><td>Position Update</td><td>2ms</td></tr><tr><td>模拟串行链路总耗时</td><td>33ms</td></tr></tbody></table>',
      '<p>除了平均延迟，还需要监控P95、P99、Jitter及各节点时间戳。</p>',
      '<p>对于不同策略，33ms可能完全足够，也可能远远不能满足要求。</p>',
    ].join(''),
  },
  {
    id: 'qt-077',
    question: '如何设计实时 Market Data Feed Handler？',
    answer: [
      '<p>Feed Handler负责接收、解析、标准化及分发实时行情。</p>',
      '<p>主要控制包括Sequence Gap Detection、Snapshot Recovery、Duplicate Filtering、Timestamp Validation、Stale Quote Detection及Feed Failover。</p>',
      '<p>如果行情流出现Sequence Gap，系统应根据交易场所协议恢复缺失数据或重新建立订单簿。</p>',
      '<p>不能在订单簿状态不完整时继续假设当前深度准确。</p>',
    ].join(''),
  },
  {
    id: 'qt-078',
    question: '如何管理策略配置、代码及模型版本？',
    answer: [
      '<p>需要对以下内容分别进行版本管理：</p>',
      '<table class="notebook-table"><thead><tr><th>对象</th><th>示例</th></tr></thead><tbody><tr><td>Strategy Code</td><td>Python、C++源代码</td></tr><tr><td>Model Artifact</td><td>已训练模型</td></tr><tr><td>Feature Definition</td><td>特征计算逻辑</td></tr><tr><td>Strategy Parameters</td><td>均线、阈值、仓位设置</td></tr><tr><td>Data Version</td><td>历史数据及清洗版本</td></tr><tr><td>Risk Configuration</td><td>敞口及交易限额</td></tr><tr><td>Broker Configuration</td><td>账户、连接及权限</td></tr><tr><td>Deployment Version</td><td>实际运行版本</td></tr></tbody></table>',
      '<p>每一笔真实交易最好能够追溯至Strategy ID、Model Version、Signal ID、Parameter Version及Order ID。</p>',
      '<p>这对于实盘事故调查和绩效归因非常重要。</p>',
    ].join(''),
  },
  {
    id: 'qt-079',
    question: '如何防止交易系统重启导致重复下单？',
    answer: [
      '<p>重启之后应先恢复真实交易状态，而不是直接重新运行所有策略。</p>',
      '<p>需要从Broker读取持仓、未成交订单、最近成交及资金余额，再与持久化状态对账。</p>',
      '<p>确认一致后才允许恢复新增订单。</p>',
      '<p>系统还应具备Client Order ID、订单幂等控制、Leader Election及防止多个实例同时交易同一策略账户的机制。</p>',
    ].join(''),
  },
  {
    id: 'qt-080',
    question: '个人量化系统和机构级量化系统有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>能力</th><th>个人量化</th><th>机构量化</th></tr></thead><tbody><tr><td>策略研究</td><td>Notebook及脚本</td><td>共享研究平台</td></tr><tr><td>数据源</td><td>API及有限数据订阅</td><td>多供应商及质量治理</td></tr><tr><td>执行</td><td>单一Broker API</td><td>多Broker及SOR</td></tr><tr><td>资金</td><td>单账户为主</td><td>多账户及资金分配</td></tr><tr><td>风控</td><td>基础仓位及止损</td><td>实时多层风险引擎</td></tr><tr><td>部署</td><td>VPS、Docker等</td><td>CI/CD及高可用架构</td></tr><tr><td>对账</td><td>定期检查</td><td>实时及正式日终对账</td></tr><tr><td>审计</td><td>简单日志</td><td>完整可追溯记录</td></tr><tr><td>应急</td><td>个人处理</td><td>轮班、Kill Switch及SOP</td></tr><tr><td>监管</td><td>视活动而定</td><td>正式合规及治理体系</td></tr></tbody></table>',
      '<p>机构系统的核心优势并不只是计算速度，而是能够管理大量真实资金、多个策略及复杂生产风险。</p>',
    ].join(''),
  },
  {
    id: 'qt-081',
    question: '量化交易系统主要面临哪些风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险类别</th><th>典型场景</th></tr></thead><tbody><tr><td>Market Risk</td><td>市场方向及波动损失</td></tr><tr><td>Model Risk</td><td>策略或参数失效</td></tr><tr><td>Liquidity Risk</td><td>无法以合理价格退出</td></tr><tr><td>Execution Risk</td><td>滑点及订单异常</td></tr><tr><td>Operational Risk</td><td>人工操作错误</td></tr><tr><td>Technology Risk</td><td>系统、网络及数据故障</td></tr><tr><td>Counterparty Risk</td><td>Broker或Exchange违约</td></tr><tr><td>Funding Risk</td><td>融资成本或保证金压力</td></tr><tr><td>Concentration Risk</td><td>资产及策略风险过度集中</td></tr><tr><td>Regulatory Risk</td><td>交易行为及许可不合规</td></tr><tr><td>Cybersecurity Risk</td><td>API Key及账户权限泄露</td></tr><tr><td>Tail Risk</td><td>极端损失事件</td></tr></tbody></table>',
      '<p>量化策略在统计意义上盈利，不代表资金、技术及操作风险已经得到控制。</p>',
    ].join(''),
  },
  {
    id: 'qt-082',
    question: '什么是 Pre-trade、In-trade和Post-trade Risk？',
    answer: [
      '<p>三层风险控制不能互相替代：</p>',
      '<table class="notebook-table"><thead><tr><th>层级</th><th>内容</th></tr></thead><tbody><tr><td>Pre-trade Risk — 交易前</td><td>检查资金、订单数量、价格、仓位、杠杆、商品权限及风险限额</td></tr><tr><td>In-trade Risk — 交易中</td><td>监控成交、未完成订单、实时敞口、保证金、市场波动及系统状态</td></tr><tr><td>Post-trade Risk — 交易后</td><td>进行PNL归因、资金对账、TCA、风险回测及策略绩效分析</td></tr></tbody></table>',
      '<p>事后发现错误，并不代表交易前的保护机制已经足够。</p>',
    ].join(''),
  },
  {
    id: 'qt-083',
    question: '量化交易需要设置哪些 Hard Risk Limits？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>Limit</th><th>控制目的</th></tr></thead><tbody><tr><td>Maximum Order Quantity</td><td>防止异常大额订单</td></tr><tr><td>Maximum Order Notional</td><td>控制单笔交易价值</td></tr><tr><td>Maximum Position</td><td>控制单资产持仓</td></tr><tr><td>Gross Exposure Limit</td><td>控制总风险规模</td></tr><tr><td>Net Exposure Limit</td><td>控制方向风险</td></tr><tr><td>Leverage Limit</td><td>控制杠杆</td></tr><tr><td>Daily Loss Limit</td><td>控制当日损失</td></tr><tr><td>Drawdown Limit</td><td>控制累计回撤</td></tr><tr><td>Concentration Limit</td><td>控制风险集中</td></tr><tr><td>Order Rate Limit</td><td>防止异常交易流量</td></tr><tr><td>Price Collar</td><td>防止错误价格订单</td></tr><tr><td>Margin Utilization Limit</td><td>控制资金及保证金压力</td></tr></tbody></table>',
      '<p>硬性限额应该由独立Risk Engine执行，而不是完全依赖每个策略自行判断。</p>',
    ].join(''),
  },
  {
    id: 'qt-084',
    question: '什么是 Stop Loss、Take Profit和Portfolio Stop？',
    answer: [
      '<p>Stop Loss主要控制单笔仓位损失。</p>',
      '<p>Take Profit是在满足盈利条件后执行风险减少或退出。</p>',
      '<p>Portfolio Stop则从整个策略或投资组合角度控制损失。</p>',
      '<p>例如一个策略的所有单笔仓位都没有达到各自止损价，但组合整体已经出现严重回撤，Portfolio Risk仍可能需要触发风险控制。</p>',
      '<p>止损指令也无法保证在跳空、停牌或流动性枯竭时按指定价格成交。</p>',
    ].join(''),
  },
  {
    id: 'qt-085',
    question: '什么是 Kill Switch？',
    answer: [
      '<p>Kill Switch是紧急限制交易系统行为的控制机制。</p>',
      '<p>可能包括：</p>',
      '<table class="notebook-table"><thead><tr><th>控制级别</th><th>动作</th></tr></thead><tbody><tr><td>Strategy Level</td><td>禁止指定策略新增订单</td></tr><tr><td>Instrument Level</td><td>限制指定商品交易</td></tr><tr><td>Account Level</td><td>限制指定交易账户</td></tr><tr><td>Global Level</td><td>暂停全平台新增风险</td></tr><tr><td>Cancel Orders</td><td>撤销适用未成交订单</td></tr><tr><td>Reduce-only</td><td>仅允许风险减少</td></tr><tr><td>Controlled Liquidation</td><td>根据获批流程处置仓位</td></tr></tbody></table>',
      '<p>暂停策略不等于关闭已有仓位。</p>',
      '<p>在流动性极差时，立即强制平掉所有持仓可能造成更大的损失，因此必须事先定义分级处置规则。</p>',
    ].join(''),
  },
  {
    id: 'qt-086',
    question: '如何监控 Drawdown并建立资金保护机制？',
    answer: [
      '<p>假设某策略最大历史净值为1M USD，当前净值下降（教学模拟）：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>历史最高净值</td><td>$1,000,000</td></tr><tr><td>当前NAV</td><td>$920,000</td></tr><tr><td>当前回撤</td><td>8.0%</td></tr><tr><td>恢复至前高所需收益</td><td>8.7%</td></tr><tr><td>示例风险处置</td><td>加强监控（示意分级5%/10%/15%）</td></tr></tbody></table>',
      '<p>实际阈值需要根据策略历史、资本及投资授权制定。</p>',
      '<p>应提前约定Drawdown是否按照日度NAV、实时NAV、策略初始资金或历史High-water Mark计算。</p>',
    ].join(''),
  },
  {
    id: 'qt-087',
    question: '如何管理多个Broker及Exchange之间的资金风险？',
    answer: [
      '<p>如果一个量化团队同时在多个平台交易，需要管理：</p>',
      '<p>账户余额、可用保证金、未交割资金、提现能力、资产托管、Stablecoin Exposure及跨平台对冲。</p>',
      '<p>例如一个策略在Exchange A持有盈利仓位，在Exchange B持有亏损仓位。</p>',
      '<p>即使整体净风险较低，Exchange B仍可能因独立保证金不足而强平。</p>',
      '<p>集团层面资金充足，不代表每个Broker账户都拥有足够流动性。</p>',
    ].join(''),
  },
  {
    id: 'qt-088',
    question: '如何进行 Quant Trading Stress Testing？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>情景</th><th>风险输出</th></tr></thead><tbody><tr><td>股市暴跌30%</td><td>股票组合损失</td></tr><tr><td>市场波动率翻倍</td><td>VaR及风险预算变化</td></tr><tr><td>股票相关性上升</td><td>分散化效果下降</td></tr><tr><td>市场流动性减少90%</td><td>平仓成本及可执行性</td></tr><tr><td>Funding大幅反转</td><td>持仓融资损失</td></tr><tr><td>Short Squeeze</td><td>空头组合损失</td></tr><tr><td>Broker突然离线</td><td>未处置敞口</td></tr><tr><td>稳定币脱锚</td><td>资金及抵押品缺口</td></tr><tr><td>交易延迟大幅升高</td><td>执行成本</td></tr><tr><td>多个策略同时亏损</td><td>集团资金及流动性风险</td></tr></tbody></table>',
      '<p>压力测试不应该假设所有资产都能以当前Mid Price立即平仓。</p>',
    ].join(''),
  },
  {
    id: 'qt-089',
    question: '如何进行真实资金及成交对账？',
    answer: [
      '<p>建议建立Broker/Exchange、OMS、Position Engine及Cash Ledger之间的独立对账。</p>',
      '<table class="notebook-table"><thead><tr><th>对账关系</th><th>检查内容</th></tr></thead><tbody><tr><td>Internal Order vs Broker Order</td><td>订单发送及状态</td></tr><tr><td>Execution Report vs Internal Trade</td><td>成交数量及价格</td></tr><tr><td>Broker Position vs Internal Position</td><td>实际持仓</td></tr><tr><td>Broker Cash vs Cash Ledger</td><td>现金余额</td></tr><tr><td>Actual Fee vs Expected Fee</td><td>手续费</td></tr><tr><td>Actual Funding vs Expected Funding</td><td>资金费用</td></tr><tr><td>Broker Equity vs Internal NAV</td><td>净资产</td></tr><tr><td>Deposit / Withdrawal vs Ledger</td><td>外部资金流</td></tr></tbody></table>',
      '<p>必须区分Pending Settlement、正常在途事件及真实账务错误。</p>',
      '<p>这是之前研究的Tokenized Assets第三方Broker对账、CFD抛单对账及永续合约Ledger控制在量化交易中的直接复用。</p>',
    ].join(''),
  },
  {
    id: 'qt-090',
    question: '如何识别 Rogue Trading和异常策略行为？',
    answer: [
      '<p>Rogue Trading指未经授权或违反风险要求的交易活动。</p>',
      '<p>量化系统中的异常行为不一定由人工造成，也可能来自程序缺陷。</p>',
      '<p>典型情况包括订单数量异常增加、交易方向反转、重复下单、未经审批的策略运行、异常杠杆及超出允许范围的商品交易。</p>',
      '<p>防御机制包括独立限额、策略白名单、生产版本审批、订单速率限制、实时告警及Kill Switch。</p>',
    ].join(''),
  },
  {
    id: 'qt-091',
    question: 'Machine Learning如何应用于量化交易？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>方法</th><th>典型应用</th></tr></thead><tbody><tr><td>Linear Regression</td><td>收益及因子关系</td></tr><tr><td>Logistic Regression</td><td>方向或成交概率预测</td></tr><tr><td>Random Forest</td><td>非线性特征关系</td></tr><tr><td>XGBoost / LightGBM</td><td>多因子预测</td></tr><tr><td>PCA</td><td>风险因子提取及降维</td></tr><tr><td>Clustering</td><td>市场状态分类</td></tr><tr><td>Hidden Markov Model</td><td>隐含市场状态识别</td></tr><tr><td>LSTM</td><td>时间序列建模</td></tr><tr><td>Transformer</td><td>多变量序列及文本分析</td></tr><tr><td>Reinforcement Learning</td><td>序贯执行及决策研究</td></tr></tbody></table>',
      '<p>金融市场数据具有低信噪比、非平稳及策略竞争等特点。</p>',
      '<p>模型越复杂，不代表真实交易收益越高。</p>',
    ].join(''),
  },
  {
    id: 'qt-092',
    question: '什么是 Market Regime Detection？',
    answer: [
      '<p>Market Regime Detection是判断市场当前属于什么统计或经济状态。</p>',
      '<table class="notebook-table"><thead><tr><th>Market Regime</th><th>通常需要关注</th></tr></thead><tbody><tr><td>Trending</td><td>趋势持续性</td></tr><tr><td>Range-bound</td><td>均值回归</td></tr><tr><td>High Volatility</td><td>尾部及流动性风险</td></tr><tr><td>Low Volatility</td><td>波动率变化及交易成本</td></tr><tr><td>Risk-on</td><td>风险资产共同上涨</td></tr><tr><td>Risk-off</td><td>风险资产及相关性变化</td></tr><tr><td>Liquidity Crisis</td><td>深度下降及成交困难</td></tr></tbody></table>',
      '<p>可通过Volatility、Correlation、Trend Strength、Liquidity及Macro Features建立市场状态模型。</p>',
      '<p>但Regime通常只能概率性识别，不能提前准确知道市场什么时候切换状态。</p>',
    ].join(''),
  },
  {
    id: 'qt-093',
    question: '为什么预测准确率很高的ML模型不一定赚钱？',
    answer: [
      '<p>Classification Accuracy不是Trading Profitability。模拟对比：</p>',
      '<table class="notebook-table"><thead><tr><th>模型</th><th>方向准确率</th><th>平均正确收益</th><th>平均错误损失</th><th>单笔成本</th><th>期望净收益</th></tr></thead><tbody><tr><td>Model A</td><td>70%</td><td>$10</td><td>$40</td><td>$2</td><td>−$7</td></tr><tr><td>Model B</td><td>45%</td><td>$100</td><td>$40</td><td>$2</td><td>+$21</td></tr></tbody></table>',
      '<p>以上为模拟数据。</p>',
      '<p>量化模型需要同时优化收益幅度、交易成本、持仓风险及真实可执行性，而不是仅优化预测准确率。</p>',
    ].join(''),
  },
  {
    id: 'qt-094',
    question: '什么是 Alpha Decay、Concept Drift和Strategy Crowding？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Alpha Decay</td><td>交易优势逐渐减弱</td></tr><tr><td>Data Drift</td><td>输入数据分布变化</td></tr><tr><td>Concept Drift</td><td>特征与目标之间的关系变化</td></tr><tr><td>Strategy Crowding</td><td>大量资金采用类似交易策略</td></tr><tr><td>Capacity Saturation</td><td>资金规模超过策略有效容量</td></tr><tr><td>Structural Break</td><td>市场机制发生结构性变化</td></tr></tbody></table>',
      '<p>例如某个短期价格信号过去具有较强预测能力，但越来越多交易机构使用类似信号，价格可能更快完成调整，导致可实现收益下降。</p>',
      '<p>因此策略需要持续监控IC、Net Sharpe、成交成本、收益归因及市场环境。</p>',
    ].join(''),
  },
  {
    id: 'qt-095',
    question: 'LLM、AI Agent和MCP在量化交易中有什么价值？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>场景</th><th>推荐技术</th></tr></thead><tbody><tr><td>新闻及财报解析</td><td>LLM</td></tr><tr><td>研究假设生成</td><td>LLM辅助</td></tr><tr><td>历史数据查询</td><td>SQL/API/MCP</td></tr><tr><td>数值因子计算</td><td>Python或确定性程序</td></tr><tr><td>收益预测</td><td>Statistics / ML</td></tr><tr><td>组合优化</td><td>数学优化</td></tr><tr><td>实时订单执行</td><td>确定性交易系统</td></tr><tr><td>策略绩效归因</td><td>确定性计算 + LLM解释</td></tr><tr><td>风险事件调查</td><td>AI Agent</td></tr><tr><td>知识库及研究文档</td><td>RAG</td></tr><tr><td>策略参数修改</td><td>审批及版本控制</td></tr><tr><td>生产资金转移</td><td>严格授权及受控服务</td></tr></tbody></table>',
      '<p>LLM可以协助研究、代码开发及发现潜在风险，但不能被视为可靠的实时资金控制引擎。</p>',
      '<p>尤其不应该让未经验证的LLM输出直接成为真实下单指令。</p>',
    ].join(''),
  },
  {
    id: 'qt-096',
    question: '如何建立 Quant Strategy Monitoring Dashboard？',
    answer: [
      '<p>Quant Trading Command Center（模拟数据）：</p>',
      '<table class="notebook-table"><thead><tr><th>KPI</th><th>数值</th></tr></thead><tbody><tr><td>Total NAV</td><td>$5.28M</td></tr><tr><td>Today’s Net PNL</td><td>+$18,420</td></tr><tr><td>Gross Leverage</td><td>1.82x</td></tr><tr><td>Current Drawdown</td><td>4.8%</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>Strategy</th><th>Daily PNL</th><th>Sharpe*</th><th>Status</th></tr></thead><tbody><tr><td>Trend</td><td>+$12,400</td><td>1.21</td><td>Running</td></tr><tr><td>Stat Arb</td><td>+$8,600</td><td>1.84</td><td>Running</td></tr><tr><td>Carry</td><td>−$3,800</td><td>0.92</td><td>Review</td></tr><tr><td>Market Making</td><td>+$1,220</td><td>1.36</td><td>Running</td></tr><tr><td>ML Equity</td><td>$0</td><td>—</td><td>Paper</td></tr></tbody></table>',
      '<p>*假设采用过去12个月收益数据计算的年化Sharpe。</p>',
      '<table class="notebook-table"><thead><tr><th>系统</th><th>状态</th></tr></thead><tbody><tr><td>Market Data Feed</td><td>Healthy</td></tr><tr><td>Signal Engine</td><td>Healthy</td></tr><tr><td>Broker Connectivity</td><td>3 / 3 Online</td></tr><tr><td>Execution P99</td><td>68ms</td></tr><tr><td>Order Reject Rate</td><td>0.8%</td></tr><tr><td>Position Reconciliation</td><td>1 Break</td></tr><tr><td>Margin Utilization</td><td>42%</td></tr><tr><td>Global Kill Switch</td><td>Inactive</td></tr></tbody></table>',
      '<p>Broker Position Reconciliation Break：内部持仓与Broker实际持仓出现差异，需要确认成交报告及未完成订单。</p>',
      '<p>好的Dashboard需要同时呈现策略表现、账户资金、风险敞口、交易执行及技术状态，而不能只显示收益曲线。</p>',
    ].join(''),
  },
  {
    id: 'qt-097',
    question: '一个量化策略上线前应该完成哪些UAT？',
    answer: [
      '<p>Quant Strategy Production UAT 检查清单（通用参考，不替代独立风险评估及真实测试证据）：</p>',
      '<table class="notebook-table"><thead><tr><th>类别</th><th>检查项</th></tr></thead><tbody><tr><td>Research &amp; Backtest</td><td>验证原始数据及Point-in-time</td></tr><tr><td>Research &amp; Backtest</td><td>排除Look-ahead及Survivorship Bias</td></tr><tr><td>Research &amp; Backtest</td><td>完成Out-of-sample及Walk-forward测试</td></tr><tr><td>Research &amp; Backtest</td><td>验证手续费、滑点及Market Impact</td></tr><tr><td>Research &amp; Backtest</td><td>完成参数敏感性及压力测试</td></tr><tr><td>Account &amp; Execution</td><td>验证初始资金及购买力</td></tr><tr><td>Account &amp; Execution</td><td>验证仓位、资金预留及挂单</td></tr><tr><td>Account &amp; Execution</td><td>测试部分成交、撤单及拒单</td></tr><tr><td>Account &amp; Execution</td><td>测试Broker超时及订单状态未知</td></tr><tr><td>Account &amp; Execution</td><td>完成真实成交及资金对账测试</td></tr><tr><td>Risk Management</td><td>验证Position及Exposure Limit</td></tr><tr><td>Risk Management</td><td>验证Leverage及Margin Limit</td></tr><tr><td>Risk Management</td><td>测试Daily Loss及Drawdown Control</td></tr><tr><td>Risk Management</td><td>验证Kill Switch及Reduce-only</td></tr><tr><td>Risk Management</td><td>测试极端行情及流动性不足</td></tr><tr><td>Production Infrastructure</td><td>完成Paper及Shadow验证</td></tr><tr><td>Production Infrastructure</td><td>测试API Key及权限隔离</td></tr><tr><td>Production Infrastructure</td><td>测试服务重启及状态恢复</td></tr><tr><td>Production Infrastructure</td><td>完成日志、告警及SOP</td></tr><tr><td>Production Infrastructure</td><td>验证受控真实资金试运行方案</td></tr></tbody></table>',
    ].join(''),
  },
  {
    id: 'qt-098',
    question: '如何从零建设一套量化交易平台？',
    answer: [
      '<p>从零建设量化交易平台，可分为三个递进阶段：</p>',
      '<table class="notebook-table"><thead><tr><th>阶段</th><th>重点</th><th>核心能力</th></tr></thead><tbody><tr><td>Phase 1 — Research Platform</td><td>验证策略是否具有潜在交易价值</td><td>Historical Data、Feature Store、Strategy Engine、Backtesting、Performance Analysis、Paper Trading</td></tr><tr><td>Phase 2 — Production Trading</td><td>真实交易及资金控制</td><td>Live Market Data、Portfolio Engine、OMS/EMS、Broker API、Pre-trade Risk、Account Ledger、Reconciliation、Kill Switch、Controlled Live Trading</td></tr><tr><td>Phase 3 — Institutional Platform</td><td>多策略与机构级治理</td><td>Multi-strategy Allocation、Portfolio Optimization、Multi-broker Routing、Advanced TCA、Risk Forecasting、Model Registry、HA/DR、AI Research &amp; Monitoring</td></tr></tbody></table>',
      '<p>Research → Execution → Risk → Evaluation → Iteration</p>',
      '<p>基础资金对账、订单保护及风险限额必须在真实资金上线之前完成，不能留到第三阶段。</p>',
    ].join(''),
  },
  {
    id: 'qt-099',
    question: '如果管理一家Quant Fund，每天、每周及每月应该做什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>周期</th><th>核心工作</th></tr></thead><tbody><tr><td>Real-time</td><td>行情、订单、持仓、资金及风险监控</td></tr><tr><td>Daily</td><td>PNL归因、Broker对账、保证金检查、异常复盘</td></tr><tr><td>Weekly</td><td>策略表现、交易成本、风险贡献及模型健康度</td></tr><tr><td>Monthly</td><td>资金分配、策略相关性、Capacity及压力测试</td></tr><tr><td>Quarterly</td><td>模型重新验证、投资目标、技术及治理评估</td></tr><tr><td>Annual</td><td>全面风险评估、审计、合规及战略规划</td></tr></tbody></table>',
      '<p>量化基金并不是开发完策略之后，就可以完全不再管理。</p>',
      '<p>真正困难的是在策略持续运行过程中，识别正常回撤、模型退化、交易成本变化和系统风险之间的区别。</p>',
    ].join(''),
  },
  {
    id: 'qt-100',
    question: '如何成为真正的 Quant Trading & Portfolio Management Expert？',
    answer: [
      '<p>需要具备以下完整能力。</p>',
      '<table class="notebook-table"><thead><tr><th>能力</th><th>核心要求</th></tr></thead><tbody><tr><td>Market Knowledge</td><td>理解股票、期货、期权、FX及Crypto</td></tr><tr><td>Statistics</td><td>概率、回归、假设检验及时间序列</td></tr><tr><td>Quant Research</td><td>Alpha、因子及市场微结构</td></tr><tr><td>Machine Learning</td><td>特征、预测及模型验证</td></tr><tr><td>Backtesting</td><td>排除偏差及真实成本模拟</td></tr><tr><td>Portfolio Construction</td><td>权重、相关性及风险贡献</td></tr><tr><td>Capital Management</td><td>NAV、资金、杠杆及融资</td></tr><tr><td>Performance Analytics</td><td>Sharpe、Sortino、Calmar、MDD</td></tr><tr><td>Execution</td><td>OMS、SOR、VWAP及TCA</td></tr><tr><td>Technology</td><td>数据、API、数据库及生产部署</td></tr><tr><td>Market Risk</td><td>Exposure、VaR、ES及压力测试</td></tr><tr><td>Operational Risk</td><td>对账、异常订单及系统恢复</td></tr><tr><td>Governance</td><td>审批、策略版本及独立风控</td></tr><tr><td>Product Ownership</td><td>从研究需求到生产系统交付</td></tr></tbody></table>',
      '<p>真正的量化专家不仅能够开发赚钱的候选策略，还能够判断这种盈利是否具有统计意义、是否可以实际执行、能够承载多少资金，以及策略失效时如何保护投资组合。</p>',
    ].join(''),
  }
]
