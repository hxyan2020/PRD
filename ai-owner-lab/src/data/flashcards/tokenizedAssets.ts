import type { Flashcard } from './types'

export const tokenizedAssetsCards: Flashcard[] = [
  {
    id: 'rwa-001',
    question: '什么是 Tokenization（资产代币化）？',
    answer: [
      '<p>Tokenization是利用区块链或分布式账本技术，将资产或相关法律权益表示为数字Token。</p>',
      '<p>例如某机构持有1,000股Apple股票，并根据法律及产品安排发行对应的链上Token。</p>',
      '<p>用户可以通过钱包持有和转移这些Token，但Token是否代表直接股权、托管权益或发行人债权，需要根据具体法律结构判断。</p>',
    ].join(''),
  },
  {
    id: 'rwa-002',
    question: '什么是 RWA（Real World Assets）？',
    answer: [
      '<p>RWA通常指通过数字资产基础设施表示或连接现实世界资产的产品。</p>',
      '<table class="notebook-table"><thead><tr><th>资产类别</th><th>Tokenization产品</th></tr></thead><tbody><tr><td>股票</td><td>Tokenized Stocks</td></tr><tr><td>债券</td><td>Tokenized Bonds</td></tr><tr><td>国债</td><td>Tokenized Treasuries</td></tr><tr><td>基金</td><td>Tokenized Funds</td></tr><tr><td>黄金</td><td>Gold-backed Tokens</td></tr><tr><td>房地产</td><td>Tokenized Real Estate Interests</td></tr><tr><td>私募信贷</td><td>Tokenized Private Credit</td></tr><tr><td>银行存款</td><td>Tokenized Deposits</td></tr><tr><td>法定货币</td><td>Fiat-backed Stablecoins</td></tr></tbody></table>',
      '<p>RWA是一种宽泛的行业分类，并不是统一的法律产品类别。</p>',
    ].join(''),
  },
  {
    id: 'rwa-003',
    question: 'Tokenization有哪些主要模式？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>模式</th><th>运作方式</th></tr></thead><tbody><tr><td>Native Tokenization</td><td>资产直接以链上形式发行</td></tr><tr><td>Custodial Tokenization</td><td>传统资产由托管方持有，链上Token表示相关权益</td></tr><tr><td>Asset-backed Token</td><td>Token由规定资产支持，具体权利取决于发行条款</td></tr><tr><td>Synthetic Token</td><td>通过合约等方式提供价格敞口</td></tr><tr><td>SPV Tokenization</td><td>通过特殊目的实体持有资产并发行相关权益</td></tr></tbody></table>',
      '<p>美国SEC工作人员于2026年1月发布的声明，也区分了发行人主导的证券代币化与第三方托管型、合成型代币化。这属于监管工作人员观点，并非新增法律。Statement on Tokenized Securities</p>',
    ].join(''),
  },
  {
    id: 'rwa-004',
    question: 'Tokenized Stock与真实股票、Stock CFD有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Real Stock</th><th>Asset-backed Stock Token</th><th>Stock CFD</th></tr></thead><tbody><tr><td>底层真实股票</td><td>有</td><td>通常有</td><td>不一定有</td></tr><tr><td>股东身份</td><td>直接或间接持有</td><td>取决于法律结构</td><td>无</td></tr><tr><td>投票权</td><td>视持有结构</td><td>不一定有</td><td>无</td></tr><tr><td>股息</td><td>适用股息</td><td>现金或Token调整等</td><td>合同调整</td></tr><tr><td>转移方式</td><td>证券托管系统</td><td>区块链及相关系统</td><td>Broker内部账本</td></tr><tr><td>赎回</td><td>卖出或转仓</td><td>按发行条款</td><td>平仓结算</td></tr><tr><td>额外风险</td><td>托管及市场风险</td><td>发行人、钱包及智能合约</td><td>Broker交易对手风险</td></tr></tbody></table>',
      '<p>1:1股票支持不等于Token持有人自动拥有原始股票的全部股东权利。</p>',
    ].join(''),
  },
  {
    id: 'rwa-005',
    question: '为什么传统金融机构希望进行Tokenization？',
    answer: [
      '<p>主要价值在于资产可编程性、连续转移、降低部分中介处理成本、提高抵押品调度效率、碎片化投资及自动化结算。</p>',
      '<p>例如符合条件的Tokenized Treasury可以用于链上抵押融资，不必每次都通过传统人工流程转移证券。</p>',
      '<p>但Tokenization并不会自动消除监管、对手方、托管及流动性风险。</p>',
    ].join(''),
  },
  {
    id: 'rwa-006',
    question: 'Tokenization平台如何赚钱？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>收入来源</th><th>商业逻辑</th></tr></thead><tbody><tr><td>Issuance Fee</td><td>发行Token的费用</td></tr><tr><td>Redemption Fee</td><td>赎回费用</td></tr><tr><td>Trading Fee</td><td>二级市场交易手续费</td></tr><tr><td>Spread</td><td>买卖或兑换价差</td></tr><tr><td>Management Fee</td><td>基金及资产管理费用</td></tr><tr><td>Custody Fee</td><td>托管服务费用</td></tr><tr><td>Infrastructure Fee</td><td>API及技术服务费用</td></tr><tr><td>Reserve Yield</td><td>根据产品条款获得的储备资产收益</td></tr></tbody></table>',
      '<p>储备收益究竟归用户还是发行人，需要根据产品合同确定。</p>',
    ].join(''),
  },
  {
    id: 'rwa-007',
    question: 'Issuer、SPV、Broker、Custodian分别负责什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>参与者</th><th>职责</th></tr></thead><tbody><tr><td>Issuer</td><td>发行Token并承担相关法律义务</td></tr><tr><td>SPV</td><td>按法律安排持有特定资产或权益</td></tr><tr><td>Third-party Broker</td><td>买卖底层证券</td></tr><tr><td>Custodian</td><td>保管底层资产</td></tr><tr><td>Tokenization Platform</td><td>Mint、Burn及生命周期管理</td></tr><tr><td>Transfer Agent</td><td>维护证券或基金持有人相关记录</td></tr><tr><td>Market Maker</td><td>提供二级市场流动性</td></tr><tr><td>Exchange</td><td>提供Token交易服务</td></tr><tr><td>Auditor</td><td>执行适用的独立审计或鉴证</td></tr></tbody></table>',
      '<p>一家机构可能承担多个角色，但每个角色的法律责任仍需明确。</p>',
    ].join(''),
  },
  {
    id: 'rwa-008',
    question: '什么是 Primary Market和Secondary Market？',
    answer: [
      '<p>Primary Market负责Token的初始发行和赎回。</p>',
      '<p>Secondary Market负责已经发行的Token在投资者之间交易。</p>',
      '<p>例如发行人发行1,000个Token，之后用户A将100个卖给用户B，这通常不会改变Token总供应量，也不一定需要第三方Broker再次购买100股股票。</p>',
      '<p>只有涉及新增发行或赎回等资产转换时，底层储备才可能需要调整。</p>',
    ].join(''),
  },
  {
    id: 'rwa-009',
    question: '什么是 Fungible Token和NFT？',
    answer: [
      '<p>Fungible Token是同类型单位可以相互替代的Token，例如多数ERC-20 Token。</p>',
      '<p>NFT则代表具有独立识别编号的数字对象或权益。</p>',
      '<p>股票、基金份额及稳定币通常适合使用同质化Token；独立房地产权益、特定债权或独特资产凭证可能采用NFT或其他专门结构。</p>',
      '<p>NFT本身并不能证明现实资产所有权。</p>',
    ].join(''),
  },
  {
    id: 'rwa-010',
    question: '如何判断一个Token究竟代表什么资产？',
    answer: [
      '<p>必须检查产品说明书、发行人、底层资产、托管安排、赎回条件、破产时的债权顺序、股息处理、监管许可及Token Contract。</p>',
      '<p>区块链可以证明某个地址拥有多少Token，却不能单独证明该Token背后存在多少真实股票或黄金。</p>',
      '<p>这就是Tokenization最根本的链上事实与链下法律事实之间的差异。</p>',
    ].join(''),
  },
  {
    id: 'rwa-011',
    question: '什么是 Blockchain（区块链）？',
    answer: [
      '<p>区块链是一种按照协议记录交易及状态变化的分布式账本。</p>',
      '<p>多个网络节点保存或验证相关记录，通过共识机制确定有效交易及其顺序。</p>',
      '<p>不同区块链的共识、安全性、交易速度和最终确认机制并不相同。</p>',
    ].join(''),
  },
  {
    id: 'rwa-012',
    question: '什么是 Block、Hash和Merkle Tree？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Block</td><td>按协议组织的一组交易及相关信息</td></tr><tr><td>Hash</td><td>数据经过密码学函数产生的摘要</td></tr><tr><td>Previous Block Hash</td><td>前一区块的密码学引用</td></tr><tr><td>Merkle Tree</td><td>用于高效验证数据完整性的树状结构</td></tr><tr><td>Block Height</td><td>区块所在的链上位置</td></tr></tbody></table>',
      '<p>Hash能够帮助验证数据是否发生变化，但不能保证原始输入的数据一定真实。</p>',
    ].join(''),
  },
  {
    id: 'rwa-013',
    question: '什么是 Node、Miner和Validator？',
    answer: [
      '<p>Node是参与区块链网络运行的节点。</p>',
      '<p>Miner主要属于Proof of Work网络，通过规定计算过程参与区块生成。</p>',
      '<p>Validator主要属于Proof of Stake网络，通过质押及协议规则参与交易验证和区块共识。</p>',
      '<p>普通RPC节点可以提供数据查询及交易广播服务，但不一定参与共识验证。</p>',
    ].join(''),
  },
  {
    id: 'rwa-014',
    question: 'Proof of Work和Proof of Stake有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>PoW</th><th>PoS</th></tr></thead><tbody><tr><td>共识资源</td><td>算力</td><td>质押资产</td></tr><tr><td>主要参与者</td><td>Miner</td><td>Validator</td></tr><tr><td>典型网络</td><td>Bitcoin</td><td>Ethereum</td></tr><tr><td>安全风险</td><td>算力集中等</td><td>质押集中等</td></tr><tr><td>最终确认</td><td>通常具有概率性</td><td>视协议最终性机制</td></tr></tbody></table>',
      '<p>Ethereum目前采用PoS，其交易处理包含节点接收、验证、区块纳入及共识确认等过程。ethereum.org</p>',
    ].join(''),
  },
  {
    id: 'rwa-015',
    question: '什么是 Public Chain、Private Chain和Permissioned Chain？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>特点</th></tr></thead><tbody><tr><td>Public Chain</td><td>通常公开访问和验证</td></tr><tr><td>Private Chain</td><td>由特定组织或成员管理</td></tr><tr><td>Permissioned Chain</td><td>参与网络或特定活动需要授权</td></tr><tr><td>Consortium Chain</td><td>多家机构共同治理</td></tr></tbody></table>',
      '<p>Public Chain上的Token也可以通过Smart Contract限制转账对象。</p>',
      '<p>因此Public Blockchain不等于所有金融资产都必须允许匿名自由交易。</p>',
    ].join(''),
  },
  {
    id: 'rwa-016',
    question: '一笔链上交易如何完成？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A[用户发起交易] --&gt; B[Wallet构建交易]\n B --&gt; C["Private Key签名"]\n C --&gt; D[RPC广播]\n D --&gt; E[网络等待处理]\n E --&gt; F["Validator / Miner处理"]\n F --&gt; G[交易进入区块]\n G --&gt; H["Confirmation / Finality"]\n H --&gt; I[Indexer及内部Ledger更新]</code></pre>',
      '<p>对于交易所来说，收到Transaction Hash不代表交易已经最终完成。</p>',
      '<p>必须跟踪广播、执行结果、区块确认和最终性状态。</p>',
    ].join(''),
  },
  {
    id: 'rwa-017',
    question: '什么是 Gas Fee、Nonce和Transaction Hash？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>作用</th></tr></thead><tbody><tr><td>Gas</td><td>衡量链上执行资源</td></tr><tr><td>Gas Fee</td><td>支付相关链上处理费用</td></tr><tr><td>Nonce</td><td>在部分账户模型中用于排序及防止重复执行</td></tr><tr><td>Transaction Hash</td><td>链上交易标识</td></tr><tr><td>Chain ID</td><td>区分不同网络</td></tr><tr><td>Transaction Receipt</td><td>交易执行结果及相关信息</td></tr></tbody></table>',
      '<p>例如Ethereum钱包拥有USDC但没有足够ETH支付费用时，普通转账可能无法完成，除非使用获准的代付等机制。</p>',
    ].join(''),
  },
  {
    id: 'rwa-018',
    question: '什么是 Confirmation、Finality和Blockchain Reorg？',
    answer: [
      '<p>Confirmation表示交易已获得一定链上确认。</p>',
      '<p>Finality表示交易达到协议定义的最终性条件。</p>',
      '<p>Reorg指链上历史在特定范围内发生重组，之前观察到的区块或交易可能不再属于有效主链。</p>',
      '<p>交易所应根据不同链、资产规模及风险等级设置入账和提现确认政策，而不是对所有区块链使用相同确认数量。</p>',
    ].join(''),
  },
  {
    id: 'rwa-019',
    question: '什么是 RPC、Blockchain Indexer和Block Explorer？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>组件</th><th>职责</th></tr></thead><tbody><tr><td>RPC</td><td>查询节点状态及广播交易</td></tr><tr><td>Indexer</td><td>解析区块、事件及余额，便于查询</td></tr><tr><td>Block Explorer</td><td>面向用户展示链上交易</td></tr><tr><td>Archive Node</td><td>保存更完整的历史状态</td></tr><tr><td>Webhook</td><td>将相关链上事件推送给应用系统</td></tr></tbody></table>',
      '<p>常见基础设施服务商包括Alchemy、QuickNode等。</p>',
      '<p>关键金融业务不应完全依赖单一RPC或Indexer提供的数据，应具备独立验证及备用节点。</p>',
    ].join(''),
  },
  {
    id: 'rwa-020',
    question: '什么是 Layer 1、Layer 2和Cross-chain Bridge？',
    answer: [
      '<p>Layer 1是基础区块链网络，例如Ethereum和Solana。</p>',
      '<p>Layer 2通过其他执行或扩展机制提高交易容量，并根据自身设计依赖Layer 1的安全或结算能力。</p>',
      '<p>Cross-chain Bridge用于不同区块链之间的资产或消息转移。</p>',
      '<p>Bridge可能引入额外的智能合约、验证者、托管及消息完整性风险。不同链上的同名Token，也不一定属于同一发行体系。</p>',
    ].join(''),
  },
  {
    id: 'rwa-021',
    question: '什么是 Crypto Wallet？',
    answer: [
      '<p>Wallet本质上是管理区块链账户及交易授权的工具。</p>',
      '<p>Token实际记录在区块链或智能合约状态中，而不是以文件形式存放在手机钱包里面。</p>',
      '<p>Wallet主要负责地址管理、余额查询、交易构建、数字签名及交易广播。</p>',
    ].join(''),
  },
  {
    id: 'rwa-022',
    question: '什么是 Public Key、Private Key和Wallet Address？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Private Key</td><td>控制相关账户签名权限的秘密信息</td></tr><tr><td>Public Key</td><td>用于密码学验证</td></tr><tr><td>Wallet Address</td><td>区块链账户或合约的标识</td></tr><tr><td>Digital Signature</td><td>对交易授权进行密码学证明</td></tr><tr><td>Seed Phrase</td><td>部分钱包用于恢复密钥的助记词</td></tr></tbody></table>',
      '<p>获得私钥或有效签名权限的人，通常可以控制相应账户的链上资产。</p>',
      '<p>但是部分受监管Token还会受到合约层面的冻结和转移限制。</p>',
    ].join(''),
  },
  {
    id: 'rwa-023',
    question: 'Hot Wallet、Warm Wallet和Cold Wallet有什么区别？',
    answer: [
      '<p>Hot / Warm / Cold Wallet 资金分配示意（教学模拟，非行业统一标准）：</p>',
      '<table class="notebook-table"><thead><tr><th>类型</th><th>用途</th><th>示例比例</th></tr></thead><tbody><tr><td>Hot Wallet</td><td>处理高频充值提现，在线签名，暴露面较大</td><td>5%</td></tr><tr><td>Warm Wallet</td><td>资金调度，更严格审批及访问控制</td><td>15%</td></tr><tr><td>Cold Wallet</td><td>离线或高度隔离签名，存放长期储备</td><td>80%</td></tr></tbody></table>',
      '<p>实际配置应根据提现需求、风险预算和托管架构决定。</p>',
      '<p>钱包的冷热分类应结合签名环境及访问方式，而不只是资金是否经常移动。</p>',
    ].join(''),
  },
  {
    id: 'rwa-024',
    question: '什么是 Custodial Wallet和Non-custodial Wallet？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Custodial</th><th>Non-custodial</th></tr></thead><tbody><tr><td>私钥控制</td><td>托管机构</td><td>用户或用户指定机制</td></tr><tr><td>账户恢复</td><td>通常有机构流程</td><td>取决于钱包设计</td></tr><tr><td>交易审批</td><td>平台控制</td><td>用户授权</td></tr><tr><td>主要风险</td><td>托管机构及内部控制</td><td>私钥遗失及用户安全</td></tr><tr><td>合规管理</td><td>较易统一控制</td><td>需要额外身份及地址机制</td></tr></tbody></table>',
      '<p>用户把Token转入交易所钱包后，通常持有交易所内部账本记录的权益，而不是直接控制平台的链上私钥。</p>',
    ].join(''),
  },
  {
    id: 'rwa-025',
    question: '什么是 MPC、Multi-signature和HSM？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>技术</th><th>原理</th></tr></thead><tbody><tr><td>MPC</td><td>多方通过密钥份额等机制共同完成签名</td></tr><tr><td>Multisig</td><td>需要达到规定数量的独立签名授权</td></tr><tr><td>HSM</td><td>在受保护硬件环境中管理及使用密码学密钥</td></tr><tr><td>Hardware Wallet</td><td>使用专用硬件管理和执行签名</td></tr></tbody></table>',
      '<p>MPC解决的是签名及密钥控制方式，不代表企业自动具备完善的审批、权限及资产保护制度。</p>',
    ].join(''),
  },
  {
    id: 'rwa-026',
    question: '什么是 Omnibus Wallet和Segregated Wallet？',
    answer: [
      '<p>Omnibus Wallet将多个客户的链上资产集中于一个或多个钱包，再通过内部Ledger区分客户权益。</p>',
      '<p>Segregated Wallet则将特定客户或资产独立管理。</p>',
      '<p>集中钱包有助于降低部分链上操作成本，但需要更严格的内部账本、资金隔离及对账机制。</p>',
      '<p>独立地址也不自动等于法律意义上的资产隔离。</p>',
    ].join(''),
  },
  {
    id: 'rwa-027',
    question: '什么是 Deposit Address、Memo和Wallet Sweeping？',
    answer: [
      '<p>Deposit Address是用户接收指定链上资产的地址。</p>',
      '<p>部分网络需要Memo或Tag识别具体账户。</p>',
      '<p>Wallet Sweeping是将分散充值地址中的资产归集至指定钱包。</p>',
      '<p>风控重点包括网络类型、Token Contract、地址归属、重复入账、归集失败及Gas资金不足。</p>',
    ].join(''),
  },
  {
    id: 'rwa-028',
    question: '钱包提现的完整流程是什么？',
    answer: [
      '<p>典型流程为：</p>',
      '<p>用户提交提现申请 → 余额冻结 → AML及地址筛查 → 提现规则检查 → 审批 → 钱包签名 → RPC广播 → 链上确认 → Ledger结算 → 用户通知。</p>',
      '<p>如果链上交易状态未知，不能仅因为等待超时就解除冻结并重新发送。</p>',
      '<p>否则可能产生重复提现。</p>',
    ].join(''),
  },
  {
    id: 'rwa-029',
    question: '钱包系统最重要的风控指标有哪些？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>风险</th></tr></thead><tbody><tr><td>Hot Wallet Balance</td><td>在线钱包资金异常</td></tr><tr><td>Pending Withdrawal</td><td>提现积压</td></tr><tr><td>Signature Failure</td><td>签名失败</td></tr><tr><td>Gas Balance</td><td>手续费资金不足</td></tr><tr><td>Unauthorized Transfer</td><td>未授权资产转移</td></tr><tr><td>Wallet-Ledger Break</td><td>链上与内部账本差异</td></tr><tr><td>Address Screening Failure</td><td>地址筛查异常</td></tr><tr><td>Nonce Conflict</td><td>交易排序异常</td></tr><tr><td>Unconfirmed Transaction</td><td>长时间未确认</td></tr><tr><td>Key Access Anomaly</td><td>密钥访问异常</td></tr></tbody></table>',
      '<p>钱包风控需要同时覆盖资产安全和运营可用性。</p>',
    ].join(''),
  },
  {
    id: 'rwa-030',
    question: '如何防止钱包资产被盗？',
    answer: [
      '<p>应建立MPC或其他适当密钥保护方案、多人审批、地址白名单、提现限额、资金隔离、签名策略、合约权限控制、异常行为检测及灾难恢复流程。</p>',
      '<p>特别需要确保单个员工、单个API Key或单个生产服务无法独立完成未经授权的大额资产转移。</p>',
    ].join(''),
  },
  {
    id: 'rwa-031',
    question: '什么是 Smart Contract？',
    answer: [
      '<p>Smart Contract是部署在区块链上的程序，可以按照代码及链上状态执行指定业务逻辑。</p>',
      '<p>例如Token Contract可以管理发行、销毁、转账、余额、冻结及权限。</p>',
      '<p>智能合约能够自动执行规则，但不会自动理解现实世界合同、法律变化或第三方Broker的真实资产余额。</p>',
    ].join(''),
  },
  {
    id: 'rwa-032',
    question: '什么是 ERC-20、ERC-721、ERC-1155和ERC-3643？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>标准</th><th>主要用途</th></tr></thead><tbody><tr><td>ERC-20</td><td>同质化Token</td></tr><tr><td>ERC-721</td><td>NFT</td></tr><tr><td>ERC-1155</td><td>多种Token类型</td></tr><tr><td>ERC-3643</td><td>支持身份及合规控制的Token体系</td></tr><tr><td>ERC-4626</td><td>Tokenized Vault份额接口</td></tr><tr><td>SPL Token</td><td>Solana生态Token标准及程序体系</td></tr></tbody></table>',
      '<p>采用某项Token Standard并不意味着产品已经获得证券监管许可。</p>',
    ].join(''),
  },
  {
    id: 'rwa-033',
    question: '什么是 Mint、Burn和Total Supply？',
    answer: [
      '<p>Mint表示新增发行Token。</p>',
      '<p>Burn表示销毁Token并减少供应量。</p>',
      '<p>Total Supply表示该合约记录的当前总供应数量。</p>',
      '<p>假设初始供应1,000个Token，再Mint 200个，Burn 100个，最终供应为1,100个。</p>',
      '<p>钱包之间普通转账不会改变Total Supply。</p>',
    ].join(''),
  },
  {
    id: 'rwa-034',
    question: 'Total Supply、Circulating Supply和Outstanding Claims有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Total Supply</td><td>当前合约Token总供应量</td></tr><tr><td>Circulating Supply</td><td>按指定口径计算的流通量</td></tr><tr><td>Locked Supply</td><td>被锁定的Token</td></tr><tr><td>Treasury Supply</td><td>发行人或指定账户持有的Token</td></tr><tr><td>Outstanding Claims</td><td>尚未解除的资产相关兑付义务</td></tr></tbody></table>',
      '<p>Token被冻结不代表其法律权利已经消失。</p>',
      '<p>即使Token已经Burn，如果赎回资金尚未支付，发行人也可能仍然承担未完成的付款义务。</p>',
      '<p>所以不能只根据Total Supply判断企业全部负债。</p>',
    ].join(''),
  },
  {
    id: 'rwa-035',
    question: '什么是 Token Decimal？',
    answer: [
      '<p>Decimal用于定义Token数量的精度。</p>',
      '<p>例如一个采用6位Decimals的Token，链上原始数量1,500,000通常代表1.5个Token。</p>',
      '<p>如果内部系统将其错误解释为1,500,000个完整Token，会造成严重资产记录差异。</p>',
      '<p>必须统一链上Raw Amount、Token Decimal、Display Amount及底层资产兑换比例。</p>',
    ].join(''),
  },
  {
    id: 'rwa-036',
    question: '什么是 Allowance和Approve？',
    answer: [
      '<p>部分Token标准允许账户授权其他地址或智能合约，在规定额度内使用其Token。</p>',
      '<p>Approve用于设置授权，Allowance用于查询相关剩余额度。</p>',
      '<p>风控重点包括异常授权、过大授权额度、不可信合约及授权撤销。</p>',
      '<p>企业钱包应限制未经审核的智能合约交互，不能只检查Token转账地址。</p>',
    ].join(''),
  },
  {
    id: 'rwa-037',
    question: '什么是 Oracle（预言机）？',
    answer: [
      '<p>Oracle用于将区块链之外的数据提供给链上应用。</p>',
      '<p>例如：</p>',
      '<table class="notebook-table"><thead><tr><th>Oracle数据</th><th>用途</th></tr></thead><tbody><tr><td>Apple股票价格</td><td>Token估值</td></tr><tr><td>黄金价格</td><td>黄金Token定价</td></tr><tr><td>NAV</td><td>基金份额估值</td></tr><tr><td>FX Rate</td><td>跨币种转换</td></tr><tr><td>Reserve Information</td><td>储备资产信息</td></tr><tr><td>Market Status</td><td>休市及停牌控制</td></tr></tbody></table>',
      '<p>Oracle不是信息真实性的绝对保证，需要监控数据来源、更新频率、异常偏离及备用机制。</p>',
    ].join(''),
  },
  {
    id: 'rwa-038',
    question: '什么是 Smart Contract Upgrade和Proxy Contract？',
    answer: [
      '<p>Upgradeable Contract允许按照规定治理机制更新部分业务逻辑。</p>',
      '<p>Proxy Contract是其中一种常见实现方式。</p>',
      '<p>优点是发现漏洞后可以修复，也可以扩展产品功能；缺点是升级权限本身可能成为重大风险来源。</p>',
      '<p>应该建立代码审查、独立审计、多人审批、升级版本记录及适当的延时机制。</p>',
    ].join(''),
  },
  {
    id: 'rwa-039',
    question: '什么是 Pause、Freeze、Whitelist和Blacklist？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>控制</th><th>作用</th></tr></thead><tbody><tr><td>Pause</td><td>暂停指定合约功能</td></tr><tr><td>Freeze</td><td>限制特定地址或资产操作</td></tr><tr><td>Whitelist</td><td>只允许符合条件的地址参与</td></tr><tr><td>Blacklist</td><td>限制指定地址</td></tr><tr><td>Forced Transfer</td><td>在特定授权及法律条件下转移资产</td></tr></tbody></table>',
      '<p>这些功能是否存在，取决于智能合约设计。</p>',
      '<p>使用此类功能必须有明确法律依据、授权流程及审计记录，不能让普通运营人员任意冻结客户资产。</p>',
    ].join(''),
  },
  {
    id: 'rwa-040',
    question: 'Smart Contract有哪些常见安全风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险</th><th>防御措施</th></tr></thead><tbody><tr><td>Access Control Failure</td><td>最小权限及角色测试</td></tr><tr><td>Reentrancy</td><td>安全状态更新及调用保护</td></tr><tr><td>Arithmetic / Precision Error</td><td>边界测试及精度验证</td></tr><tr><td>Oracle Failure</td><td>多源验证及价格保护</td></tr><tr><td>Unauthorized Mint</td><td>发行权限及储备验证</td></tr><tr><td>Replay</td><td>签名范围及唯一事件检查</td></tr><tr><td>Upgrade Failure</td><td>审计及版本治理</td></tr><tr><td>Business Logic Error</td><td>独立业务模型及UAT</td></tr></tbody></table>',
      '<p>智能合约审计只能降低风险，不能证明系统永远不会出现漏洞。</p>',
    ].join(''),
  },
  {
    id: 'rwa-041',
    question: '用户从开户到买入Tokenized Stock再赎回的完整流程是什么？',
    answer: [
      '<p>用户从开户到买入Tokenized Stock再赎回的完整流程：</p>',
      '<table class="notebook-table"><thead><tr><th>步骤</th><th>环节</th><th>内容</th></tr></thead><tbody><tr><td>1</td><td>Onboarding</td><td>KYC、地区限制及产品权限</td></tr><tr><td>2</td><td>Deposit</td><td>充值USDC、USDT或法定货币</td></tr><tr><td>3</td><td>Quote</td><td>获取Token及底层股票参考价格</td></tr><tr><td>4</td><td>Purchase / Mint</td><td>二级市场买入或向发行人申购</td></tr><tr><td>5</td><td>Asset Allocation</td><td>分配已有Token，或按规则完成新增发行</td></tr><tr><td>6</td><td>Custody / Wallet</td><td>持有、转移及钱包管理</td></tr><tr><td>7</td><td>Corporate Action</td><td>处理股息及公司行动</td></tr><tr><td>8</td><td>Sale / Redemption</td><td>卖给其他用户或申请发行人赎回</td></tr><tr><td>9</td><td>Settlement</td><td>Token及现金结算、底层资产处理</td></tr><tr><td>10</td><td>Withdrawal</td><td>提现至银行账户或外部钱包</td></tr></tbody></table>',
      '<p>用户从CEX买入已有Token时，不一定发生新的底层证券购买。</p>',
    ].join(''),
  },
  {
    id: 'rwa-042',
    question: 'Token Minting的完整后台流程是什么？',
    answer: [
      '<p>以发行人没有预先购买股票，需要根据申购请求新增资产为例：</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Subscription Request"] --&gt; B["KYC / Funds Check"]\n B --&gt; C["Third-party Broker Buy Order"]\n C --&gt; D["Underlying Trade Execution"]\n D --&gt; E["Settlement / Custody Confirmation"]\n E --&gt; F["Eligible Reserve Validation"]\n F --&gt; G["Mint Authorization"]\n G --&gt; H["Smart Contract Mint"]\n H --&gt; I["Blockchain Finality"]\n I --&gt; J["Client Allocation / Ledger"]\n J --&gt; K[Reconciliation]</code></pre>',
      '<p>这是一种较保守的发行架构。</p>',
      '<p>部分平台使用预先准备的库存资产、其他信用安排或即时交割机制，因此不一定每次Mint都需要等待一笔新的股票交割。</p>',
    ].join(''),
  },
  {
    id: 'rwa-043',
    question: 'Token是否必须等真实股票交割完成之后才能Mint？',
    answer: [
      '<p>取决于产品规则及资产支持承诺。</p>',
      '<table class="notebook-table"><thead><tr><th>发行模式</th><th>优点</th><th>风险</th></tr></thead><tbody><tr><td>Settlement-first</td><td>储备确认更明确</td><td>发行较慢</td></tr><tr><td>Prefunded Inventory</td><td>可以快速Mint</td><td>需要预先占用资金</td></tr><tr><td>Trade-confirmed Mint</td><td>提高发行速度</td><td>产生交割及对手方风险</td></tr><tr><td>Credit-backed Arrangement</td><td>提高资金效率</td><td>引入额外信用风险</td></tr></tbody></table>',
      '<p>如果产品承诺1:1由已交割、未被重复质押的真实股票支持，就必须采用与该承诺一致的储备确认及发行控制。</p>',
    ].join(''),
  },
  {
    id: 'rwa-044',
    question: '什么是 Redemption（赎回）？',
    answer: [
      '<p>Redemption指Token持有人按照发行条款，将Token转换为相关底层资产、现金或其他约定资产的过程。</p>',
      '<p>它不同于在交易所卖出Token。</p>',
      '<p>赎回通常涉及发行人解除对应Token权益，以及支付或交付相应资产。</p>',
    ].join(''),
  },
  {
    id: 'rwa-045',
    question: 'Sell、Burn和Redemption有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>操作</th><th>Token Supply</th><th>底层资产</th></tr></thead><tbody><tr><td>Secondary Market Sell</td><td>通常不变</td><td>通常不变</td></tr><tr><td>Wallet Transfer</td><td>不变</td><td>不变</td></tr><tr><td>Burn</td><td>减少</td><td>不一定立即变化</td></tr><tr><td>Cash Redemption</td><td>最终通常减少</td><td>可能出售或释放资产</td></tr><tr><td>In-kind Redemption</td><td>最终通常减少</td><td>交付约定底层资产</td></tr></tbody></table>',
      '<p>Burn只是链上供应量发生变化，不等于发行人已经完成赎回付款。</p>',
    ].join(''),
  },
  {
    id: 'rwa-046',
    question: 'Token Redemption的完整后台流程是什么？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Redemption Request"] --&gt; B["Eligibility &amp; Balance Check"]\n B --&gt; C["Lock Token"]\n C --&gt; D["Calculate Redemption Amount"]\n D --&gt; E{Redemption Method}\n E --&gt;|Cash| F["Use Cash Buffer or Sell Asset"]\n E --&gt;|In-kind| G["Underlying Asset Transfer"]\n F --&gt; H["Settlement / Payment Arrangement"]\n G --&gt; H\n H --&gt; I["Burn / Complete Redemption"]\n I --&gt; J["Client Payment Confirmation"]\n J --&gt; K["Final Reconciliation"]</code></pre>',
      '<p>具体Burn和付款顺序因发行机制而异，可以采用原子交割，也可以采用先Burn后付款等受控流程。</p>',
      '<p>核心是确保每个未完成步骤仍然具有明确的资产及负债记录。</p>',
    ].join(''),
  },
  {
    id: 'rwa-047',
    question: '如果用户要求赎回100个Apple Token，应该如何计算？',
    answer: [
      '<p>假设1 Token对应1股股票，采用实际出售资产的现金赎回模型（教学示例）：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>底层资产参考价值</td><td>$20,000.00</td></tr><tr><td>赎回手续费（0.20%）</td><td>−$40.00</td></tr><tr><td>执行成本（0.10%）</td><td>−$20.00</td></tr><tr><td>预计净赎回金额</td><td>$19,940.00</td></tr></tbody></table>',
      '<p>教学模型。实际可能采用固定报价、NAV、其他费用或不同的成本承担机制。</p>',
      '<p>赎回金额必须明确使用哪个时间点的价格、谁承担滑点、何时付款以及使用什么结算资产。</p>',
    ].join(''),
  },
  {
    id: 'rwa-048',
    question: '什么是 Redemption Queue和Pending Redemption？',
    answer: [
      '<p>赎回申请可能需要等待底层资产出售、股票交割、资金兑换或银行支付。</p>',
      '<table class="notebook-table"><thead><tr><th>状态</th><th>含义</th></tr></thead><tbody><tr><td>Requested</td><td>用户提出申请</td></tr><tr><td>Locked</td><td>Token被冻结或锁定</td></tr><tr><td>Approved</td><td>审核通过</td></tr><tr><td>Asset Sold</td><td>底层资产已卖出</td></tr><tr><td>Settlement Pending</td><td>等待证券或现金交割</td></tr><tr><td>Burned</td><td>Token已销毁</td></tr><tr><td>Paid</td><td>用户已收到款项</td></tr><tr><td>Completed</td><td>赎回及对账全部结束</td></tr></tbody></table>',
      '<p>每个状态必须有唯一Request ID、时间戳及资金义务记录。</p>',
    ].join(''),
  },
  {
    id: 'rwa-049',
    question: '如果Token已经Burn，但第三方Broker没有成功卖出股票，怎么办？',
    answer: [
      '<p>这是链上与链下生命周期不同步的风险。</p>',
      '<p>系统必须保留Pending Redemption Liability，不能因为Token已被销毁就把客户债权清零。</p>',
      '<p>应该确认外部订单状态、底层资产持仓及现金可用性，通过预先批准的异常处理机制完成赎回或其他合法补救。</p>',
      '<p>未经授权不能随意重新Mint，也不能直接删除赎回记录。</p>',
    ].join(''),
  },
  {
    id: 'rwa-050',
    question: '什么是 Atomic Settlement和Delivery versus Payment（DvP）？',
    answer: [
      '<p>Atomic Settlement指多个相关状态变化按照特定机制共同成功或共同失败。</p>',
      '<p>例如同一受支持链上的Token和USDC进行DvP交换：</p>',
      '<p>但如果底层股票还在传统Broker及Custodian系统中，链上原子交易并不能自动保证链下证券交割也同步完成。</p>',
      '<p>BIS将可编程资产及支付的结合视为改善金融市场基础设施的重要方向。Bank for International Settlements</p>',
      '<p>这是整个Tokenization行业最核心的运营风控模块之一。</p>',
    ].join(''),
  },
  {
    id: 'rwa-051',
    question: 'Third-party Broker在Tokenization业务中负责什么？',
    answer: [
      '<p>第三方Broker通常负责购买和出售底层真实证券。</p>',
      '<p>例如发行人收到1,000个Apple Token的新增申购需求，可以通过第三方Broker买入相应股票，或使用已经持有的合格库存。</p>',
      '<p>第三方Broker可能提供市场接入、订单执行、交易确认、清算、融资及相关托管服务。</p>',
      '<p>但Broker是否实际承担托管职责，需要检查具体合作协议。</p>',
    ].join(''),
  },
  {
    id: 'rwa-052',
    question: 'Third-party Broker和Custodian为什么可能是不同公司？',
    answer: [
      '<p>Broker主要负责交易执行，Custodian主要负责资产保管。</p>',
      '<p>例如：</p>',
      '<p>发行人通过Broker A购买1,000股Apple，最终证券由Custodian B保管，并通过适用中央存管机构记录。</p>',
      '<p>如果只检查Broker成交记录，就只能证明股票交易已经发生，不能充分证明这些股票已经完成交割并成为可用于发行Token的储备。</p>',
    ].join(''),
  },
  {
    id: 'rwa-053',
    question: '应该向第三方Broker索取哪些数据？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>数据类别</th><th>核心字段</th></tr></thead><tbody><tr><td>Order</td><td>Order ID、Symbol、Side、Quantity</td></tr><tr><td>Execution</td><td>Trade ID、Fill Price、Fill Quantity</td></tr><tr><td>Position</td><td>Total、Settled、Unsettled Quantity</td></tr><tr><td>Cash</td><td>Cash Balance、Settled Cash、Currency</td></tr><tr><td>Settlement</td><td>Trade Date、Settlement Date、Status</td></tr><tr><td>Fees</td><td>Commission、Tax及其他费用</td></tr><tr><td>Restrictions</td><td>Pledged Quantity、Restricted Quantity</td></tr><tr><td>Corporate Action</td><td>Event ID、Entitlement、Payment</td></tr><tr><td>Account</td><td>Broker Account ID、Legal Entity</td></tr><tr><td>Data Quality</td><td>Timestamp、Sequence、Snapshot Version</td></tr></tbody></table>',
      '<p>对于资产支持型Token，尤其需要获得Settled Position和资产权利限制信息，而不仅是交易账户总持仓。</p>',
    ].join(''),
  },
  {
    id: 'rwa-054',
    question: '如何建立Tokenization五方对账？',
    answer: [
      '<p>核心对账关系包括Broker成交与内部订单、Custodian持仓与Token供应、链上钱包与客户账本、赎回负债与待支付现金。</p>',
      '<p>这些账本不能简单全部相加，否则会重复计算同一资产或负债。</p>',
    ].join(''),
  },
  {
    id: 'rwa-055',
    question: '什么是 Backing Ratio（资产支持率）？',
    answer: [
      '<p>假设一个Token对应一股底层股票：</p>',
      '<p><code>BackingRatio = EligibleUnderlyingShares / OutstandingShareEquivalents</code></p>',
      '<p>教学模拟：Custodian已交割股票100,000股，不符合储备资格5,000股，Token对应权益100,000。</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>有效储备覆盖率</td><td>95.00%</td></tr><tr><td>有效储备</td><td>95,000股</td></tr><tr><td>储备缺口</td><td>5,000股</td></tr></tbody></table>',
      '<p>简化数量覆盖模型。实际需要额外管理现金赎回负债、跨链供应、公司行动及资产权属。</p>',
      '<p>即使Custodian显示有100,000股股票，如果其中5,000股不符合储备资格，有效覆盖率仍可能只有95%。</p>',
    ].join(''),
  },
  {
    id: 'rwa-056',
    question: 'Proof of Reserves和Proof of Liabilities有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>核心问题</th></tr></thead><tbody><tr><td>Proof of Reserves</td><td>发行人拥有或控制哪些资产？</td></tr><tr><td>Proof of Liabilities</td><td>发行人承担多少客户及其他负债？</td></tr><tr><td>Proof of Solvency</td><td>资产能否覆盖相关负债？</td></tr><tr><td>Attestation</td><td>对特定信息执行独立鉴证</td></tr><tr><td>Financial Audit</td><td>对财务报表执行相应审计程序</td></tr></tbody></table>',
      '<p>只公布储备资产而不公布相关负债，并不能充分证明偿付能力。</p>',
      '<p>同样，公布Broker账户截图也不能证明资产没有被重复抵押或受到其他债权限制。</p>',
    ].join(''),
  },
  {
    id: 'rwa-057',
    question: '如何处理正常对账差异？',
    answer: [
      '<p>例如：</p>',
      '<table class="notebook-table"><thead><tr><th>数据项目</th><th>数量</th></tr></thead><tbody><tr><td>Custodian已交割股票</td><td>10,000股</td></tr><tr><td>Broker待交割买入</td><td>500股</td></tr><tr><td>Broker总交易口径持仓</td><td>10,500股</td></tr><tr><td>Token对应权益</td><td>10,000股</td></tr></tbody></table>',
      '<p>这里500股差异可能来自正常在途交割。</p>',
      '<p>对账系统应区分Timing Break、Settlement Pending、Corporate Action Adjustment和真正的Unexplained Break。</p>',
      '<p>正常在途差异需要能够解释、具有预计完成时间，并持续跟踪。</p>',
    ].join(''),
  },
  {
    id: 'rwa-058',
    question: '对账应该实时执行还是每日执行？',
    answer: [
      '<p>不同风险需要不同频率。</p>',
      '<table class="notebook-table"><thead><tr><th>对账项目</th><th>建议频率</th></tr></thead><tbody><tr><td>Unauthorized Mint</td><td>事件级实时</td></tr><tr><td>Token Supply变化</td><td>实时或近实时</td></tr><tr><td>钱包资产与Ledger</td><td>持续及事件级</td></tr><tr><td>Broker成交</td><td>实时或近实时</td></tr><tr><td>Pending Settlement</td><td>分钟级或业务窗口</td></tr><tr><td>Custodian资产</td><td>按可获得数据频率</td></tr><tr><td>正式多方对账</td><td>每日及重要事件后</td></tr><tr><td>Corporate Action</td><td>生效事件前后</td></tr><tr><td>Reserve Attestation</td><td>按适用要求及政策</td></tr></tbody></table>',
      '<p>如果第三方Custodian每天只提供一次正式文件，就不能宣称其真实资产已实现秒级独立验证。</p>',
    ].join(''),
  },
  {
    id: 'rwa-059',
    question: '第三方Broker API失败时，应该怎么办？',
    answer: [
      '<p>应分别判断订单发送失败、响应丢失、行情不可用、持仓查询失败或交易状态未知。</p>',
      '<p>关键原则是：</p>',
      '<p>保存最后一次有效数据并标记时效，启动备用查询或对账渠道，控制新增发行风险，确认外部订单真实状态，并按照授权流程处理在途订单。</p>',
      '<p>不能因为API超时就认定股票没有成交并自动重复购买。</p>',
    ].join(''),
  },
  {
    id: 'rwa-060',
    question: '如何设计完整的 Reconciliation Exception Management？',
    answer: [
      '<p>每个Break应具有：</p>',
      '<p>Break ID、Account、Asset ID、Source A、Source B、Expected Value、Actual Value、Difference、Timestamp、Root Cause、Severity、Owner及Resolution Status。</p>',
      '<p>处理过程为：</p>',
      '<p>发现差异 → 分类 → 确认资金影响 → 风险保护 → 调查原因 → 审批调整 → 再次对账 → 结案。</p>',
      '<p>禁止通过无依据修改Ledger来使两个系统的报表看起来一致。</p>',
    ].join(''),
  },
  {
    id: 'rwa-061',
    question: 'Tokenized Stock的价格如何形成？',
    answer: [
      '<p>价格可能来自底层股票参考价、二级市场订单簿、AMM、Market Maker及发行人申购赎回报价。</p>',
      '<p>需要分别监控：</p>',
      '<table class="notebook-table"><thead><tr><th>价格</th><th>用途</th></tr></thead><tbody><tr><td>Underlying Price</td><td>底层股票参考</td></tr><tr><td>Token Market Price</td><td>二级市场实际交易价格</td></tr><tr><td>Mint Price</td><td>新增发行价格</td></tr><tr><td>Redemption Price</td><td>赎回价格</td></tr><tr><td>NAV / Fair Value</td><td>产品估值</td></tr><tr><td>Executable Hedge Price</td><td>底层资产实际可执行价格</td></tr></tbody></table>',
      '<p>这些价格不一定完全相等。</p>',
    ].join(''),
  },
  {
    id: 'rwa-062',
    question: '什么是 Premium、Discount和Tracking Error？',
    answer: [
      '<p>假设真实Apple股票价格为200 USD。</p>',
      '<p>Token价格为202 USD，则相对底层资产存在1%溢价。</p>',
      '<p>Premium=\\frac{TokenPrice-FairValue}{FairValue}</p>',
      '<p>Fair Value应考虑兑换比例、股息调整及相关权益，而不是直接使用底层股票Last Price。</p>',
      '<p>Tracking Error通常用于衡量Token收益率相对于目标资产收益率的偏差波动。</p>',
    ].join(''),
  },
  {
    id: 'rwa-063',
    question: '什么是Tokenized Stock套利？',
    answer: [
      '<p>当Token市场价格与底层股票经济价值出现偏差时，符合条件的参与者可能通过申购、赎回及市场对冲促进价格收敛。</p>',
      '<p>但这种机制依赖真实可用的发行赎回渠道、资金、流动性及交易时间。</p>',
      '<p>如果底层股票休市，或者发行人停止赎回，价格偏离可能持续扩大。</p>',
      '<p>正常套利有助于价格发现，不应自动认定为违规交易。</p>',
    ].join(''),
  },
  {
    id: 'rwa-064',
    question: 'Tokenized Asset为什么可以24/7转账，却不一定能24/7交易或赎回？',
    answer: [
      '<p>区块链运行时间与底层资产交易时间不同：</p>',
      '<table class="notebook-table"><thead><tr><th>业务层</th><th>示意可用性</th></tr></thead><tbody><tr><td>区块链转账</td><td>通常接近持续可用</td></tr><tr><td>Token二级市场</td><td>视平台及流动性安排</td></tr><tr><td>底层股票交易</td><td>受交易所时段限制</td></tr><tr><td>Mint / Redeem</td><td>常按营业日或发行规则运行</td></tr><tr><td>传统证券交割</td><td>受结算周期及银行窗口限制</td></tr><tr><td>银行资金服务</td><td>受银行工作时间限制</td></tr></tbody></table>',
      '<p>概念示意，不代表特定平台实际时间。交易日、维护窗口、节假日及银行服务需要分别确认。</p>',
      '<p>例如xStocks公开说明，其发行及赎回主要按照美国股票市场营业日运行，而链上Token可在其他允许的场景进行转移或交易。</p>',
    ].join(''),
  },
  {
    id: 'rwa-065',
    question: '周末底层股票没有报价，Token应该如何定价？',
    answer: [
      '<p>需要区分最后有效股票价格与当前Token市场价格。</p>',
      '<p>可参考最后收盘价、相关指数期货、公开市场事件、其他合法参考来源及二级市场流动性。</p>',
      '<p>同时可以采用风险折扣、价格保护、仓位限制及发行赎回限制。</p>',
      '<p>不能将星期五收盘价无条件作为星期六、星期日可无限量执行的真实市场价格。</p>',
    ].join(''),
  },
  {
    id: 'rwa-066',
    question: 'Tokenized Assets的Market Maker如何运作？',
    answer: [
      '<p>做市商提供Token双边报价，并管理Token库存、底层资产或衍生品对冲。</p>',
      '<p>其主要风险包括：</p>',
      '<p>库存敞口、Token与底层资产基差、底层市场休市、赎回渠道中断、稳定币脱锚及跨链流动性不足。</p>',
      '<p>需要监控Market Maker Equity、Inventory、Hedge Ratio、Quote Uptime、Depth及Residual Exposure。</p>',
    ].join(''),
  },
  {
    id: 'rwa-067',
    question: 'Tokenized Stock如何处理现金股息？',
    answer: [
      '<p>常见机制包括：</p>',
      '<table class="notebook-table"><thead><tr><th>模式</th><th>用户权益处理</th></tr></thead><tbody><tr><td>Cash Distribution</td><td>发放现金或稳定币</td></tr><tr><td>Token Distribution</td><td>增加Token数量</td></tr><tr><td>Reinvestment</td><td>将股息再投资</td></tr><tr><td>Rebase</td><td>调整Token余额或转换系数</td></tr><tr><td>NAV Adjustment</td><td>通过产品净值反映收益</td></tr></tbody></table>',
      '<p>例如xStocks公开采用Rebasing机制反映部分公司行动；Ondo Stocks产品则描述其净股息再投资安排。xStocks Docs +1</p>',
      '<p>不同机制具有不同的税务、账务和钱包兼容性要求。</p>',
    ].join(''),
  },
  {
    id: 'rwa-068',
    question: 'Tokenized Stock发生Split或Reverse Split时怎么办？',
    answer: [
      '<p>假设100个Token对应100股股票，每股200 USD，底层股票发生4:1拆股。</p>',
      '<table class="notebook-table"><thead><tr><th>状态</th><th>股数</th><th>每股</th><th>总价值</th></tr></thead><tbody><tr><td>拆股前</td><td>100股</td><td>$200</td><td>$20,000</td></tr><tr><td>理论拆股后</td><td>400股</td><td>$50</td><td>$20,000</td></tr></tbody></table>',
      '<p>Token可以调整持有数量，也可以调整每个Token对应的底层股票数量。</p>',
      '<p>必须同步更新Token转换比例、钱包显示、订单簿、保证金、储备覆盖率及第三方Broker持仓。</p>',
    ].join(''),
  },
  {
    id: 'rwa-069',
    question: '什么是 Rebasing Token？',
    answer: [
      '<p>Rebasing Token可以通过特定机制调整用户显示余额或Token单位对应的资产权益。</p>',
      '<p>例如底层资产发生拆股，可以通过调整Rebase Multiplier反映新数量。</p>',
      '<p>主要风险包括交易所Indexer无法正确识别余额变化、历史账务不一致、DEX兼容性问题及多次公司行动产生累计精度差异。</p>',
      '<p>应保存Rebase Event ID、旧系数、新系数、生效时间和独立计算结果。</p>',
    ].join(''),
  },
  {
    id: 'rwa-070',
    question: 'Tokenized Asset能否作为永续合约保证金或DeFi抵押品？',
    answer: [
      '<p>可以在满足相关产品及协议规则的情况下实现，但需要额外管理：</p>',
      '<p>资产估值、Haircut、法律可执行性、赎回限制、市场流动性、智能合约风险、底层资产休市以及Wrong-way Risk。</p>',
      '<p>例如使用Tokenized Stock作为保证金，而用户同时持有该股票的杠杆多仓，股票下跌时，仓位和抵押品价值可能同时恶化。</p>',
      '<p>Tokenization提高了资产可用性，也可能增加风险传导渠道。</p>',
    ].join(''),
  },
  {
    id: 'rwa-071',
    question: 'Tokenization业务最主要的风险有哪些？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>风险类别</th><th>典型场景</th></tr></thead><tbody><tr><td>Backing Risk</td><td>Token发行量超过有效储备</td></tr><tr><td>Custody Risk</td><td>底层资产遗失或无法取回</td></tr><tr><td>Issuer Credit Risk</td><td>发行人违约或破产</td></tr><tr><td>Redemption Risk</td><td>用户无法按规则赎回</td></tr><tr><td>Liquidity Risk</td><td>Token或底层市场流动性不足</td></tr><tr><td>Smart Contract Risk</td><td>合约逻辑及权限漏洞</td></tr><tr><td>Wallet Risk</td><td>私钥及签名权限泄露</td></tr><tr><td>Oracle Risk</td><td>参考价格错误</td></tr><tr><td>Cross-chain Risk</td><td>多链资产转移异常</td></tr><tr><td>Settlement Risk</td><td>链上链下交割不一致</td></tr><tr><td>Regulatory Risk</td><td>产品或服务超出授权</td></tr><tr><td>Operational Risk</td><td>人工操作及系统故障</td></tr></tbody></table>',
      '<p>BIS也特别关注代币化资产和底层资产之间可能存在的流动性错配、赎回压力及技术风险。Executive Summary</p>',
    ].join(''),
  },
  {
    id: 'rwa-072',
    question: '什么是 Unauthorized Mint Risk？',
    answer: [
      '<p>未经授权发行Token，或者发行数量超过合法可支持资产的风险。</p>',
      '<p>主要防御包括：</p>',
      '<p>发行权限隔离、储备资产证明、Mint Quota、独立审批、唯一发行事件、跨链供应验证及实时Supply Monitoring。</p>',
      '<p>即使Mint操作来自合法管理员账户，也需要验证其是否符合资产支持及业务规则。</p>',
    ].join(''),
  },
  {
    id: 'rwa-073',
    question: '什么是 Double Minting和跨链重复发行风险？',
    answer: [
      '<p>同一个底层资产权益可能因为跨链转换、消息重复或账务处理错误，被不正确地表示为多个有效Token权益。</p>',
      '<p>防御重点是维护全局供应量、跨链消息唯一标识、锁定与释放状态、Canonical Contract及独立对账。</p>',
      '<p>不能简单认为每条链上的Token Supply都是彼此独立的资产支持义务。</p>',
    ].join(''),
  },
  {
    id: 'rwa-074',
    question: '什么是 Oracle Manipulation和Flash Loan Risk？',
    answer: [
      '<p>Oracle Manipulation是参考价格受到异常交易或错误数据影响的风险。</p>',
      '<p>Flash Loan是部分DeFi协议支持的一种在单笔链上事务内完成借入和归还的融资机制，本身可以有合法用途。</p>',
      '<p>当抵押品估值或交易逻辑过度依赖低流动性价格时，短时资金和市场活动可能放大风险。</p>',
      '<p>防御措施包括可靠价格源、时间加权价格、多来源共识、流动性门槛及严格抵押品估值规则。</p>',
    ].join(''),
  },
  {
    id: 'rwa-075',
    question: '什么是 Bridge Risk？',
    answer: [
      '<p>跨链Bridge需要正确验证不同链之间的资产锁定、销毁、发行或释放事件。</p>',
      '<p>主要风险包括消息验证失败、验证者权限失控、合约漏洞、跨链资产未到账及重复权益计算。</p>',
      '<p>建议对不同Bridge分别设置资产限额、确认规则、风险预算及应急保护政策，而不是把所有Wrapped Token视为原生资产。</p>',
    ].join(''),
  },
  {
    id: 'rwa-076',
    question: '什么是 Redemption Run（集中赎回风险）？',
    answer: [
      '<p>Redemption Liquidity Stress Test（教学模拟）：</p>',
      '<table class="notebook-table"><thead><tr><th>项目</th><th>数值</th></tr></thead><tbody><tr><td>现有可用现金</td><td>$5.0M</td></tr><tr><td>期间可实际到账的资产出售资金</td><td>$4.0M</td></tr><tr><td>赎回付款需求</td><td>$12.0M</td></tr><tr><td>流动性覆盖倍数</td><td>0.75x</td></tr><tr><td>资金缺口</td><td>$3.0M</td></tr></tbody></table>',
      '<p>只计入能够在指定窗口实际到账且可用于赎回的资金，不将所有未交割资产视为即时现金。</p>',
      '<p>即使资产支持率为100%，也不代表发行人拥有足够即时现金。</p>',
    ].join(''),
  },
  {
    id: 'rwa-077',
    question: '如果第三方Broker或Custodian倒闭，会发生什么？',
    answer: [
      '<p>需要根据底层资产法律权属、客户资产隔离、托管协议、破产法律及发行结构判断。</p>',
      '<p>资产隔离和Bankruptcy Remoteness可以降低部分风险，但不代表资产一定能够立即取回。</p>',
      '<p>即使底层股票最终能够追回，也可能发生长时间赎回暂停及流动性中断。</p>',
      '<p>需要建立第三方信用审查、资产集中度限额、替代托管及退出计划。</p>',
    ].join(''),
  },
  {
    id: 'rwa-078',
    question: '如果稳定币脱锚，会怎样影响Tokenized Assets？',
    answer: [
      '<p>假设股票价值200 USD，但用户使用USDC申购或赎回Token。</p>',
      '<p>如果USDC市场价格降至0.95 USD，而平台仍按1:1 USD计算，就可能产生资产兑换及结算差额。</p>',
      '<p>应独立管理稳定币价格、结算资产选择、Treasury Exposure、Haircut、兑换限制及赎回合同义务。</p>',
      '<p>底层股票价格稳定，不代表Tokenized Stock的所有结算风险都稳定。</p>',
    ].join(''),
  },
  {
    id: 'rwa-079',
    question: '如何防止AML、制裁及跨境合规风险？',
    answer: [
      '<p>需要结合客户KYC、钱包地址筛查、交易行为监控、资金来源核验、适用Travel Rule、地区限制及受监管产品转移权限。</p>',
      '<p>对于可转移至外部钱包的证券型Token，还需要判断后续Token转移是否必须受身份或资格限制。</p>',
      '<p>不能只在客户开户时审核一次，就默认此后所有链上持有人都符合产品准入要求。</p>',
    ].join(''),
  },
  {
    id: 'rwa-080',
    question: '如何进行Tokenization Stress Testing？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>压力情景</th><th>风险评估输出</th></tr></thead><tbody><tr><td>大规模集中赎回</td><td>现金资金缺口</td></tr><tr><td>股票暴跌30%</td><td>抵押品及做市损失</td></tr><tr><td>底层股票停牌</td><td>无法出售资产</td></tr><tr><td>周末重大市场事件</td><td>Token价格偏离</td></tr><tr><td>稳定币脱锚</td><td>结算损失</td></tr><tr><td>RPC全部不可用</td><td>链上处理积压</td></tr><tr><td>Custodian服务中断</td><td>储备验证失败</td></tr><tr><td>Bridge故障</td><td>跨链资产及供应差异</td></tr><tr><td>Smart Contract暂停</td><td>交易及赎回影响</td></tr><tr><td>Corporate Action错误</td><td>数量及账务差异</td></tr></tbody></table>',
      '<p>需要同时测试链上、链下、资金、市场和第三方风险，而不是单独测试Smart Contract。</p>',
    ].join(''),
  },
  {
    id: 'rwa-081',
    question: '全球Tokenization行业主要玩家有哪些？',
    answer: [
      '<p>截至2026年12月12日，具有代表性的行业参与者包括：</p>',
      '<table class="notebook-table"><thead><tr><th>玩家</th><th>主要定位</th></tr></thead><tbody><tr><td>Ondo Finance</td><td>股票、ETF及国债相关Token产品</td></tr><tr><td>Securitize</td><td>证券代币化及资产发行基础设施</td></tr><tr><td>xStocks / Backed</td><td>股票及ETF支持型Token</td></tr><tr><td>BlackRock</td><td>Tokenized Institutional Funds</td></tr><tr><td>Franklin Templeton</td><td>链上基金及资产管理</td></tr><tr><td>Circle</td><td>稳定币及数字资产金融基础设施</td></tr><tr><td>Paxos</td><td>稳定币、黄金及相关基础设施</td></tr><tr><td>Fireblocks</td><td>数字资产钱包及托管技术</td></tr><tr><td>BitGo</td><td>数字资产托管及机构服务</td></tr><tr><td>DTCC</td><td>传统证券存管及Tokenization</td></tr><tr><td>Chainlink</td><td>Oracle及跨链基础设施</td></tr><tr><td>JPMorgan Kinexys</td><td>机构级区块链支付及金融基础设施</td></tr></tbody></table>',
      '<p>这些是代表性参与者，并非AUM、收入或市场份额排名。</p>',
    ].join(''),
  },
  {
    id: 'rwa-082',
    question: 'xStocks和Ondo Stocks有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>xStocks</th><th>Ondo Stocks</th></tr></thead><tbody><tr><td>主要资产</td><td>股票及ETF</td><td>股票、ETF及部分ADR</td></tr><tr><td>产品性质</td><td>底层资产支持的证券价格敞口</td><td>底层证券支持的经济敞口</td></tr><tr><td>Corporate Action</td><td>Rebasing等机制</td><td>净股息再投资等机制</td></tr><tr><td>分发</td><td>合作交易所及链上生态</td><td>自有平台及合作生态</td></tr><tr><td>Mint / Redeem</td><td>根据发行及参与资格安排</td><td>根据产品及投资者资格安排</td></tr><tr><td>股东权利</td><td>不等于直接持股</td><td>不等于直接持股</td></tr></tbody></table>',
      '<p>两者均需要逐产品检查发行实体、抵押品权属、赎回资格、费用和破产保护条款。Learn +1</p>',
    ].join(''),
  },
  {
    id: 'rwa-083',
    question: '什么是 Tokenized Treasury？',
    answer: [
      '<p>Tokenized Treasury通常指将美国国债或其他政府债券相关投资权益表示为Token。</p>',
      '<p>产品可能采用基金份额、债务工具或其他资产支持结构。</p>',
      '<p>主要风险不是只有美国国债信用风险，还包括利率、产品期限、托管、发行人、赎回及链上风险。</p>',
      '<p>需要区分持有真实国债、持有国债基金，以及持有追踪国债收益的发行人债权。</p>',
    ].join(''),
  },
  {
    id: 'rwa-084',
    question: '什么是 BlackRock BUIDL和Franklin BENJI？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>产品</th><th>核心定位</th></tr></thead><tbody><tr><td>BUIDL</td><td>BlackRock的机构级Tokenized Liquidity Fund</td></tr><tr><td>BENJI / FOBXX</td><td>Franklin Templeton的链上政府货币基金相关体系</td></tr></tbody></table>',
      '<p>Franklin Templeton于2026年公布，FOBXX已使用公共区块链支持正式交易及份额所有权记录达五年。United States</p>',
      '<p>这些产品展示了Tokenization不仅可以用于股票价格敞口，还可以用于受监管基金份额及传统资产管理业务。</p>',
    ].join(''),
  },
  {
    id: 'rwa-085',
    question: '什么是 Gold-backed Token？',
    answer: [
      '<p>Gold-backed Token是由黄金资产或相关权益支持的数字Token。</p>',
      '<p>代表性产品包括PAXG和XAUT。</p>',
      '<p>其风控需要覆盖黄金实际重量、成色、托管金库、所有权、储备鉴证、兑换比例及实物赎回限制。</p>',
      '<p>例如产品以一金衡盎司为单位，就必须确保Troy Ounce、普通Ounce、克及千克之间的单位转换正确。</p>',
    ].join(''),
  },
  {
    id: 'rwa-086',
    question: 'Stablecoin、Tokenized Deposit和CBDC有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>Stablecoin</th><th>Tokenized Deposit</th><th>CBDC</th></tr></thead><tbody><tr><td>发行方</td><td>私营发行机构等</td><td>商业银行</td><td>中央银行</td></tr><tr><td>法律权益</td><td>依发行结构</td><td>银行存款债权等</td><td>中央银行货币</td></tr><tr><td>支持安排</td><td>储备资产或其他机制</td><td>银行负债体系</td><td>中央银行信用</td></tr><tr><td>主要用途</td><td>链上支付及交易</td><td>银行支付及结算</td><td>零售或批发支付</td></tr><tr><td>主要风险</td><td>脱锚、赎回及发行人风险</td><td>银行信用及技术风险</td><td>运营及制度设计风险</td></tr></tbody></table>',
      '<p>三者都可能支持数字化结算，但不能视为完全相同的金融资产。</p>',
    ].join(''),
  },
  {
    id: 'rwa-087',
    question: 'Tokenized Asset平台需要哪些牌照？',
    answer: [
      '<p>监管通常关注产品的经济实质及企业开展的活动，而不是产品是否使用Blockchain。</p>',
      '<table class="notebook-table"><thead><tr><th>地区</th><th>可能涉及的监管体系</th></tr></thead><tbody><tr><td>新加坡</td><td>SFA、CMS、AE/RMO、PSA等</td></tr><tr><td>香港</td><td>SFO相关证券活动、虚拟资产及支付监管</td></tr><tr><td>美国</td><td>证券发行、Broker-Dealer、交易场所及托管监管</td></tr><tr><td>欧盟</td><td>MiFID II、MiCA及DLT Pilot Regime等</td></tr><tr><td>英国</td><td>金融服务授权及数字证券基础设施制度</td></tr><tr><td>迪拜</td><td>VARA或其他适用金融监管</td></tr><tr><td>阿布扎比</td><td>ADGM FSRA金融服务及数字资产监管</td></tr><tr><td>瑞士</td><td>FINMA金融市场及DLT相关监管</td></tr></tbody></table>',
      '<p>如果Token本质上属于证券，获得Crypto Spot Trading Licence不代表可以直接运营该证券交易业务。</p>',
    ].join(''),
  },
  {
    id: 'rwa-088',
    question: '新加坡 MAS Project Guardian是什么？',
    answer: [
      '<p>Project Guardian 是MAS与金融机构及其他参与者推动资产代币化的重要合作计划。</p>',
      '<p>主要研究领域包括固定收益、基金、财富管理、外汇、抵押品及跨金融基础设施互操作性。</p>',
      '<p>MAS在2026年继续强调资产服务、信息披露、互操作性及风险管理标准对于Tokenization商业化的重要性。MAS +1</p>',
      '<p>参与Project Guardian并不等于相关机构获得所有代币化业务的监管批准。</p>',
    ].join(''),
  },
  {
    id: 'rwa-089',
    question: 'DTCC为什么开始进行Tokenization？',
    answer: [
      '<p>DTCC是传统证券市场重要的清算及存管基础设施集团。</p>',
      '<p>其旗下DTC于2026年10月28日启动DTCC Tokenization Service，在相关SEC No-Action Letter限定范围内，推进符合条件的证券权益代币化。</p>',
      '<p>该体系旨在将链上证券表示与传统托管、公司行动及证券权利记录连接起来。DTCC +1</p>',
      '<p>这意味着Tokenization正在从Crypto原生市场逐步进入传统金融基础设施，但相关服务仍受资产范围、参与资格及授权条件限制。</p>',
    ].join(''),
  },
  {
    id: 'rwa-090',
    question: '未来Tokenization行业最值得关注的趋势是什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>趋势</th><th>潜在价值</th></tr></thead><tbody><tr><td>Tokenized Stocks</td><td>全球证券产品分发</td></tr><tr><td>Tokenized Treasuries</td><td>链上收益及抵押品</td></tr><tr><td>Tokenized Funds</td><td>基金申购赎回自动化</td></tr><tr><td>Programmable Collateral</td><td>自动抵押品管理</td></tr><tr><td>Atomic DvP</td><td>降低部分交割风险</td></tr><tr><td>Tokenized Deposits</td><td>银行资金数字化</td></tr><tr><td>Cross-chain Interoperability</td><td>减少流动性孤岛</td></tr><tr><td>On-chain Repo</td><td>抵押融资</td></tr><tr><td>Institutional Custody</td><td>机构资产安全</td></tr><tr><td>Automated Corporate Action</td><td>连续资产服务</td></tr><tr><td>Hybrid Finance</td><td>TradFi与DeFi基础设施融合</td></tr></tbody></table>',
      '<p>最大的行业挑战仍然是法律权属、资产支持、互操作性、规模化流动性及跨系统风险治理。</p>',
    ].join(''),
  },
  {
    id: 'rwa-091',
    question: 'Tokenization Platform应该监控哪些发行风险？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>Metric</th><th>风险含义</th></tr></thead><tbody><tr><td>Mint Volume</td><td>发行规模异常</td></tr><tr><td>Unauthorized Mint</td><td>未授权发行</td></tr><tr><td>Mint Approval Failure</td><td>审批失败</td></tr><tr><td>Duplicate Mint Event</td><td>重复发行</td></tr><tr><td>Mint without Eligible Backing</td><td>缺少有效资产支持</td></tr><tr><td>Mint Quantity Mismatch</td><td>发行数量错误</td></tr><tr><td>Mint Processing Delay</td><td>发行延迟</td></tr><tr><td>Mint-to-Ledger Break</td><td>发行与账本差异</td></tr><tr><td>Supply Limit Breach</td><td>发行上限突破</td></tr><tr><td>Mint Pending Finality</td><td>链上交易未最终确认</td></tr></tbody></table>',
      '<p>对于承诺足额资产支持的产品，未经授权发行及有效储备不足应属于高优先级风险。</p>',
    ].join(''),
  },
  {
    id: 'rwa-092',
    question: 'Redemption Engine应该监控什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>Metric</th><th>风险含义</th></tr></thead><tbody><tr><td>Redemption Request Volume</td><td>赎回需求异常</td></tr><tr><td>Redemption Queue</td><td>赎回积压</td></tr><tr><td>Redemption Aging</td><td>等待时间过长</td></tr><tr><td>Redemption Failure</td><td>赎回失败</td></tr><tr><td>Token Lock Failure</td><td>Token锁定失败</td></tr><tr><td>Burn Quantity Mismatch</td><td>销毁数量错误</td></tr><tr><td>Burn without Payment</td><td>销毁后付款未完成</td></tr><tr><td>Duplicate Redemption Payment</td><td>重复付款</td></tr><tr><td>Redemption Funding Gap</td><td>赎回资金不足</td></tr><tr><td>Redemption Price Deviation</td><td>赎回报价异常</td></tr><tr><td>Redemption SLA Breach</td><td>超过约定处理期限</td></tr></tbody></table>',
      '<p>特别要持续监控已Burn但尚未付款的客户负债。</p>',
    ].join(''),
  },
  {
    id: 'rwa-093',
    question: '如何建设第三方Broker和Custodian的实时风险监控？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>监控内容</th></tr></thead><tbody><tr><td>Broker API Health</td><td>接口可用性</td></tr><tr><td>Broker Order Reject Rate</td><td>底层资产交易失败</td></tr><tr><td>Broker Execution Latency</td><td>外部执行延迟</td></tr><tr><td>Underlying Fill Rate</td><td>实际成交比例</td></tr><tr><td>Settlement Failure</td><td>底层资产交割失败</td></tr><tr><td>Custody Balance Staleness</td><td>托管数据过期</td></tr><tr><td>Eligible Reserve</td><td>合格储备数量</td></tr><tr><td>Reserve Coverage</td><td>资产支持率</td></tr><tr><td>Encumbered Asset Ratio</td><td>受限制资产比例</td></tr><tr><td>Custodian Concentration</td><td>托管集中度</td></tr><tr><td>Third-party Exposure</td><td>对手方风险</td></tr><tr><td>Cash Reconciliation Break</td><td>现金差异</td></tr></tbody></table>',
      '<p>应同时记录数据源的最后更新时间。</p>',
      '<p>不能在第三方数据已经过期时，继续将上一次的100%覆盖率显示为已经验证的当前状态。</p>',
    ].join(''),
  },
  {
    id: 'rwa-094',
    question: '如何设计链上与链下全链路中间态监控？',
    answer: [
      '<p>以用户申购Token为例的中间态监控节点：</p>',
      '<table class="notebook-table"><thead><tr><th>节点</th><th>中间态监控内容</th></tr></thead><tbody><tr><td>User Account</td><td>资金及申购权限</td></tr><tr><td>Subscription Engine</td><td>Request ID及申购数量</td></tr><tr><td>Broker Gateway</td><td>外部订单发送状态</td></tr><tr><td>Third-party Broker</td><td>成交及剩余数量</td></tr><tr><td>Settlement</td><td>待交割及已交割状态</td></tr><tr><td>Custodian</td><td>有效储备确认</td></tr><tr><td>Mint Approval</td><td>发行审批及数量</td></tr><tr><td>Wallet Signing</td><td>签名及权限</td></tr><tr><td>Smart Contract</td><td>Transaction Hash及Mint结果</td></tr><tr><td>Blockchain</td><td>Finality</td></tr><tr><td>Internal Ledger</td><td>客户Token入账</td></tr><tr><td>Reconciliation</td><td>全链路数量一致性</td></tr></tbody></table>',
      '<p>每个节点应该记录Trace ID、业务Event ID、输入输出时间、Error Code及Processing Status。</p>',
    ].join(''),
  },
  {
    id: 'rwa-095',
    question: '如何优化Tokenization告警并设计L1/L2聚合？',
    answer: [
      '<p>例如第三方Broker系统故障可能产生多个下游异常。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A["Third-party Broker Failure"] --&gt; B["L1: API Timeout"]\n A --&gt; C["L1: Order Pending"]\n C --&gt; D["L1: Settlement Delay"]\n D --&gt; E["L1: Reserve Confirmation Pending"]\n E --&gt; F["L1: Mint Backlog"]\n B --&gt; G["L2 Incident Aggregation"]\n C --&gt; G\n D --&gt; G\n E --&gt; G\n F --&gt; G\n G --&gt; H["L2: Underlying Asset Acquisition Incident"]\n H --&gt; I[影响Token及申购客户]\n H --&gt; J[风险敞口及待处理金额]\n H --&gt; K[SOP及Escalation]</code></pre>',
      '<p>已知关联关系适合采用确定性规则、时间窗口、Asset ID及订单关联ID实现。</p>',
      '<p>普通延迟类告警可以使用动态阈值和持续性过滤；未经授权Mint、真实资产缺口等重大事件不应被普通降噪机制屏蔽。</p>',
    ].join(''),
  },
  {
    id: 'rwa-096',
    question: 'AI和Machine Learning可以在哪些Tokenization场景发挥作用？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>场景</th><th>推荐技术</th></tr></thead><tbody><tr><td>Token供应量核验</td><td>确定性程序</td></tr><tr><td>储备资产对账</td><td>SQL / Rule Engine</td></tr><tr><td>Mint及Burn</td><td>Smart Contract及授权服务</td></tr><tr><td>钱包异常行为</td><td>ML及规则</td></tr><tr><td>Redemption Forecast</td><td>时间序列及预测模型</td></tr><tr><td>Token价格异常</td><td>MAD、EWMA等</td></tr><tr><td>未知风险发现</td><td>多维异常检测</td></tr><tr><td>Corporate Action解析</td><td>LLM</td></tr><tr><td>第三方合同审查</td><td>RAG及LLM辅助</td></tr><tr><td>复杂对账调查</td><td>AI Agent + MCP</td></tr><tr><td>风险事件报告</td><td>LLM辅助</td></tr><tr><td>生产钱包转账</td><td>人工授权及确定性服务</td></tr></tbody></table>',
      '<p>AI应帮助分析风险，而不是成为资产权属、资金余额及Token供应量的最终权威记录。</p>',
    ].join(''),
  },
  {
    id: 'rwa-097',
    question: '如何设计Tokenization Platform Risk Command Center？',
    answer: [
      '<p>Tokenized Asset Risk Dashboard（模拟数据教学示例）：</p>',
      '<table class="notebook-table"><thead><tr><th>KPI</th><th>数值</th><th>备注</th></tr></thead><tbody><tr><td>Total Reserve Value</td><td>$126.4M</td><td>底层有效资产</td></tr><tr><td>Outstanding Token Claims</td><td>$125.8M</td><td>未偿Token权益参考价值</td></tr><tr><td>Redemption Pending</td><td>$2.6M</td><td>待支付现金赎回</td></tr><tr><td>Redemption Liquidity</td><td>1.8x</td><td>指定窗口覆盖倍数</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>Asset</th><th>权益数量</th><th>覆盖率</th></tr></thead><tbody><tr><td>AAPL Token</td><td>120,000</td><td>100.00%</td></tr><tr><td>NVDA Token</td><td>250,000</td><td>100.20%</td></tr><tr><td>TSLA Token</td><td>80,000</td><td>99.80%</td></tr><tr><td>Gold Token</td><td>5,000</td><td>100.00%</td></tr></tbody></table>',
      '<table class="notebook-table"><thead><tr><th>系统</th><th>状态</th></tr></thead><tbody><tr><td>Blockchain / RPC</td><td>Healthy</td></tr><tr><td>Smart Contract</td><td>Healthy</td></tr><tr><td>Mint Engine</td><td>1 Asset Restricted</td></tr><tr><td>Redemption Engine</td><td>12 Pending</td></tr><tr><td>Third-party Broker</td><td>Connected</td></tr><tr><td>Custodian Data</td><td>Up to Date</td></tr><tr><td>Reconciliation</td><td>1 Reserve Break</td></tr><tr><td>Wallet Security</td><td>Normal</td></tr></tbody></table>',
      '<p>储备和待赎回负债应按互斥口径分别核算，不能仅比较两个总体金额就得出偿付能力结论。</p>',
    ].join(''),
  },
  {
    id: 'rwa-098',
    question: 'Tokenized Asset上线前需要完成哪些UAT？',
    answer: [
      '<p>Tokenization Product UAT 检查清单（通用参考，不替代正式测试证据、智能合约审计及上线审批）：</p>',
      '<table class="notebook-table"><thead><tr><th>类别</th><th>检查项</th></tr></thead><tbody><tr><td>Issuance &amp; Redemption</td><td>正常Mint及Burn流程</td></tr><tr><td>Issuance &amp; Redemption</td><td>发行数量与有效储备一致性</td></tr><tr><td>Issuance &amp; Redemption</td><td>重复发行事件防护</td></tr><tr><td>Issuance &amp; Redemption</td><td>赎回付款及费用计算</td></tr><tr><td>Issuance &amp; Redemption</td><td>Burn后付款失败场景</td></tr><tr><td>Wallet &amp; Blockchain</td><td>充值提现及链上确认</td></tr><tr><td>Wallet &amp; Blockchain</td><td>RPC故障及备用节点</td></tr><tr><td>Wallet &amp; Blockchain</td><td>Blockchain Reorg处理</td></tr><tr><td>Wallet &amp; Blockchain</td><td>多链供应量及Bridge对账</td></tr><tr><td>Wallet &amp; Blockchain</td><td>钱包签名及权限测试</td></tr><tr><td>Third-party &amp; Reconciliation</td><td>第三方Broker成交及部分成交</td></tr><tr><td>Third-party &amp; Reconciliation</td><td>Broker Timeout及未知订单状态</td></tr><tr><td>Third-party &amp; Reconciliation</td><td>证券交割失败及在途记录</td></tr><tr><td>Third-party &amp; Reconciliation</td><td>Custodian与Token Supply对账</td></tr><tr><td>Third-party &amp; Reconciliation</td><td>客户Ledger及现金对账</td></tr><tr><td>Market Risk &amp; Governance</td><td>Token价格异常及Oracle失效</td></tr><tr><td>Market Risk &amp; Governance</td><td>股票休市及周末跳空</td></tr><tr><td>Market Risk &amp; Governance</td><td>Corporate Action及Rebase</td></tr><tr><td>Market Risk &amp; Governance</td><td>集中赎回及稳定币脱锚压力测试</td></tr><tr><td>Market Risk &amp; Governance</td><td>合约升级、应急暂停及审批审计</td></tr></tbody></table>',
    ].join(''),
  },
  {
    id: 'rwa-099',
    question: '如何从零建立Tokenized Asset风险管理体系？',
    answer: [
      '<p>从零建立Tokenized Asset风险管理体系，建议分三阶段：</p>',
      '<table class="notebook-table"><thead><tr><th>阶段</th><th>重点</th><th>核心能力</th></tr></thead><tbody><tr><td>Phase 1 — Asset Safety Foundation</td><td>基础资产安全及确定性控制</td><td>Legal Structure、Custody、Wallet Security、Mint/Burn、Reserve Coverage、Broker Reconciliation、Redemption、Pricing Protection、RBAC/Audit、24/7 SOP、L1 Monitoring</td></tr><tr><td>Phase 2 — Integrated Risk</td><td>跨系统风险治理</td><td>L2聚合、中间态、赎回压力测试、跨链供应、第三方风险、流动性预测、Corporate Action、独立验证、On-chain/Off-chain Risk Command Center</td></tr><tr><td>Phase 3 — Risk Intelligence</td><td>智能风险识别</td><td>未知风险发现、Wallet Behaviour ML、AI Reconciliation、Predictive Redemption、AI Corporate Action、Oracle异常、Cross-asset Risk、KB/Skills/MCP、持续改进</td></tr></tbody></table>',
      '<p>异常发现 → 验证 → 风险审批 → 生产控制优化。</p>',
      '<p>其中资产支持验证、钱包安全、赎回及基础对账属于上线前必须解决的核心问题，不能推迟到智能化建设阶段。</p>',
    ].join(''),
  },
  {
    id: 'rwa-100',
    question: '如何成为真正的 Tokenized Asset Risk Owner？',
    answer: [
      '<p>必须能够独立掌握以下领域。</p>',
      '<table class="notebook-table"><thead><tr><th>能力</th><th>核心要求</th></tr></thead><tbody><tr><td>Product Structure</td><td>理解Token实际代表的权利</td></tr><tr><td>Traditional Finance</td><td>股票、基金、债券及清算托管</td></tr><tr><td>Blockchain</td><td>共识、交易、Finality及RPC</td></tr><tr><td>Wallet Security</td><td>私钥、MPC、Multisig</td></tr><tr><td>Smart Contract</td><td>Mint、Burn及权限</td></tr><tr><td>Issuance</td><td>底层资产取得及Token发行</td></tr><tr><td>Redemption</td><td>赎回负债及付款</td></tr><tr><td>Reconciliation</td><td>链上链下多方对账</td></tr><tr><td>Treasury</td><td>现金及稳定币管理</td></tr><tr><td>Custody</td><td>底层资产保管及法律权属</td></tr><tr><td>Pricing</td><td>Token估值及底层资产参考</td></tr><tr><td>Liquidity</td><td>二级市场及赎回流动性</td></tr><tr><td>Corporate Action</td><td>股息、拆股及Rebase</td></tr><tr><td>Regulatory</td><td>牌照及投资者保护</td></tr><tr><td>Technology Risk</td><td>全链路系统故障及恢复</td></tr><tr><td>AI</td><td>未知风险及自动化调查</td></tr><tr><td>Product Ownership</td><td>风控需求、UAT及生产交付</td></tr></tbody></table>',
      '<p>真正的Tokenized Asset风控负责人，需要确保现实世界中的资产，与区块链上的Token、平台内部账本及用户拥有的法律权益保持一致。</p>',
    ].join(''),
  }
]
