import type { Flashcard } from './types'

export const perpsRiskCards: Flashcard[] = [
  {
    id: 'perps-001',
    question: '什么是 Perpetual Futures（永续合约）？',
    answer: [
      '<p>永续合约交易所核心架构（教学参考）：</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["User / Market Maker"] --&gt; B["Account &amp; Wallet"]\n B --&gt; C["OMS &amp; Pre-trade Risk"]\n C --&gt; D["Matching Engine"]\n D --&gt; E["Position Engine"]\n D --&gt; F["Order Book"]\n G["External Price Sources"] --&gt; H["Index Engine"]\n H --&gt; I["Mark Price Engine"]\n F --&gt; I\n H --&gt; J["Funding Engine"]\n E --&gt; K["Margin Engine"]\n I --&gt; K\n J --&gt; K\n K --&gt; L["Liquidation Engine"]\n L --&gt; D\n L --&gt; M["Insurance Fund / ADL"]\n E --&gt; N["Clearing &amp; Ledger"]\n J --&gt; N\n M --&gt; N\n N --&gt; O[Withdrawal]\n D --&gt; P["Risk Monitoring"]\n K --&gt; P\n L --&gt; P\n N --&gt; P\n P --&gt; Q["Alert / SOP / Escalation"]</code></pre>',
      '<p>永续合约是一种没有固定到期日的衍生品，允许用户对标的资产建立多头或空头风险敞口。</p>',
      '<p>买入1 BTC永续合约，并不意味着实际拥有1 BTC，而是持有与BTC价格变化相关的合约仓位。</p>',
      '<p>永续合约通常使用 Funding Mechanism 促进合约价格与现货参考价格收敛。</p>',
    ].join(''),
  },
  {
    id: 'perps-002',
    question: 'Spot、Futures、Perpetual 和 CFD 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Spot</th><th>Futures</th><th>Perpetual</th><th>CFD</th></tr></thead><tbody><tr><td>拥有标的资产</td><td>通常是</td><td>通常否</td><td>否</td><td>否</td></tr><tr><td>固定到期日</td><td>无</td><td>有</td><td>无</td><td>视合同</td></tr><tr><td>杠杆</td><td>非必需</td><td>常见</td><td>常见</td><td>常见</td></tr><tr><td>持仓成本</td><td>视融资情况</td><td>基差等</td><td>Funding</td><td>Swap等</td></tr><tr><td>成交机制</td><td>订单簿等</td><td>交易场所等</td><td>订单簿等</td><td>Broker报价或路由</td></tr><tr><td>强平机制</td><td>杠杆现货可能有</td><td>有</td><td>有</td><td>有</td></tr></tbody></table>',
      '<p>永续合约与CFD具有相似的经济风险，但定价、成交、交易对手及风险承担机制可能不同。</p>',
    ].join(''),
  },
  {
    id: 'perps-003',
    question: '什么是 Linear、Inverse 和 Quanto Perpetual？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>含义</th><th>示例</th></tr></thead><tbody><tr><td>Linear</td><td>盈亏与价格变化呈线性关系</td><td>BTCUSDT</td></tr><tr><td>Inverse</td><td>盈亏涉及价格倒数</td><td>BTCUSD币本位</td></tr><tr><td>Quanto</td><td>通过规定乘数使用其他资产结算</td><td>特定跨币种合约</td></tr></tbody></table>',
      '<p>线性多仓盈亏：</p>',
      '<p><code>PNL=Q(P_exit-P_entry)</code></p>',
      '<p>反向合约多仓盈亏：</p>',
      '<p><code>PNL_coin=N(1/P_entry-1/P_exit)</code></p>',
      '<p>其中 N 为美元合约面值。交易所必须明确合约乘数、计价币种、保证金币种及结算币种。</p>',
    ].join(''),
  },
  {
    id: 'perps-004',
    question: 'Long 和 Short 的盈亏如何计算？',
    answer: [
      '<p>假设用户持有1 BTC合约，入场价100,000 USD。</p>',
      '<p>多头在价格上涨时盈利，空头在价格下跌时盈利。以上未计Funding、手续费及强平影响。</p>',
    ].join(''),
  },
  {
    id: 'perps-005',
    question: '永续合约交易所如何赚钱？',
    answer: [
      '<p>主要收入来源包括 Trading Fee、部分 Liquidation Fee、机构服务、保证金借贷利息，以及关联做市业务可能产生的收益。</p>',
      '<p>Funding 通常在多空持仓者之间转移，不应直接视为交易所收入。保险基金也不等于公司可以自由支配的营业收入。</p>',
    ].join(''),
  },
  {
    id: 'perps-006',
    question: '永续合约交易所是否赚取用户亏损？',
    answer: [
      '<p>不一定。纯订单簿撮合型交易所主要赚取手续费，用户的交易盈亏通常对应其他持仓者的盈亏。</p>',
      '<p>如果交易所同时拥有自营做市商，集团可能承担方向敞口及库存风险。</p>',
      '<p>必须区分 Exchange、Market Maker、Clearing Entity 和 Treasury 的资产及风险。</p>',
    ].join(''),
  },
  {
    id: 'perps-007',
    question: '为什么永续合约交易所需要 Market Maker？',
    answer: [
      '<p>做市商负责持续提供双边报价、缩小价差、增加订单簿深度及改善成交质量。</p>',
      '<p>对于小型交易所，做市商还间接影响强平执行能力。</p>',
      '<p>即使Index和Mark完全正常，如果订单簿没有足够买卖挂单，用户及强平引擎仍然可能无法完成交易。</p>',
    ].join(''),
  },
  {
    id: 'perps-008',
    question: '什么是 Contract Size、Multiplier、Tick Size 和 Lot Size？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>参数</th><th>含义</th></tr></thead><tbody><tr><td>Contract Size</td><td>每张合约对应的标的数量或面值</td></tr><tr><td>Multiplier</td><td>合约价值计算乘数</td></tr><tr><td>Tick Size</td><td>最小价格变化单位</td></tr><tr><td>Lot Size</td><td>最小交易数量或数量步长</td></tr><tr><td>Minimum Notional</td><td>最低订单名义价值</td></tr></tbody></table>',
      '<p>例如每张合约代表0.01 BTC，100张合约就是1 BTC。</p>',
      '<p>如果后台错误地将100张解释为100 BTC，会造成100倍风险计算差异。</p>',
    ].join(''),
  },
  {
    id: 'perps-009',
    question: '什么是 Open Interest（OI）？',
    answer: [
      '<p>OI 是尚未平仓的合约数量，通常对匹配的多空仓位只统计一次。</p>',
      '<table class="notebook-table"><thead><tr><th>买方</th><th>卖方</th><th>OI变化</th></tr></thead><tbody><tr><td>新开多仓</td><td>新开空仓</td><td>增加</td></tr><tr><td>平掉空仓</td><td>平掉多仓</td><td>减少</td></tr><tr><td>新开多仓</td><td>平掉多仓</td><td>不变</td></tr><tr><td>平掉空仓</td><td>新开空仓</td><td>不变</td></tr></tbody></table>',
      '<p>必须区分 OI in Contracts、OI in Base Asset 和 OI Notional。</p>',
    ].join(''),
  },
  {
    id: 'perps-010',
    question: '上线一个永续合约需要配置哪些产品参数？',
    answer: [
      '<p>至少需要配置合约面值、价格精度、数量精度、最大杠杆、IM、MM、保证金阶梯、Funding周期、Index来源、Mark公式、Price Band、Position Limit、强平机制、保险基金、ADL、交易时间及手续费。</p>',
      '<p>这些配置必须在前端、OMS、Matching Engine、Risk Engine及Ledger之间保持一致，并具备版本管理及变更审批机制。</p>',
    ].join(''),
  },
  {
    id: 'perps-011',
    question: '一个用户从开户到提现的完整流程是什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>步骤</th><th>角色</th><th>内容</th></tr></thead><tbody><tr><td>1</td><td>Onboarding</td><td>注册、KYC、产品交易权限</td></tr><tr><td>2</td><td>Deposit</td><td>充值、链上确认、AML检查</td></tr><tr><td>3</td><td>Account Transfer</td><td>划转至永续合约账户</td></tr><tr><td>4</td><td>Trading Setup</td><td>选择商品、杠杆及保证金模式</td></tr><tr><td>5</td><td>Order Submission</td><td>提交订单、风险检查及保证金预留</td></tr><tr><td>6</td><td>Matching</td><td>撮合成交、形成持仓</td></tr><tr><td>7</td><td>Holding</td><td>实时PNL、Margin及Funding</td></tr><tr><td>8</td><td>Closing</td><td>主动平仓、强平或ADL</td></tr><tr><td>9</td><td>Settlement</td><td>已实现盈亏及账务结算</td></tr><tr><td>10</td><td>Withdrawal</td><td>可提余额检查及提现</td></tr></tbody></table>',
      '<p>交易所应该在每个环节建立风险控制，而不仅仅监控最终交易结果。</p>',
    ].join(''),
  },
  {
    id: 'perps-012',
    question: '用户充值1,000 USDT之后，后台发生什么？',
    answer: [
      '<p>Wallet Service检测充值，等待区块确认，执行资金风险检查，Ledger记录资产，用户划转至Perpetual Account，Margin Engine计算有效保证金，最终更新Available Balance。</p>',
      '<p>如果平台将USDT按1:1记入USD账户，需要明确实际资产是否经过兑换，以及脱锚风险由谁承担。</p>',
    ].join(''),
  },
  {
    id: 'perps-013',
    question: '用户设置杠杆时，系统改变了什么？',
    answer: [
      '<p>用户拥有1,000 USD保证金：</p>',
      '<p>杠杆与开仓额度（教学模型）：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>可用保证金（USD）</td><td>1,000</td></tr><tr><td>杠杆</td><td>10x</td></tr><tr><td>理论最大名义持仓</td><td>$10,000</td></tr><tr><td>IM Rate</td><td>10.00%</td></tr></tbody></table>',
      '<p>不包含手续费及其他风险限制。</p>',
      '<p>设置杠杆决定保证金要求，但不代表用户实际持仓已达到该杠杆水平。</p>',
    ].join(''),
  },
  {
    id: 'perps-014',
    question: '用户提交订单时，交易所需要执行哪些检查？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>Pre-trade Check</th><th>目的</th></tr></thead><tbody><tr><td>Account / Product Permission</td><td>验证交易权限</td></tr><tr><td>Trading Status</td><td>商品是否开放</td></tr><tr><td>Price / Quantity Precision</td><td>参数是否合法</td></tr><tr><td>Available Margin</td><td>保证金是否充足</td></tr><tr><td>Position Limit</td><td>仓位是否超限</td></tr><tr><td>Leverage Limit</td><td>杠杆是否超限</td></tr><tr><td>Price Band</td><td>防止异常价格</td></tr><tr><td>Order Limit</td><td>控制订单数量</td></tr><tr><td>Rate Limit</td><td>防止资源过载</td></tr><tr><td>Reduce-only</td><td>防止平仓单增加风险</td></tr></tbody></table>',
      '<p>保证金检查及资金预留需要具备必要的原子性，避免并发操作导致账户风险失控。</p>',
    ].join(''),
  },
  {
    id: 'perps-015',
    question: 'Market Order 和 Limit Order 如何成交？',
    answer: [
      '<p>假设卖盘如下：</p>',
      '<table class="notebook-table"><thead><tr><th>Ask Price</th><th>Quantity</th></tr></thead><tbody><tr><td>100,000</td><td>0.2 BTC</td></tr><tr><td>100,010</td><td>0.3 BTC</td></tr><tr><td>100,050</td><td>0.5 BTC</td></tr></tbody></table>',
      '<p>市价买入1 BTC的成交均价为：</p>',
      '<p>0.2(100000).3(100010).5(100050)=100028</p>',
      '<p>市价单优先考虑立即执行；限价单规定最差可接受成交价格。</p>',
      '<p>市价单也可能因为流动性不足或价格保护而无法完全成交。</p>',
    ].join(''),
  },
  {
    id: 'perps-016',
    question: '什么是 IOC、FOK、GTC、Post-only 和 Reduce-only？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>执行机制</th></tr></thead><tbody><tr><td>IOC</td><td>立即成交，取消剩余部分</td></tr><tr><td>FOK</td><td>必须立即全部成交，否则取消</td></tr><tr><td>GTC</td><td>持续有效直至成交或取消</td></tr><tr><td>Post-only</td><td>确保订单不会立即成为Taker，具体处理依规则</td></tr><tr><td>Reduce-only</td><td>只能减少已有持仓</td></tr><tr><td>GTD</td><td>持续有效至指定时间</td></tr></tbody></table>',
      '<p>交易所应监控这些订单约束是否被正确执行。</p>',
    ].join(''),
  },
  {
    id: 'perps-017',
    question: '订单部分成交时，保证金如何变化？',
    answer: [
      '<p>假设用户提交10,000 USD订单，杠杆10倍。</p>',
      '<table class="notebook-table"><thead><tr><th>状态</th><th>Order Margin</th><th>Position Margin</th></tr></thead><tbody><tr><td>未成交</td><td>$1,000</td><td>$0</td></tr><tr><td>成交40%</td><td>$600</td><td>$400</td></tr><tr><td>成交70%</td><td>$300</td><td>$700</td></tr><tr><td>全部成交</td><td>$0</td><td>$1,000</td></tr></tbody></table>',
      '<p>这是简化模型，实际保证金可能需要重新计算。</p>',
      '<p>风控重点是保证金是否重复冻结、提前释放，以及撤单后是否仍然占用资金。</p>',
    ].join(''),
  },
  {
    id: 'perps-018',
    question: '用户加仓、减仓和反向开仓时如何计算？',
    answer: [
      '<p>例如原有0.5 BTC多仓，入场价100,000；再买入0.5 BTC，价格104,000。</p>',
      '<p><code>AverageEntry=(0.5×100000+0.5×104000)/1=102000</code></p>',
      '<p>如果用户再卖出1.5 BTC，在One-way Mode下可能关闭1 BTC多仓并建立0.5 BTC空仓。</p>',
      '<p>Hedge Mode则可能允许多空仓位独立存在。</p>',
    ].join(''),
  },
  {
    id: 'perps-019',
    question: 'Stop Loss、Take Profit 为什么可能无法按照指定价格成交？',
    answer: [
      '<p>因为条件单触发与实际成交是不同事件。</p>',
      '<p>Stop Market触发后仍需要订单簿提供流动性；Stop Limit可能因为市场快速越过限价而无法成交。</p>',
      '<p>风险监控需要分别检查 Trigger Price、Trigger Time、Order Status、Execution Price及Unfilled Quantity。</p>',
    ].join(''),
  },
  {
    id: 'perps-020',
    question: '用户交易永续合约的主要痛点有哪些？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>用户痛点</th><th>产品及风控优化</th></tr></thead><tbody><tr><td>不理解杠杆风险</td><td>展示实际杠杆</td></tr><tr><td>强平价格不透明</td><td>实时强平估算</td></tr><tr><td>Last未触及强平价却被清算</td><td>明确Mark触发依据</td></tr><tr><td>市价单滑点过大</td><td>成交价格预估及保护</td></tr><tr><td>止损失败</td><td>展示触发与成交状态</td></tr><tr><td>Funding不透明</td><td>费率及预计费用</td></tr><tr><td>平仓后余额异常</td><td>账务流水及对账</td></tr><tr><td>极端行情无法撤单</td><td>容量及交易通道保障</td></tr><tr><td>盈利仓位被ADL</td><td>风险等级及规则说明</td></tr><tr><td>错误强平争议</td><td>完整证据及补救机制</td></tr></tbody></table>',
    ].join(''),
  },
  {
    id: 'perps-021',
    question: '什么是 Initial Margin（IM）？',
    answer: [
      '<p>初始保证金是建立仓位所需要的资金。</p>',
      '<p><code>IM=PositionNotional/Leverage</code></p>',
      '<p>100,000 USD名义仓位，20倍杠杆，需要约5,000 USD初始保证金。</p>',
      '<p>实际还可能包含手续费、风险阶梯及其他附加要求。</p>',
    ].join(''),
  },
  {
    id: 'perps-022',
    question: '什么是 Maintenance Margin（MM）？',
    answer: [
      '<p>维持保证金是维持现有仓位所需的最低保证金。</p>',
      '<p><code>MM=PositionNotional×MMR</code></p>',
      '<p>100,000 USD仓位，MMR为0.5%，需要500 USD维持保证金。</p>',
      '<p>IM决定是否能够开仓，MM主要决定已有仓位是否能够继续维持。</p>',
    ].join(''),
  },
  {
    id: 'perps-023',
    question: 'Wallet Balance、Equity、Available Margin 有什么区别？',
    answer: [
      '<p>假设某用户账户：</p>',
      '<table class="notebook-table"><thead><tr><th>字段</th><th>金额</th></tr></thead><tbody><tr><td>Wallet Balance</td><td>$10,000</td></tr><tr><td>Unrealized PNL</td><td>−$2,000</td></tr><tr><td>Equity</td><td>$8,000</td></tr><tr><td>Position Margin</td><td>$5,000</td></tr><tr><td>Order Margin</td><td>$1,000</td></tr><tr><td>Available Margin</td><td>$2,000</td></tr></tbody></table>',
      '<p>这是简化的资金模型。</p>',
      '<p>Available Margin不一定等于Withdrawable Balance。部分未实现盈利可能允许用于交易，但不能直接提现。</p>',
    ].join(''),
  },
  {
    id: 'perps-024',
    question: 'Isolated Margin 和 Cross Margin 有什么区别？',
    answer: [
      '<p>Isolated Margin</p>',
      '<p>逐仓保证金</p>',
      '<p>BTC仓位：$1,000</p>',
      '<p>ETH仓位：$1,000</p>',
      '<p>仓位保证金相对独立。</p>',
      '<p>Cross Margin</p>',
      '<p>全仓保证金</p>',
      '<p>共享资金池</p>',
      '<p>$2,000</p>',
      '<p>BTC</p>',
      '<p>ETH</p>',
      '<p>多个仓位共享符合条件的权益。</p>',
      '<p>Cross Margin提高资金使用效率，但一个仓位的大额亏损可能影响其他仓位。</p>',
    ].join(''),
  },
  {
    id: 'perps-025',
    question: '什么是 Unified Trading Account 和 Portfolio Margin？',
    answer: [
      '<p>UTA允许多个产品共享符合条件的账户资产。</p>',
      '<p>Portfolio Margin则通过整体投资组合风险计算保证金，包括方向风险抵消、压力测试、相关性及集中度风险。</p>',
      '<p>例如BTC现货多仓与BTC永续空仓可能抵消部分方向风险，但仍存在Basis、Funding、Collateral及Liquidity Risk。</p>',
    ].join(''),
  },
  {
    id: 'perps-026',
    question: 'Realized PNL 和 Unrealized PNL 如何计算？',
    answer: [
      '<p>持仓盈亏（教学模型）：</p>',
      '<p>初始持仓1 BTC，入场价100,000 USD。</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>方向</td><td>Long</td></tr><tr><td>当前价格</td><td>$103,000</td></tr><tr><td>平仓数量</td><td>0.4 BTC</td></tr><tr><td>Realized PNL</td><td>$1200.00</td></tr><tr><td>Unrealized PNL</td><td>$1800.00</td></tr></tbody></table>',
      '<p>假设平仓成交价等于当前标记价，不包含手续费及Funding。</p>',
    ].join(''),
  },
  {
    id: 'perps-027',
    question: '什么是 Effective Leverage 和 ROE？',
    answer: [
      '<p><code>EffectiveLeverage=Notional/Equity</code></p>',
      '<p><code>ROE=PNL/ReferenceMargin</code></p>',
      '<p>假设用户以10,000 USD权益持有100,000 USD多仓。</p>',
      '<p>当价格下跌5%，持仓价值降至95,000 USD，权益降至5,000 USD，实际杠杆提高至19倍。</p>',
      '<p>用户未修改杠杆设置，但实际风险已经提高。</p>',
    ].join(''),
  },
  {
    id: 'perps-028',
    question: '什么是 Margin Ratio？',
    answer: [
      '<p>不同交易所可能采用不同定义：</p>',
      '<p>MM ÷ Equity：越高越危险。</p>',
      '<p>Equity ÷ MM：越低越危险。</p>',
      '<p>因此跨平台监控时需要统一计算方向、费用口径及权益定义。</p>',
      '<p>当权益接近零或为负数时，应单独处理，不能简单执行普通除法。</p>',
    ].join(''),
  },
  {
    id: 'perps-029',
    question: '什么是 Tiered Maintenance Margin？',
    answer: [
      '<p>较大仓位需要更多流动性才能完成强平，因此交易所可能设置更高的维持保证金及更低的最大杠杆。</p>',
      '<table class="notebook-table"><thead><tr><th>仓位价值（示例）</th><th>MMR</th><th>最大杠杆</th></tr></thead><tbody><tr><td>$0–50K</td><td>0.5%</td><td>50x</td></tr><tr><td>$50K–250K</td><td>1%</td><td>25x</td></tr><tr><td>$250K–1M</td><td>2%</td><td>10x</td></tr><tr><td>超过$1M</td><td>5%</td><td>5x</td></tr></tbody></table>',
      '<p>实际平台可能采用分段计算或Maintenance Margin Deduction，避免档位切换时出现保证金不合理跳变。</p>',
    ].join(''),
  },
  {
    id: 'perps-030',
    question: '如何验证 Margin Engine 是否正确？',
    answer: [
      '<p>建立独立的Reference Calculation Model，与生产系统进行持续对账。</p>',
      '<p>测试场景应覆盖正常开仓、部分成交、加减仓、反向开仓、Funding、价格变动、风险阶梯、抵押品脱锚、全仓风险传染和并发下单。</p>',
      '<p>独立验证模型不应完全复用生产代码，否则可能继承相同错误。</p>',
    ].join(''),
  },
  {
    id: 'perps-031',
    question: 'Last Price、Index Price 和 Mark Price 有什么区别？',
    answer: [
      '<p>模拟本地市场出现价格插针，但Mark和Index保持稳定。</p>',
      '<p>Last Price是最近成交价，Index Price是外部参考价格，Mark Price通常用于风险估值及强平判断。</p>',
      '<p>使用Mark可以降低单笔异常成交直接引发错误强平的概率。</p>',
    ].join(''),
  },
  {
    id: 'perps-032',
    question: 'Index Price 如何计算？',
    answer: [
      '<p>常见方法为多来源加权平均：</p>',
      '<p><code>Index=Σ w_i P_i</code></p>',
      '<p>例如三个有效来源分别为3,000、3,002和2,998，权重为40%、30%、30%，Index为3,000。</p>',
      '<p>计算之前需要检查报价时间、货币单位、异常偏离、来源健康及流动性质量。</p>',
    ].join(''),
  },
  {
    id: 'perps-033',
    question: '一个Index Source出现异常价格时怎么办？',
    answer: [
      '<p>应执行Freshness Check、Deviation Check、Outlier Detection、Source Exclusion及Weight Reallocation。</p>',
      '<p>需要区分真实市场剧烈波动与单一来源错误。</p>',
      '<p>如果所有来源共同变化，不应仅因偏离历史均值而将真实价格过滤掉。</p>',
    ].join(''),
  },
  {
    id: 'perps-034',
    question: '什么是 Primary Source、Fallback 和 Quorum？',
    answer: [
      '<p>Primary Source是主来源；Fallback是备用来源；Quorum是计算所需最低有效来源数量。</p>',
      '<p>还需要定义Stale Price与Last Known Good Price。</p>',
      '<p>如果全部来源失效，不应无限期沿用旧价格维持正常交易，而应按照既定规则进入保护模式。</p>',
    ].join(''),
  },
  {
    id: 'perps-035',
    question: 'Mark Price 如何计算？',
    answer: [
      '<p>一种常见设计思路：</p>',
      '<p><code>MarkPrice=IndexPrice+AdjustedBasis</code></p>',
      '<p>Adjusted Basis可以结合合约溢价、Funding及平滑后的市场数据。</p>',
      '<p>关键设计包括Smoothing、Clamp及Fallback。</p>',
      '<p>平滑太强可能掩盖真实价格变化，平滑太弱则可能将本地噪音传入风险估值。</p>',
    ].join(''),
  },
  {
    id: 'perps-036',
    question: '什么是 Basis、Premium Index 和 Fair Value？',
    answer: [
      '<p><code>Basis=PerpetualPrice-SpotReferencePrice</code></p>',
      '<p>永续价格101,000，现货100,000，基差为1,000 USD，即1%。</p>',
      '<p>Premium Index可能使用Impact Bid/Ask衡量合约溢价。</p>',
      '<p>Fair Value是根据指定模型计算的合理参考价格。</p>',
    ].join(''),
  },
  {
    id: 'perps-037',
    question: 'Funding Rate 为什么能够促进价格收敛？',
    answer: [
      '<p>当永续价格持续高于现货，正Funding通常使多头支付费用、空头收取费用，从而改变双方持仓的经济激励。</p>',
      '<p>但Funding只是价格收敛的激励机制，并不能保证合约价格始终等于现货价格。</p>',
    ].join(''),
  },
  {
    id: 'perps-038',
    question: 'Funding Fee 如何计算？',
    answer: [
      '<p><code>FundingFee=PositionNotional×FundingRate</code></p>',
      '<p>Funding Fee（教学模型）：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>名义仓位（USD）</td><td>100,000</td></tr><tr><td>方向</td><td>Long</td></tr><tr><td>单期资金费率</td><td>0.030%</td></tr><tr><td>单期Funding现金流</td><td>−$30.00</td></tr><tr><td>结果</td><td>支付资金费用</td></tr></tbody></table>',
      '<p>Funding扣减权益可能导致仓位满足强平条件，因此Funding Engine必须与Margin Engine正确联动。</p>',
    ].join(''),
  },
  {
    id: 'perps-039',
    question: 'Funding Engine应该监控什么？',
    answer: [
      '<p>核心监控包括Funding Rate异常、费率计算延迟、结算延迟、持仓快照错误、重复扣费、漏记费用、独立计算差异及Ledger不平衡。</p>',
      '<p>每个Funding事件应该保留费率、价格、持仓数量、结算时间及唯一事件编号。</p>',
    ].join(''),
  },
  {
    id: 'perps-040',
    question: 'XAUUSD Perpetual如何处理周末黄金市场？',
    answer: [
      '<p>传统黄金现货及部分黄金期货参考市场存在周末或维护休市，但并非所有黄金相关产品均如此。例如CME的1-Ounce Gold Futures已经提供除维护窗口外的24/7交易。</p>',
      '<p>对于黄金永续合约，需要确认参考来源的交易时间、实际流动性、周末定价可靠性、重开市跳空及风险保护模式。</p>',
      '<p>PAXG、XAUT及其他黄金相关产品也可能存在自身溢价和流动性风险，不能无条件视为完全等价的XAUUSD价格。</p>',
    ].join(''),
  },
  {
    id: 'perps-041',
    question: 'Liquidation Price、Bankruptcy Price 和 Execution Price 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>价格</th><th>定义</th></tr></thead><tbody><tr><td>Liquidation Price</td><td>触发强平的参考价格</td></tr><tr><td>Bankruptcy Price</td><td>保证金耗尽的理论价格</td></tr><tr><td>Execution Price</td><td>清算订单实际成交价格</td></tr><tr><td>Settlement Price</td><td>按清算规则用于结算的价格</td></tr></tbody></table>',
      '<p>强平触发、强平执行及资金结算是三个不同阶段，必须分别监控。</p>',
    ].join(''),
  },
  {
    id: 'perps-042',
    question: '如何计算强平价格？',
    answer: [
      '<p>假设采用线性逐仓合约，不考虑费用及保证金阶梯。</p>',
      '<p>多仓：</p>',
      '<p><code>P_liq=(P0-M/Q)/(1-MMR)</code></p>',
      '<p>空仓：</p>',
      '<p><code>P_liq=(P0+M/Q)/(1+MMR)</code></p>',
      '<p>强平价格（教学模型）：入场价100,000 USD，持仓1 BTC，逐仓模式。</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>方向</td><td>Long</td></tr><tr><td>杠杆</td><td>10x</td></tr><tr><td>MMR</td><td>0.5%</td></tr><tr><td>初始保证金</td><td>$10,000</td></tr><tr><td>强平价格</td><td>$90,452.26</td></tr><tr><td>破产价格</td><td>$90,000</td></tr><tr><td>距离强平</td><td>9.55%</td></tr></tbody></table>',
      '<p>教学模型。实际强平价格还需考虑Funding、手续费、额外保证金及风险阶梯。</p>',
    ].join(''),
  },
  {
    id: 'perps-043',
    question: 'Liquidation Engine完整流程是什么？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\nA[Mark或账户权益变化] --&gt; B["Margin Ratio重新计算"]\nB --&gt; C{达到强平条件}\nC --&gt;|否| D[持续监控]\nC --&gt;|是| E[限制新增风险及处理挂单]\nE --&gt; F[计算清算数量]\nF --&gt; G["Partial / Full Liquidation"]\nG --&gt; H[撮合成交]\nH --&gt; I[Position及Ledger更新]\nI --&gt; J{风险是否解除}\nJ --&gt;|否| F\nJ --&gt;|是| K[结束清算]\nI --&gt; L[未覆盖损失计算]\nL --&gt; M["Insurance Fund / ADL"]</code></pre>',
      '<p>每个步骤都应该具有独立状态、时间戳及事件ID。</p>',
    ].join(''),
  },
  {
    id: 'perps-044',
    question: 'Partial Liquidation和Full Liquidation有什么区别？',
    answer: [
      '<p>Partial Liquidation只减少足够数量的仓位，使账户恢复至规定风险水平。</p>',
      '<p>Full Liquidation则全部关闭相关仓位。</p>',
      '<p>部分强平通常能降低市场冲击及流动性需求，但系统需要持续评估剩余风险。公开采用增量式清算机制。</p>',
    ].join(''),
  },
  {
    id: 'perps-045',
    question: '什么是 Liquidation Slippage？',
    answer: [
      '<p>假设10 BTC多仓的强平触发价为90,500，破产价90,000，实际清算成交价89,500。</p>',
      '<p>相对于强平触发价的执行滑点损失为10,000 USD；相对于破产价的额外未覆盖损失为5,000 USD。</p>',
      '<p>后者可能需要通过保险基金承担，具体取决于清算规则。</p>',
    ].join(''),
  },
  {
    id: 'perps-046',
    question: 'Insurance Fund的钱从哪里来？',
    answer: [
      '<p>可能来源包括优于破产价执行产生的清算盈余、划拨的Liquidation Fee、交易所注资及其他获准来源。</p>',
      '<p>例如破产价90,000，实际清算价90,500，在采用破产价接管的模型下，每BTC可能产生500 USD清算盈余。反向情况则可能消耗基金。</p>',
    ].join(''),
  },
  {
    id: 'perps-047',
    question: '如何判断 Insurance Fund是否充足？',
    answer: [
      '<p>保险基金压力测试（教学模型）：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>保险基金余额</td><td>$5.0M</td></tr><tr><td>压力情景未覆盖损失</td><td>$2.0M</td></tr><tr><td>Stress Coverage Ratio</td><td>2.50x</td></tr><tr><td>剩余基金</td><td>$3,000,000</td></tr><tr><td>未覆盖损失</td><td>$0</td></tr></tbody></table>',
      '<p>简化压力测试，未考虑基金资产折价及资金调度限制。</p>',
      '<p>不能只看基金绝对余额，还应监控其相对于OI、集中仓位和极端情景损失的覆盖能力。</p>',
    ].join(''),
  },
  {
    id: 'perps-048',
    question: '什么是 ADL（Auto-Deleveraging）？',
    answer: [
      '<p>ADL是根据交易所正式规则，强制减少相反方向持仓者仓位的风险兜底机制。</p>',
      '<p>当常规清算及其他风险承担机制达到规定条件时，系统可能通过ADL减少未处置敞口。</p>',
      '<p>不同平台的触发条件和减仓价格不同，并非必须等保险基金完全归零。</p>',
    ].join(''),
  },
  {
    id: 'perps-049',
    question: '为什么盈利用户也可能被ADL？',
    answer: [
      '<p>因为ADL管理的是整体清算体系风险，而不是该用户自身的保证金不足。</p>',
      '<p>即使用户拥有盈利仓位及充足权益，也可能根据平台规定的ADL优先级被减仓。</p>',
      '<p>交易所应监控潜在ADL规模、受影响账户、执行结果及账务一致性。</p>',
    ].join(''),
  },
  {
    id: 'perps-050',
    question: '什么是 Liquidation Waterfall？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>步骤</th><th>角色</th><th>内容</th></tr></thead><tbody><tr><td>01</td><td>Customer Collateral</td><td>用户抵押品承担交易损失</td></tr><tr><td>02</td><td>Liquidation</td><td>减少或关闭风险仓位</td></tr><tr><td>03</td><td>Market / Liquidity Support</td><td>通过市场或约定流动性处置仓位</td></tr><tr><td>04</td><td>Insurance Fund</td><td>承担符合规则的未覆盖损失</td></tr><tr><td>05</td><td>ADL / Other Backstop</td><td>进一步降低或处置清算风险</td></tr></tbody></table>',
      '<p>通用风险处置瀑布，实际顺序及并行触发条件因交易所而异。</p>',
      '<p>必须在产品上线前明确极端损失承担方式，而不是事故发生后临时决定。</p>',
    ].join(''),
  },
  {
    id: 'perps-051',
    question: '永续合约交易所面临哪些主要风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险</th><th>典型场景</th></tr></thead><tbody><tr><td>Market Risk</td><td>极端价格波动</td></tr><tr><td>Liquidity Risk</td><td>强平无法成交</td></tr><tr><td>Credit Risk</td><td>亏损方无法承担损失</td></tr><tr><td>Counterparty Risk</td><td>做市商或托管方违约</td></tr><tr><td>Collateral Risk</td><td>保证金资产贬值</td></tr><tr><td>Pricing Risk</td><td>Index或Mark异常</td></tr><tr><td>Model Risk</td><td>保证金公式错误</td></tr><tr><td>Settlement Risk</td><td>账务不一致</td></tr><tr><td>Operational Risk</td><td>人员操作错误</td></tr><tr><td>Technology Risk</td><td>撮合及数据库故障</td></tr><tr><td>Concentration Risk</td><td>单一客户或做市商依赖</td></tr><tr><td>Market Abuse</td><td>市场操纵</td></tr><tr><td>Regulatory Risk</td><td>业务超出许可范围</td></tr></tbody></table>',
    ].join(''),
  },
  {
    id: 'perps-052',
    question: '什么是 NOP（Net Open Position）和 Gross Exposure？',
    answer: [
      '<p>假设某做市商拥有10M USD多仓和7M USD空仓。</p>',
      '<p>NOP = 10M − 7M = 3M USD净多头。</p>',
      '<p>Gross Exposure = 10M + 7M = 17M USD。</p>',
      '<p>不同标的之间不能简单按照美元名义金额抵消，需要考虑Delta及风险相关性。</p>',
    ].join(''),
  },
  {
    id: 'perps-053',
    question: '为什么整个交易所的净持仓为零，仍可能产生损失？',
    answer: [
      '<p>因为多空仓位数量平衡，不代表亏损方一定有足够资金支付盈利方。</p>',
      '<p>如果市场跳空导致亏损超过用户抵押品，且无法及时强平，清算体系可能产生未覆盖损失。</p>',
      '<p>因此必须监控Negative Equity、Uncovered Loss及Liquidation Capacity。</p>',
    ].join(''),
  },
  {
    id: 'perps-054',
    question: '什么是 Position Concentration Risk？',
    answer: [
      '<p>模拟单方向持仓分布，前三大账户占70%。</p>',
      '<p>即使整体OI较小，单个大型账户清算也可能消耗大部分市场流动性。</p>',
      '<p>应监控Top 1、Top 5、Top 10 Position Share，以及关联账户的合计敞口。</p>',
    ].join(''),
  },
  {
    id: 'perps-055',
    question: 'Position Limit、OI Limit和Order Limit有什么区别？',
    answer: [
      '<p>Position Limit控制单账户仓位；Group Position Limit控制关联账户；OI Limit控制商品整体未平仓规模；Order Limit控制单笔或未成交订单规模；Leverage Limit控制保证金杠杆。</p>',
      '<p>交易所需要同时建立Account Level和Symbol Level风险限额。</p>',
    ].join(''),
  },
  {
    id: 'perps-056',
    question: '如何通过订单簿深度评估强平执行能力？',
    answer: [
      '<p>强平流动性模拟器（教学模型）：模拟多仓强平时消耗BTC买盘。</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>待清算仓位</td><td>5 BTC</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>Bid Price</th><th>Depth</th><th>Fill</th></tr></thead><tbody><tr><td>$100,000</td><td>1 BTC</td><td>1 BTC</td></tr><tr><td>$99,980</td><td>2 BTC</td><td>2 BTC</td></tr><tr><td>$99,950</td><td>3 BTC</td><td>2 BTC</td></tr><tr><td>$99,800</td><td>4 BTC</td><td>0 BTC</td></tr><tr><td>$99,500</td><td>5 BTC</td><td>0 BTC</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>结果项</th><th>数值</th></tr></thead><tbody><tr><td>成交均价</td><td>$99972.00</td></tr><tr><td>预计滑点</td><td>2.80 bps</td></tr><tr><td>可成交数量</td><td>5 BTC</td></tr><tr><td>未完成清算</td><td>0 BTC</td></tr></tbody></table>',
      '<p>静态订单簿模拟，实际市场还存在撤单、补充报价及价格保护。</p>',
      '<p>压力测试不能假设当前全部挂单在极端行情中仍然有效。</p>',
    ].join(''),
  },
  {
    id: 'perps-057',
    question: '什么是 Liquidation Cascade（连环强平）？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\nA[市场价格剧烈变化] --&gt; B[大量仓位达到强平条件]\nB --&gt; C[清算订单增加]\nC --&gt; D[订单簿深度下降]\nD --&gt; E[滑点及未覆盖损失增加]\nE --&gt; F[市场及抵押品风险进一步恶化]\nF --&gt; B\nE --&gt; G[保险基金消耗及ADL风险]</code></pre>',
      '<p>如果Mark主要由独立外部指数决定，本地成交价格下跌不一定直接引发更多强平。</p>',
      '<p>仍需要监控外部市场同步变化、抵押品价值及基差变化造成的风险传导。</p>',
    ].join(''),
  },
  {
    id: 'perps-058',
    question: '如何监控做市商账户？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>风险含义</th></tr></thead><tbody><tr><td>Account Equity</td><td>做市资金充足性</td></tr><tr><td>Available Margin</td><td>可继续报价及交易额度</td></tr><tr><td>Margin Ratio</td><td>接近强平风险</td></tr><tr><td>NOP</td><td>方向敞口</td></tr><tr><td>Inventory</td><td>库存风险</td></tr><tr><td>Hedging Gap</td><td>对冲缺口</td></tr><tr><td>Quote Uptime</td><td>报价在线率</td></tr><tr><td>Depth Contribution</td><td>流动性贡献</td></tr><tr><td>Reject Rate</td><td>订单执行异常</td></tr><tr><td>Realized / Unrealized PNL</td><td>做市损失</td></tr><tr><td>Concentration</td><td>对单一做市商依赖</td></tr></tbody></table>',
      '<p>对于小型交易所，核心做市商账户被强平或停止报价，可能直接演变成全市场流动性事件。</p>',
    ].join(''),
  },
  {
    id: 'perps-059',
    question: '什么是 Collateral Haircut 和 Stablecoin Depeg Risk？',
    answer: [
      '<p>Haircut是对抵押品价值进行风险折扣。</p>',
      '<p>例如100,000 USD资产，Haircut为5%，有效抵押品价值为95,000 USD。</p>',
      '<p>稳定币脱锚风险模拟</p>',
      '<p>假设10M USDT对应10M USD固定兑付义务。</p>',
      '<p>USDT价格</p>',
      '<p>$0.970</p>',
      '<p>资产价值</p>',
      '<p>$9,700,000</p>',
      '<p>资产负债缺口</p>',
      '<p>$300,000</p>',
      '<p>实际损失承担取决于兑换安排、客户合同及对冲机制。</p>',
    ].join(''),
  },
  {
    id: 'perps-060',
    question: '交易所如何进行 Stress Testing？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>压力情景</th><th>输出结果</th></tr></thead><tbody><tr><td>标的下跌10%或30%</td><td>强平数量及风险损失</td></tr><tr><td>市场深度减少90%</td><td>清算滑点及积压</td></tr><tr><td>核心做市商离线</td><td>剩余流动性</td></tr><tr><td>稳定币脱锚</td><td>资产负债缺口</td></tr><tr><td>Index全部失效</td><td>风险保护能力</td></tr><tr><td>黄金市场跳空</td><td>强平及保险基金损失</td></tr><tr><td>DB Failover</td><td>订单及账务完整性</td></tr><tr><td>多重风险同时发生</td><td>综合风险传导</td></tr></tbody></table>',
      '<p>压力测试最终应输出Projected Liquidation、Uncovered Loss、Fund Coverage及ADL Exposure。</p>',
    ].join(''),
  },
  {
    id: 'perps-061',
    question: '什么是 Cash-and-Carry Arbitrage？',
    answer: [
      '<p>通过现货和衍生品的组合降低方向风险，并获取基差或持仓收益。</p>',
      '<p>例如BTC现货多仓与BTC永续空仓可以抵消部分价格方向风险。</p>',
      '<p>主要风险包括Funding变化、基差扩大、交易成本、托管风险、资金占用及独立账户强平风险。</p>',
      '<p>正常对冲不应被直接视为违规交易。</p>',
    ].join(''),
  },
  {
    id: 'perps-062',
    question: '什么是 Funding Rate Arbitrage？',
    answer: [
      '<p>利用不同市场或持仓方向的资金费率差异构建对冲组合。</p>',
      '<p>理论收益来自Funding差异，但可能被手续费、滑点、融资成本及基差变化抵消。</p>',
      '<p>交易所主要需要关注Funding计算正确性、仓位集中度和结算风险，而不是单纯限制正常盈利用户。</p>',
    ].join(''),
  },
  {
    id: 'perps-063',
    question: '什么是 Cross-exchange Arbitrage？',
    answer: [
      '<p>不同交易所之间的同类合约可能存在价格差异。</p>',
      '<p>例如A交易所BTC报价100,000，B交易所100,150，理论价差15bps。</p>',
      '<p>真实经济收益还取决于双边成交成本及风险。</p>',
      '<p>正常跨市场套利有助于价格发现及收敛。</p>',
    ].join(''),
  },
  {
    id: 'perps-064',
    question: '什么是 Latency Arbitrage 和 Stale Quote Risk？',
    answer: [
      '<p>Latency Arbitrage与不同交易系统的信息处理速度差异有关。</p>',
      '<p>Stale Quote Risk是报价已经无法合理反映当前市场价格。</p>',
      '<p>交易所应监控Quote Age、Feed Latency、Cross-market Deviation、Execution Markout及Timestamp Consistency。</p>',
      '<p>主要防御方向是改善行情时效性、订单处理速度及价格保护。</p>',
    ].join(''),
  },
  {
    id: 'perps-065',
    question: '什么是 Index Manipulation Risk？',
    answer: [
      '<p>指数价格受到异常数据、低流动性来源或市场操纵影响。</p>',
      '<p>如果Index受到污染，可能进一步影响Mark、PNL、Margin及Liquidation。</p>',
      '<p>主要控制包括独立多来源验证、价格异常过滤、流动性评估、最低有效来源要求及指数配置审计。</p>',
    ].join(''),
  },
  {
    id: 'perps-066',
    question: '什么是 Spoofing、Layering 和 Wash Trading？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>行为</th><th>含义</th><th>监察重点</th></tr></thead><tbody><tr><td>Spoofing</td><td>通过缺少真实成交意图的订单误导市场</td><td>订单生命周期</td></tr><tr><td>Layering</td><td>多价位误导性挂单</td><td>订单分布及撤单行为</td></tr><tr><td>Wash Trading</td><td>缺乏真实经济风险转移的成交活动</td><td>账户关系及交易对手</td></tr><tr><td>Artificial Volume</td><td>人为制造虚假交易活跃度</td><td>真实经济活动</td></tr><tr><td>Market Manipulation</td><td>不当影响市场价格或信号</td><td>市场影响及行为证据</td></tr></tbody></table>',
      '<p>高撤单率本身不代表操纵，因为正常做市商也需要频繁更新报价。</p>',
    ].join(''),
  },
  {
    id: 'perps-067',
    question: '什么是 Liquidation Manipulation Risk？',
    answer: [
      '<p>异常市场行为可能影响参考价格及其他用户的清算结果。</p>',
      '<p>交易所应验证异常价格与外部市场的一致性、指数质量、强平计算及账户关联。</p>',
      '<p>防御重点是独立Mark Price、可靠价格保护、市场监察及完整强平证据。</p>',
    ].join(''),
  },
  {
    id: 'perps-068',
    question: '永续合约系统有哪些常见业务逻辑漏洞？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险暴露</th><th>防御措施</th></tr></thead><tbody><tr><td>保证金重复使用</td><td>原子性资金预留</td></tr><tr><td>重复成交处理</td><td>幂等及Trade ID校验</td></tr><tr><td>账本重复入账</td><td>唯一Ledger Event</td></tr><tr><td>精度计算错误</td><td>Decimal及统一舍入规则</td></tr><tr><td>合约单位错误</td><td>Multiplier验证</td></tr><tr><td>Reduce-only失效</td><td>持仓风险校验</td></tr><tr><td>Funding计算错误</td><td>独立快照及对账</td></tr><tr><td>可提余额计算错误</td><td>提现前风险重算</td></tr><tr><td>权限控制缺失</td><td>RBAC及审批</td></tr><tr><td>Failover状态不一致</td><td>主节点仲裁及事件恢复</td></tr></tbody></table>',
      '<p>这些风险应通过获准测试环境的并发测试、边界测试及安全验证处理。</p>',
    ].join(''),
  },
  {
    id: 'perps-069',
    question: '什么是 Multi-account Abuse、Self-trade 和关联账户风险？',
    answer: [
      '<p>多个账户可能由同一主体控制，也可能存在合法经济关系。</p>',
      '<p>如果交易所只监控单账户，就可能低估整体仓位集中度或无法识别异常交易关系。</p>',
      '<p>可在合法授权范围内分析KYC关系、资金流、设备及交易行为，并通过Self-trade Prevention管理不希望发生的自成交。</p>',
      '<p>不能仅凭共同IP或设备就确认违规。</p>',
    ].join(''),
  },
  {
    id: 'perps-070',
    question: '如何区分正常套利与异常交易？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>判断维度</th><th>正常套利</th><th>需要调查的行为</th></tr></thead><tbody><tr><td>经济目的</td><td>对冲、价格收敛</td><td>缺少合理解释</td></tr><tr><td>成交性质</td><td>真实风险转移</td><td>可能存在虚假成交</td></tr><tr><td>市场影响</td><td>正常价格发现</td><td>可能人为扭曲价格</td></tr><tr><td>系统使用</td><td>遵循交易规则</td><td>可能滥用系统缺陷</td></tr><tr><td>盈利来源</td><td>市场价格及费用差异</td><td>可能来自错误账务</td></tr><tr><td>账户关系</td><td>合法交易安排</td><td>可能存在可疑协同</td></tr></tbody></table>',
      '<p>用户盈利不是违规证据。 最终判断必须依据交易记录、客户条款、市场影响及适用法律。</p>',
    ].join(''),
  },
  {
    id: 'perps-071',
    question: 'Account、Wallet和Deposit应该监控什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>核心指标</th><th>风险</th></tr></thead><tbody><tr><td>Deposit Delay</td><td>充值延迟</td></tr><tr><td>Duplicate Deposit</td><td>重复入账</td></tr><tr><td>Missing Deposit</td><td>充值漏记</td></tr><tr><td>Transfer Failure</td><td>内部划转失败</td></tr><tr><td>Wallet-Ledger Mismatch</td><td>资产账本差异</td></tr><tr><td>Negative Available Balance</td><td>可用余额异常</td></tr><tr><td>Withdrawal Failure</td><td>提现失败</td></tr><tr><td>Withdrawal Backlog</td><td>提现积压</td></tr><tr><td>Unauthorized Balance Change</td><td>未授权资金变更</td></tr></tbody></table>',
      '<p>资金类指标应采用确定性计算，并保留完整账务事件证据。</p>',
    ].join(''),
  },
  {
    id: 'perps-072',
    question: 'OMS和Pre-trade Risk应该监控什么？',
    answer: [
      '<p>核心指标包括Order Request Rate、Order Reject Rate、Order Latency、Margin Reservation Failure、Position Limit Breach、Leverage Breach、Reduce-only Violation及Duplicate Order ID。</p>',
      '<p>Reject Rate需要按正常业务拒单、参数错误、系统故障及限流原因分类。</p>',
    ].join(''),
  },
  {
    id: 'perps-073',
    question: 'Matching Engine应该监控什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>风险</th></tr></thead><tbody><tr><td>Matching TPS</td><td>撮合容量</td></tr><tr><td>Matching P99 Latency</td><td>尾部延迟</td></tr><tr><td>Queue Backlog</td><td>订单积压</td></tr><tr><td>Duplicate Trade ID</td><td>重复成交</td></tr><tr><td>Trade Sequence Gap</td><td>成交缺失</td></tr><tr><td>Order State Mismatch</td><td>订单状态不一致</td></tr><tr><td>Cancel Delay</td><td>撤单延迟</td></tr><tr><td>Engine Heartbeat</td><td>服务存活</td></tr><tr><td>Order Book Crossed</td><td>异常买卖盘交叉</td></tr></tbody></table>',
      '<p>Heartbeat正常不代表撮合业务正常，需要同时验证实际业务输出。</p>',
    ].join(''),
  },
  {
    id: 'perps-074',
    question: 'Order Book应该监控什么？',
    answer: [
      '<p><code>Spread_bps=(Ask-Bid)/(Mid)×10000Imbalance=(BidDepth-AskDepth)/(BidDepth+AskDepth)</code></p>',
      '<p>除此之外，还需要监控双边深度、指定BPS范围内深度、预估滑点、单边报价缺失、长时间无成交、报价频率及做市商贡献。</p>',
      '<p>Spread很窄并不意味着市场能够承受大型订单。</p>',
    ].join(''),
  },
  {
    id: 'perps-075',
    question: 'Index和Mark Price应该监控什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>风险</th></tr></thead><tbody><tr><td>Source Staleness</td><td>报价过期</td></tr><tr><td>Source Deviation</td><td>来源偏离</td></tr><tr><td>Valid Source Count</td><td>有效来源不足</td></tr><tr><td>Index Calculation Error</td><td>指数计算失败</td></tr><tr><td>Fallback Status</td><td>备用源切换</td></tr><tr><td>Recovery Failure</td><td>恢复失败</td></tr><tr><td>Mark-Index Deviation</td><td>标记价格偏离</td></tr><tr><td>Last-Mark Deviation</td><td>本地价格异常</td></tr><tr><td>FX Conversion Failure</td><td>汇率换算失败</td></tr><tr><td>Price Update Latency</td><td>价格更新延迟</td></tr></tbody></table>',
      '<p>监控系统应尽可能独立于被监控的定价组件，避免共同故障。</p>',
    ].join(''),
  },
  {
    id: 'perps-076',
    question: 'Position和Margin Engine应该监控什么？',
    answer: [
      '<p>核心指标包括OI、OI Growth、Position Concentration、Effective Leverage、Near-liquidation Exposure、Negative Equity、Margin Calculation Mismatch、Position Tier Mismatch及Position Update Delay。</p>',
      '<p>Long-short Account Ratio与Long-short Position Ratio是不同概念，不能混用。</p>',
    ].join(''),
  },
  {
    id: 'perps-077',
    question: 'Liquidation Engine应该监控什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>含义</th></tr></thead><tbody><tr><td>Liquidation Trigger Count</td><td>强平触发数量</td></tr><tr><td>Trigger-to-order Latency</td><td>触发至下单延迟</td></tr><tr><td>Order-to-fill Latency</td><td>清算成交延迟</td></tr><tr><td>Liquidation Backlog</td><td>未处置仓位</td></tr><tr><td>Failed Liquidation</td><td>强平失败</td></tr><tr><td>Partial Liquidation Success</td><td>部分强平恢复率</td></tr><tr><td>Liquidation Slippage</td><td>强平执行质量</td></tr><tr><td>Residual Position</td><td>非预期剩余仓位</td></tr><tr><td>Settlement Delay</td><td>强平结算延迟</td></tr></tbody></table>',
      '<p>最重要的监控之一是已经满足强平条件，却没有生成清算事件的账户。</p>',
    ].join(''),
  },
  {
    id: 'perps-078',
    question: 'Insurance Fund和ADL应该监控什么？',
    answer: [
      '<p>保险基金余额、资产构成、每日消耗、历史回撤、压力损失覆盖倍数、未覆盖损失、基金账务差异、ADL排队规模、ADL触发金额及受影响账户。</p>',
      '<p>建议同时从Absolute Balance、Relative Coverage和Liquidity三个维度评估基金风险。</p>',
    ].join(''),
  },
  {
    id: 'perps-079',
    question: 'Clearing、Ledger及Finance应该如何对账？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>对账关系</th><th>验证内容</th></tr></thead><tbody><tr><td>Order vs Trade</td><td>累计成交</td></tr><tr><td>Trade vs Position</td><td>仓位变化</td></tr><tr><td>Trade vs PNL</td><td>已实现盈亏</td></tr><tr><td>Funding vs Ledger</td><td>资金费用</td></tr><tr><td>Liquidation vs Ledger</td><td>强平账务</td></tr><tr><td>Insurance vs Ledger</td><td>基金变动</td></tr><tr><td>ADL vs Position</td><td>减仓结果</td></tr><tr><td>Ledger vs Wallet</td><td>托管资产</td></tr><tr><td>Ledger vs Finance</td><td>财务账务</td></tr><tr><td>Long vs Short</td><td>匹配仓位平衡</td></tr></tbody></table>',
      '<p>需要考虑在途交易及数据时间点差异，避免将正常异步延迟误判为资产缺口。</p>',
    ].join(''),
  },
  {
    id: 'perps-080',
    question: '管理层应该看到怎样的风险Dashboard？',
    answer: [
      '<p>Perpetual Risk Command Center（教学模拟数据）：</p>',
      '<table class="notebook-table"><thead><tr><th>KPI</th><th>数值</th><th>说明</th></tr></thead><tbody><tr><td>Total OI</td><td>$42.8M</td><td>+8.2% / 24h</td></tr><tr><td>Insurance Fund</td><td>$5.2M</td><td>Stress coverage 2.4x</td></tr><tr><td>Near-liquidation</td><td>$3.6M</td><td>潜在强平敞口</td></tr><tr><td>Uncovered Loss</td><td>$0</td><td>未覆盖损失</td></tr></tbody></table>',
      '<p>商品风险状态：</p>',
      '<table class="notebook-table"><thead><tr><th>Symbol</th><th>OI</th><th>Spread</th><th>Risk</th></tr></thead><tbody><tr><td>BTCUSD</td><td>$20.2M</td><td>2bps</td><td>Normal</td></tr><tr><td>ETHUSD</td><td>$12.1M</td><td>4bps</td><td>Normal</td></tr><tr><td>XAUUSD</td><td>$8.5M</td><td>18bps</td><td>Warning</td></tr><tr><td>SOLUSD</td><td>$2M</td><td>35bps</td><td>High</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>系统组件</th><th>状态</th></tr></thead><tbody><tr><td>Index Sources</td><td>4 / 4 Healthy</td></tr><tr><td>Matching Engine</td><td>P99 1.8ms</td></tr><tr><td>Liquidation Engine</td><td>2 Pending</td></tr><tr><td>Ledger Reconciliation</td><td>No Break</td></tr><tr><td>Market Maker</td><td>1 Disconnected</td></tr></tbody></table>',
      '<p>管理层看整体风险，BU Owner看商品及账户下钻，24/7 Ops看具体告警、证据、SOP和升级路径。</p>',
    ].join(''),
  },
  {
    id: 'perps-081',
    question: 'Static Threshold和Dynamic Threshold有什么区别？',
    answer: [
      '<p>静态阈值固定，动态阈值可以根据历史数据及当前市场环境变化。</p>',
      '<p>Position Limit、最大杠杆等硬性风险限制应使用明确规则。</p>',
      '<p>Spread、报价频率、成交量及行为异常适合使用动态统计阈值。</p>',
      '<p>不能让动态模型擅自放宽强制性安全限制。</p>',
    ].join(''),
  },
  {
    id: 'perps-082',
    question: '如何使用 EWMA、MAD 和 Z-score优化监控？',
    answer: [
      '<p><code>Z=(x-μ)/σ</code></p>',
      '<p><code>MAD-Z=0.6745(x-Median)/MAD</code></p>',
      '<p><code>EMA_t=α·x_t+(1-α)·EMA_{t-1}</code></p>',
      '<p>模拟动态阈值随市况变化，帮助减少误报及识别低波动时期的异常。</p>',
      '<p>动态基线需要防止异常数据污染，并处理标准差或MAD为零的情况。</p>',
    ].join(''),
  },
  {
    id: 'perps-083',
    question: '什么是 N-of-M、Hysteresis、Cooldown及TTL？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>方法</th><th>用途</th></tr></thead><tbody><tr><td>N-of-M</td><td>最近M次检查中至少N次异常</td></tr><tr><td>Persistence Window</td><td>异常持续一定时间才触发</td></tr><tr><td>Hysteresis</td><td>设置不同触发及恢复阈值</td></tr><tr><td>Cooldown</td><td>限制重复告警频率</td></tr><tr><td>TTL</td><td>控制关联事件状态有效期</td></tr><tr><td>Deduplication</td><td>合并重复事件</td></tr></tbody></table>',
      '<p>重大资产安全事件不应该因为普通降噪规则而被延迟或屏蔽。</p>',
    ].join(''),
  },
  {
    id: 'perps-084',
    question: '如何进行L1及L2告警聚合？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\nA["L1: Index Source Failure"] --&gt; E[关联时间窗口]\nB["L1: Valid Source Count Low"] --&gt; E\nC["L1: Mark Update Delay"] --&gt; E\nD["L1: Price Deviation"] --&gt; E\nE --&gt; F[根据Symbol及系统拓扑关联]\nF --&gt; G["L2: Pricing Incident"]\nG --&gt; H[证据及SOP]</code></pre>',
      '<p>已知的指标关联可以使用确定性规则、主键、时间窗口及系统拓扑实现。</p>',
      '<p>高严重度L1应立即通知，不必等待L2聚合完成。</p>',
    ].join(''),
  },
  {
    id: 'perps-085',
    question: '如何设计 Dynamic Severity？',
    answer: [
      '<p><code>Severity=w_1·I+w_2·E+w_3·D+w_4·C</code></p>',
      '<p>I代表业务影响，E代表风险敞口，D代表持续时间，C代表系统重要性。</p>',
      '<p>例如贡献1%市场深度的做市商离线，与贡献80%深度的做市商离线，不应具有相同严重度。</p>',
      '<p>重大账务、资产及强平错误需要设置强制升级条件。</p>',
    ].join(''),
  },
  {
    id: 'perps-086',
    question: '如何衡量告警误报率及漏报率？',
    answer: [
      '<p>监控有效性评估器（教学模型）：假设1,000个历史样本，其中100个是真实风险事件。</p>',
      '<table class="notebook-table"><thead><tr><th>指标</th><th>数值</th></tr></thead><tbody><tr><td>正确识别风险数量</td><td>90</td></tr><tr><td>误报数量</td><td>60</td></tr><tr><td>Precision</td><td>60.0%</td></tr><tr><td>Recall</td><td>90.0%</td></tr><tr><td>False Positive Rate</td><td>6.7%</td></tr><tr><td>漏报数量</td><td>10</td></tr></tbody></table>',
      '<p>不能仅以告警数量下降证明监控优化成功，还必须验证真实风险识别能力。</p>',
    ].join(''),
  },
  {
    id: 'perps-087',
    question: '如何使用 Machine Learning发现未知风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>方法</th><th>检测目标</th></tr></thead><tbody><tr><td>MAD-Z</td><td>单指标异常</td></tr><tr><td>EWMA</td><td>动态偏离</td></tr><tr><td>CUSUM</td><td>持续小幅变化</td></tr><tr><td>Change-point Detection</td><td>市场结构变化</td></tr><tr><td>Isolation Forest</td><td>多维异常</td></tr><tr><td>PCA Residual</td><td>指标关系异常</td></tr><tr><td>Clustering</td><td>异常账户群体</td></tr><tr><td>Autoencoder</td><td>复杂行为偏离</td></tr></tbody></table>',
      '<p>通过统计及ML生成候选异常，再结合业务知识、历史回测和人工审核，将真正有价值的风险固化为生产指标。</p>',
    ].join(''),
  },
  {
    id: 'perps-088',
    question: '什么是中间态监控？永续合约应该监控哪些节点？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>步骤</th><th>角色</th><th>内容</th></tr></thead><tbody><tr><td>1</td><td>Mark Price Service</td><td>价格更新及事件发送</td></tr><tr><td>2</td><td>Margin Engine</td><td>权益和保证金重算</td></tr><tr><td>3</td><td>Liquidation Trigger</td><td>触发事件及风险快照</td></tr><tr><td>4</td><td>Liquidation Queue</td><td>任务积压及等待时间</td></tr><tr><td>5</td><td>OMS</td><td>清算订单生成</td></tr><tr><td>6</td><td>Matching Engine</td><td>成交及剩余订单</td></tr><tr><td>7</td><td>Position Service</td><td>持仓更新</td></tr><tr><td>8</td><td>Ledger</td><td>PNL及费用入账</td></tr><tr><td>9</td><td>Insurance / ADL</td><td>未覆盖损失及兜底</td></tr><tr><td>10</td><td>Finance / Admin</td><td>最终账务及后台展示</td></tr></tbody></table>',
      '<p>每个节点采集输入输出时间、Trace ID、Event ID、Processing Status及Error Code，从而定位异常发生的具体节点。</p>',
    ].join(''),
  },
  {
    id: 'perps-089',
    question: 'AI、MCP、SQL和Rule Engine应该如何分工？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>场景</th><th>推荐技术</th></tr></thead><tbody><tr><td>保证金及PNL</td><td>确定性计算</td></tr><tr><td>强平触发</td><td>Risk Engine</td></tr><tr><td>Index及Mark</td><td>确定性程序</td></tr><tr><td>L1监控</td><td>SQL、实时规则</td></tr><tr><td>已知L2关联</td><td>规则及拓扑</td></tr><tr><td>固定排查路径</td><td>SQL/API</td></tr><tr><td>动态阈值</td><td>统计模型</td></tr><tr><td>未知风险发现</td><td>ML</td></tr><tr><td>跨Agent工具复用</td><td>MCP</td></tr><tr><td>风险解释</td><td>LLM + RAG</td></tr><tr><td>SOP问答</td><td>KB + RAG</td></tr><tr><td>生产高风险操作</td><td>人工审批及确定性服务</td></tr></tbody></table>',
      '<p>MCP是连接协议，不等于AI，也不会自动提高数据库查询速度。</p>',
    ].join(''),
  },
  {
    id: 'perps-090',
    question: '如何防止AI监控影响生产交易性能？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\nsubgraph CORE["Core Trading Critical Path"]\nA["Pre-trade Risk"] --&gt; B[Matching]\nB --&gt; C["Position &amp; Ledger"]\nend\nCORE --&gt; D["Async Event Stream"]\nD --&gt; E["Independent Risk Data Store"]\nE --&gt; F["Rules &amp; ML"]\nF --&gt; G["Optional LLM Analysis"]\nG --&gt; H["Human Review"]\nH --&gt; I["Approved Risk Indicators"]</code></pre>',
      '<p>应通过异步数据流、计算资源隔离、只读副本、查询限制、模型超时及Fallback实现解耦。</p>',
      '<p>即使AI服务不可用，也不能影响正常撮合、保证金计算和强平。</p>',
    ].join(''),
  },
  {
    id: 'perps-091',
    question: '如果核心Market Maker突然停止报价，怎么办？',
    answer: [
      '<p>首先验证做市商连接、账户权益及订单状态，再评估剩余市场深度、预计滑点和清算能力。</p>',
      '<p>根据预先批准的保护规则决定是否限制新增风险，并通知做市商、Risk和Technology负责人。</p>',
      '<p>恢复时必须检查真实双边报价、深度、价差及稳定性，而不是仅检查Heartbeat。</p>',
    ].join(''),
  },
  {
    id: 'perps-092',
    question: '如果全部Index Sources失效，怎么办？',
    answer: [
      '<p>启动Index Failure SOP，确认外部市场及数据传输状态，进入预定义保护模式，控制新增风险，并按既定规则处理存量仓位。</p>',
      '<p>不能无限期使用旧价格，也不能未经验证就继续正常强平。</p>',
      '<p>恢复前必须检查报价时效性、多来源一致性及风险计算正确性。</p>',
    ].join(''),
  },
  {
    id: 'perps-093',
    question: '如何设计 Index Recovery Mechanism？',
    answer: [
      '<p>恢复条件应该同时覆盖Connectivity、Freshness、Continuity、Deviation、Observation Window、Sequence及Quorum。</p>',
      '<p>推荐使用平滑价差及稳定观察窗口判断普通噪音，同时保留严重偏离的硬性否决条件。</p>',
      '<p>仅使用平均价差可能掩盖短暂但严重的错误报价；单次轻微波动即否决恢复则可能造成不必要的长期停用。</p>',
    ].join(''),
  },
  {
    id: 'perps-094',
    question: '如果Liquidation Engine故障，怎么办？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>故障位置</th><th>风险</th></tr></thead><tbody><tr><td>Margin Calculation</td><td>风险计算错误</td></tr><tr><td>Trigger Engine</td><td>未触发强平</td></tr><tr><td>Queue</td><td>清算积压</td></tr><tr><td>OMS</td><td>未生成清算订单</td></tr><tr><td>Matching</td><td>无法成交</td></tr><tr><td>Position Service</td><td>仓位未更新</td></tr><tr><td>Ledger</td><td>清算未结算</td></tr></tbody></table>',
      '<p>需要评估未清算敞口、潜在负权益和保险基金覆盖能力，并启动获批风险保护措施。</p>',
      '<p>恢复后重点验证有无重复强平、漏强平及错误账务。</p>',
    ].join(''),
  },
  {
    id: 'perps-095',
    question: 'DB Failover对永续合约交易所有什么风险？',
    answer: [
      '<p>主要风险包括订单状态丢失、重复处理事件、成交缺失、持仓不一致、余额异常、强平重复执行以及双主节点冲突。</p>',
      '<p>监控指标包括Replication Lag、Failover Duration、Leader Status、Event Sequence Gap、Data Recovery及账务对账结果。</p>',
      '<p>数据库恢复连接不代表交易系统已经恢复正确状态。</p>',
    ].join(''),
  },
  {
    id: 'perps-096',
    question: '如果发生错误强平，应该如何处理？',
    answer: [
      '<p>启动重大事件SOP，首先阻止影响继续扩大，保存Mark、Index、订单、持仓、配置及系统日志。</p>',
      '<p>随后独立重新计算强平条件，确认受影响账户及损失，由Legal、Risk、Finance和Technology共同制定获批补救方案。</p>',
      '<p>最终完成客户通知、财务处理及RCA，不能直接修改余额掩盖事故。</p>',
    ].join(''),
  },
  {
    id: 'perps-097',
    question: '强平演练为什么需要Finance、Admin和Customer Service参与？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>团队</th><th>验证职责</th></tr></thead><tbody><tr><td>Risk</td><td>强平触发及风险处置</td></tr><tr><td>Pricing</td><td>Mark和Index准确性</td></tr><tr><td>Trading</td><td>清算订单及成交</td></tr><tr><td>Technology</td><td>系统全链路状态</td></tr><tr><td>Admin</td><td>后管账户及持仓状态</td></tr><tr><td>Finance</td><td>PNL、费用、保险基金及账务</td></tr><tr><td>Customer Service</td><td>客户通知及争议</td></tr><tr><td>Compliance</td><td>适用监管义务</td></tr></tbody></table>',
      '<p>强平不仅是仓位关闭，也是资金结算及客户权益变化事件。</p>',
    ].join(''),
  },
  {
    id: 'perps-098',
    question: '永续合约上线前必须完成哪些UAT？',
    answer: [
      '<p>Perpetual Futures UAT 检查清单（教学模型，共20项）：</p>',
      '<table class="notebook-table"><thead><tr><th>序号</th><th>UAT项目</th></tr></thead><tbody><tr><td>1</td><td>正常开仓、撤单及部分成交</td></tr><tr><td>2</td><td>不同Order Type及Reduce-only</td></tr><tr><td>3</td><td>IM/MM及风险阶梯计算</td></tr><tr><td>4</td><td>逐仓和全仓风险传染</td></tr><tr><td>5</td><td>并发订单及保证金预留</td></tr><tr><td>6</td><td>Index异常及Fallback</td></tr><tr><td>7</td><td>Mark Price及恢复机制</td></tr><tr><td>8</td><td>Funding计算及账务对账</td></tr><tr><td>9</td><td>多仓及空仓强平</td></tr><tr><td>10</td><td>部分强平及全部强平</td></tr><tr><td>11</td><td>清算积压及流动性不足</td></tr><tr><td>12</td><td>Insurance Fund及ADL</td></tr><tr><td>13</td><td>充值提现及Ledger对账</td></tr><tr><td>14</td><td>做市商账户异常及停止报价</td></tr><tr><td>15</td><td>稳定币脱锚及市场跳空</td></tr><tr><td>16</td><td>DB Failover及事件恢复</td></tr><tr><td>17</td><td>极端行情及系统压力测试</td></tr><tr><td>18</td><td>权限、审批及审计记录</td></tr><tr><td>19</td><td>SOP演练及跨部门升级</td></tr><tr><td>20</td><td>错误强平及补救机制</td></tr></tbody></table>',
      '<p>通用上线检查清单，不替代正式验收及测试证据。</p>',
    ].join(''),
  },
  {
    id: 'perps-099',
    question: '如何从零建设一家永续合约交易所的风控体系？',
    answer: [
      '<p>可以分成三个递进阶段。</p>',
      '<p>Phase 1 — Foundation：基础确定性风险控制</p>',
      '<table class="notebook-table"><thead><tr><th>模块</th><th>说明</th></tr></thead><tbody><tr><td>Index / Mark</td><td>价格参考与风险估值</td></tr><tr><td>Margin Engine</td><td>保证金与权益计算</td></tr><tr><td>Order Protection</td><td>订单与价格保护</td></tr><tr><td>Position Limit</td><td>仓位与限额控制</td></tr><tr><td>Liquidation</td><td>强平触发与执行</td></tr><tr><td>Insurance / ADL</td><td>未覆盖损失兜底</td></tr><tr><td>Funding</td><td>资金费率结算</td></tr><tr><td>Ledger Reconciliation</td><td>账务对账</td></tr><tr><td>MM Monitoring</td><td>做市商监控</td></tr><tr><td>System Failover</td><td>系统故障切换</td></tr><tr><td>L1 Monitoring + SOP + Escalation</td><td>一线监控与升级</td></tr></tbody></table>',
      '<p>Phase 2 — Advanced Risk：保留Phase 1，增强系统性风险能力</p>',
      '<table class="notebook-table"><thead><tr><th>模块</th><th>说明</th></tr></thead><tbody><tr><td>L2 Aggregation</td><td>告警聚合</td></tr><tr><td>Dynamic Severity</td><td>动态严重度</td></tr><tr><td>Intermediate State</td><td>中间态监控</td></tr><tr><td>Stress Testing</td><td>压力测试</td></tr><tr><td>Fund Coverage</td><td>保险基金覆盖</td></tr><tr><td>Concentration Risk</td><td>集中度风险</td></tr><tr><td>Trade Surveillance</td><td>交易监察</td></tr><tr><td>Liquidity Forecast</td><td>流动性预测</td></tr><tr><td>Integrated Risk Command Center</td><td>综合风险指挥中心</td></tr></tbody></table>',
      '<p>Phase 3 — Risk Intelligence：保留前两期，扩展智能风险分析</p>',
      '<table class="notebook-table"><thead><tr><th>模块</th><th>说明</th></tr></thead><tbody><tr><td>Unknown Risk Discovery</td><td>未知风险发现</td></tr><tr><td>ML Surveillance</td><td>机器学习监察</td></tr><tr><td>Exposure Forecast</td><td>敞口预测</td></tr><tr><td>AI Investigation</td><td>AI辅助调查</td></tr><tr><td>KB / Skills / MCP</td><td>知识库与工具协议</td></tr><tr><td>Cross-BU Correlation</td><td>跨业务关联</td></tr><tr><td>Intelligent Threshold</td><td>智能阈值</td></tr><tr><td>Scenario Simulation</td><td>情景模拟</td></tr><tr><td>Continuous Risk Improvement</td><td>持续风险改进</td></tr></tbody></table>',
      '<p>发现风险 → 验证 → 审批 → 指标入库</p>',
      '<p>基础资产安全、强平、必要合规及账务一致性不能延后至智能化建设阶段。</p>',
    ].join(''),
  },
  {
    id: 'perps-100',
    question: '如何成为真正的 Perpetual Futures Risk Owner？',
    answer: [
      '<p>需要具备以下完整能力，而不是只负责日常告警处理。</p>',
      '<table class="notebook-table"><thead><tr><th>能力</th><th>具体要求</th></tr></thead><tbody><tr><td>Product Knowledge</td><td>理解产品如何运作</td></tr><tr><td>Trading Mechanism</td><td>理解订单及撮合</td></tr><tr><td>Quantitative Risk</td><td>独立计算保证金及强平</td></tr><tr><td>Pricing</td><td>理解Index、Mark、Funding</td></tr><tr><td>Liquidity Risk</td><td>评估订单簿及清算容量</td></tr><tr><td>Exposure Management</td><td>识别风险集中及传导</td></tr><tr><td>Market Surveillance</td><td>区分正常套利及异常行为</td></tr><tr><td>Technology Risk</td><td>理解系统架构及故障</td></tr><tr><td>Finance</td><td>验证盈亏及账务</td></tr><tr><td>Monitoring Design</td><td>独立设计风控指标</td></tr><tr><td>Risk Optimization</td><td>优化阈值、降噪及聚合</td></tr><tr><td>AI Engineering</td><td>发现未知风险及辅助调查</td></tr><tr><td>Incident Management</td><td>制定SOP及应急机制</td></tr><tr><td>Product Management</td><td>推动需求、开发及交付</td></tr><tr><td>Regulatory Knowledge</td><td>理解合规及客户保护</td></tr><tr><td>Management</td><td>汇报风险及推动跨部门决策</td></tr></tbody></table>',
      '<p>真正的永续合约风控负责人应该能够理解一笔交易从用户提交订单开始，到资金冻结、撮合、持仓、风险计算、强平、结算及提现的全部过程，并能判断每一个节点可能出现什么风险、造成多少损失、如何发现以及如何处理。</p>',
    ].join(''),
  },
]
