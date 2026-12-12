import type { Flashcard } from './types'

export const dataArchitectureCards: Flashcard[] = [
  {
    id: 'data-001',
    question: '什么是结构化、半结构化和非结构化数据？',
    answer: [
      '<ul><li>结构化： 有固定字段和类型，例如数据库中的订单表。</li><li>半结构化： 有一定组织形式，但结构相对灵活，例如 JSON、XML、应用日志。</li><li>非结构化： 没有固定表结构，例如 PDF、图片、录音、Lark 文档。</li></ul>',
      '<p>企业 AI 的一个重要用途，就是从非结构化数据中提取可以被系统使用的信息。</p>',
    ].join(''),
  },
  {
    id: 'data-002',
    question: '什么是 Master Data、Transaction Data 和 Reference Data？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>含义</th><th>交易平台示例</th></tr></thead><tbody><tr><td>Master Data</td><td>核心业务对象</td><td>商品、客户、LP</td></tr><tr><td>Transaction Data</td><td>业务活动记录</td><td>订单、成交、入金</td></tr><tr><td>Reference Data</td><td>标准参考信息</td><td>币种、国家代码、资产分类</td></tr><tr><td>Metadata</td><td>描述数据的数据</td><td>字段类型、更新时间、数据来源</td></tr></tbody></table>',
      '<p>例如 Symbol Master Data 应当成为不同系统识别商品的统一基础。</p>',
    ].join(''),
  },
  {
    id: 'data-003',
    question: '什么是数据源（Data Source）？',
    answer: [
      '<p>数据最初产生或被获取的位置，例如 MT Server、Pricing Engine、LP 报价接口、交易数据库或第三方供应商。</p>',
      '<p>一个系统的数据可能来自多个数据源，因此必须明确每个字段的来源、责任人以及更新机制。</p>',
    ].join(''),
  },
  {
    id: 'data-004',
    question: '什么是 Single Source of Truth（SSOT）？',
    answer: [
      '<p>指针对某项数据确定唯一权威来源。</p>',
      '<p>例如商品是否处于 Live 状态，以指定的商品主数据系统为准，而不是由 Monitor 2.0、Excel 和 PE 分别维护各自的定义。</p>',
      '<p>SSOT 不代表数据只能存储在一个地方，而是其他副本必须遵循同一个权威来源。</p>',
    ].join(''),
  },
  {
    id: 'data-005',
    question: '什么是 Schema？',
    answer: [
      '<p>Schema 是对数据结构的定义，包括字段名称、数据类型、约束、表之间的关系等。</p>',
      '<p>例如订单表：</p>',
      '<table class="notebook-table"><thead><tr><th>Field</th><th>Type</th></tr></thead><tbody><tr><td>Order_ID</td><td>BIGINT</td></tr><tr><td>Symbol</td><td>VARCHAR</td></tr><tr><td>Price</td><td>DECIMAL</td></tr><tr><td>Volume</td><td>DECIMAL</td></tr><tr><td>Created_Time</td><td>TIMESTAMP</td></tr></tbody></table>',
      '<p>Schema 发生改变时，下游 API、报表和监控系统都可能受到影响。</p>',
    ].join(''),
  },
  {
    id: 'data-006',
    question: '什么是 Data Granularity（数据粒度）？',
    answer: [
      '<p>数据记录的精细程度。</p>',
      '<p>例如报价数据可以按照不同粒度储存：</p>',
      '<ul><li>Tick Level：每一次报价。</li><li>Second Level：每秒汇总。</li><li>Minute Level：每分钟汇总。</li><li>Daily Level：每日汇总。</li></ul>',
      '<p>粒度越细，通常数据量越大，分析能力越强，但存储、传输和计算成本也更高。</p>',
    ].join(''),
  },
  {
    id: 'data-007',
    question: '什么是实时数据、近实时数据和批处理数据？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>典型处理周期</th><th>应用</th></tr></thead><tbody><tr><td>Real-time</td><td>毫秒至秒级，视业务要求</td><td>强平、订单风控</td></tr><tr><td>Near Real-time</td><td>秒至分钟级</td><td>风险敞口、异常监控</td></tr><tr><td>Batch</td><td>小时或天级</td><td>每日配置检查、财务报表</td></tr></tbody></table>',
      '<p>并非所有企业数据都需要实时化。实时化通常意味着更高的开发、运维和基础设施成本。</p>',
    ].join(''),
  },
  {
    id: 'data-008',
    question: '什么是数据时效性（Data Freshness）？',
    answer: [
      '<p>指当前可用数据距离实际业务事件发生已经过去多久。</p>',
      '<p>例如：</p>',
      '<ul><li>LP 报价产生：10:00:00</li><li>DB 完成写入：10:00:02</li><li>Monitor 获取数据：10:00:05</li></ul>',
      '<p>此时 Monitor 中的数据已经有5秒的时效差。</p>',
      '<p>数据库查询只花了10ms，并不意味着查询到的数据就是最新的。</p>',
    ].join(''),
  },
  {
    id: 'data-009',
    question: '什么是 Event Time、Processing Time 和 Ingestion Time？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>时间</th><th>定义</th></tr></thead><tbody><tr><td>Event Time</td><td>业务事件实际发生时间</td></tr><tr><td>Ingestion Time</td><td>数据进入接收系统的时间</td></tr><tr><td>Processing Time</td><td>数据被处理的时间</td></tr></tbody></table>',
      '<p>金融系统应该尽可能保留这些时间戳，以便判断延迟究竟发生在源系统、网络、数据库还是计算服务。</p>',
    ].join(''),
  },
  {
    id: 'data-010',
    question: '什么是企业数据生命周期（Data Lifecycle）？',
    answer: [
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A[Generation&lt;br/&gt;业务系统产生数据] --&gt; B[Ingestion&lt;br/&gt;API / 消息队列接入]\n B --&gt; C[Storage&lt;br/&gt;数据库 / 数据湖 / 缓存]\n C --&gt; D[Processing&lt;br/&gt;清洗、计算、聚合、校验]\n D --&gt; E[Consumption&lt;br/&gt;监控、报表、风控、AI]\n E --&gt; F[Archival &amp; Deletion&lt;br/&gt;归档、保留及合规删除]</code></pre>',
      '<p>企业数据管理不是简单地将数据放入数据库，而是对整个生命周期进行管理。</p>',
    ].join(''),
  },
  {
    id: 'data-011',
    question: 'SQL Database 和 NoSQL Database 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>对比</th><th>SQL</th><th>NoSQL</th></tr></thead><tbody><tr><td>典型产品</td><td>MySQL、PostgreSQL</td><td>MongoDB、DynamoDB</td></tr><tr><td>数据结构</td><td>关系型表结构</td><td>文档、键值、图等</td></tr><tr><td>复杂关联查询</td><td>通常擅长</td><td>取决于数据库类型</td></tr><tr><td>Schema</td><td>相对固定</td><td>相对灵活</td></tr><tr><td>常见用途</td><td>订单、账务、客户</td><td>日志、灵活业务对象、高吞吐应用</td></tr></tbody></table>',
      '<p>NoSQL 不一定比 SQL 快。数据库选型取决于实际读写模式、一致性和扩展需求。</p>',
    ].join(''),
  },
  {
    id: 'data-012',
    question: 'Primary Key、Foreign Key、Unique Key 是什么？',
    answer: [
      '<ul><li>Primary Key：唯一识别一条记录。</li><li>Foreign Key：建立表之间的关联，并可约束引用完整性。</li><li>Unique Key：限制某个字段或字段组合重复。</li></ul>',
      '<p>例如 Trade ID 是成交表的主键，Order ID 可以是关联订单表的外键。</p>',
    ].join(''),
  },
  {
    id: 'data-013',
    question: 'Database Index（数据库索引）是什么？',
    answer: [
      '<p>类似书籍目录，让数据库不必逐行扫描整张表。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n subgraph without["没有索引"]\n W1[全表扫描] --&gt; W2[逐行寻找目标]\n end\n subgraph withidx["使用树状索引"]\n I1[根节点] --&gt; I2[中间节点]\n I2 --&gt; I3[叶子 / 目标行]\n end</code></pre>',
      '<p>但索引需要占用存储空间，每次写入也可能需要更新索引，所以并非越多越好。</p>',
    ].join(''),
  },
  {
    id: 'data-014',
    question: '什么是 SQL Query Optimization？',
    answer: [
      '<p>即通过调整 SQL、索引和数据结构降低查询成本。</p>',
      '<p>常见方法：</p>',
      '<ul><li>避免不必要的 SELECT *。</li><li>对常用过滤条件建立合适的索引。</li><li>减少不必要的大表 JOIN。</li><li>使用分区和预聚合。</li><li>使用 EXPLAIN 或 EXPLAIN ANALYZE 检查执行计划，注意后者可能实际执行查询。</li></ul>',
      '<p>一个 SQL 能正常执行，不代表适合在生产环境高频运行。</p>',
    ].join(''),
  },
  {
    id: 'data-015',
    question: '什么是 ACID？',
    answer: [
      '<p>数据库事务的四个核心特性。</p>',
      '<table class="notebook-table"><thead><tr><th>特性</th><th>含义</th></tr></thead><tbody><tr><td>Atomicity</td><td>一组操作全部成功或全部失败</td></tr><tr><td>Consistency</td><td>事务遵守数据库约束和相关一致性规则</td></tr><tr><td>Isolation</td><td>并发事务按照指定隔离级别互相隔离</td></tr><tr><td>Durability</td><td>已确认提交的数据能够持久保存</td></tr></tbody></table>',
      '<p>例如账户转账不能只扣除 A 的余额，而没有增加 B 的余额。</p>',
    ].join(''),
  },
  {
    id: 'data-016',
    question: '什么是 Lock、Deadlock 和 MVCC？',
    answer: [
      '<p>Lock（锁）： 防止并发操作不恰当地修改同一资源。</p>',
      '<p>Deadlock（死锁）： 两个事务互相等待对方释放资源，无法继续执行。</p>',
      '<p>MVCC（多版本并发控制）： 利用不同版本的数据支持并发读取与写入，减少部分读写冲突。</p>',
      '<p>MVCC 并不意味着数据库完全不存在锁。PostgreSQL 就采用这种并发控制机制。</p>',
    ].join(''),
  },
  {
    id: 'data-017',
    question: '什么是 Database Replication（数据库复制）？',
    answer: [
      '<p>将主数据库的数据复制到一个或多个副本。</p>',
      '<p>Read Replica 可以分担查询压力，但异步复制会产生数据延迟。</p>',
      '<p>例如主库已经完成强平记录写入，监控系统查询副本时可能还看不到该记录。</p>',
    ].join(''),
  },
  {
    id: 'data-018',
    question: '什么是 Partitioning 和 Sharding？',
    answer: [
      '<p>Partitioning（分区）： 将大表按照日期、地区等条件拆成多个分区，通常仍由同一逻辑数据库管理。</p>',
      '<p>Sharding（分片）： 将数据分布至不同数据库节点。</p>',
      '<p>例如：</p>',
      '<ul><li>按日期拆分成交表：Partitioning。</li><li>将不同客户的数据分配至不同数据库服务器：Sharding。</li></ul>',
      '<p>Sharding 有助于水平扩展，但跨分片查询、事务和数据迁移会变复杂。</p>',
    ].join(''),
  },
  {
    id: 'data-019',
    question: 'OLTP、OLAP、Data Warehouse、Data Lake 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>主要用途</th><th>示例</th></tr></thead><tbody><tr><td>OLTP</td><td>高频业务事务</td><td>实时订单与账户余额</td></tr><tr><td>OLAP</td><td>大规模分析查询</td><td>历史风险与成交分析</td></tr><tr><td>Data Warehouse</td><td>经过组织的数据分析平台</td><td>Snowflake、Redshift</td></tr><tr><td>Data Lake</td><td>保存大量原始及处理后数据</td><td>基于 S3 的数据湖</td></tr><tr><td>Lakehouse</td><td>数据湖结合部分数据仓库能力</td><td>Delta Lake、Iceberg 相关架构</td></tr></tbody></table>',
      '<p>不应该让用于执行客户交易的 OLTP 数据库，同时承担大量历史分析任务。</p>',
    ].join(''),
  },
  {
    id: 'data-020',
    question: 'Redis 是什么？为什么不直接使用 SQL？',
    answer: [
      '<p>Redis 是以内存数据结构为核心的数据存储系统，常用于缓存、计数器、会话和快速状态读取。</p>',
      '<p>例如：</p>',
      '<table class="notebook-table"><thead><tr><th>数据</th><th>适合的存储</th></tr></thead><tbody><tr><td>当前最新报价</td><td>Redis 或其他低延迟状态存储</td></tr><tr><td>账户正式账本</td><td>具备事务和持久性保证的数据库</td></tr><tr><td>历史订单</td><td>SQL Database</td></tr><tr><td>大量历史报价</td><td>时序数据库、列式存储或数据湖</td></tr><tr><td>PDF、CSV 文件</td><td>Object Storage</td></tr></tbody></table>',
      '<p>Redis 可以提供持久化功能，但仍需根据具体配置评估故障时的数据丢失风险，不能默认当作正式财务账本。</p>',
    ].join(''),
  },
  {
    id: 'data-021',
    question: '企业系统之间有哪些数据传输方式？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>方式</th><th>时效性</th><th>典型场景</th></tr></thead><tbody><tr><td>CSV 文件交换</td><td>批量</td><td>每日配置同步</td></tr><tr><td>SQL 直连</td><td>取决于源库</td><td>内部数据查询</td></tr><tr><td>REST API</td><td>按需调用</td><td>查询商品信息</td></tr><tr><td>WebSocket</td><td>持续推送</td><td>实时行情</td></tr><tr><td>Message Queue</td><td>异步传输</td><td>告警事件</td></tr><tr><td>CDC</td><td>近实时复制</td><td>数据库变更同步</td></tr><tr><td>SFTP</td><td>批量</td><td>财务对账文件</td></tr></tbody></table>',
      '<p>企业通常同时使用多种方式，而不是全部依靠 API。</p>',
    ].join(''),
  },
  {
    id: 'data-022',
    question: '什么是 ETL 和 ELT？',
    answer: [
      '<p><strong>ETL</strong> — Extract, Transform, Load：先处理数据，再存入目标系统。</p>',
      '<p><strong>ELT</strong> — Extract, Load, Transform：先存原始数据，再利用目标平台进行处理。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n subgraph etl["ETL"]\n E1[Extract&lt;br/&gt;提取] --&gt; E2[Transform&lt;br/&gt;转换] --&gt; E3[Load&lt;br/&gt;加载]\n end\n subgraph elt["ELT"]\n L1[Extract&lt;br/&gt;提取] --&gt; L2[Load&lt;br/&gt;加载] --&gt; L3[Transform&lt;br/&gt;转换]\n end</code></pre>',
      '<p>例如不同 MT Server 的商品名称存在差异，需要统一 Symbol 格式后再进行分析。</p>',
    ].join(''),
  },
  {
    id: 'data-023',
    question: '什么是 Data Pipeline（数据管道）？',
    answer: [
      '<p>自动将数据从源系统传输到目标系统，并完成必要处理的一整套流程。</p>',
      '<p>例如：</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A[MT Server] --&gt; D[数据采集]\n B[Pricing Engine] --&gt; D\n C[Monitor 2.0] --&gt; D\n D --&gt; E[清洗与校验]\n E --&gt; F[统一数据存储]\n F --&gt; G[集中式监控平台]\n F --&gt; H[风险分析与AI]</code></pre>',
      '<p>需要同时考虑任务调度、失败重试、数据校验、访问权限及运行监控。</p>',
    ].join(''),
  },
  {
    id: 'data-024',
    question: '什么是 Batch Processing 和 Stream Processing？',
    answer: [
      '<p>Batch Processing 是积累一定数量的数据后统一处理，例如每天凌晨刷新商品配置。</p>',
      '<p>Stream Processing 是数据持续到达，系统持续计算，例如实时计算 LP 报价偏离。</p>',
      '<p>常见流处理工具包括 Flink、Spark Structured Streaming 和 Kafka Streams。</p>',
      '<p>实时交易风险适合流处理；每日配置审阅则通常使用批处理即可。</p>',
    ].join(''),
  },
  {
    id: 'data-025',
    question: '什么是 Kafka？',
    answer: [
      '<p>Kafka 是分布式事件流平台，可以理解为一个高吞吐量、可保留和重放事件的消息系统。</p>',
      '<p>Producer 负责发布事件，Consumer 负责消费事件，Topic 用于分类，Partition 支持并行处理。</p>',
      '<p>Kafka 中的事件通常可以在保留期内重新消费，而不必反复查询源数据库。</p>',
    ].join(''),
  },
  {
    id: 'data-026',
    question: 'Message Queue 和 Kafka 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>传统任务型消息队列</th><th>Kafka</th></tr></thead><tbody><tr><td>主要用途</td><td>任务分发</td><td>事件流</td></tr><tr><td>消息消费后</td><td>通常确认后移除</td><td>通常按保留策略继续保存</td></tr><tr><td>历史重放</td><td>相对有限</td><td>较擅长</td></tr><tr><td>典型场景</td><td>发送邮件、创建工单</td><td>行情、订单、风控事件</td></tr></tbody></table>',
      '<p>两者功能存在重叠，具体取决于产品及配置。</p>',
      '<p>例如 Jira 工单创建可采用任务队列；高频行情事件分发则更适合事件流平台。</p>',
    ].join(''),
  },
  {
    id: 'data-027',
    question: '什么是 CDC（Change Data Capture）？',
    answer: [
      '<p>捕获数据库中新增、修改、删除的记录，并将变更同步至下游系统。</p>',
      '<p>常见实现是读取数据库的事务日志，而不是每隔几秒扫描整张表。</p>',
      '<p>例如只有一个商品的星级从3星变成4星，CDC 可以只传输这一项变更。</p>',
      '<p>这对于数据量大、更新频繁的企业系统非常有价值。</p>',
    ].join(''),
  },
  {
    id: 'data-028',
    question: '什么是 Full Load、Incremental Load 和 Delta？',
    answer: [
      '<ul><li>Full Load：每次同步全部数据。</li><li>Incremental Load：仅同步上次之后新增或更新的数据。</li><li>Delta：描述具体发生变化的数据，包括必要时的删除记录。</li></ul>',
      '<p>例如有1,400个商品，当日只有15个配置变化，没有必要每分钟重复传输全部商品。</p>',
      '<p>增量同步需要处理删除、漏数、重复事件和同步检查点。</p>',
    ].join(''),
  },
  {
    id: 'data-029',
    question: '什么是 Push、Pull 和 Polling？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>方式</th><th>含义</th></tr></thead><tbody><tr><td>Push</td><td>源系统主动推送数据</td></tr><tr><td>Pull</td><td>目标系统主动获取数据</td></tr><tr><td>Polling</td><td>目标系统定时重复查询</td></tr></tbody></table>',
      '<p>API 可以用于 Pull，Webhook 可以用于 Push，WebSocket 可以保持长连接传输消息。</p>',
      '<p>Polling 开发简单，但频率过高会增加系统负载，频率过低则会降低时效性。</p>',
    ].join(''),
  },
  {
    id: 'data-030',
    question: '什么是 Scheduler、Cron Job 和 Workflow Orchestration？',
    answer: [
      '<p>Scheduler 负责按时间或条件触发任务。</p>',
      '<p>Cron 常用于固定时间执行脚本。</p>',
      '<p>Workflow Orchestration 负责协调多个存在依赖关系的任务，包括失败重试、前置检查及补跑。</p>',
      '<table class="notebook-table"><thead><tr><th>工具</th><th>常见用途</th></tr></thead><tbody><tr><td>Cron</td><td>简单定时脚本</td></tr><tr><td>Control-M</td><td>企业级批处理任务调度</td></tr><tr><td>Airflow</td><td>数据管道编排</td></tr><tr><td>Kubernetes CronJob</td><td>容器化定时任务</td></tr></tbody></table>',
      '<p>例如每日凌晨先获取商品主数据，再获取监控配置，最后进行差距分析；不能在上游数据尚未完成更新时提前执行下游任务。</p>',
    ].join(''),
  },
  {
    id: 'data-031',
    question: 'API 到底是什么？',
    answer: [
      '<p>API（Application Programming Interface）是系统向其他系统提供数据或功能的一种标准接口。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n A[Monitor] --&gt;|API Request| B[PE Backend]\n B --&gt; C[(PE Database)]\n C --&gt; B\n B --&gt;|API Response| A</code></pre>',
      '<p>Monitor 不需要知道 PE 数据库的内部结构，只需要遵循 API 约定发送请求。</p>',
      '<p>API 是访问系统能力的接口，不是数据库本身。</p>',
    ].join(''),
  },
  {
    id: 'data-032',
    question: 'REST API、GraphQL、gRPC 和 WebSocket 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>技术</th><th>主要特点</th><th>典型用途</th></tr></thead><tbody><tr><td>REST</td><td>通常采用 HTTP 请求响应</td><td>普通业务集成</td></tr><tr><td>GraphQL</td><td>客户端指定需要的数据字段</td><td>复杂前端查询</td></tr><tr><td>gRPC</td><td>常使用二进制序列化，支持流式调用</td><td>内部微服务</td></tr><tr><td>WebSocket</td><td>持久双向连接</td><td>实时行情与状态推送</td></tr><tr><td>FIX</td><td>金融交易消息协议</td><td>LP 报价及订单路由</td></tr></tbody></table>',
      '<p>API 不一定是 REST API。不同协议适合不同系统调用场景。</p>',
    ].join(''),
  },
  {
    id: 'data-033',
    question: 'GET、POST、PUT、PATCH 和 DELETE 是什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>HTTP Method</th><th>常见用途</th></tr></thead><tbody><tr><td>GET</td><td>获取数据</td></tr><tr><td>POST</td><td>提交数据或创建对象</td></tr><tr><td>PUT</td><td>替换指定资源</td></tr><tr><td>PATCH</td><td>部分更新资源</td></tr><tr><td>DELETE</td><td>删除资源</td></tr></tbody></table>',
      '<p>例如：</p>',
      '<p>GET /api/v1/symbols</p>',
      '<p>获取商品列表。</p>',
      '<p>PATCH /api/v1/symbols/XAUUSD</p>',
      '<p>修改黄金商品的部分配置。</p>',
      '<p>生产风控 AI 原则上应该限制在经过授权的查询工具范围内，不能任意调用修改生产数据的接口。</p>',
    ].join(''),
  },
  {
    id: 'data-034',
    question: '什么是 Endpoint、Request、Response 和 Payload？',
    answer: [
      '<p>Endpoint 是 API 的访问地址。</p>',
      '<p>Request 是调用方发送的请求，Response 是服务端返回的结果，Payload 是其中承载的业务数据。</p>',
      '<p>例如：</p>',
      '<p>{</p>',
      '<p>"symbol": "XAUUSD",</p>',
      '<p>"region": "APAC",</p>',
      '<p>"star_rating": 5,</p>',
      '<p>"status": "LIVE"</p>',
      '<p>}</p>',
      '<p>常见请求组成包括 URL、HTTP Method、Headers、Parameters、Body 及认证信息。</p>',
    ].join(''),
  },
  {
    id: 'data-035',
    question: 'API Key、Token、OAuth 2.0 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>含义</th></tr></thead><tbody><tr><td>API Key</td><td>用于识别调用方的凭证</td></tr><tr><td>Access Token</td><td>通常具有一定权限和有效期的访问凭证</td></tr><tr><td>OAuth 2.0</td><td>委托授权框架</td></tr><tr><td>JWT</td><td>一种常见的令牌表示格式</td></tr><tr><td>mTLS</td><td>客户端和服务端通过证书相互认证</td></tr></tbody></table>',
      '<p>例如 Lark App ID 和 App Secret 可以通过相应接口换取访问 Token，再使用 Token 调用被授权的 Lark API。</p>',
      '<p>这些凭证不能直接写入公开代码仓库。</p>',
    ].join(''),
  },
  {
    id: 'data-036',
    question: 'API 调用失败时如何判断原因？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>状态码</th><th>常见含义</th></tr></thead><tbody><tr><td>200</td><td>请求成功</td></tr><tr><td>400</td><td>请求参数或格式有误</td></tr><tr><td>401</td><td>缺失或无效的身份凭证</td></tr><tr><td>403</td><td>服务端拒绝访问</td></tr><tr><td>404</td><td>资源或路径不存在</td></tr><tr><td>429</td><td>请求频率超过限制</td></tr><tr><td>500</td><td>服务端内部错误</td></tr><tr><td>502</td><td>网关收到无效的上游响应</td></tr><tr><td>503</td><td>服务暂时不可用</td></tr><tr><td>504</td><td>网关等待上游响应超时</td></tr></tbody></table>',
      '<p>如果连 HTTP 状态码都没有收到，则应优先检查 DNS、路由、端口、TLS、网络连接及客户端超时设置。</p>',
    ].join(''),
  },
  {
    id: 'data-037',
    question: 'API 和直接访问数据库，哪个更好？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>维度</th><th>API</th><th>DB Direct Access</th></tr></thead><tbody><tr><td>开发成本</td><td>可能需要开发接口</td><td>有权限时可快速查询</td></tr><tr><td>灵活性</td><td>受接口设计限制</td><td>可以灵活 SQL 查询</td></tr><tr><td>安全管理</td><td>容易集中控制</td><td>需要严格管理数据库权限</td></tr><tr><td>系统耦合</td><td>相对较低</td><td>与表结构强耦合</td></tr><tr><td>性能</td><td>存在服务层开销</td><td>简单查询可能更快</td></tr><tr><td>长期维护</td><td>通常更标准</td><td>Schema 变化可能导致故障</td></tr></tbody></table>',
      '<p>我的建议是：长期跨业务系统集成优先标准 API 或数据服务；临时分析、复杂分析型查询可使用授权的只读数据库或数据仓库；高频数据同步考虑 CDC 或事件流。</p>',
      '<p>API 本身如果仍然每次扫描生产主库，同样会带来性能问题。</p>',
    ].join(''),
  },
  {
    id: 'data-038',
    question: '什么是 API Rate Limit、Pagination 和 Batch API？',
    answer: [
      '<p>Rate Limit：限制单位时间内的请求数量。</p>',
      '<p>Pagination：每次只返回部分数据。</p>',
      '<p>Batch API：一次请求处理多个对象。</p>',
      '<p>例如获取1,400个商品：</p>',
      '<table class="notebook-table"><thead><tr><th>方案</th><th>请求次数</th></tr></thead><tbody><tr><td>每次获取1个商品</td><td>1,400</td></tr><tr><td>每页100个商品</td><td>14</td></tr><tr><td>单次获取全部商品</td><td>1</td></tr></tbody></table>',
      '<p>单次获取全部数据并非一定最优，还需要考虑响应体大小、内存、超时和更新频率。</p>',
    ].join(''),
  },
  {
    id: 'data-039',
    question: '什么是 Webhook？',
    answer: [
      '<p>Webhook 是当特定事件发生时，系统主动向指定 HTTP 地址发送通知。</p>',
      '<p>例如：</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n A[Monitor触发告警] --&gt; B[Webhook]\n B --&gt; C[Jira或事件服务]\n C --&gt; D[Lark通知]</code></pre>',
      '<p>相较于每5秒查询一次 Monitor 是否有新告警，Webhook 可以在事件发生时触发后续流程。</p>',
      '<p>但需要验证来源、处理重复通知、重试及消息丢失。</p>',
    ].join(''),
  },
  {
    id: 'data-040',
    question: '什么是 MCP？它和 API 有什么关系？',
    answer: [
      '<p>MCP（Model Context Protocol）是一种用于连接 AI 应用与外部工具、资源和上下文的标准协议。</p>',
      '<p>MCP Server 可以封装 SQL、API、文件读取或其他工具能力，供 AI 应用调用。</p>',
      '<p>MCP 不会让 SQL 自动加速，也不会自动解决权限问题，更不是连接数据库的必要条件。</p>',
      '<p>一个确定性的后台程序如果只需要读取某个数据库字段，直接使用受控 SQL 或 API 往往就足够。</p>',
    ].join(''),
  },
  {
    id: 'data-041',
    question: '什么是 Server（服务器）？',
    answer: [
      '<p>服务器是为其他程序或用户提供计算、存储、网络或应用服务的计算机系统。</p>',
      '<table class="notebook-table"><thead><tr><th>类型</th><th>作用</th></tr></thead><tbody><tr><td>Application Server</td><td>运行应用程序</td></tr><tr><td>Database Server</td><td>运行数据库</td></tr><tr><td>Web Server</td><td>处理 Web 请求</td></tr><tr><td>File Server</td><td>存储与共享文件</td></tr><tr><td>GPU Server</td><td>AI 推理及训练</td></tr><tr><td>Proxy Server</td><td>转发、代理网络请求</td></tr></tbody></table>',
      '<p>一台服务器可以运行多种服务，一项服务也可以分布在多台服务器上。</p>',
    ].join(''),
  },
  {
    id: 'data-042',
    question: 'CPU、RAM、Disk、GPU 分别负责什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>资源</th><th>作用</th><th>不足时的表现</th></tr></thead><tbody><tr><td>CPU</td><td>程序计算</td><td>处理速度下降</td></tr><tr><td>RAM</td><td>临时数据与运行状态</td><td>OOM、频繁交换内存</td></tr><tr><td>Disk</td><td>持久化数据</td><td>读写缓慢、容量不足</td></tr><tr><td>GPU</td><td>大规模并行计算</td><td>AI 推理或训练缓慢</td></tr><tr><td>Network</td><td>数据传输</td><td>超时、拥堵</td></tr></tbody></table>',
      '<p>一个普通的 API 数据采集 Agent 通常不需要 GPU。如果调用的是云端 LLM API，模型计算发生在供应商服务器上。</p>',
    ].join(''),
  },
  {
    id: 'data-043',
    question: 'Physical Server、Virtual Machine 和 Container 有什么区别？',
    answer: [
      '<p>物理服务器是真实硬件；VM 是虚拟化的计算机，通常拥有独立操作系统；Container 主要隔离应用及其运行环境，并共享宿主操作系统内核。</p>',
      '<p>企业经常在 AWS EC2 虚拟机上运行多个 Container。</p>',
    ].join(''),
  },
  {
    id: 'data-044',
    question: 'Docker 是什么？',
    answer: [
      '<p>Docker 是用于构建、分发和运行容器化应用的一套工具。</p>',
      '<p>例如你开发了一个 Python AI Agent，其中包含 Python 版本、pandas、数据库驱动和其他依赖。</p>',
      '<p>通过 Docker 打包，开发人员可以让这个程序在兼容的测试及生产环境中以相对一致的方式运行，而不需要每次手动安装全部依赖。</p>',
    ].join(''),
  },
  {
    id: 'data-045',
    question: 'Dockerfile、Image、Container 和 Registry 是什么？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Dockerfile</td><td>构建应用环境的说明书</td></tr><tr><td>Docker Image</td><td>打包好的应用与依赖</td></tr><tr><td>Image Registry</td><td>存储和分发镜像的仓库，例如 ECR</td></tr><tr><td>Container</td><td>由镜像启动的运行实例</td></tr></tbody></table>',
      '<p>一个 Image 可以启动多个 Container。修改代码后通常重新构建 Image，再部署新的 Container。</p>',
    ].join(''),
  },
  {
    id: 'data-046',
    question: 'Container 删除之后，里面的数据还在吗？',
    answer: [
      '<p>如果数据只保存在容器可写层中，删除容器通常会导致这些数据丢失。</p>',
      '<p>企业应用应该通过以下方式保存持久化数据：</p>',
      '<table class="notebook-table"><thead><tr><th>方式</th><th>用途</th></tr></thead><tbody><tr><td>Docker Volume</td><td>容器持久化文件</td></tr><tr><td>Bind Mount</td><td>挂载宿主机文件目录</td></tr><tr><td>External Database</td><td>持久化业务数据</td></tr><tr><td>S3</td><td>文件、历史数据及归档</td></tr></tbody></table>',
      '<p>例如 AI Agent 可以随时重新部署，但历史风险报告应该保存在独立数据库或对象存储中。</p>',
    ].join(''),
  },
  {
    id: 'data-047',
    question: '什么是 Kubernetes（K8s）？与 Docker 有什么关系？',
    answer: [
      '<p>Docker 主要解决应用打包和容器运行问题；Kubernetes 主要解决大量容器的部署、调度、扩容和运行管理问题。</p>',
      '<p>Kubernetes 支持自动替换失败的应用实例、滚动更新和副本管理。</p>',
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Cluster</td><td>集群</td></tr><tr><td>Node</td><td>集群中的计算节点</td></tr><tr><td>Pod</td><td>Kubernetes 的基本部署单位</td></tr><tr><td>Deployment</td><td>管理应用副本及更新</td></tr><tr><td>Service</td><td>为一组 Pod 提供稳定访问入口</td></tr></tbody></table>',
      '<p>单个低频 AI Agent 不一定需要 Kubernetes，简单的容器服务可能就够了。</p>',
    ].join(''),
  },
  {
    id: 'data-048',
    question: '什么是 DEV、SIT、UAT、Staging 和 PROD？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>环境</th><th>目的</th></tr></thead><tbody><tr><td>DEV</td><td>开发</td></tr><tr><td>SIT</td><td>系统集成测试</td></tr><tr><td>UAT</td><td>业务验收</td></tr><tr><td>Staging</td><td>尽量接近生产的预上线验证</td></tr><tr><td>PROD</td><td>正式生产环境</td></tr><tr><td>Sandbox</td><td>隔离的实验环境</td></tr></tbody></table>',
      '<p>UAT 不等于必须直连生产数据库。可以使用脱敏数据、历史生产数据副本或经过审批的只读接口。</p>',
    ].join(''),
  },
  {
    id: 'data-049',
    question: '什么是 Git、CI/CD 和自动化部署？',
    answer: [
      '<p>Git 管理代码及配置的版本。</p>',
      '<p>CI（Continuous Integration）持续集成代码，执行自动化构建及测试。</p>',
      '<p>CD（Continuous Delivery / Deployment）将验证后的代码持续交付或自动部署到指定环境。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A[修改代码] --&gt; B[Git Repository]\n B --&gt; C[自动测试与安全扫描]\n C --&gt; D[Build Docker Image]\n D --&gt; E[DEV / UAT]\n E --&gt; F[审批]\n F --&gt; G[PROD Deployment]\n G --&gt; H[健康检查]\n H --&gt; I[继续运行或Rollback]</code></pre>',
      '<p>对于频繁更新的 AI Agent，CI/CD 可以显著减少人工重复部署工作。</p>',
    ].join(''),
  },
  {
    id: 'data-050',
    question: '每次优化应用都需要重新部署吗？',
    answer: [
      '<p>取决于修改的内容。</p>',
      '<table class="notebook-table"><thead><tr><th>修改内容</th><th>是否通常需要重新部署</th></tr></thead><tbody><tr><td>后端业务代码</td><td>是</td></tr><tr><td>Python 依赖库</td><td>是</td></tr><tr><td>Docker Image</td><td>是</td></tr><tr><td>数据库中的风险阈值</td><td>不一定</td></tr><tr><td>外置 Prompt</td><td>不一定</td></tr><tr><td>外置 AI Skills</td><td>不一定</td></tr><tr><td>KB 文档更新</td><td>通常只需同步或重新索引</td></tr></tbody></table>',
      '<p>好的架构应该把经常变化的业务参数、阈值、Prompt 和知识库与核心程序代码解耦，同时保留版本控制和变更审批机制。</p>',
    ].join(''),
  },
  {
    id: 'data-051',
    question: '什么是 Cloud Computing？AWS 是什么？',
    answer: [
      '<p>Cloud Computing（云计算）是通过网络按需使用计算、存储、数据库及其他技术资源。</p>',
      '<p>AWS 是云计算服务提供商。</p>',
      '<table class="notebook-table"><thead><tr><th>AWS 服务</th><th>主要作用</th></tr></thead><tbody><tr><td>EC2</td><td>虚拟服务器</td></tr><tr><td>S3</td><td>对象存储</td></tr><tr><td>RDS</td><td>托管关系型数据库</td></tr><tr><td>EKS</td><td>托管 Kubernetes</td></tr><tr><td>ECS</td><td>容器编排</td></tr><tr><td>Lambda</td><td>无服务器函数计算</td></tr><tr><td>ElastiCache</td><td>托管缓存</td></tr><tr><td>CloudWatch</td><td>监控、指标和日志</td></tr><tr><td>IAM</td><td>身份与访问权限</td></tr><tr><td>Bedrock</td><td>生成式 AI 服务</td></tr><tr><td>VPC</td><td>虚拟私有网络</td></tr><tr><td>TGW</td><td>多网络互联与路由</td></tr></tbody></table>',
      '<p>企业使用 AWS，并不意味着所有数据都必须通过公网传输。</p>',
    ].join(''),
  },
  {
    id: 'data-052',
    question: '什么是 On-premises、Private Cloud、Public Cloud 和 Hybrid Cloud？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>类型</th><th>含义</th></tr></thead><tbody><tr><td>On-premises</td><td>企业自行管理的本地基础设施</td></tr><tr><td>Private Cloud</td><td>专供某个组织使用的云环境</td></tr><tr><td>Public Cloud</td><td>AWS 等供应商提供的云服务</td></tr><tr><td>Hybrid Cloud</td><td>本地基础设施与云环境结合</td></tr><tr><td>Multi-cloud</td><td>同时使用多个云服务商</td></tr></tbody></table>',
      '<p>例如交易服务器部署在自有机房，而风控分析平台部署在 AWS，两者通过企业专用网络互联，就是一种混合基础设施架构。</p>',
    ].join(''),
  },
  {
    id: 'data-053',
    question: '什么是 Region 和 Availability Zone（AZ）？',
    answer: [
      '<p>Region 是地理区域，例如新加坡、东京或伦敦。</p>',
      '<p>AZ 是 Region 内相互隔离的基础设施位置。</p>',
      '<p>Multi-AZ 主要用于降低单个可用区故障的影响；Multi-Region 可以进一步应对区域级灾难，但成本及架构复杂度更高。</p>',
    ].join(''),
  },
  {
    id: 'data-054',
    question: '什么是 VPC、Subnet 和 CIDR？',
    answer: [
      '<p>VPC（Virtual Private Cloud）是 AWS 上逻辑隔离的虚拟网络。</p>',
      '<p>Subnet 是 VPC 内进一步划分的子网。</p>',
      '<p>CIDR 用于描述 IP 地址范围。</p>',
      '<table class="notebook-table"><thead><tr><th>CIDR 示例</th><th>地址总数（IPv4）</th></tr></thead><tbody><tr><td>10.0.0.0/16</td><td>65,536</td></tr><tr><td>10.0.1.0/24</td><td>256</td></tr><tr><td>10.0.1.0/28</td><td>16</td></tr></tbody></table>',
      '<p>实际可分配数量还需扣除云平台预留地址。</p>',
      '<p>例如可以在同一个 VPC 内，把应用服务器和数据库部署在不同 Subnet 中。</p>',
    ].join(''),
  },
  {
    id: 'data-055',
    question: '什么是 Public Subnet 和 Private Subnet？',
    answer: [
      '<p>简化示例：对外入口与内部应用分离，访问仍受路由和安全规则控制。</p>',
      '<p>Public Subnet 具有直接指向 Internet Gateway 的路由。Private Subnet 没有这样的直接公网路由，但可以通过 NAT、专用网络或其他配置访问外部服务。</p>',
      '<p>即使服务器位于 Public Subnet，也不代表它必然能被公网访问。</p>',
    ].join(''),
  },
  {
    id: 'data-056',
    question: '什么是 IP、DNS、Port 和 Firewall？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>作用</th></tr></thead><tbody><tr><td>IP Address</td><td>标识网络接口的位置</td></tr><tr><td>DNS</td><td>将域名解析为 IP 等记录</td></tr><tr><td>Port</td><td>区分服务器上的网络服务</td></tr><tr><td>Firewall</td><td>根据规则允许或拒绝网络流量</td></tr><tr><td>Routing Table</td><td>决定网络流量的下一跳</td></tr></tbody></table>',
      '<p>常见端口：</p>',
      '<table class="notebook-table"><thead><tr><th>Port</th><th>服务</th></tr></thead><tbody><tr><td>443</td><td>HTTPS</td></tr><tr><td>80</td><td>HTTP</td></tr><tr><td>22</td><td>SSH</td></tr><tr><td>3306</td><td>MySQL</td></tr><tr><td>5432</td><td>PostgreSQL</td></tr><tr><td>6379</td><td>Redis</td></tr></tbody></table>',
      '<p>端口可以自定义，因此不能只根据端口判断实际运行的服务。</p>',
    ].join(''),
  },
  {
    id: 'data-057',
    question: '为什么本地程序无法访问 192.168.x.x 的企业内部 API？',
    answer: [
      '<p>因为 192.168.x.x 属于私有 IP 地址范围，通常不能通过公共互联网直接路由到企业内部系统。</p>',
      '<p>可能的解决办法包括：</p>',
      '<ul><li>通过经过授权的企业 VPN 接入内网。</li><li>将应用部署在能够访问目标服务的内部网络。</li><li>通过 VPC Peering、TGW 或其他私有网络互联。</li><li>使用经批准的内部 API Gateway 或代理。</li></ul>',
      '<p>部署在同一个 VPC 有可能解决网络可达性问题，但仍需检查路由、Security Group、Firewall、DNS、目标端口及 API 权限。</p>',
      '<p>同域名和同网络也不是一回事。</p>',
    ].join(''),
  },
  {
    id: 'data-058',
    question: '什么是 TGW（AWS Transit Gateway）？',
    answer: [
      '<p>TGW 是 AWS 用于连接多个 VPC 和其他网络的中心路由服务。</p>',
      '<p>如果企业有多个独立业务 VPC，可以通过 TGW 集中管理它们之间的网络路由，而不需要每个 VPC 都分别建立大量点对点连接。</p>',
      '<p>但接入 TGW 不意味着所有 VPC 自动互通，还需配置相应的路由和访问控制。</p>',
    ].join(''),
  },
  {
    id: 'data-059',
    question: 'VPC Peering、TGW、VPN、Direct Connect 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>技术</th><th>主要用途</th></tr></thead><tbody><tr><td>VPC Peering</td><td>两个 VPC 直接互联</td></tr><tr><td>Transit Gateway</td><td>多个 VPC 和其他网络集中互联</td></tr><tr><td>Site-to-Site VPN</td><td>通过加密隧道连接网络</td></tr><tr><td>Direct Connect</td><td>企业与 AWS 之间的专用网络连接</td></tr><tr><td>PrivateLink</td><td>私有访问指定服务</td></tr><tr><td>VPC Endpoint</td><td>在 VPC 内私有访问受支持的服务</td></tr><tr><td>NAT Gateway</td><td>常用于私有子网发起外部连接</td></tr></tbody></table>',
      '<p>如果只是两个内部系统需要通信，未必需要 TGW；大型集团拥有大量独立网络时，TGW 的集中管理价值会更明显。</p>',
    ].join(''),
  },
  {
    id: 'data-060',
    question: 'Security Group、NACL、Load Balancer 和 API Gateway 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>组件</th><th>主要职责</th></tr></thead><tbody><tr><td>Security Group</td><td>网络接口或资源级访问控制，具备状态跟踪</td></tr><tr><td>NACL</td><td>子网级网络访问控制，无状态</td></tr><tr><td>Load Balancer</td><td>在多个后端实例之间分发请求</td></tr><tr><td>API Gateway</td><td>API 接入、认证、限流及路由等</td></tr><tr><td>WAF</td><td>Web 应用层攻击防护</td></tr><tr><td>Reverse Proxy</td><td>代理请求至后端服务</td></tr></tbody></table>',
      '<p>这些组件不是相互替代的关系。</p>',
      '<p>企业架构中通常需要同时使用多个组件，实现网络隔离、流量分发、认证和访问治理。</p>',
    ].join(''),
  },
  {
    id: 'data-061',
    question: '什么是 Bandwidth、Throughput、Latency 和 Jitter？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th><th>类比</th></tr></thead><tbody><tr><td>Bandwidth</td><td>网络理论或配置传输容量</td><td>高速公路宽度</td></tr><tr><td>Throughput</td><td>实际单位时间传输的数据量</td><td>实际通过的车辆</td></tr><tr><td>Latency</td><td>单次数据传输或处理耗时</td><td>一辆车的行驶时间</td></tr><tr><td>Jitter</td><td>延迟的波动程度</td><td>行驶时间是否稳定</td></tr><tr><td>Packet Loss</td><td>网络数据包丢失比例</td><td>部分车辆没有到达</td></tr></tbody></table>',
      '<p>高带宽不等于低延迟。</p>',
      '<p>对于交易系统，延迟是否稳定，有时比平均延迟更重要。</p>',
    ].join(''),
  },
  {
    id: 'data-062',
    question: '如何计算数据传输时间与带宽需求？',
    answer: [
      '<p>基本公式：</p>',
      '<p>T=\\frac{Data\\ Size}{Throughput}</p>',
      '<p>注意单位：</p>',
      '<ul><li>1 Byte = 8 bits。</li><li>100 Mbps 理论上相当于12.5 MB/s。</li><li>1 Gbps 理论上相当于125 MB/s。</li></ul>',
      '<p>网络传输时间计算器</p>',
      '<p>采用十进制 MB、Mbps 单位，暂不考虑额外请求延迟。数据大小（MB）</p>',
      '<p>网络带宽</p>',
      '<p>100 Mbps</p>',
      '<p>有效带宽利用率</p>',
      '<p>80%</p>',
      '<p>预计传输耗时</p>',
      '<p>1.67 分钟</p>',
      '<p>实际传输速度</p>',
      '<p>10.00 MB/s</p>',
      '<p>实际传输还受到协议开销、丢包、服务器处理速度、磁盘读写、并发和网络拥堵等因素影响。</p>',
    ].join(''),
  },
  {
    id: 'data-063',
    question: '什么是 End-to-End Latency（端到端延迟）？',
    answer: [
      '<p>指从业务事件产生到目标系统收到最终结果的总耗时。</p>',
      '<p>示例：一次风险监控请求的耗时分布</p>',
      '<p>模拟数据，仅用于说明计算方法。</p>',
      '<p>请求及网络传输</p>',
      '<p>20 ms</p>',
      '<p>API 接收与认证</p>',
      '<p>30 ms</p>',
      '<p>数据库查询</p>',
      '<p>200 ms</p>',
      '<p>业务逻辑计算</p>',
      '<p>100 ms</p>',
      '<p>响应传输及处理</p>',
      '<p>50 ms</p>',
      '<p>端到端延迟</p>',
      '<p>400 ms</p>',
      '<p>这个场景中最大的瓶颈是数据库查询，而不是网络。</p>',
      '<p>实际系统如果存在并行执行、排队和异步任务，则需要通过分布式追踪识别真正的关键路径。</p>',
    ].join(''),
  },
  {
    id: 'data-064',
    question: '什么是 P50、P95、P99 Latency？',
    answer: [
      '<p>这些指标描述延迟的分布。</p>',
      '<table class="notebook-table"><thead><tr><th>指标</th><th>示例</th><th>含义</th></tr></thead><tbody><tr><td>P50</td><td>20ms</td><td>约50%的请求在20ms内完成</td></tr><tr><td>P95</td><td>100ms</td><td>约95%的请求在100ms内完成</td></tr><tr><td>P99</td><td>800ms</td><td>约99%的请求在800ms内完成</td></tr><tr><td>Max</td><td>3,000ms</td><td>样本中的最大耗时</td></tr></tbody></table>',
      '<p>平均延迟可能掩盖少量严重超时。</p>',
      '<p>在交易和风控系统中，应该同时监控 P95、P99 和超时率，而不是只看 Average Latency。</p>',
    ].join(''),
  },
  {
    id: 'data-065',
    question: '什么是 QPS、TPS、Concurrency？',
    answer: [
      '<ul><li>QPS（Queries per Second）：每秒查询数量。</li><li>TPS（Transactions per Second）：每秒事务数量。</li><li>RPS（Requests per Second）：每秒请求数量。</li><li>Concurrency：同时处于处理过程中的任务或请求数量。</li></ul>',
      '<p>稳定状态下，可以使用 Little’s Law 进行估算：</p>',
      '<p>Concurrency \\approx RPS \\times Response\\ Time</p>',
      '<p>例如每秒1,000个请求，平均响应时间0.2秒，则平均约有200个请求同时处于系统中。</p>',
      '<p>如果响应时间增长至2秒，并发中的请求可能增长至约2,000个，进一步加重资源压力。</p>',
    ].join(''),
  },
  {
    id: 'data-066',
    question: '什么是 IOPS、Disk Throughput 和 Network Throughput？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>指标</th><th>含义</th></tr></thead><tbody><tr><td>IOPS</td><td>每秒磁盘 I/O 操作数量</td></tr><tr><td>Disk Throughput</td><td>每秒磁盘传输的数据量</td></tr><tr><td>Network Throughput</td><td>每秒网络实际传输的数据量</td></tr></tbody></table>',
      '<p>大量随机、小规模数据库读取通常更关注 IOPS。</p>',
      '<p>大型历史数据导出则更关注磁盘和网络吞吐量。</p>',
      '<p>数据库很慢但 CPU 使用率不高，可能是 Disk I/O、锁等待或者网络造成的，而不一定需要增加 CPU。</p>',
    ].join(''),
  },
  {
    id: 'data-067',
    question: '什么是 Cache、Cache Hit Rate 和 TTL？',
    answer: [
      '<p>Cache 是用于加速数据访问的缓存。</p>',
      '<p>Cache Hit Rate 是请求可以直接从缓存得到结果的比例。</p>',
      '<p>TTL（Time to Live）可以用于定义缓存数据的有效时间。</p>',
      '<p>例如1,400个商品的星级配置可以缓存一段时间，但用于实时强平判断的 Mark Price 必须满足更严格的时效性要求。</p>',
      '<p>缓存策略必须平衡读取性能与数据新鲜度。</p>',
    ].join(''),
  },
  {
    id: 'data-068',
    question: '什么是 Vertical Scaling 和 Horizontal Scaling？',
    answer: [
      '<p><strong>Vertical Scaling</strong>：增强单台机器的能力。</p>',
      '<p><strong>Horizontal Scaling</strong>：增加运行实例数量。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n subgraph vert["Vertical Scaling"]\n V1[单机] --&gt; V2[更大 CPU / RAM / Disk]\n end\n subgraph horiz["Horizontal Scaling"]\n H1[实例1] --- H2[实例2] --- H3[实例N]\n end</code></pre>',
      '<p>Vertical Scaling 简单，但单台机器存在容量上限。Horizontal Scaling 扩展空间更大，但需要考虑状态管理、负载分配及数据一致性。</p>',
    ].join(''),
  },
  {
    id: 'data-069',
    question: '什么是 Connection Pool、Thread Pool 和 Backpressure？',
    answer: [
      '<p>Connection Pool：重复使用已经建立的数据库或网络连接，避免频繁建立连接。</p>',
      '<p>Thread Pool：限制和复用执行线程，控制并行任务数量。</p>',
      '<p>Backpressure：当下游处理速度不足时，通过减慢上游、限制接收速率或缓冲等机制保护系统。</p>',
      '<p>例如一个 AI Agent 同时启动1,000个数据库查询，可能耗尽数据库连接。合理的方案是限制并发、复用连接、设置查询超时并控制队列长度。</p>',
      '<p>连接池越大也不一定越好，过多并发连接反而可能降低数据库性能。</p>',
    ].join(''),
  },
  {
    id: 'data-070',
    question: '企业系统性能下降时，应该怎样优化？',
    answer: [
      '<p>先测量瓶颈，再选择优化方式。</p>',
      '<table class="notebook-table"><thead><tr><th>发现的问题</th><th>对应优化方向</th></tr></thead><tbody><tr><td>SQL 查询慢</td><td>索引、执行计划、分区</td></tr><tr><td>主库读取压力大</td><td>Read Replica、CDC、Cache</td></tr><tr><td>API 请求次数太多</td><td>Batch、Pagination、Delta</td></tr><tr><td>网络传输慢</td><td>压缩、减少数据量、优化部署位置</td></tr><tr><td>CPU 使用率过高</td><td>优化算法、扩容</td></tr><tr><td>内存不足</td><td>分批处理、减少对象、扩容</td></tr><tr><td>消息堆积</td><td>增加 Consumer、限流</td></tr><tr><td>AI 推理过慢</td><td>减少 Token、缩小模型、异步处理</td></tr></tbody></table>',
      '<p>性能优化的目标不应该是所有环节都达到最快，而是以合理成本满足业务规定的性能要求。</p>',
    ].join(''),
  },
  {
    id: 'data-071',
    question: 'Availability、Reliability、Resilience 和 Durability 有什么区别？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>Availability</td><td>系统处于可用状态的程度</td></tr><tr><td>Reliability</td><td>系统在一定时间内正确执行功能的能力</td></tr><tr><td>Resilience</td><td>遭遇故障后维持或恢复服务的能力</td></tr><tr><td>Durability</td><td>数据长期不丢失的能力</td></tr><tr><td>Fault Tolerance</td><td>部分组件故障时系统仍可提供服务的能力</td></tr></tbody></table>',
      '<p>一个数据库可能具有很高的数据持久性，但在维护期间暂时不可访问。这就是 Durability 和 Availability 的区别。</p>',
    ].join(''),
  },
  {
    id: 'data-072',
    question: '什么是 SLA、SLO 和 SLI？',
    answer: [
      '<ul><li>SLA：服务级别协议，可能包含合同承诺。</li><li>SLO：服务需要达到的目标。</li><li>SLI：用于衡量目标的实际指标。</li></ul>',
      '<p>例如某 API 的 SLA 为99.9%可用性，内部 SLO 为99.95%，SLI 则为实际成功请求比例或可用时间比例。</p>',
      '<p>可用率与允许停机时间</p>',
      '<p>99%</p>',
      '<p>99.9%</p>',
      '<p>99.99%</p>',
      '<p>99.999%</p>',
      '<p>每年允许停机</p>',
      '<p>8.76 小时</p>',
      '<p>平均每月允许停机</p>',
      '<p>43.80 分钟</p>',
      '<p>按365天及时间可用率计算；实际 SLA 可能存在维护窗口、统计口径等特殊约定。</p>',
    ].join(''),
  },
  {
    id: 'data-073',
    question: '什么是 HA（High Availability）和 SPOF（Single Point of Failure）？',
    answer: [
      '<p>HA 是通过冗余设计降低服务中断概率。</p>',
      '<p>SPOF 是某一个组件发生故障就可能导致整个系统无法运行的单点。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart LR\n subgraph spof["单点架构"]\n U1[用户] --&gt; A1[单应用节点]\n A1 --&gt; D1[(单库)]\n end\n subgraph ha["冗余架构"]\n U2[用户] --&gt; LB[负载均衡]\n LB --&gt; A2[应用 A]\n LB --&gt; A3[应用 B]\n A2 --&gt; D2[(主库)]\n A3 --&gt; D2\n D2 -.-&gt; D3[(副本)]\n end</code></pre>',
      '<p>冗余必须覆盖应用、数据库、网络和关键依赖。图中仅展示应用层冗余，负载均衡及数据库层本身也需要具备相应可靠性。</p>',
    ].join(''),
  },
  {
    id: 'data-074',
    question: '什么是 Active-Active、Active-Passive 和 Failover？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>模式</th><th>含义</th></tr></thead><tbody><tr><td>Active-Active</td><td>多个节点同时提供服务</td></tr><tr><td>Active-Passive</td><td>主节点工作，备用节点待命</td></tr><tr><td>Failover</td><td>故障时切换至备用节点</td></tr><tr><td>Failback</td><td>恢复后切回原节点</td></tr><tr><td>Fallback</td><td>原方案不可用时采用替代方案</td></tr></tbody></table>',
      '<p>例如 Kraken 行情源异常后切换到其他报价源属于业务层面的 Fallback；数据库主节点故障后由备用节点接管则属于 Failover。</p>',
      '<p>Active-Active 对有状态系统而言通常需要额外考虑写入冲突和一致性。</p>',
    ].join(''),
  },
  {
    id: 'data-075',
    question: '什么是 Backup、Snapshot、Replication 和 Disaster Recovery？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>机制</th><th>作用</th></tr></thead><tbody><tr><td>Backup</td><td>保存可恢复的数据备份</td></tr><tr><td>Snapshot</td><td>保存某时间点的存储状态</td></tr><tr><td>Replication</td><td>将数据变化复制到其他节点</td></tr><tr><td>Point-in-Time Recovery</td><td>恢复至指定历史时间点</td></tr><tr><td>Disaster Recovery</td><td>大规模故障后的完整恢复方案</td></tr></tbody></table>',
      '<p>Replication 不等于 Backup。</p>',
      '<p>如果有人误删除主库数据，删除操作可能同步至副本。此时需要通过历史备份或时间点恢复找回数据。</p>',
    ].join(''),
  },
  {
    id: 'data-076',
    question: '什么是 RTO 和 RPO？',
    answer: [
      '<p>RTO（Recovery Time Objective）：允许系统在灾难后多长时间恢复。</p>',
      '<p>RPO（Recovery Point Objective）：允许损失多少时间范围内的数据。</p>',
      '<p>以下是示意性的业务要求，并非统一行业标准：</p>',
      '<table class="notebook-table"><thead><tr><th>系统</th><th>RTO 目标</th><th>RPO 目标</th></tr></thead><tbody><tr><td>交易核心账本</td><td>1分钟</td><td>接近0</td></tr><tr><td>风险监控</td><td>5分钟</td><td>30秒</td></tr><tr><td>普通分析报表</td><td>4小时</td><td>1小时</td></tr><tr><td>内部 KB</td><td>24小时</td><td>24小时</td></tr></tbody></table>',
      '<p>具体目标应由业务重要性、法规要求、技术能力和成本共同决定。</p>',
    ].join(''),
  },
  {
    id: 'data-077',
    question: '什么是 Timeout、Retry、Exponential Backoff 和 Circuit Breaker？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>机制</th><th>作用</th></tr></thead><tbody><tr><td>Timeout</td><td>限制单次等待时间</td></tr><tr><td>Retry</td><td>失败后重新尝试</td></tr><tr><td>Exponential Backoff</td><td>逐步增加重试间隔</td></tr><tr><td>Jitter</td><td>在重试间隔中引入随机性</td></tr><tr><td>Circuit Breaker</td><td>持续失败时暂时停止调用异常服务</td></tr></tbody></table>',
      '<p>例如 PE API 已经故障，如果每个 Monitor 实例都不停重试，可能导致故障进一步扩大。</p>',
      '<p>应当限制重试次数，使用退避机制，并根据业务判断该显示旧数据、暂停计算还是发出告警。</p>',
    ].join(''),
  },
  {
    id: 'data-078',
    question: '什么是 Idempotency、Duplicate Event 和 Exactly-once？',
    answer: [
      '<p>Idempotency（幂等性）指同一操作执行多次，不会产生额外的预期业务副作用。</p>',
      '<p>例如同一条风险告警由于网络重试发送三次，Jira 只能创建一个对应工单。</p>',
      '<p>实现方式包括：</p>',
      '<ul><li>唯一 Event ID。</li><li>Idempotency Key。</li><li>数据库唯一约束。</li><li>消费记录和去重机制。</li></ul>',
      '<p>消息系统的 Exactly-once 保证通常有适用范围，不能直接理解为整个分布式系统绝不会出现重复业务操作。</p>',
    ].join(''),
  },
  {
    id: 'data-079',
    question: '什么是 Monitoring、Logging、Tracing 和 Observability？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>技术</th><th>回答的问题</th></tr></thead><tbody><tr><td>Metrics</td><td>系统是否异常，异常程度如何？</td></tr><tr><td>Logs</td><td>发生了什么具体事件？</td></tr><tr><td>Traces</td><td>请求经过哪些节点，每个节点耗时多少？</td></tr><tr><td>Observability</td><td>能否结合这些信息理解系统内部状态？</td></tr></tbody></table>',
      '<p>典型工具包括 Prometheus、Grafana、ELK、OpenTelemetry、Datadog、CloudWatch。</p>',
      '<p>这也是跨系统中间态监控的重要基础：每个节点不仅要知道是否正常运行，还要知道请求何时进入、何时离开及处理结果是什么。</p>',
    ].join(''),
  },
  {
    id: 'data-080',
    question: '什么是 Health Check、Heartbeat、Chaos Testing 和 Load Testing？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>技术</th><th>用途</th></tr></thead><tbody><tr><td>Health Check</td><td>检查服务是否正常及能够提供服务</td></tr><tr><td>Heartbeat</td><td>定期发送存活信号</td></tr><tr><td>Load Testing</td><td>测试预期流量下的系统表现</td></tr><tr><td>Stress Testing</td><td>测试超出设计容量时的表现</td></tr><tr><td>Soak Testing</td><td>验证长时间运行稳定性</td></tr><tr><td>Chaos Testing</td><td>在受控条件下模拟组件故障</td></tr></tbody></table>',
      '<p>特别需要注意：服务发送 Heartbeat，只能证明相应探测机制仍然工作，不代表业务数据正确。</p>',
      '<p>例如 Pricing Engine 仍在发送心跳，但所有报价已经停止更新。因此必须同时监控系统存活状态和业务数据时效性。</p>',
    ].join(''),
  },
  {
    id: 'data-081',
    question: 'Authentication 和 Authorization 有什么区别？',
    answer: [
      '<p>Authentication（身份认证）：确认你是谁。</p>',
      '<p>Authorization（权限授权）：确认你可以做什么。</p>',
      '<p>例如：</p>',
      '<ul><li>AI Agent 成功登录数据库，代表 Authentication 成功。</li><li>AI Agent 只能读取商品表、不能读取客户 KYC 信息，属于 Authorization 控制。</li></ul>',
      '<p>拥有 API Key 不代表拥有所有 API 的访问权限。</p>',
    ].join(''),
  },
  {
    id: 'data-082',
    question: '什么是 RBAC、ABAC 和 Least Privilege？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>RBAC</td><td>基于角色分配权限</td></tr><tr><td>ABAC</td><td>基于用户、资源及环境属性分配权限</td></tr><tr><td>Least Privilege</td><td>只授予完成工作所需要的最小权限</td></tr><tr><td>Zero Trust</td><td>不因网络位置或身份历史而默认信任请求</td></tr></tbody></table>',
      '<p>例如针对企业 AI 风控系统，可以设计：</p>',
      '<table class="notebook-table"><thead><tr><th>权限级别</th><th>权限范围</th></tr></thead><tbody><tr><td>L0</td><td>读取 SOP、公开内部知识库</td></tr><tr><td>L1</td><td>读取授权范围内的风险数据</td></tr><tr><td>L2</td><td>敏感客户数据，默认拒绝、单独审批</td></tr><tr><td>L3</td><td>生产动作权限，不直接授予 AI</td></tr></tbody></table>',
      '<p>对于 AI Agent，权限控制应由实际执行工具和底层服务强制实施，而不是只在 Prompt 里要求 AI 不做某件事。</p>',
    ].join(''),
  },
  {
    id: 'data-083',
    question: '什么是 Data Encryption、TLS 和 KMS？',
    answer: [
      '<p>数据加密主要分为两种：</p>',
      '<table class="notebook-table"><thead><tr><th>类型</th><th>含义</th></tr></thead><tbody><tr><td>Encryption at Rest</td><td>数据存储时加密</td></tr><tr><td>Encryption in Transit</td><td>数据传输时加密</td></tr></tbody></table>',
      '<p>TLS 是保护网络通信的协议，HTTPS 通常基于 TLS。</p>',
      '<p>KMS（Key Management Service）用于管理加密密钥及相关操作。</p>',
      '<p>即使通过企业内网调用 API，敏感数据仍然需要适当的加密和认证措施。</p>',
    ].join(''),
  },
  {
    id: 'data-084',
    question: '什么是 Secret Management？',
    answer: [
      '<p>对数据库密码、API Key、Token、App Secret 等敏感凭证进行集中管理。</p>',
      '<p>常见工具包括 AWS Secrets Manager、HashiCorp Vault 和 Azure Key Vault。</p>',
      '<p>不好的做法是将数据库账号密码直接写入 Python 源码并上传 Git。</p>',
      '<p>更合理的方式是让应用通过经过授权的服务身份，在运行时取得必要凭证，并支持凭证轮换、审计和失效。</p>',
    ].join(''),
  },
  {
    id: 'data-085',
    question: '什么是 PII、Data Masking、Anonymization 和 Tokenization？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>含义</th></tr></thead><tbody><tr><td>PII</td><td>可以识别个人身份的信息</td></tr><tr><td>Data Masking</td><td>隐藏或替换部分敏感字段</td></tr><tr><td>Anonymization</td><td>降低数据识别到特定个人的可能性，并使其不能被合理重新识别</td></tr><tr><td>Pseudonymization</td><td>使用替代标识，仍可能通过额外信息恢复关联</td></tr><tr><td>Tokenization</td><td>使用替代 Token 代表原始敏感值</td></tr></tbody></table>',
      '<p>例如风控算法测试通常需要客户交易行为，但不一定需要客户姓名、身份证号码和住址。</p>',
      '<p>因此可以保留必要的交易特征，并使用替代客户 ID。</p>',
    ].join(''),
  },
  {
    id: 'data-086',
    question: '什么是 Data Quality（数据质量）？',
    answer: [
      '<p>企业数据质量至少需要关注六个维度。</p>',
      '<table class="notebook-table"><thead><tr><th>维度</th><th>示例</th></tr></thead><tbody><tr><td>Accuracy 准确性</td><td>报价数值是否正确</td></tr><tr><td>Completeness 完整性</td><td>是否缺少部分商品</td></tr><tr><td>Consistency 一致性</td><td>PE 与 Monitor 的商品状态是否一致</td></tr><tr><td>Timeliness 时效性</td><td>当前报价是否已经过期</td></tr><tr><td>Uniqueness 唯一性</td><td>是否存在重复成交记录</td></tr><tr><td>Validity 有效性</td><td>星级是否属于1–5范围</td></tr></tbody></table>',
      '<p>对于风控系统，数据源异常本身就是一个重要风险事件。</p>',
      '<p>不能因为数据库返回了数据，就认为数据一定有效。</p>',
    ].join(''),
  },
  {
    id: 'data-087',
    question: '什么是 Data Lineage、Data Catalog 和 Data Dictionary？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>作用</th></tr></thead><tbody><tr><td>Data Lineage</td><td>追踪数据来源及上下游处理过程</td></tr><tr><td>Data Catalog</td><td>企业数据资产的统一目录</td></tr><tr><td>Data Dictionary</td><td>定义字段含义、类型及业务口径</td></tr><tr><td>Data Owner</td><td>对数据业务定义及治理负责</td></tr><tr><td>Data Steward</td><td>负责日常数据质量和治理工作</td></tr></tbody></table>',
      '<p>例如 Monitor 中的 Spread 字段，需要明确：</p>',
      '<p>它来自哪个报价源、是否为 Ask 减 Bid、使用什么单位、是否经过聚合，以及哪个团队负责其定义。</p>',
      '<p>否则不同团队可能使用同一个字段名称，却在讨论不同的业务指标。</p>',
    ].join(''),
  },
  {
    id: 'data-088',
    question: '什么是 Data Reconciliation（数据对账）？',
    answer: [
      '<p>验证两个或多个系统的数据在规定业务口径和时间点上是否一致。</p>',
      '<p>例如交易平台可以执行以下对账：</p>',
      '<table class="notebook-table"><thead><tr><th>源系统</th><th>目标系统</th><th>对账内容</th></tr></thead><tbody><tr><td>Matching Engine</td><td>Trade DB</td><td>成交笔数、金额</td></tr><tr><td>Trade DB</td><td>Ledger</td><td>手续费、PNL、余额变动</td></tr><tr><td>MT Server</td><td>PE</td><td>商品数量与状态</td></tr><tr><td>PE</td><td>Monitor</td><td>LP 配置与报价覆盖</td></tr><tr><td>DB Primary</td><td>Replica</td><td>数据同步状态</td></tr></tbody></table>',
      '<p>对账应考虑时间截点、数据复制延迟、重复数据、舍入规则及合法的业务差异，避免产生大量误报。</p>',
    ].join(''),
  },
  {
    id: 'data-089',
    question: '什么是 Data Contract、Schema Evolution 和 API Versioning？',
    answer: [
      '<p>Data Contract 是上下游系统对数据字段、类型、业务含义、质量和交付方式的约定。</p>',
      '<p>Schema Evolution 是在系统运行过程中对数据结构进行演进。</p>',
      '<p>API Versioning 是对 API 接口进行版本管理。</p>',
      '<p>例如 PE 原来提供：</p>',
      '<p>{</p>',
      '<p>"symbol": "XAUUSD",</p>',
      '<p>"star_rating": 5</p>',
      '<p>}</p>',
      '<p>后来把 star_rating 改成 pricing_score，如果没有兼容机制，下游 Monitor 可能直接报错。</p>',
      '<p>因此企业系统需要向后兼容、版本控制、变更通知、测试及明确的旧版本下线计划。</p>',
    ].join(''),
  },
  {
    id: 'data-090',
    question: '什么是 Data Governance、Audit Trail 和 Data Retention？',
    answer: [
      '<p>Data Governance 是企业针对数据所有权、权限、安全、质量、使用和生命周期建立的一套管理制度。</p>',
      '<p>Audit Trail 是可用于追溯操作的审计记录。</p>',
      '<p>Data Retention 是数据保留期限及删除规则。</p>',
      '<p>例如每次 AI Agent 调用企业内部数据，都可以记录必要的审计信息：</p>',
      '<ul><li>调用人及 Agent 身份。</li><li>调用时间、访问对象及授权结果。</li><li>执行的工具、查询范围及返回状态。</li><li>是否触发后续动作、是否经过审批。</li><li>对应的模型、Prompt 及工具版本。</li></ul>',
      '<p>同时应避免审计日志自身泄露密码、Token 或不必要的客户敏感信息。API 的身份认证、对象级权限及字段级权限都是重要安全控制。</p>',
    ].join(''),
  },
  {
    id: 'data-091',
    question: '什么是 KB（Knowledge Base）？与 Database 有什么区别？',
    answer: [
      '<p>KB 是经过组织、可以被人或程序检索使用的知识集合。</p>',
      '<table class="notebook-table"><thead><tr><th>类型</th><th>主要保存内容</th></tr></thead><tbody><tr><td>Database</td><td>订单、报价、账户、配置</td></tr><tr><td>Knowledge Base</td><td>SOP、系统架构、业务定义</td></tr><tr><td>Vector Database</td><td>向量及相关索引、元数据</td></tr><tr><td>Data Warehouse</td><td>历史业务分析数据</td></tr><tr><td>Git Repository</td><td>代码、Skills、版本化文档</td></tr></tbody></table>',
      '<p>KB 可以使用数据库、文件系统、搜索引擎或对象存储作为底层实现，并不一定需要 Vector Database。</p>',
      '<p>例如企业 Risk KB 可以保存：</p>',
      '<ul><li>各 BU 的风险指标定义。</li><li>告警排查 SOP。</li><li>系统上下游关系。</li><li>历史风险事件及处理结果。</li><li>业务术语、数据字典、升级路径。</li></ul>',
    ].join(''),
  },
  {
    id: 'data-092',
    question: '什么是 RAG（Retrieval-Augmented Generation）？',
    answer: [
      '<p>RAG 是让 AI 在生成答案之前，先检索相关外部知识，再结合检索结果回答问题的方法。</p>',
      '<p>RAG 可以改善企业专有知识的使用效率，但不会自动保证答案正确。</p>',
      '<p>例如 LLM 不一定知道公司内部的 OZ、MAHI 路由架构，但可以通过检索内部架构文档获得相关上下文。</p>',
    ].join(''),
  },
  {
    id: 'data-093',
    question: '什么是 Embedding、Vector Database 和 Semantic Search？',
    answer: [
      '<p>Embedding 是将文本、图片等数据转换为数字向量表示。</p>',
      '<p>Vector Database 用于存储、索引和检索这些向量。</p>',
      '<p>Semantic Search 根据语义相似程度寻找相关内容，而不只是匹配关键词。</p>',
      '<p>例如用户搜索：</p>',
      '<p>为什么 LP 行情突然没有更新？</p>',
      '<p>即使 SOP 中使用的是「Quote Feed Stale」或「Market Data Interruption」，语义检索也可能找到相关文档。</p>',
      '<p>但涉及准确的 Symbol、Trade ID、Error Code 时，传统关键词搜索和 SQL 查询通常更可靠。</p>',
    ].join(''),
  },
  {
    id: 'data-094',
    question: '什么是 Chunking、Top-K、Hybrid Search 和 Reranking？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>技术</th><th>含义</th></tr></thead><tbody><tr><td>Chunking</td><td>将长文档切分为适合检索的片段</td></tr><tr><td>Top-K</td><td>获取排名靠前的 K 个检索结果</td></tr><tr><td>Hybrid Search</td><td>结合关键词与向量搜索</td></tr><tr><td>Reranking</td><td>对初步检索结果再次排序</td></tr><tr><td>Metadata Filtering</td><td>根据 BU、文档版本、日期等过滤</td></tr></tbody></table>',
      '<p>例如将完整的强平 SOP 拆解为触发条件、计算逻辑、异常处理和升级路径等片段，有助于提升 AI 检索的针对性。</p>',
      '<p>Chunk 太小可能丢失上下文，太大则可能引入无关内容，增加 Token 成本。</p>',
    ].join(''),
  },
  {
    id: 'data-095',
    question: '企业 KB 应该存在哪里？Git、Lark、S3 还是 Vector DB？',
    answer: [
      '<p>这些组件可以同时存在，承担不同职责。</p>',
      '<table class="notebook-table"><thead><tr><th>组件</th><th>适合承担的角色</th></tr></thead><tbody><tr><td>Git</td><td>Skills、技术文档及版本管理</td></tr><tr><td>Lark Wiki</td><td>业务人员维护知识</td></tr><tr><td>S3</td><td>文件及原始数据持久化</td></tr><tr><td>Vector DB</td><td>语义检索</td></tr><tr><td>SQL DB</td><td>权限、文档状态、审计等结构化数据</td></tr></tbody></table>',
      '<p>不应该把 Vector DB 默认视为全部知识的唯一权威来源。</p>',
    ].join(''),
  },
  {
    id: 'data-096',
    question: '如何保证 KB 数据时效性？',
    answer: [
      '<p>KB 与传统数据库一样，也存在更新延迟。</p>',
      '<p>例如业务人员10:00修改 SOP，10:05完成知识库同步，10:08完成向量索引更新，那么 AI 在这之前可能仍检索到旧版 SOP。</p>',
      '<p>需要设计：</p>',
      '<ul><li>定时同步或事件触发同步。</li><li>文档版本号和更新时间。</li><li>新增、修改及删除内容的增量处理。</li><li>失效知识清理机制。</li><li>文档权限同步。</li><li>最后一次成功索引时间监控。</li></ul>',
      '<p>对于实时价格和账户余额，不建议仅依靠 RAG。应通过 SQL、API 或实时数据工具直接获取。</p>',
    ].join(''),
  },
  {
    id: 'data-097',
    question: '什么是 AI Agent、Skills、Tools、Workflow 和 MCP？',
    answer: [
      '<table class="notebook-table"><thead><tr><th>概念</th><th>主要职责</th></tr></thead><tbody><tr><td>LLM</td><td>理解、推理及生成内容</td></tr><tr><td>Agent</td><td>根据目标选择步骤及调用工具</td></tr><tr><td>Skill</td><td>封装可复用的任务指令、流程或相关资源</td></tr><tr><td>Tool</td><td>提供查询数据、执行函数等具体能力</td></tr><tr><td>Workflow</td><td>编排执行步骤及依赖</td></tr><tr><td>MCP</td><td>标准化连接外部上下文和工具</td></tr><tr><td>RAG</td><td>检索并提供相关知识</td></tr></tbody></table>',
      '<p>例如一个报价异常排查 Agent：</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A[接收告警] --&gt; B[加载Pricing Skill]\n B --&gt; C[查询KB中的SOP]\n B --&gt; D[调用SQL / API工具]\n C --&gt; E[整合排查信息]\n D --&gt; E\n E --&gt; F[LLM生成分析报告]\n F --&gt; G[人工复核与升级]</code></pre>',
      '<p>确定性的计算应尽量由程序和规则引擎完成，AI 更适合辅助理解、分析、解释和处理非结构化信息。</p>',
    ].join(''),
  },
  {
    id: 'data-098',
    question: 'AI Agent 接入企业数据库，会对生产系统造成什么风险？',
    answer: [
      '<p>主要风险可以分为六类。</p>',
      '<table class="notebook-table"><thead><tr><th>风险</th><th>解决方向</th></tr></thead><tbody><tr><td>大量 SQL 查询拖慢主库</td><td>只读副本、分析库、查询限额</td></tr><tr><td>并发调用耗尽资源</td><td>限流、连接池、并发控制</td></tr><tr><td>泄露敏感客户数据</td><td>字段权限、脱敏、访问审计</td></tr><tr><td>生成错误 SQL</td><td>固定查询模板、参数校验</td></tr><tr><td>调用成本失控</td><td>Token、工具调用次数及预算控制</td></tr><tr><td>执行错误生产操作</td><td>只读工具、人工审批、确定性执行</td></tr></tbody></table>',
      '<p>企业还需要防范 Prompt Injection，例如知识库中的恶意文档试图诱导 AI 读取其他 BU 的数据。</p>',
      '<p>RAG 检索到的内容应作为不可信数据处理，不能赋予它修改系统权限或调用任意工具的能力。</p>',
    ].join(''),
  },
  {
    id: 'data-099',
    question: '如何从零设计一个企业级数据监控平台？',
    answer: [
      '<p>以你的 Pricing 集中式监控平台和 Monitor 2.0 为例，可以采用以下参考架构。</p>',
      '<p>Enterprise Risk Data Architecture</p>',
      '<p>企业风控数据平台参考设计</p>',
      '<p>每一层都需要明确设计责任。</p>',
      '<table class="notebook-table"><thead><tr><th>层级</th><th>需要确认的问题</th><th>典型负责团队</th></tr></thead><tbody><tr><td>数据源</td><td>数据从哪里来、字段含义</td><td>BU / System Owner</td></tr><tr><td>数据接入</td><td>API、SQL、CDC、更新频率</td><td>Backend / Data Engineer</td></tr><tr><td>网络</td><td>VPC、TGW、端口、路由</td><td>Infrastructure / Network</td></tr><tr><td>部署</td><td>Server、Container、CI/CD</td><td>DevOps</td></tr><tr><td>存储</td><td>DB、Redis、索引、备份</td><td>DBA / Data Engineer</td></tr><tr><td>数据安全</td><td>RBAC、PII、审计</td><td>Security</td></tr><tr><td>业务计算</td><td>指标、阈值、排查逻辑</td><td>Risk BU</td></tr><tr><td>AI</td><td>Agent、MCP、RAG、Skills</td><td>AI Team</td></tr><tr><td>验收</td><td>时效性、准确性、性能</td><td>Product / Risk Owner</td></tr></tbody></table>',
      '<p>你的职责不一定是亲自开发所有组件，而是能够判断架构是否合理、拆解依赖、明确责任边界以及制定验收标准。</p>',
      '<p>这张图属于参考架构，并非已经确认的 Vantage 实际生产网络拓扑。</p>',
    ].join(''),
  },
  {
    id: 'data-100',
    question: '如何像企业级技术架构专家一样进行系统故障排查？',
    answer: [
      '<p>假设 Monitor 2.0 突然显示所有 XAUUSD 的 LP 报价异常。</p>',
      '<p>首先不要直接认定 LP 出了问题。应该沿着数据链路逐层定位。</p>',
      '<pre class="notebook-code-block language-mermaid" data-lang="mermaid"><code class="language-mermaid" data-lang="mermaid">flowchart TD\n A[01 Data Source] --&gt; B[02 Network]\n B --&gt; C[03 API / Ingestion]\n C --&gt; D[04 Database]\n D --&gt; E[05 Cache]\n E --&gt; F[06 Processing]\n F --&gt; G[07 Application]\n G --&gt; H[08 Risk Rule]\n H --&gt; I[09 Impact Assessment]\n I --&gt; J[10 Recovery &amp; RCA]</code></pre>',
      '<table class="notebook-table"><thead><tr><th>步骤</th><th>检查点</th><th>关键问题</th></tr></thead><tbody><tr><td>01</td><td>Data Source</td><td>LP 是否还在发送报价？Event Time 是否更新？</td></tr><tr><td>02</td><td>Network</td><td>DNS、端口、VPC、TGW、丢包及网络延迟是否正常？</td></tr><tr><td>03</td><td>API / Ingestion</td><td>是否出现超时、认证失败、限流或消息堆积？</td></tr><tr><td>04</td><td>Database</td><td>主库是否写入？副本是否滞后？查询是否被锁阻塞？</td></tr><tr><td>05</td><td>Cache</td><td>Redis 是否仍返回过期报价？TTL 是否合理？</td></tr><tr><td>06</td><td>Processing</td><td>计算任务是否停止？字段或 Schema 是否变化？</td></tr><tr><td>07</td><td>Application</td><td>后端响应正常吗？前端是否存在刷新或展示问题？</td></tr><tr><td>08</td><td>Risk Rule</td><td>真实市场异常，还是阈值、单位及聚合逻辑错误？</td></tr><tr><td>09</td><td>Impact Assessment</td><td>受影响的商品、客户、订单和业务范围是什么？</td></tr><tr><td>10</td><td>Recovery &amp; RCA</td><td>如何恢复服务、完成对账并防止再次发生？</td></tr></tbody></table>',
      '<p>真正的专家不会仅凭现象猜测原因，而是通过指标、日志、时间戳、数据对账和链路追踪逐步缩小故障范围，并形成可验证的根因结论。</p>',
    ].join(''),
  },
]
