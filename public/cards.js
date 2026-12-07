export const CATEGORIES = [
  { id: 'all', label: '全部卡片', short: '全部' },
  { id: 'proximity', label: '亲密性 P', short: '亲密性', code: 'P' },
  { id: 'alignment', label: '对齐 A', short: '对齐', code: 'A' },
  { id: 'repetition', label: '重复 R', short: '重复', code: 'R' },
  { id: 'contrast', label: '对比 C', short: '对比', code: 'C' },
  { id: 'ai', label: 'AI 文档', short: 'AI 文档', code: 'AI' },
  { id: 'mixed', label: '综合实战', short: '综合', code: 'M' },
];

export const PRINCIPLES = [
  { code: 'P', label: '亲密性', en: 'Proximity', color: '#B45309' },
  { code: 'A', label: '对齐', en: 'Alignment', color: '#1D4ED8' },
  { code: 'R', label: '重复', en: 'Repetition', color: '#0F766E' },
  { code: 'C', label: '对比', en: 'Contrast', color: '#BE123C' },
  { code: 'T', label: '字体', en: 'Typography', color: '#6D28D9' },
  { code: 'K', label: '色彩', en: 'Color', color: '#0369A1' },
];

export const BUILTIN_CARDS = [
  // ===================== P · 亲密性 =====================
  {
    id: 'p-01',
    code: 'P-01',
    title: '鹿鸣花房 · 商务名片',
    subtitle: '致敬原书经典：标准 90×54mm 名片',
    category: 'proximity',
    categoryLabel: '亲密性 P',
    difficulty: '入门',
    frameClass: 'frame-bizcard',
    prompt: '先打开「眯眼模式」看 3 秒，数数你的视线在名片上停顿了几次？哪些信息其实应该聚在一起？',
    hint: '观察四个角落。作者在书里特别提醒：不要把元素强行推到四角去“填满空白”。',
    beforeHtml: `
      <div class="sp sp-p01-before">
        <div class="p01-tl">Tel: 138-0412-8890</div>
        <div class="p01-tr">静安区安福路 218 号<br>1F 临街小院</div>
        <div class="p01-center">
          <div class="p01-brand">鹿鸣花房 · Luming Florist</div>
          <div class="p01-name">林晚照 / 主理人</div>
        </div>
        <div class="p01-midleft">
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="12" stroke="#6d7c68" stroke-width="1.2"/>
            <path d="M14 21V9M14 14C10.5 14 9 11 9 8.5C12 8.5 14 10.5 14 14ZM14 16C17.5 16 19 13 19 10.5C16 10.5 14 12.5 14 16Z" stroke="#6d7c68" stroke-width="1.2"/>
          </svg>
        </div>
        <div class="p01-bl">hello@lumingflower.cn<br>WeChat: luming_flora</div>
        <div class="p01-br">「把四季留在一束花里」</div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-p01-after">
        <div class="p01a-band"></div>
        <div class="p01a-top">
          <div class="p01a-logo-row">
            <svg width="20" height="20" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <path d="M14 23V8M14 14C10 14 8 10.5 8 7.5C11.5 7.5 14 10 14 14ZM14 17C18 17 20 13.5 20 10.5C16.5 10.5 14 13 14 17Z" stroke="#365314" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
            <span class="p01a-brand">鹿鸣花房</span>
            <span class="p01a-en">LUMING FLORIST</span>
          </div>
          <div class="p01a-tagline">把四季留在一束花里</div>
        </div>
        <div class="p01a-bottom">
          <div class="p01a-person">
            <div class="p01a-name">林晚照</div>
            <div class="p01a-role">主理人 · 花艺设计师</div>
          </div>
          <div class="p01a-contact">
            <div>138-0412-8890</div>
            <div>hello@lumingflower.cn · WeChat: luming_flora</div>
            <div>上海市静安区安福路 218 号 1F 临街小院</div>
          </div>
        </div>
      </div>
    `,
    afterSummary: '把 6 个散落角落的孤立信息收拢为 2 个清晰的视觉组（品牌标识组 + 个人与联络组），释放出整块有呼吸感的留白，同时建立左右双轴硬对齐并拉开姓名与联系方式的对比。',
    rubric: {
      idealStops: '约 6 次（四角 + 正中 + 左侧悬空图标）',
      keyPrinciples: ['P', 'A', 'C'],
      keyIssues: [
        { title: '四角塞满导致视线乱跳', pos: { x: 50, y: 50 }, detail: '电话、地址、邮箱、口号被推到四个角落，迫使眼球呈“Z/X”形扫满整张卡。' },
        { title: '联系方式被强行拆散', pos: { x: 18, y: 15 }, detail: '电话在左上、邮箱微信在左下、地址在右上，它们逻辑上属于同一组“怎么找到我”。' },
        { title: 'Logo 与品牌名分离', pos: { x: 12, y: 50 }, detail: '植物图标孤零零悬在左中部，和正中的品牌名没有靠拢。' },
        { title: '口号脱离品牌组', pos: { x: 80, y: 86 }, detail: 'Slogan 被丢在右下角，和品牌名割裂。' },
        { title: '中心空白被困住 + 缺乏对比', pos: { x: 50, y: 48 }, detail: '所有文字字号字重过于接近，留白被撕成碎块。' },
      ],
      bonusInsight: '指出“被困住的空白（trapped whitespace）”或“混用了左对齐、右对齐和居中对齐”。',
    },
  },
  {
    id: 'p-02',
    code: 'P-02',
    title: '晚风咖啡馆 · 春季饮品单',
    subtitle: '延伸原书「花单空白」案例的门店菜单',
    category: 'proximity',
    categoryLabel: '亲密性 P',
    difficulty: '入门',
    frameClass: 'frame-portrait',
    prompt: '不看解释，快速扫一遍这份菜单：空白在哪些地方“撒了谎”？哪个标题看起来归属错了组？',
    hint: '重点检查两个问题：1）小标题离上一组近还是下一组近？2）同类单品之间有没有莫名其妙的空行？',
    beforeHtml: `
      <div class="sp sp-p02-before">
        <div class="p02-shop">晚风咖啡 · SPRING MENU</div>
        <div class="p02-list">
          <div class="p02-cat">手冲单品</div>
          <div class="p02-gap-lg"></div>
          <div class="p02-row"><span>埃塞 · 耶加雪菲（水洗）</span><span>¥38</span></div>
          <div class="p02-row"><span>哥伦比亚 · 粉红波旁</span><span>¥42</span></div>
          <div class="p02-gap-xl"></div>
          <div class="p02-row"><span>巴拿马 · 花蝴蝶</span><span>¥46</span></div>
          <div class="p02-row"><span>肯尼亚 · AA 小番茄</span><span>¥40</span></div>
          <div class="p02-cat p02-cat-hug-prev">春季特调</div>
          <div class="p02-gap-lg"></div>
          <div class="p02-row"><span>青梅冷萃气泡</span><span>¥36</span></div>
          <div class="p02-row"><span>白桃乌龙拿铁</span><span>¥38</span></div>
          <div class="p02-row"><span>海盐柚子美式</span><span>¥34</span></div>
          <div class="p02-cat p02-cat-hug-prev">手工甜点</div>
          <div class="p02-gap-lg"></div>
          <div class="p02-row"><span>开心果巴斯克</span><span>¥32</span></div>
          <div class="p02-row"><span>伯爵茶生巧塔</span><span>¥34</span></div>
          <div class="p02-gap-lg"></div>
          <div class="p02-row"><span>可露丽（原味/抹茶）</span><span>¥22</span></div>
        </div>
        <div class="p02-note">※ 换燕麦奶 +¥5　※ 下午茶套餐任意饮品配甜点立减 ¥8</div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-p02-after">
        <div class="p02a-head">
          <div class="p02a-kicker">SPRING MENU · 2026</div>
          <div class="p02a-shop">晚风咖啡馆</div>
        </div>

        <div class="p02a-section">
          <div class="p02a-cat"><span>手冲单品</span><span class="p02a-cat-en">POUR OVER</span></div>
          <div class="p02a-row"><span>埃塞 · 耶加雪菲（水洗）</span><span class="p02a-price">¥38</span></div>
          <div class="p02a-row"><span>哥伦比亚 · 粉红波旁</span><span class="p02a-price">¥42</span></div>
          <div class="p02a-row"><span>巴拿马 · 花蝴蝶</span><span class="p02a-price">¥46</span></div>
          <div class="p02a-row"><span>肯尼亚 · AA 小番茄</span><span class="p02a-price">¥40</span></div>
        </div>

        <div class="p02a-section">
          <div class="p02a-cat"><span>春季特调</span><span class="p02a-cat-en">SIGNATURE</span></div>
          <div class="p02a-row"><span>青梅冷萃气泡</span><span class="p02a-price">¥36</span></div>
          <div class="p02a-row"><span>白桃乌龙拿铁</span><span class="p02a-price">¥38</span></div>
          <div class="p02a-row"><span>海盐柚子美式</span><span class="p02a-price">¥34</span></div>
        </div>

        <div class="p02a-section">
          <div class="p02a-cat"><span>手工甜点</span><span class="p02a-cat-en">PASTRY</span></div>
          <div class="p02a-row"><span>开心果巴斯克</span><span class="p02a-price">¥32</span></div>
          <div class="p02a-row"><span>伯爵茶生巧塔</span><span class="p02a-price">¥34</span></div>
          <div class="p02a-row"><span>可露丽（原味 / 抹茶）</span><span class="p02a-price">¥22</span></div>
        </div>

        <div class="p02a-note">
          <span>换燕麦奶 +¥5</span>
          <span>饮品配甜点立减 ¥8</span>
        </div>
      </div>
    `,
    afterSummary: '严格遵守“标题段前大、段后小”的亲密性铁律，消除同类单品内部无意义的空行，让 3 个大类一眼分明；同时增强分类标题与单品行的字重/底线对比。',
    rubric: {
      idealStops: '原稿因为假空行被拆成 5~6 块混乱片段；合理应为 3 个菜单大类 + 顶/底 2 个辅助信息',
      keyPrinciples: ['P', 'C'],
      keyIssues: [
        { title: '小标题反客为主：贴近上一段', pos: { x: 24, y: 50 }, detail: '「春季特调」和「手工甜点」紧贴上一组的最后一道产品，反而离自己的列表很远，形成错误归属。' },
        { title: '「手冲单品」内部出现无意义大空行', pos: { x: 45, y: 31 }, detail: '粉红波旁与花蝴蝶之间的大空白，会误导顾客以为下面两款不是手冲或属于特殊品类。' },
        { title: '「可露丽」被莫名孤立', pos: { x: 35, y: 82 }, detail: '同样是手工甜点，可露丽上方多了空白，看起来像被踢出了甜点组。' },
        { title: '标题与菜品行对比偏弱', pos: { x: 24, y: 18 }, detail: '分类标题字号、字重与菜品太接近，全靠人读字才能分辨。' },
      ],
      bonusInsight: '直接呼应原书“空白本身传递关系”的观点，点出“段前距 > 段后距”原则。',
    },
  },
  {
    id: 'p-03',
    code: 'P-03',
    title: '社区读书会 · 活动通知',
    subtitle: '小区公告栏 / 社群转发海报',
    category: 'proximity',
    categoryLabel: '亲密性 P',
    difficulty: '进阶',
    frameClass: 'frame-portrait',
    prompt: '这份海报信息很全，但读起来像在玩“连连看”。请找出被强行拆开的关联信息，并设计一个不超过 3 组的分组方案。',
    hint: '看看日期和具体时间、嘉宾姓名和简介、书名和作者是不是都在各待各的？多余的小方框也在割裂页面。',
    beforeHtml: `
      <div class="sp sp-p03-before">
        <div class="p03-tag">第 14 期 · 梧桐邻里读书会</div>
        <div class="p03-box-sm">免费入场 · 需报名</div>
        <div class="p03-date">2026 年 12 月 19 日（周六）</div>
        <div class="p03-title">共读《看不见的城市》</div>
        <div class="p03-place">地点：梧桐社区文化中心 3 楼阅览室</div>
        <div class="p03-speaker">领读人：陈牧野</div>
        <div class="p03-author">原著：[意] 伊塔洛·卡尔维诺</div>
        <div class="p03-time">时间：下午 14:30 – 16:30</div>
        <div class="p03-bio">建筑史研究者 / 《城记》播客主播，长期关注城市步行空间与公共记忆。</div>
        <div class="p03-rsvp">报名方式：添加小助手微信 wutong_read（限 25 人，自带水杯）</div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-p03-after">
        <div class="p03a-hero">
          <div class="p03a-kicker">梧桐邻里读书会 · 第 14 期</div>
          <div class="p03a-title">看不见的城市</div>
          <div class="p03a-author">共读书目 · [意] 伊塔洛·卡尔维诺 著</div>
        </div>

        <div class="p03a-guest">
          <div class="p03a-label">领读嘉宾</div>
          <div class="p03a-speaker">陈牧野</div>
          <div class="p03a-bio">建筑史研究者 / 《城记》播客主播，长期关注城市步行空间与公共记忆。</div>
        </div>

        <div class="p03a-meta">
          <div class="p03a-meta-grid">
            <div>
              <div class="p03a-label">时间</div>
              <div class="p03a-val">12 月 19 日（周六）<br>14:30 – 16:30</div>
            </div>
            <div>
              <div class="p03a-label">地点</div>
              <div class="p03a-val">梧桐社区文化中心<br>3 楼阅览室</div>
            </div>
          </div>
          <div class="p03a-rsvp">
            <span class="p03a-pill">免费 · 限 25 人</span>
            <span>报名微信：<strong>wutong_read</strong>（请自带水杯）</span>
          </div>
        </div>
      </div>
    `,
    afterSummary: '把交错打散的 10 行文字重新归拢为“读什么 / 谁来讲 / 怎么去” 3 个逻辑模块，去掉多余线框，让每个关联对（书名+作者、日期+时间、嘉宾+简介、费用+报名）紧贴在一起。',
    rubric: {
      idealStops: '原稿高达 9–10 个分散行；合理应合并为 3 个核心信息组',
      keyPrinciples: ['P', 'C', 'A'],
      keyIssues: [
        { title: '书名与原著作者被隔开', pos: { x: 50, y: 36 }, detail: '《看不见的城市》在中间，作者卡尔维诺却被地点和领读人插在中间隔开了 3 行。' },
        { title: '日期与时间被拆散', pos: { x: 50, y: 27 }, detail: '日期在顶部第 3 行，具体时间 14:30–16:30 跑到第 8 行去了。' },
        { title: '领读人与个人简介分离', pos: { x: 50, y: 54 }, detail: '姓名“陈牧野”和他的简介之间插着原著作者与时间。' },
        { title: '免费标签脱离报名区', pos: { x: 50, y: 18 }, detail: '“免费入场·需报名”用独立线框框在顶部，应与底部报名方式、人数限制放在一起。' },
        { title: '全篇等距平铺无层次', pos: { x: 50, y: 70 }, detail: '10 行几乎等距排列，主标题不够突出。' },
      ],
      bonusInsight: '能明确提出按「主题 / 嘉宾 / 参会信息」三组重构信息架构。',
    },
  },

  // ===================== A · 对齐 =====================
  {
    id: 'a-01',
    code: 'A-01',
    title: '产品经理简历 · 页眉与经历',
    subtitle: '常见求职简历前半页',
    category: 'alignment',
    categoryLabel: '对齐 A',
    difficulty: '入门',
    frameClass: 'frame-doc',
    prompt: '打开「参考线」工具，竖着拖几条蓝线试试：这张简历里到底藏了多少条互相打架的垂直对齐轴？',
    hint: '别只看左右边缘，注意页眉居中、个人简介缩进、小标题位置、项目圆点和右侧日期。',
    beforeHtml: `
      <div class="sp sp-a01-before">
        <div class="a01-header">
          <div class="a01-name">周 予 安</div>
          <div class="a01-role">高级产品经理 · B端协作方向</div>
          <div class="a01-contact">
            <span>139-2210-4401</span>
            <span>zhouyuan@mail.cn</span>
            <span>上海</span>
          </div>
        </div>

        <div class="a01-summary">
          　　5 年 B 端 SaaS 产品经验，主导过文档协作与权限体系从 0 到 1 搭建，擅长复杂流程抽象与跨团队推进。
        </div>

        <div class="a01-sec">工作经历</div>
        <div class="a01-job-head a01-shift-1">
          <strong>星云协作科技</strong> — 高级产品经理
          <span class="a01-date-1">2023.04 - 至今</span>
        </div>
        <ul class="a01-ul a01-ul-1">
          <li>重构企业版权限模型，将大型客户部署耗时从 3 天缩短至 4 小时。</li>
          <li>推动 AI 摘要功能上线，核心付费团队周活跃率提升 18%。</li>
        </ul>

        <div class="a01-job-head a01-shift-2">
          <strong>微光数据</strong> · 产品经理
          <span class="a01-date-2">2021.03 - 2023.03</span>
        </div>
        <ul class="a01-ul a01-ul-2">
          <li>负责看板报表模块迭代，独立输出 PRD 与交互原型 40+ 份。</li>
          <li>建立客户反馈工单闭环，季度 NPS 提升 11 分。</li>
        </ul>

        <div class="a01-sec a01-sec-center">教育背景</div>
        <div class="a01-edu">复旦大学　　信息管理与信息系统（本科）　2017 - 2021</div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-a01-after">
        <div class="a01a-header">
          <div>
            <div class="a01a-name">周予安</div>
            <div class="a01a-role">高级产品经理 · B端协作方向</div>
          </div>
          <div class="a01a-contact">
            <div>139-2210-4401</div>
            <div>zhouyuan@mail.cn</div>
            <div>上海</div>
          </div>
        </div>

        <div class="a01a-summary">
          5 年 B 端 SaaS 产品经验，主导过文档协作与权限体系从 0 到 1 搭建，擅长复杂流程抽象与跨团队推进。
        </div>

        <div class="a01a-section">
          <div class="a01a-sec-title">工作经历</div>
          <div class="a01a-item">
            <div class="a01a-row">
              <div><strong>星云协作科技</strong> <span class="a01a-muted">· 高级产品经理</span></div>
              <div class="a01a-date">2023.04 – 至今</div>
            </div>
            <ul class="a01a-ul">
              <li>重构企业版权限模型，将大型客户部署耗时从 3 天缩短至 4 小时。</li>
              <li>推动 AI 摘要功能上线，核心付费团队周活跃率提升 18%。</li>
            </ul>
          </div>
          <div class="a01a-item">
            <div class="a01a-row">
              <div><strong>微光数据</strong> <span class="a01a-muted">· 产品经理</span></div>
              <div class="a01a-date">2021.03 – 2023.03</div>
            </div>
            <ul class="a01a-ul">
              <li>负责看板报表模块迭代，独立输出 PRD 与交互原型 40+ 份。</li>
              <li>建立客户反馈工单闭环，季度 NPS 提升 11 分。</li>
            </ul>
          </div>
        </div>

        <div class="a01a-section">
          <div class="a01a-sec-title">教育背景</div>
          <div class="a01a-row">
            <div><strong>复旦大学</strong> <span class="a01a-muted">· 信息管理与信息系统（本科）</span></div>
            <div class="a01a-date">2017.09 – 2021.06</div>
          </div>
        </div>
      </div>
    `,
    afterSummary: '把 5 条散乱的对齐线收敛为极简的两条强轴线：左侧统一硬左对齐，右侧用等宽数字硬右对齐日期与联系方式；同时统一分隔符（·）和模块标题样式。',
    rubric: {
      idealStops: '主要问题在于多达 5–6 条隐形竖线互相偏移',
      keyPrinciples: ['A', 'R'],
      keyIssues: [
        { title: '页眉居中与正文左对齐混用', pos: { x: 50, y: 12 }, detail: '姓名/职位居中，下面正文又切回左对齐，缺少一条贯通全页的强对齐线。' },
        { title: '两段工作经历缩进不一致', pos: { x: 18, y: 58 }, detail: '第一家公司和第二家公司标题、以及各自列表项的左边距都有明显偏移。' },
        { title: '右侧起止时间没有右对齐', pos: { x: 76, y: 42 }, detail: '日期直接跟在职位文字后面，导致上下两个时间点参差不齐，HR 扫读很累。' },
        { title: '「教育背景」标题突然居中', pos: { x: 50, y: 80 }, detail: '「工作经历」左对齐，到了「教育背景」又变成居中，既破坏对齐也破坏重复。' },
        { title: '简介多余的首行缩进 + 分隔符不统一', pos: { x: 16, y: 27 }, detail: '现代简历无需两格缩进；第一段用“—”，第二段用“·”。' },
      ],
      bonusInsight: '同时抓出重复性小瑕疵（`—` vs `·`、联系方式间距不均、时间格式 `2017 - 2021` 无月份）。',
    },
  },
  {
    id: 'a-02',
    code: 'A-02',
    title: '麦田烘焙 · 价目看板',
    subtitle: '柜台立牌 / 小程序展示图',
    category: 'alignment',
    categoryLabel: '对齐 A',
    difficulty: '进阶',
    frameClass: 'frame-square',
    prompt: '第一眼感觉“好像还挺整齐”，但越看越别扭。拉一条参考线找找：是什么让它显得晃晃悠悠、不够利落？',
    hint: '注意居中排版在“名称+价格”这类列表里的天然缺陷，以及几个小徽章的微小错位。',
    beforeHtml: `
      <div class="sp sp-a02-before">
        <div class="a02-badge-top">每日 08:00 现烤出炉</div>
        <div class="a02-title">麦田手工烘焙</div>
        <div class="a02-sub">天然鲁邦种 · 无反式脂肪酸</div>
        <div class="a02-items">
          <div class="a02-item">
            <div class="a02-line">海盐黄油卷 ...... ¥12</div>
            <div class="a02-desc">法国发酵黄油，外脆内软</div>
          </div>
          <div class="a02-item a02-nudge-r">
            <div class="a02-line">核桃无花果欧包 ...... ¥28 <span class="a02-hot">招牌</span></div>
            <div class="a02-desc">低糖全麦，整颗土耳其无花果</div>
          </div>
          <div class="a02-item a02-nudge-l">
            <div class="a02-line">日式生吐司（半条） ...... ¥24</div>
            <div class="a02-desc">淡奶油揉面，手撕拉丝</div>
          </div>
          <div class="a02-item">
            <div class="a02-line">肉桂苹果可颂 ...... ¥19</div>
            <div class="a02-desc">27 层开酥，现熬焦糖苹果丁</div>
          </div>
        </div>
        <div class="a02-foot">
          <span>满 ¥68 免费切分装袋</span>
          <span class="a02-foot-r">店内 Wi-Fi: wheat2026</span>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-a02-after">
        <div class="a02a-head">
          <div class="a02a-kicker">每日 08:00 现烤出炉</div>
          <div class="a02a-title">麦田手工烘焙</div>
          <div class="a02a-sub">天然鲁邦种 · 无反式脂肪酸</div>
        </div>
        <div class="a02a-items">
          <div class="a02a-row">
            <div>
              <div class="a02a-name">海盐黄油卷</div>
              <div class="a02a-desc">法国发酵黄油，外脆内软</div>
            </div>
            <div class="a02a-price">¥12</div>
          </div>
          <div class="a02a-row">
            <div>
              <div class="a02a-name">核桃无花果欧包 <span class="a02a-tag">招牌</span></div>
              <div class="a02a-desc">低糖全麦，整颗土耳其无花果</div>
            </div>
            <div class="a02a-price">¥28</div>
          </div>
          <div class="a02a-row">
            <div>
              <div class="a02a-name">日式生吐司（半条）</div>
              <div class="a02a-desc">淡奶油揉面，手撕拉丝</div>
            </div>
            <div class="a02a-price">¥24</div>
          </div>
          <div class="a02a-row">
            <div>
              <div class="a02a-name">肉桂苹果可颂</div>
              <div class="a02a-desc">27 层开酥，现熬焦糖苹果丁</div>
            </div>
            <div class="a02a-price">¥19</div>
          </div>
        </div>
        <div class="a02a-foot">
          <span>满 ¥68 免费切分装袋</span>
          <span>Wi-Fi: wheat2026</span>
        </div>
      </div>
    `,
    afterSummary: '放弃让价格左右摇摆的居中排版，改为品名硬左对齐、价格硬右对齐（配等宽数字），去掉固定 6 个点的假引导线，让 4 个单品形成稳固的矩形视觉边界。',
    rubric: {
      idealStops: '居中摇摆边界 + 偏移项导致视觉边缘松散',
      keyPrinciples: ['A', 'C', 'P'],
      keyIssues: [
        { title: '价目表强行居中导致价格参差不齐', pos: { x: 68, y: 45 }, detail: '因为每行品名字数不同，居中后左边不齐、右边价格也不齐，无法垂直比价。' },
        { title: '固定点号（......）没有起到对齐作用', pos: { x: 52, y: 58 }, detail: '手工敲 6 个点既拉不开左右边界，又增加视觉噪音。' },
        { title: '中间两行存在微妙的左右偏移', pos: { x: 50, y: 48 }, detail: '第 2 行偏右（加上招牌标签更偏），第 3 行偏左，破坏了本就脆弱的中轴。' },
        { title: '顶部徽章左偏 + 底部左右对齐与主体割裂', pos: { x: 25, y: 12 }, detail: '顶部标签靠左、主体居中、底部左右分散，三种对齐逻辑混在一起。' },
      ],
      bonusInsight: '理解 Robin Williams 的核心提醒：居中对齐本身很“弱”，尤其不适合带数字/价格的扫描型列表。',
    },
  },
  {
    id: 'a-03',
    code: 'A-03',
    title: '孤岛书店 · 新书分享邀请函',
    subtitle: '横版电子邀请卡 / 公众号头图',
    category: 'alignment',
    categoryLabel: '对齐 A',
    difficulty: '进阶',
    frameClass: 'frame-landscape',
    prompt: '这是一张横版邀请卡，请检查左侧封面、中间正文和底部信息之间的对齐关系——哪几条看不见的线没连上？',
    hint: '既要看垂直（左右）对齐，也要看水平（顶边/底边）对齐！',
    beforeHtml: `
      <div class="sp sp-a03-before">
        <div class="a03-left">
          <div class="a03-book">
            <div class="a03-book-en">ISLAND<br>NOTES</div>
            <div class="a03-book-zh">海风笔记</div>
          </div>
          <div class="a03-cap">新书精装版 · 现场可签售</div>
        </div>
        <div class="a03-right">
          <div class="a03-kicker">INVITATION · 孤岛书店</div>
          <div class="a03-title">在慢下来的海边，重新学会写作</div>
          <p class="a03-body">作者沈青禾将带着耗时三年记录的 12 座离岛手记来到现场，聊聊田野笔记、胶片摄影与独处时的观察方法。</p>
          <div class="a03-date">2026.12.22（周二）19:30</div>
          <div class="a03-venue">厦门 · 沙坡尾孤岛书店二层露台</div>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-a03-after">
        <div class="a03a-left">
          <div class="a03a-book">
            <div class="a03a-book-en">ISLAND<br>NOTES</div>
            <div class="a03a-book-line"></div>
            <div class="a03a-book-zh">海风笔记</div>
            <div class="a03a-book-author">沈青禾 著</div>
          </div>
          <div class="a03a-cap">精装初版 · 现场签售</div>
        </div>
        <div class="a03a-right">
          <div class="a03a-top">
            <div class="a03a-kicker">孤岛书店 · 新书分享会</div>
            <div class="a03a-title">在慢下来的海边，<br>重新学会写作</div>
            <p class="a03a-body">作者沈青禾将带着耗时三年记录的 12 座离岛手记来到现场，聊聊田野笔记、胶片摄影与独处时的观察方法。</p>
          </div>
          <div class="a03a-meta">
            <div class="a03a-date">2026.12.22（周二）19:30</div>
            <div class="a03a-venue">厦门 · 沙坡尾孤岛书店二层露台</div>
          </div>
        </div>
      </div>
    `,
    afterSummary: '右侧所有文字统一改为硬左对齐，并与左侧书封建立清晰的顶边对齐与底边呼应；图注宽度和左边缘与书封严格锁齐，整张横卡立刻稳重克制。',
    rubric: {
      idealStops: '右侧混用了 4 种对齐方式，左右两栏高度也没有锚定',
      keyPrinciples: ['A', 'P', 'C'],
      keyIssues: [
        { title: '右侧同时混用居中、左对齐、右对齐', pos: { x: 66, y: 45 }, detail: '副标与标题居中、正文左对齐、日期右对齐、地点又居中，像拼贴出来的。' },
        { title: '书封与右侧文字顶边/底边均未对齐', pos: { x: 22, y: 22 }, detail: '左侧书封上下漂浮，和右侧标题顶部、底部信息都没有水平视觉联系。' },
        { title: '书封图注偏移且超出封面边界', pos: { x: 22, y: 80 }, detail: '图注没和书封边缘对齐，也离书封略远。' },
        { title: '日期与地点被拆成一右一中', pos: { x: 70, y: 78 }, detail: '同属参会信息，却各自对齐不同方向，削弱了亲密性。' },
      ],
      bonusInsight: '注意到了“水平基线对齐”（书封顶边对齐右侧眉标，底边呼应右侧信息底线）。',
    },
  },

  // ===================== R · 重复 =====================
  {
    id: 'r-01',
    code: 'R-01',
    title: '云笺笔记 · 会员定价卡',
    subtitle: 'SaaS 官网常见的三栏价格对比',
    category: 'repetition',
    categoryLabel: '重复 R',
    difficulty: '入门',
    frameClass: 'frame-wide',
    prompt: '这三张定价卡像是三个互不沟通的人分别做的。列出所有「不统一」的设计元素，并说明哪些地方应该统一、唯一该制造差异的是什么？',
    hint: '逐项比对：边框与圆角、价格字体、列表符号、按钮样式与颜色。',
    beforeHtml: `
      <div class="sp sp-r01-before">
        <div class="r01-card r01-c1">
          <div class="r01-tier">免费版</div>
          <div class="r01-price">¥0 <span>/月</span></div>
          <ul class="r01-list">
            <li>✓ 最多 200 篇笔记</li>
            <li>✓ 双端云同步</li>
            <li>✓ 基础 Markdown</li>
          </ul>
          <button type="button" class="r01-btn">开始使用</button>
        </div>

        <div class="r01-card r01-c2">
          <div class="r01-tag">最受欢迎</div>
          <div class="r01-tier">PRO 专业版</div>
          <div class="r01-price"><em>¥29</em>/月</div>
          <ul class="r01-list">
            <li>• 无限笔记与附件</li>
            <li>• 全平台实时同步</li>
            <li>• 30 天历史版本</li>
          </ul>
          <button type="button" class="r01-btn">立即升级 →</button>
        </div>

        <div class="r01-card r01-c3">
          <div class="r01-tier">TEAM 团队</div>
          <div class="r01-price">RMB 69</div>
          <ul class="r01-list">
            <li>🔥 共享知识库</li>
            <li>⚡ 细粒度权限控制</li>
            <li>✨ 专属客服支持</li>
          </ul>
          <button type="button" class="r01-btn">联系销售</button>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-r01-after">
        <div class="r01a-card">
          <div class="r01a-top">
            <div class="r01a-tier">免费版</div>
            <div class="r01a-price">¥0<span>/月</span></div>
          </div>
          <ul class="r01a-list">
            <li>最多 200 篇笔记</li>
            <li>双端云同步</li>
            <li>基础 Markdown</li>
          </ul>
          <button type="button" class="r01a-btn">开始使用</button>
        </div>

        <div class="r01a-card r01a-featured">
          <div class="r01a-top">
            <div class="r01a-tier-row">
              <span class="r01a-tier">专业版</span>
              <span class="r01a-pill">推荐</span>
            </div>
            <div class="r01a-price">¥29<span>/月</span></div>
          </div>
          <ul class="r01a-list">
            <li>无限笔记与附件</li>
            <li>全平台实时同步</li>
            <li>30 天历史版本</li>
          </ul>
          <button type="button" class="r01a-btn r01a-btn-primary">立即升级</button>
        </div>

        <div class="r01a-card">
          <div class="r01a-top">
            <div class="r01a-tier">团队版</div>
            <div class="r01a-price">¥69<span>/人/月</span></div>
          </div>
          <ul class="r01a-list">
            <li>共享知识库</li>
            <li>细粒度权限控制</li>
            <li>专属客服支持</li>
          </ul>
          <button type="button" class="r01a-btn">联系销售</button>
        </div>
      </div>
    `,
    afterSummary: '三张卡片重复使用相同的圆角、边框节奏、价格字体格式、对勾符号、对齐基线与按钮形状；仅通过深色填充 + “推荐”徽章这一个克制的对比维度突出专业版。',
    rubric: {
      idealStops: '三栏互相割裂，每栏都在建立一套新视觉规则',
      keyPrinciples: ['R', 'A', 'C'],
      keyIssues: [
        { title: '卡片边框与圆角各玩各的', pos: { x: 18, y: 18 }, detail: '左卡片直角实线、中卡片大圆角阴影、右卡片中圆角虚线。' },
        { title: '价格字体与货币单位不统一', pos: { x: 82, y: 28 }, detail: '分别是衬线体 `¥0 /月`、斜体无衬线 `¥29/月`、等宽体 `RMB 69`（还漏了计费周期）。' },
        { title: '列表项目符号分裂', pos: { x: 50, y: 55 }, detail: '三张卡依次用了 `✓`、`•` 和彩色 emoji（🔥⚡✨），无法横向扫读对比权益。' },
        { title: '按钮形状、色彩与高度不一致', pos: { x: 50, y: 84 }, detail: '蓝直角实心、绿渐变胶囊、红细框描边，且三个按钮没有水平底对齐。' },
        { title: '套餐命名体例不统一', pos: { x: 50, y: 14 }, detail: '「免费版」「PRO 专业版」「TEAM 团队」中英混杂。' },
      ],
      bonusInsight: '理解“重复与对比的配合”：先高度统一结构，再只用一处对比强调主推方案（专业版）。',
    },
  },
  {
    id: 'r-02',
    code: 'R-02',
    title: '城市漫步 · 双周刊简报',
    subtitle: 'Newsletter / 内部周刊正文片段',
    category: 'repetition',
    categoryLabel: '重复 R',
    difficulty: '进阶',
    frameClass: 'frame-doc',
    prompt: '这篇简报包含 3 条同级资讯，但读者很难在 1 秒内看出“它们是并列的 3 个栏目”。找出破坏一致性的地方。',
    hint: '对比三条资讯的标题样式、标签/分类写法、配图/色块边角、元信息和列表符号。',
    beforeHtml: `
      <div class="sp sp-r02-before">
        <div class="r02-mast">CITYWALK 城市漫步 · No.18</div>

        <div class="r02-block">
          <div class="r02-h1"><u>一、苏州河新开三座步行桥</u></div>
          <div class="r02-meta1">发布于 12月4日 ｜ 记者：阿川</div>
          <p class="r02-p">新桥连通两岸滨水慢行道，夜间采用低位暖光扶手照明，避开对水鸟栖息的干扰。</p>
          <div class="r02-pts">▪ 推荐时段：17:30 日落前后<br>▪ 起点：昌化路码头</div>
        </div>

        <div class="r02-block">
          <div class="r02-h2">OLD BOOKSHOP · 旧书市集回归</div>
          <p class="r02-p r02-p-serif">本周末思南公馆草坪将聚集 36 家独立旧书摊，涵盖建筑画册、绝版杂志与手工装帧本。</p>
          <div class="r02-pts">→ 门票：免费预约<br>→ 提示：仅部分摊位支持快递</div>
          <div class="r02-meta2">文 / 林溪 · 2026-12-05</div>
        </div>

        <div class="r02-block">
          <div class="r02-h3">3. 冬季热红酒小店清单</div>
          <div class="r02-meta3">[美食栏目] 整理：小满</div>
          <p class="r02-p">我们实测了老城厢 8 家社区小酒馆，筛选出香料平衡、不齁甜的 3 家暖冬去处。</p>
          <div class="r02-pts">1) 永康路 · 橡木桶窗口<br>2) 复兴西路 · 角落咖啡酒馆</div>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-r02-after">
        <div class="r02a-mast">
          <span class="r02a-brand">CITYWALK 城市漫步</span>
          <span class="r02a-issue">ISSUE 18 · 2026.12</span>
        </div>

        <article class="r02a-item">
          <div class="r02a-meta"><span class="r02a-tag">城市空间</span><span>12.04 · 阿川</span></div>
          <h4 class="r02a-h">苏州河新开三座步行桥</h4>
          <p class="r02a-p">新桥连通两岸滨水慢行道，夜间采用低位暖光扶手照明，避开对水鸟栖息的干扰。</p>
          <div class="r02a-notes"><span>推荐时段：17:30 日落前后</span><span>起点：昌化路码头</span></div>
        </article>

        <article class="r02a-item">
          <div class="r02a-meta"><span class="r02a-tag">周末市集</span><span>12.05 · 林溪</span></div>
          <h4 class="r02a-h">思南旧书市集回归</h4>
          <p class="r02a-p">本周末思南公馆草坪将聚集 36 家独立旧书摊，涵盖建筑画册、绝版杂志与手工装帧本。</p>
          <div class="r02a-notes"><span>门票：免费预约</span><span>提示：仅部分摊位支持快递</span></div>
        </article>

        <article class="r02a-item">
          <div class="r02a-meta"><span class="r02a-tag">街区风味</span><span>12.06 · 小满</span></div>
          <h4 class="r02a-h">冬季热红酒小店清单</h4>
          <p class="r02a-p">我们实测了老城厢 8 家社区小酒馆，筛选出香料平衡、不齁甜的 3 家暖冬去处。</p>
          <div class="r02a-notes"><span>永康路 · 橡木桶窗口</span><span>复兴西路 · 角落咖啡酒馆</span></div>
        </article>
      </div>
    `,
    afterSummary: '建立可复用的“资讯组件”：统一的栏目小标签 + 日期作者行 + 衬线标题 + 无衬线正文 + 浅底色提示条。读者看懂第一条的结构后，后面两条可以零成本速读。',
    rubric: {
      idealStops: '三条同级内容使用了 3 套完全不同的排版模板',
      keyPrinciples: ['R', 'T', 'P'],
      keyIssues: [
        { title: '3 个同级标题风格完全分裂', pos: { x: 35, y: 20 }, detail: '第 1 条黑色下划线+中文序号，第 2 条蓝底白字框+英文前缀，第 3 条红色斜体+数字序号。' },
        { title: '作者/日期元信息位置和格式乱跳', pos: { x: 32, y: 63 }, detail: '第 1 条在标题下、第 2 条跑到段尾、第 3 条缺了日期还多了方括号栏目名。' },
        { title: '要点符号不统一', pos: { x: 25, y: 36 }, detail: '依次使用 `▪`、`→`、`1)` 三种完全不同的符号。' },
        { title: '正文字体突然切换', pos: { x: 50, y: 52 }, detail: '第 2 条正文换成了衬线体，与第 1、3 条的无衬线体冲突。' },
      ],
      bonusInsight: '指出“重复建立阅读预期”——同一简报中稳定复用的视觉元素能大幅降低扫描成本。',
    },
  },

  // ===================== C · 对比 =====================
  {
    id: 'c-01',
    code: 'C-01',
    title: 'UX 设计沙龙 · 讲座传单',
    subtitle: '典型的「胆怯对比」反面教材',
    category: 'contrast',
    categoryLabel: '对比 C',
    difficulty: '入门',
    frameClass: 'frame-portrait',
    prompt: '先眯眼看 3 秒：你觉得页面里有什么东西“跳出来”了吗？作者在书里说“如果两个元素不同，就让它们截然不同”——这里为什么平淡如水？',
    hint: '分别从「明暗反差」「字号跨度」「字重变化」「主视觉焦点」四个角度看。',
    beforeHtml: `
      <div class="sp sp-c01-before">
        <div class="c01-box">
          <div class="c01-org">像素工坊 · 2026 冬季设计分享</div>
          <div class="c01-title">如何用微交互提升产品质感</div>
          <div class="c01-sub">从动效曲线、反馈延迟到声音细节的实战拆解</div>
          <div class="c01-rule"></div>
          <div class="c01-body">
            好的微交互不是为了炫技，而是在用户点击、等待、出错的瞬间，给出自然且可预期的回应。本次沙龙将拆解 12 个真实上线案例的改稿过程，并留出 30 分钟现场作品点评。
          </div>
          <div class="c01-speaker">主讲嘉宾：陆沉（前交互设计总监，10 年移动端体验设计经验）</div>
          <div class="c01-info">时间：12 月 27 日（周日）15:00 - 17:30</div>
          <div class="c01-info">地点：杭州天目里 11 号楼 B1 共享空间</div>
          <div class="c01-info">费用：早鸟票 ¥49 / 现场票 ¥69（含手冲咖啡一杯）</div>
          <div class="c01-cta">扫码或搜索小程序「像素工坊」报名</div>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-c01-after">
        <div class="c01a-hero">
          <div class="c01a-toprow">
            <span>像素工坊 · WINTER TALK</span>
            <span class="c01a-date-badge">12.27 SUN</span>
          </div>
          <div class="c01a-title">微交互的<br>质感密码</div>
          <div class="c01a-sub">动效曲线 · 反馈延迟 · 声音细节实战拆解</div>
        </div>
        <div class="c01a-body">
          <p class="c01a-desc">好的微交互不是为了炫技，而是在点击、等待、出错的瞬间给出自然回应。现场拆解 12 个真实上线案例，附 30 分钟作品点评。</p>
          <div class="c01a-speaker">
            <div class="c01a-avatar">陆</div>
            <div>
              <div class="c01a-sp-name">陆沉 · 主讲嘉宾</div>
              <div class="c01a-sp-role">前交互设计总监 · 10 年移动端体验设计</div>
            </div>
          </div>
          <div class="c01a-footer">
            <div class="c01a-meta">
              <div><strong>15:00 – 17:30</strong> · 杭州天目里 11 号楼 B1</div>
              <div class="c01a-price">早鸟 <strong>¥49</strong>（现场 ¥69 · 含咖啡）</div>
            </div>
            <div class="c01a-cta">立即报名</div>
          </div>
        </div>
      </div>
    `,
    afterSummary: '大胆拉开三重对比：深炭黑头部 vs 亮白底部（明暗对比）、超大粗体标题 vs 精致小号眉标（尺度和字重对比）、醒目朱红日期/按钮作为全页唯一视觉锚点（色彩对比）。',
    rubric: {
      idealStops: '眯眼后几乎是一整坨均质的灰块，没有第一落点',
      keyPrinciples: ['C', 'K', 'P'],
      keyIssues: [
        { title: '字号差距过小（胆怯对比）', pos: { x: 50, y: 20 }, detail: '主标题、副标题、正文、信息行都在 12–17px 之间徘徊，看不出主次层级。' },
        { title: '明暗反差不足，全屏发灰', pos: { x: 50, y: 50 }, detail: '浅灰底配中灰字，连边框和按钮也是灰的，远看完全没有吸引力，可读性也差。' },
        { title: '缺少视觉焦点（Focal Point）', pos: { x: 50, y: 28 }, detail: '没有超大字、色块、图形或强调色来抓住读者的第一眼。' },
        { title: '行动号召（CTA）毫无存在感', pos: { x: 50, y: 86 }, detail: '底部报名提示长得像普通脚注，关键日期和票价也被埋在普通文本里。' },
      ],
      bonusInsight: '提到书中的金句精神：“对比最忌讳畏首畏尾，要对比就彻底对比（Don’t be a wimp）”。',
    },
  },
  {
    id: 'c-02',
    code: 'C-02',
    title: '《静默之城》· 书籍封面',
    subtitle: '文学/建筑随笔平装书封',
    category: 'contrast',
    categoryLabel: '对比 C',
    difficulty: '进阶',
    frameClass: 'frame-book',
    prompt: '把这张封面想象成书店里 2 米外书架上的一本书：你能快速看清书名吗？字体、颜色和边框各自出了什么问题？',
    hint: '重点看前景字与背景的明度差、书名与作者名的比例，以及两条细边框有没有帮倒忙。',
    beforeHtml: `
      <div class="sp sp-c02-before">
        <div class="c02-border">
          <div class="c02-pattern" aria-hidden="true"></div>
          <div class="c02-series">当代城市观察文库</div>
          <div class="c02-title">静默之城</div>
          <div class="c02-en">The Quiet City</div>
          <div class="c02-sub">十二段凌晨四点的街道漫游记录</div>
          <div class="c02-author">许　知　微　著</div>
          <div class="c02-pub">海风出版社</div>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-c02-after">
        <div class="c02a-series">当代城市观察文库 · 07</div>
        <div class="c02a-title-wrap">
          <div class="c02a-title">静默<br>之城</div>
          <div class="c02a-en">THE QUIET CITY</div>
        </div>
        <svg class="c02a-art" viewBox="0 0 220 96" fill="none" aria-hidden="true">
          <rect x="0" y="34" width="38" height="62" fill="#1E293B"/>
          <rect x="44" y="14" width="46" height="82" fill="#0F172A"/>
          <rect x="96" y="42" width="32" height="54" fill="#1E293B"/>
          <rect x="134" y="22" width="44" height="74" fill="#0F172A"/>
          <rect x="184" y="48" width="36" height="48" fill="#1E293B"/>
          <rect x="61" y="34" width="7" height="10" fill="#F59E0B"/>
          <rect x="150" y="54" width="6" height="9" fill="#F59E0B" opacity="0.55"/>
        </svg>
        <div class="c02a-bottom">
          <div class="c02a-sub">十二段凌晨四点的街道漫游记录</div>
          <div class="c02a-meta">
            <span>许知微 著</span>
            <span>海风出版社</span>
          </div>
        </div>
      </div>
    `,
    afterSummary: '把低反差的灰紫渐变换成高对比的深夜蓝底 + 暖象牙白超大衬线书名，仅点亮一扇凌晨四点的琥珀色小窗呼应副标题；作者与出版社退居克制的无衬线小字。',
    rubric: {
      idealStops: '2 米外几乎糊成一片，眯眼后书名与背景融在一起',
      keyPrinciples: ['C', 'K', 'T', 'P'],
      keyIssues: [
        { title: '文字与背景明度对比极低', pos: { x: 50, y: 36 }, detail: '浅灰紫文字压在相近明度的灰蓝条纹渐变背景上，辨识度很差。' },
        { title: '背景斜纹干扰细字体阅读', pos: { x: 50, y: 54 }, detail: '副标题本身字号小、笔画细，再叠在纹理上更难看清。' },
        { title: '书名、副标、作者字号拉不开差距', pos: { x: 50, y: 74 }, detail: '书名偏小，作者名又拉得很宽、字号偏大，都在抢视觉重心。' },
        { title: '相似字体的冲突 + 多余双线框', pos: { x: 50, y: 12 }, detail: '全篇都是细弱衬线风格且彼此相似，外围纤细双线框显得拘谨且分散注意力。' },
      ],
      bonusInsight: '在眯眼+灰度视角下看书封时，能用“明度对比（Value Contrast）”解释为什么颜色不同却依然看不清。',
    },
  },
  {
    id: 'c-03',
    code: 'C-03',
    title: '精品手冲壶 · 电商促销卡',
    subtitle: '反方向失控：全员尖叫等于没对比',
    category: 'contrast',
    categoryLabel: '对比 C',
    difficulty: '入门',
    frameClass: 'frame-square',
    prompt: '这张卡和 C-01 刚好相反：颜色很鲜艳、字也很粗，但为什么反而抓不住重点、让人不想点？',
    hint: '记住：对比是“相对”的。当每个词都在大喊大叫，就没有真正的重点。',
    beforeHtml: `
      <div class="sp sp-c03-before">
        <div class="c03-top-badges">
          <span class="c03-b c03-b-red">🔥 爆款直降!!</span>
          <span class="c03-b c03-b-yel">★ 好评 99.8%</span>
          <span class="c03-b c03-b-pur">⚡ 顺丰包邮</span>
        </div>
        <div class="c03-pic">
          <svg width="96" height="72" viewBox="0 0 110 80" fill="none" aria-hidden="true">
            <path d="M26 56C16 54 11 40 7 28" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/>
            <path d="M28 24H68L74 64H22L28 24Z" fill="#292524"/>
            <path d="M32 24C32 18 64 18 64 24" stroke="#44403c" stroke-width="3"/>
            <circle cx="48" cy="17" r="4" fill="#92400e"/>
            <path d="M70 30C84 30 88 48 73 54" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
          </svg>
          <span class="c03-sticker">限时!<br>推荐!</span>
        </div>
        <div class="c03-title">【旗舰新款】细口温控手冲咖啡壶 600ML 304不锈钢!!</div>
        <div class="c03-sub">★ 精准控水 ★ 3分钟速热 ★ 送温度计+滤纸!!</div>
        <div class="c03-tags">
          <span>满300减50</span><span>买贵必赔</span><span>7天无理由</span><span>官方正品</span>
        </div>
        <div class="c03-buy">
          <div class="c03-price">惊爆价 <strong>¥239</strong> <del>¥299</del></div>
          <button type="button" class="c03-btn">立即抢购!!!</button>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-c03-after">
        <div class="c03a-stage">
          <span class="c03a-badge">限时 8 折</span>
          <svg width="124" height="90" viewBox="0 0 110 80" fill="none" aria-hidden="true">
            <path d="M26 56C16 54 11 40 7 28" stroke="#1c1917" stroke-width="3.6" stroke-linecap="round"/>
            <path d="M28 24H68L74 64H22L28 24Z" fill="#1c1917"/>
            <path d="M32 24C32 18 64 18 64 24" stroke="#44403c" stroke-width="2.5"/>
            <circle cx="48" cy="17" r="4" fill="#b45309"/>
            <path d="M70 30C84 30 88 48 73 54" stroke="#b45309" stroke-width="4.5" stroke-linecap="round"/>
            <ellipse cx="48" cy="67" rx="30" ry="3" fill="#000" opacity="0.08"/>
          </svg>
        </div>
        <div class="c03a-info">
          <div class="c03a-title">细口温控手冲壶 600ml</div>
          <div class="c03a-specs">304 不锈钢 · 精准控水 · 3 分钟速热 · 赠滤纸</div>
          <div class="c03a-bottom">
            <div class="c03a-price">
              <strong>¥239</strong>
              <del>¥299</del>
              <span>顺丰包邮</span>
            </div>
            <button type="button" class="c03a-btn">加入购物车</button>
          </div>
        </div>
      </div>
    `,
    afterSummary: '砍掉 80% 互相打架的荧光标签和感叹号，让产品图本身拥有干净的舞台；全卡只保留 3 个清晰的阅读阶梯：产品图 → 名称 → 价格与按钮。',
    rubric: {
      idealStops: '全屏超过 10 个高饱和色块和标签互相抢戏',
      keyPrinciples: ['C', 'K', 'P', 'R'],
      keyIssues: [
        { title: '过度强调导致“零对比”', pos: { x: 50, y: 11 }, detail: '红/黄/紫/绿/橙同时高饱和出现，每行都加粗带感叹号，反而没有视觉重心。' },
        { title: '标签泛滥淹没商品主体', pos: { x: 75, y: 30 }, detail: '顶部 3 个徽章 + 图上爆炸贴纸 + 底部 4 个促销标签，共 8 个装饰块干扰看商品。' },
        { title: '标题堆砌卖点且全粗体', pos: { x: 50, y: 53 }, detail: '【旗舰新款】容量、材质、感叹号全塞在红粗标题里，和橙色副标抢眼。' },
        { title: '价格与按钮被噪音稀释', pos: { x: 50, y: 86 }, detail: '真正该高亮的只有价格和购买按钮，却被周围一圈高饱和边框和标签盖过风头。' },
      ],
      bonusInsight: '一针见血指出“克制才能产生对比”以及“降噪（做减法）”的重要性。',
    },
  },

  // ===================== AI · AI 文档专项 =====================
  {
    id: 'ai-01',
    code: 'AI-01',
    title: 'AI 产品复盘 · 等距清单墙',
    subtitle: 'AI 文档常见病 #1：一刀切平铺列表',
    category: 'ai',
    categoryLabel: 'AI 文档',
    difficulty: '入门',
    frameClass: 'frame-doc',
    prompt: '这是 AI 帮写的一段版本复盘。内容其实都没错，但领导扫一眼根本看不出结论——请用「亲密性」和「对比」诊断它怎么改！',
    hint: '读一读这 9 条分别属于什么性质：哪些是数据成绩？哪些是线上缺陷？哪些是下周待办？',
    beforeHtml: `
      <div class="sp sp-ai01-before">
        <div class="ai-doc-title">v2.4 版本上线复盘总结</div>
        <ul class="ai01-ul">
          <li><strong>次日留存提升：</strong>新用户引导页改版后，次日留存率从 31% 提升至 37%。</li>
          <li><strong>支付接口超时：</strong>晚高峰期间 iOS 端出现 2.3% 的支付回调超时告警，需后端排查。</li>
          <li><strong>付费转化变化：</strong>7 日会员付费率环比增长 1.4 个百分点，超出预期目标。</li>
          <li><strong>登录按钮文案：</strong>部分安卓小屏机型“手机号一键登录”折行，计划下周微调字号。</li>
          <li><strong>补充埋点监控：</strong>需要在本周三前为导出 PDF 按钮补齐耗时统计埋点。</li>
          <li><strong>搜索响应耗时：</strong>全文检索 P95 延迟由 640ms 降至 280ms。</li>
          <li><strong>导出乱码缺陷：</strong>含生僻字的 Markdown 导出 PDF 时出现方框，已有 6 位客户反馈。</li>
          <li><strong>安排回归测试：</strong>修复支付超时与乱码后，周五下午进行小流量灰度验证。</li>
          <li><strong>客服工单下降：</strong>权限设置相关咨询单量较上周减少 24%。</li>
        </ul>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-ai01-after">
        <div class="ai01a-head">
          <div class="ai01a-title">v2.4 版本上线复盘</div>
          <div class="ai01a-tldr">核心指标全部正向，但存在 2 个影响付费用户的线上缺陷需优先修复。</div>
        </div>

        <div class="ai01a-group">
          <div class="ai01a-label">核心指标</div>
          <div class="ai01a-kpis">
            <div class="ai01a-kpi"><div class="ai01a-num">37% <span>↑6pt</span></div><div class="ai01a-kname">次日留存</div></div>
            <div class="ai01a-kpi"><div class="ai01a-num">+1.4pt</div><div class="ai01a-kname">7 日付费率</div></div>
            <div class="ai01a-kpi"><div class="ai01a-num">280ms <span>↓56%</span></div><div class="ai01a-kname">检索 P95</div></div>
            <div class="ai01a-kpi"><div class="ai01a-num">-24%</div><div class="ai01a-kname">权限工单</div></div>
          </div>
        </div>

        <div class="ai01a-group">
          <div class="ai01a-label">线上问题（按优先级）</div>
          <div class="ai01a-issue"><span class="ai01a-sev ai01a-p0">P0</span><span>iOS 晚高峰支付回调超时 2.3%（后端排查中）</span></div>
          <div class="ai01a-issue"><span class="ai01a-sev ai01a-p1">P1</span><span>含生僻字 Markdown 导出 PDF 乱码（6 位客户反馈）</span></div>
          <div class="ai01a-issue"><span class="ai01a-sev ai01a-p2">P2</span><span>安卓小屏登录按钮文案折行</span></div>
        </div>

        <div class="ai01a-group">
          <div class="ai01a-label">本周行动</div>
          <div class="ai01a-todos">
            <div><span class="ai01a-due">周三前</span> 补齐 PDF 导出耗时埋点</div>
            <div><span class="ai01a-due">周五下午</span> 修复 P0/P1 后小流量灰度验证</div>
          </div>
        </div>
      </div>
    `,
    afterSummary: '拆掉 9 条等距“加粗词：句子”清单墙，按读者心智重组成「一句话结论 + 核心指标 + 优先级问题 + 本周行动」；数字从文字里解放出来，P0 缺陷一眼可见。',
    rubric: {
      idealStops: '9 条完全等权重的平铺列表，大脑需要逐条归类',
      keyPrinciples: ['P', 'C'],
      keyIssues: [
        { title: '不同性质的信息混在同一个列表里', pos: { x: 42, y: 45 }, detail: '数据成果（4条）、线上 Bug（3条）、后续待办（2条）交错混排，完全违背亲密性。' },
        { title: '每条都是「加粗词：一句话」的等权模板', pos: { x: 18, y: 26 }, detail: '高危的“支付接口超时”和轻微的“按钮文案折行”长得一模一样，毫无对比。' },
        { title: '缺少顶层 TL;DR 结论', pos: { x: 35, y: 12 }, detail: '标题下面直接掉进细节列表，没有总结性锚点。' },
        { title: '关键数字被埋在长句里', pos: { x: 65, y: 19 }, detail: '37%、2.3%、280ms 等核心指标没有视觉提取，扫读效率低。' },
      ],
      bonusInsight: '能看出 3 个 Bug 内部也应有严重级别对比（支付超时 > 导出乱码 > 小屏折行）。',
    },
  },
  {
    id: 'ai-02',
    code: 'AI-02',
    title: 'AI 项目方案 · 分割线轰炸',
    subtitle: 'AI 文档常见病 #2：过度切碎与假层次',
    category: 'ai',
    categoryLabel: 'AI 文档',
    difficulty: '进阶',
    frameClass: 'frame-doc',
    prompt: '这份 AI 方案看起来“格式很丰富”（标题、emoji、分割线、引用块全用上了），但读起来为什么又散又机械？',
    hint: '注意看：1）一共有多少条 `---` 分割线？2）每个标题离上面和下面的距离一样吗？3）有多少“一个标题下面只有一句话”？',
    beforeHtml: `
      <div class="sp sp-ai02-before">
        <div class="ai02-h1">🚀 知识库搜索优化方案</div>
        <hr class="ai02-hr">
        <div class="ai02-h3">📌 背景说明</div>
        <p class="ai02-p">目前团队文档超过 4,000 篇，新同事反馈经常找不到历史决策记录。</p>
        <hr class="ai02-hr">
        <div class="ai02-h3">🎯 核心目标</div>
        <div class="ai02-quote">💡 将常用文档平均查找耗时缩短 50%。</div>
        <hr class="ai02-hr">
        <div class="ai02-h3">🔧 改造内容</div>
        <div class="ai02-h4">✅ 1. 语义检索</div>
        <p class="ai02-p">接入向量索引，支持用自然语言提问。</p>
        <hr class="ai02-hr">
        <div class="ai02-h4">⚡ 2. 标签规范</div>
        <p class="ai02-p">统一为 5 个一级业务域标签。</p>
        <hr class="ai02-hr">
        <div class="ai02-h4">📊 3. 过期提醒</div>
        <p class="ai02-p">超过 180 天未更新的文档自动标灰。</p>
        <hr class="ai02-hr">
        <div class="ai02-h3">📅 预计周期</div>
        <p class="ai02-p">总计 2 周完成开发与内测。</p>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-ai02-after">
        <div class="ai02a-head">
          <div class="ai02a-kicker">技术提案 · 预计周期 2 周</div>
          <div class="ai02a-h1">知识库搜索优化方案</div>
        </div>

        <div class="ai02a-sec">
          <div class="ai02a-h2">背景与目标</div>
          <p class="ai02a-p">目前团队文档超过 4,000 篇，新同事经常找不到历史决策记录。本次改造希望<strong>将常用文档的平均查找耗时缩短 50%</strong>。</p>
        </div>

        <div class="ai02a-sec">
          <div class="ai02a-h2">三项改造内容</div>
          <div class="ai02a-list">
            <div class="ai02a-row"><span class="ai02a-idx">01</span><div><strong>语义检索</strong> — 接入向量索引，支持用自然语言提问。</div></div>
            <div class="ai02a-row"><span class="ai02a-idx">02</span><div><strong>标签规范</strong> — 统一收敛为 5 个一级业务域标签。</div></div>
            <div class="ai02a-row"><span class="ai02a-idx">03</span><div><strong>过期提醒</strong> — 超过 180 天未更新的文档自动标灰。</div></div>
          </div>
        </div>
      </div>
    `,
    afterSummary: '删掉全部 6 条多余分割线和 8 个装饰 emoji；用纯粹的留白差（段前 20px / 段后 5px）替代线框与横线；把“背景+目标”合并、把 3 个同级子项聚成紧凑的一组，篇幅少一半但清晰两倍。',
    rubric: {
      idealStops: '短短 120 字被 6 条分割线硬切成 7 个孤立格子',
      keyPrinciples: ['P', 'R', 'C'],
      keyIssues: [
        { title: '滥用 `---` 分割线割裂亲密性', pos: { x: 50, y: 55 }, detail: '连属于同一大节的「语义检索 / 标签规范 / 过期提醒」之间都被横线切断，看不出它们是同组子项。' },
        { title: '过度拆分：一句话配一个标题', pos: { x: 30, y: 48 }, detail: '每个改造点只有十几个字，却升格成独立 `####` 小标题，制造大量孤立视觉元素。' },
        { title: '标题上下间距失衡（等距悬空）', pos: { x: 24, y: 20 }, detail: '小标题离上文和下文几乎一样远，削弱了标题与正文的绑定感。' },
        { title: 'Emoji 杂乱充斥（缺乏克制与重复）', pos: { x: 10, y: 36 }, detail: '8 个不同风格的彩色 emoji 分散视线，也破坏了专业方案的统一感。' },
      ],
      bonusInsight: '指出“空白本身就能分组，不需要到处画线”；书里强调避免用过多线条和方框人为制造边界。',
    },
  },
  {
    id: 'ai-03',
    code: 'AI-03',
    title: 'AI 周报邮件 · 结论失踪',
    subtitle: 'AI 文档常见病 #3：假加粗掩埋致命风险',
    category: 'ai',
    categoryLabel: 'AI 文档',
    difficulty: '进阶',
    frameClass: 'frame-doc',
    prompt: '假设你是老板，只有 5 秒钟扫这封邮件。你能在 2 秒内找到**唯一需要你立刻拍板/介入的事**吗？为什么它被藏起来了？',
    hint: '看看那些被 **加粗** 的词到底值不值得加粗，真正要命的那句话躲在哪一段？',
    beforeHtml: `
      <div class="sp sp-ai03-before">
        <div class="ai03-bar">
          <div><span>主题：</span>关于本周新版本推进情况的阶段性汇报</div>
          <div><span>发件：</span>项目组 · 2026/12/07 09:30</div>
        </div>
        <div class="ai03-body">
          <p>王总您好！本周在各位同事的<strong>共同努力</strong>下，整体研发工作正在<strong>稳步推进</strong>。前端与后端团队保持了<strong>高频沟通</strong>，各项核心功能已基本按照原定排期完成联调，目前系统整体运行<strong>稳定良好</strong>。</p>
          <p>在体验打磨方面，设计团队完成了全部 14 个页面的<strong>视觉走查</strong>，并针对暗黑模式下的边框细节进行了<strong>精细化调整</strong>。同时测试同学也同步补充了<strong>自动化用例</strong>，整体覆盖率较上周有进一步提升。</p>
          <p>在合规与发布准备方面，市场部已经起草好上线推文初稿。需要注意的是，新版隐私协议仍停留在法务队列中，若本周三 18:00 前未完成签字审批，原定本周五的应用商店提审与全量发布将被迫整体延期一周。运维团队已提前备好<strong>扩容预案</strong>，确保上线期间<strong>万无一失</strong>。</p>
          <p>综上所述，我们将继续<strong>高度重视</strong>后续收尾工作，如有任何最新进展，会第一时间向您<strong>同步汇报</strong>！</p>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-ai03-after">
        <div class="ai03a-bar">
          <div class="ai03a-subj"><span class="ai03a-flag">需协助</span> 新版本周五发布：请催办隐私协议法务签字（周三截止）</div>
          <div class="ai03a-from">项目组 · 2026/12/07 09:30</div>
        </div>
        <div class="ai03a-body">
          <div class="ai03a-alert">
            <div class="ai03a-alert-kicker">阻塞风险 · 需您介入</div>
            <div class="ai03a-alert-main">新版隐私协议尚在法务审批队列。<strong>若周三 18:00 前未签字，周五提审与发布将整体延期 1 周。</strong></div>
          </div>

          <div class="ai03a-sec-label">其余进展（均按期推进）</div>
          <ul class="ai03a-ul">
            <li><span>研发</span>核心功能联调完成，运维扩容预案就绪</li>
            <li><span>设计</span>14 个页面视觉走查与暗黑模式细节调整完成</li>
            <li><span>测试 / 市场</span>自动化用例补充中；上线推文初稿已完成</li>
          </ul>
        </div>
      </div>
    `,
    afterSummary: '把“加粗空话”全部剥离，用对比与位置优先级把唯一阻塞项提到邮件标题和首屏高亮块；其余正常进展压成 3 行对齐的轻量清单，真正做到 3 秒读完。',
    rubric: {
      idealStops: '4 段等长文字墙 + 10 处无效加粗，把眼球引向了毫无信息量的客套词',
      keyPrinciples: ['C', 'P'],
      keyIssues: [
        { title: '关键阻塞风险被深埋在第 3 段中间', pos: { x: 52, y: 63 }, detail: '“周三前法务不签字周五就延期”是全邮件唯一紧急事项，却既没置顶也没加粗，和推文/扩容混在一段里。' },
        { title: '“假加粗”制造错误对比', pos: { x: 45, y: 26 }, detail: '加粗的全是“稳步推进、共同努力、万无一失、高度重视”等零信息量套话，误导扫读视线。' },
        { title: '邮件主题过于空泛', pos: { x: 42, y: 10 }, detail: '“阶段性汇报”看不出紧急度，应直接写明需协助事项与截止时间。' },
        { title: '“风险项”与“常规进展”混编', pos: { x: 50, y: 55 }, detail: '违背亲密性：需要老板决策的异常项，应与报平安的正常项明确分组隔离。' },
      ],
      bonusInsight: '理解“对比不仅决定好不好看，还决定了读者优先看到**什么信息**”（呼应原书“确保读者获得正确的信息”）。',
    },
  },

  // ===================== M · 综合实战 =====================
  {
    id: 'm-01',
    code: 'M-01',
    title: '秋日精酿啤酒节 · 综合传单',
    subtitle: 'Boss 关 #1：四大原则连环车祸现场',
    category: 'mixed',
    categoryLabel: '综合实战',
    difficulty: '综合',
    frameClass: 'frame-portrait',
    prompt: '综合体检！同时用 **P（亲密性）、A（对齐）、R（重复）、C（对比）** 四把尺子逐一扫描这张传单，打点标出最严重的 4 处以上问题。',
    hint: '别漏掉：对齐方向打架、票价离乐队太近、字体与颜色过多、项目符号不统一。',
    beforeHtml: `
      <div class="sp sp-m01-before">
        <div class="m01-top">★ 2026 年度盛事 ★</div>
        <div class="m01-title">秋日精酿啤酒节</div>
        <div class="m01-sub">CRAFT BEER &amp; MUSIC FEST</div>
        <div class="m01-date-float">10月18日-19日</div>
        <div class="m01-box">
          <div class="m01-sec1">现场精酿品牌：</div>
          <div class="m01-brands">🍺 熊猫精酿 / ★ 北平机器 / • 高大师 / → 拾捌精酿</div>
        </div>
        <div class="m01-music">
          <div class="m01-sec2"><u>Live 演出阵容</u></div>
          <div>周六：落日飞车致敬乐队</div>
          <div class="m01-indent">周日：橘子海风不插电</div>
          <div class="m01-ticket">早鸟单日票 ¥98（含 3 杯品鉴券）</div>
        </div>
        <div class="m01-bottom">
          <div class="m01-addr">地点：东郊记忆中央草坪</div>
          <div class="m01-time">每日 14:00 - 22:00 开放</div>
          <div class="m01-warn">未成年人禁止饮酒 · 切勿酒驾</div>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-m01-after">
        <div class="m01a-top">
          <div class="m01a-meta-bar">
            <span>2026.10.18 – 19</span>
            <span>14:00 – 22:00</span>
          </div>
          <div class="m01a-en">CRAFT BEER &amp; MUSIC</div>
          <div class="m01a-title">秋日精酿<br>啤酒节</div>
        </div>

        <div class="m01a-mid">
          <div class="m01a-col">
            <div class="m01a-label">驻场酒厂</div>
            <ul class="m01a-list">
              <li>熊猫精酿</li>
              <li>北平机器</li>
              <li>高大师</li>
              <li>拾捌精酿</li>
            </ul>
          </div>
          <div class="m01a-col">
            <div class="m01a-label">LIVE 演出</div>
            <ul class="m01a-list">
              <li><strong>SAT</strong> 落日飞车致敬</li>
              <li><strong>SUN</strong> 橘子海风不插电</li>
            </ul>
          </div>
        </div>

        <div class="m01a-foot">
          <div class="m01a-ticket-row">
            <div>
              <div class="m01a-label m01a-label-light">早鸟单日票</div>
              <div class="m01a-price">¥98 <span>含 3 杯品鉴券</span></div>
            </div>
            <div class="m01a-loc">
              <div>东郊记忆</div>
              <div>中央草坪</div>
            </div>
          </div>
          <div class="m01a-warn">未成年人禁止饮酒 · 请勿酒驾</div>
        </div>
      </div>
    `,
    afterSummary: '全面落地 CRAP：统一黑/琥珀/米白三色与粗衬线+无衬线两套字体（对比+重复）；重构为头图日期 / 酒厂与演出双栏 / 票价与地点底栏（亲密性）；全页沿双栏左对齐锁死（对齐）。',
    rubric: {
      idealStops: '6–8 处杂乱落点，四项原则均有明显违背',
      keyPrinciples: ['P', 'A', 'R', 'C', 'T', 'K'],
      keyIssues: [
        { title: '日期与开放时间分离（亲密性）', pos: { x: 78, y: 29 }, detail: '「10月18日-19日」飘在右上，「14:00-22:00」却沉在最底部。' },
        { title: '票价紧贴演出阵容（亲密性）', pos: { x: 52, y: 69 }, detail: '早鸟票 ¥98 被放进了 Live 演出区块里，应独立或与入场时间/地点成组。' },
        { title: '居中、左对齐、右对齐、随意缩进混用（对齐）', pos: { x: 35, y: 62 }, detail: '标题居中、日期右飘、演出左对齐且周日莫名缩进、底部又各偏一边。' },
        { title: '品牌分隔符与栏目样式分裂（重复）', pos: { x: 50, y: 42 }, detail: '酒厂列表混用了 🍺、★、•、→；两个小标题一个用红粗字框起来、一个用绿斜体加下划线。' },
        { title: '色彩与字体过多、主次不清（对比/色彩）', pos: { x: 50, y: 18 }, detail: '红/绿/紫/蓝/棕同时出现，标题对比力度不够反而被杂色抢镜。' },
      ],
      bonusInsight: '能够成体系地按 P/A/R/C 四栏分别给出诊断与改稿方案。',
    },
  },
  {
    id: 'm-02',
    code: 'M-02',
    title: 'SaaS 后台 · 账号设置面板',
    subtitle: 'Boss 关 #2：真实 Web UI 界面体检',
    category: 'mixed',
    categoryLabel: '综合实战',
    difficulty: '综合',
    frameClass: 'frame-wide',
    prompt: '设计原则不只用于海报，更决定软件好不好用！站在用户角度检查这个设置页：哪些地方容易看错、甚至点错出事故？',
    hint: '重点留意：输入框标签的距离、开关和说明文字的距离、哪些选项混错了区，以及最下面两个按钮！',
    beforeHtml: `
      <div class="sp sp-m02-before">
        <div class="m02-head">工作区设置</div>
        <div class="m02-form">
          <div class="m02-label">工作区名称</div>
          <div class="m02-input">Design Studio</div>
          <div class="m02-label">默认语言</div>
          <div class="m02-input m02-input-short">简体中文</div>
          <div class="m02-label">发票抬头</div>
          <div class="m02-input">上海星尘设计有限公司</div>
        </div>
        <div class="m02-toggles">
          <div class="m02-trow">
            <span class="m02-ttext">接收每日邮件摘要</span>
            <span class="m02-switch m02-on"><i></i></span>
          </div>
          <div class="m02-trow m02-trow-shift">
            <span class="m02-ttext">开启两步验证（2FA）</span>
            <span class="m02-switch"><i></i></span>
          </div>
          <div class="m02-trow">
            <span class="m02-ttext">自动续费企业版套餐</span>
            <span class="m02-switch m02-on"><i></i></span>
          </div>
        </div>
        <div class="m02-actions">
          <button type="button" class="m02-btn-del">删除工作区</button>
          <button type="button" class="m02-btn-save">保存更改</button>
          <button type="button" class="m02-btn-cancel">取消</button>
        </div>
      </div>
    `,
    afterHtml: `
      <div class="sp sp-m02-after">
        <div class="m02a-head">
          <div class="m02a-title">工作区设置</div>
          <div class="m02a-sub">管理基本资料、通知偏好与账号安全</div>
        </div>

        <div class="m02a-grid">
          <div class="m02a-sec">
            <div class="m02a-sec-title">基本资料</div>
            <div class="m02a-field">
              <label>工作区名称</label>
              <div class="m02a-input">Design Studio</div>
            </div>
            <div class="m02a-field">
              <label>默认语言</label>
              <div class="m02a-input">简体中文</div>
            </div>
          </div>

          <div class="m02a-sec">
            <div class="m02a-sec-title">账单与发票</div>
            <div class="m02a-field">
              <label>发票抬头</label>
              <div class="m02a-input">上海星尘设计有限公司</div>
            </div>
            <div class="m02a-trow">
              <span>自动续费企业版</span>
              <span class="m02a-switch m02a-on"><i></i></span>
            </div>
          </div>
        </div>

        <div class="m02a-sec m02a-sec-inline">
          <div class="m02a-sec-title">通知与安全</div>
          <div class="m02a-trow m02a-trow-line">
            <span>接收每日邮件摘要</span>
            <span class="m02a-switch m02a-on"><i></i></span>
          </div>
          <div class="m02a-trow">
            <span>开启两步验证（2FA）</span>
            <span class="m02a-switch"><i></i></span>
          </div>
        </div>

        <div class="m02a-foot">
          <div class="m02a-danger">
            <span>删除工作区（不可恢复）</span>
            <button type="button" class="m02a-btn-danger">删除</button>
          </div>
          <div class="m02a-save-group">
            <button type="button" class="m02a-btn-ghost">取消</button>
            <button type="button" class="m02a-btn-primary">保存更改</button>
          </div>
        </div>
      </div>
    `,
    afterSummary: '标签紧贴所属输入框（亲密性）；把“发票抬头+自动续费”归入账单组，与基本资料、通知安全清晰分离；用底部分隔线引导视线对应右侧开关；把高危的“删除工作区”从保存按钮旁隔离到独立危险区。',
    rubric: {
      idealStops: '标签归属模糊 + 跨维度混排 + 危险按钮误触隐患',
      keyPrinciples: ['P', 'A', 'R', 'C'],
      keyIssues: [
        { title: '「删除工作区」紧贴「保存更改」且样式接近', pos: { x: 24, y: 88 }, detail: '致命 UX 隐患！破坏性操作和主操作紧挨在一起、还都是深色实心大按钮，极易误触。' },
        { title: '表单标签与上下输入框等距（亲密性失效）', pos: { x: 18, y: 29 }, detail: '「默认语言」「发票抬头」离上一个输入框和自己的输入框距离几乎一样，归属模糊。' },
        { title: '不同业务域混在一起', pos: { x: 22, y: 46 }, detail: '「发票抬头」与「自动续费」同属账单，却一个在输入框区、一个和邮件摘要/2FA 安全开关混排。' },
        { title: '输入框宽度不一 + 开关行左边缘错位', pos: { x: 34, y: 66 }, detail: '「默认语言」输入框莫名缩短；第 2 条开关文字偏移；且文字与右侧开关跨度太宽、缺少行线引导。' },
        { title: '三个按钮圆角/尺寸不统一（重复）', pos: { x: 48, y: 88 }, detail: '删除是直角、保存是圆角、取消是胶囊形。' },
      ],
      bonusInsight: '结合 UX 安全性指出：亲密性与对比在界面设计里不只是审美，更是防呆防误触的关键。',
    },
  },
];

export function getCategoryMeta(catId) {
  return CATEGORIES.find((c) => c.id === catId) || { id: catId, label: '综合实战', short: '综合', code: 'M' };
}

export function getPrincipleMeta(code) {
  return PRINCIPLES.find((p) => p.code === code) || { code, label: code, en: '', color: '#57534E' };
}
