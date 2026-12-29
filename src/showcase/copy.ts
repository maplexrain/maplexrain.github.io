import { useI18n } from '../i18n'

export interface VariantText {
  nav: { features: string; play: string; helpers: string; real: string; docs?: string; download: string }
  hero: {
    kicker: string
    titleA: string
    titleB: string
    lead: string
    cta: string
    secondary: string
    meta: string
    verticalMain?: string
    verticalSub?: string
  }
  features: { title: string; sub: string; items: { title: string; desc: string }[] }
  play: { title: string; sub: string; hintLearn: string; hintAsk: string; tabs: { learn: string; ask: string; mask: string; exam: string } }
  helpers: { title: string; sub: string; items: { name: string; role: string; line: string }[] }
  scenes: { title: string; sub: string; items: { src: string; tag: string; title: string; desc: string }[] }
  own: { title: string; items: { title: string; desc: string }[] }
  download: {
    titleA: string
    titleB: string
    sub: string
    cta: string
    github: string
    keyTitle: string
    topUp: string
    keyGen: string
    all: string
  }
  footer: { line: string; qq: string; license: string }
}

const zhV1: VariantText = {
  nav: { features: '它能做什么', play: '亲手试', helpers: '三位帮手', real: '界面', docs: '使用教程', download: '下载' },
  hero: {
    kicker: 'UNYRA 归一 · 探索式学习',
    titleA: '不是看过，',
    titleB: '是真的懂了。',
    lead: '告诉归一你想弄懂的一件事。学习路线、明白纸讲义、练习和会动的课件，它替你一样样做好；学到的所有东西，都留在你自己的电脑里。',
    cta: '免费下载 Windows 版',
    secondary: '看看软件长什么样',
    meta: '支持 Windows 10 / 11 · MIT 开源 · 免费',
  },
  features: {
    title: '把「学不会」拆成三件小事',
    sub: '不用先研究怎么用 AI。你只需要带一个问题来。',
    items: [
      { title: '先给你一张路线图', desc: '面对陌生领域无从下手？归一把它拆成一步一步能走完的路，走到哪学到哪。' },
      { title: '不懂的字，点一下就讲', desc: '讲义里遇到陌生名词直接点开，专门为你写一段解释，下次再点直接看，不重复写。' },
      { title: '换个方式帮你记住', desc: '把重点遮起来考自己，或者做成有旁白的动画小课，枯燥的概念也能看进去。' },
    ],
  },
  play: {
    title: '不用下载，先在这儿试一下',
    sub: '下面用的是和桌面端一样的文档组件，演示内容换成了高等数学。点词、划选、遮词、作答，跟装在电脑里一样。',
    hintLearn: '点带 ＋ 的名词生成讲解：生成后变为 ✓ 点线，再点已生成名词立即切换。',
    hintAsk: '划选（或点一下）正文里带浅底色的词句，其余文字不会被选中：',
    tabs: { learn: '点词就学', ask: '选中就问', mask: '遮词自测', exam: '翻书考自己' },
  },
  helpers: {
    title: '三位帮手，各有分工',
    sub: '你不用记住它们叫什么，相处两天就熟了。',
    items: [
      { name: '导师龟', role: '负责讲明白', line: '你问什么它讲什么，还能翻遍你的资料把出处标给你。' },
      { name: '做题龟', role: '负责练到会', line: '学完就出题考你。手写答案用手机拍张照，它也能批。' },
      { name: '设计龟', role: '负责做得好玩', line: '把难懂的道理做成会动的课件和小实验，玩着就明白了。' },
    ],
  },
  scenes: {
    title: '软件里的真实样子',
    sub: '点开看大图。都是你装上以后每天会看到的真实界面。',
    items: [
      { src: '/media/teaching-doc.png', tag: '讲义', title: '不懂就划一下，重点随手标', desc: '选中词句就能问导师、写批注、挑颜色标记，释义小卡片直接挂在原文上。' },
      { src: '/media/team-chat.png', tag: '群聊', title: '说一句「想学高数」，团队接着干', desc: '导师搭路线、做题龟出练习、设计龟做课件；交付了什么、参考了哪些资料，看得清清楚楚。' },
      { src: '/media/inline-delivery.png', tag: '阅读', title: '交付点开就读，不用翻文件夹', desc: '讲义和参考资料在对话旁直接展开，读到哪儿想问就接着问，也能放进标签页。' },
      { src: '/media/outline-canvas.png', tag: '拓扑', title: '讲义、资料、练习连成一张图', desc: '每个概念学到哪、参考了哪些书，都在画布上一目了然，点一下就能回去。' },
      { src: '/media/classroom.png', tag: '课堂', title: '有人讲、有字幕的动画小课', desc: '概念卡片一步步展开，配公式板书和旁白字幕，倍速、音效随你调。' },
      { src: '/media/exam.png', tag: '考试', title: '在电脑上答，也能手写拍照交', desc: '单选、多选配答题卡和计时器，还能上传手写答卷，交给导师龟逐题批改。' },
      { src: '/media/appearance.png', tag: '外观', title: '十五套配色，也能调自己的主题', desc: '暖纸、琥珀、夜航蓝、Cyber…… 跟着心情换桌面，也能新建或导入专属主题。' },
    ],
  },
  own: {
    title: '你的东西，一直在你手里',
    items: [
      { title: '存在本地', desc: '笔记和资料就在你自己的电脑文件夹里，断网也打得开。' },
      { title: '模型随你挑', desc: 'DeepSeek、Kimi、豆包等十多家模型都能用，也支持本机模型。' },
      { title: '一个文件带走', desc: '把整个学习目标导出打包，拖进另一台电脑就能接着学。' },
    ],
  },
  download: {
    titleA: '把下一个想弄懂的问题，',
    titleB: '交给归一。',
    sub: '免费开源，装好后填一个 DeepSeek 的 API Key（相当于模型钥匙）就能开始。',
    cta: '下载 Windows 安装包',
    github: '去 GitHub 看看源码',
    keyTitle: '第一次用？领一把模型钥匙：',
    topUp: 'DeepSeek 充值',
    keyGen: '生成 DeepSeek Key',
    all: '历史版本与更新日志',
  },
  footer: { line: '归一 Unyra · 从一个问题开始', qq: 'QQ 交流群 851412626', license: 'MIT 开源' },
}

const enV1: VariantText = {
  nav: { features: 'Why Unyra', play: 'Try it', helpers: 'Helpers', real: 'Inside', docs: 'Guide', download: 'Download' },
  hero: {
    kicker: 'UNYRA · EXPLORATORY LEARNING',
    titleA: 'Beyond reading.',
    titleB: 'Until it clicks.',
    lead: 'Bring one thing you want to understand. Unyra maps the path, writes clear notes, builds quizzes and turns hard ideas into animated lessons — all kept on your own computer.',
    cta: 'Download for Windows',
    secondary: 'See inside the app',
    meta: 'Windows 10 / 11 · Free & MIT open source',
  },
  features: {
    title: 'Learning, broken into three small things',
    sub: 'You bring the question. Unyra handles the heavy lifting.',
    items: [
      { title: 'A path you can follow', desc: 'Big unfamiliar subjects get broken into steps you can actually finish, one by one.' },
      { title: 'Tap a word, get it explained', desc: 'Open an explanation written just for you. Tap it again later and your note opens instantly — never rewritten.' },
      { title: 'Ways that make it stick', desc: 'Hide the key phrases to test yourself, or turn a lesson into a narrated animation.' },
    ],
  },
  play: {
    title: 'Try it right here, before you install',
    sub: 'Built with the same document components as the desktop app, using calculus examples. Click, select, mask and answer just like in Unyra.',
    hintLearn: 'Click a ＋ term to generate its lesson; once marked ✓ it opens instantly.',
    hintAsk: 'Drag to select (or click) the marked phrases — other text cannot be selected:',
    tabs: { learn: 'Tap to learn', ask: 'Select & ask', mask: 'Hide & recall', exam: 'Open-book quiz' },
  },
  helpers: {
    title: 'Three helpers, each with one job',
    sub: 'You don’t need to memorize their names to use them.',
    items: [
      { name: 'TutorTurtle', role: 'Explains it clearly', line: 'Answers your questions and points back to where it found the answer.' },
      { name: 'QuizTurtle', role: 'Makes it stick', line: 'Builds practice from what you learned — and grades handwritten pages from a phone photo.' },
      { name: 'DesignTurtle', role: 'Makes it vivid', line: 'Turns abstract ideas into animated classes and interactive experiments.' },
    ],
  },
  scenes: {
    title: 'What the app actually looks like',
    sub: 'Click for full size. Real desktop screens from everyday study.',
    items: [
      { src: '/media/teaching-doc.png', tag: 'NOTES & MARKUP', title: 'Highlight, ask, annotate', desc: 'Select a phrase to ask the tutor, jot a note, or pick a color — explanations stay on the page.' },
      { src: '/media/team-chat.png', tag: 'AGENT CHAT', title: 'Say what you want to learn', desc: 'Tutor, quiz, and design turtles split the work. Deliveries and real sources land in one thread.' },
      { src: '/media/inline-delivery.png', tag: 'READ IN PLACE', title: 'Open deliveries right in chat', desc: 'Preview notes and references beside the conversation, or pop them into their own tab.' },
      { src: '/media/outline-canvas.png', tag: 'KNOWLEDGE MAP', title: 'Everything connected', desc: 'Lessons, references, and practice sit on one canvas. Click any card to jump back in.' },
      { src: '/media/classroom.png', tag: 'CLASSROOM', title: 'Lessons that speak', desc: 'Step-by-step cards, clear formulas, narration and subtitles — with speed and sound controls.' },
      { src: '/media/exam.png', tag: 'EXAMS', title: 'Test yourself your way', desc: 'Timed questions and an answer card on screen, or upload handwritten work for tutor grading.' },
      { src: '/media/appearance.png', tag: 'THEMES', title: '15 themes, plus your own', desc: 'Warm paper, amber, midnight blue, Cyber — switch anytime or build your own theme.' },
    ],
  },
  own: {
    title: 'Yours means on your machine',
    items: [
      { title: 'Stored locally', desc: 'Notes live in a folder on your own computer and open offline.' },
      { title: 'Your choice of AI', desc: 'DeepSeek, Kimi, Doubao and a dozen more — or a local model on your machine.' },
      { title: 'One file to take away', desc: 'Export a whole learning goal into a single file and import it anywhere.' },
    ],
  },
  download: {
    titleA: 'Bring the next question.',
    titleB: 'Leave with it understood.',
    sub: 'Free and open source. After installing, add a DeepSeek API key to start learning in minutes.',
    cta: 'Download Windows installer',
    github: 'View source on GitHub',
    keyTitle: 'New here? Get your model key from DeepSeek:',
    topUp: 'Top up DeepSeek',
    keyGen: 'Create DeepSeek API key',
    all: 'All releases & changelog',
  },
  footer: { line: 'Unyra · Start with a question', qq: 'QQ group 851412626', license: 'MIT License' },
}

const zhV2: VariantText = {
  ...zhV1,
  nav: { features: '能力', play: '体验舱', helpers: '帮手', real: '画面', download: '下载' },
  hero: {
    kicker: '探索，让知识发光',
    titleA: '把复杂的事，',
    titleB: '拆到学会为止。',
    lead: '心里那个模糊的问题，交给我。归一为你理清脉络、写出好懂的讲义、做一堂会说话的课，再把它们串成一张只属于你的知识网。',
    cta: '立即免费下载',
    secondary: '进入体验舱',
    meta: 'Windows 10 / 11 · 本地存储 · 开源免费',
  },
  features: {
    title: '好奇落下时，万物开始相连',
    sub: '从一团迷雾，到一张清晰发光的知识网络。',
    items: [
      { title: '脉络浮现', desc: '再大的题目也能拆成清晰的下一步，不再对着厚厚的书发呆。' },
      { title: '概念点亮', desc: '不懂的词随手一点，它就在你的知识网里亮起，下次相遇不再陌生。' },
      { title: '灵感成形', desc: '动画课堂、可拖动的实验，让抽象的道理在眼前活过来。' },
    ],
  },
  play: {
    title: '光感体验舱',
    sub: '切换不同光域，亲手感受四种学习方式。',
    hintLearn: '轻点彩色词语，点亮它的解释：',
    hintAsk: '轻点词块，唤醒了解、注解与标记：',
    tabs: { learn: '点亮名词', ask: '唤醒词义', mask: '隐去重点', exam: '寻踪作答' },
  },
  helpers: {
    title: '三位同行者',
    sub: '在你探索的路上，各守一盏灯。',
    items: [
      { name: '导师龟', role: '引路之灯', line: '耐心讲透每一个卡点，随时回答「为什么」。' },
      { name: '做题龟', role: '磨炼之灯', line: '在你以为自己懂了的时候，出一道题验证一下。' },
      { name: '设计龟', role: '想象之灯', line: '把想象不到的课，变成能看见、能拖动的动画。' },
    ],
  },
  scenes: {
    title: '光影背后的真实界面',
    sub: '每一束光下面，都是实打实好用的工具。',
    items: [
      { src: '/media/teaching-doc.png', tag: '讲义', title: '纯净的讲义', desc: '让注意力只留在知识本身。' },
      { src: '/media/outline-canvas.png', tag: '知识网', title: '星光般的连接', desc: '你学过的每一件事都彼此呼应。' },
      { src: '/media/classroom.png', tag: '动画课堂', title: '流动的讲述', desc: '配好声音和字幕的知识短片。' },
      { src: '/media/exam.png', tag: '测验', title: '认真的一次检验', desc: '纸上写完拍张照，导师帮你细细看。' },
    ],
  },
  download: {
    ...zhV1.download,
    titleA: '点亮下一个',
    titleB: '想弄懂的问题',
  },
}

const enV2: VariantText = {
  ...enV1,
  nav: { features: 'Capabilities', play: 'Playground', helpers: 'Companions', real: 'Screens', download: 'Download' },
  hero: {
    kicker: 'CURIOSITY, MADE LUMINOUS',
    titleA: 'Complex things,',
    titleB: 'made clear.',
    lead: 'Hand over that fuzzy question in your head. Unyra maps the path, writes notes you can follow, builds narrated lessons, and weaves them into a living web of ideas on your own computer.',
    cta: 'Download free',
    secondary: 'Enter the light lab',
    meta: 'Windows 10 / 11 · Local-first · Open source',
  },
  features: {
    title: 'When curiosity lands, ideas connect',
    sub: 'From a fog of information to a network you actually see.',
    items: [
      { title: 'A clear path appears', desc: 'Huge, daunting topics turn into one doable next step after another.' },
      { title: 'Ideas light up', desc: 'Tap an unfamiliar word and it lights up on your map — familiar every time after.' },
      { title: 'Abstracts take shape', desc: 'Narrated animations and draggable experiments make invisible ideas visible.' },
    ],
  },
  play: {
    title: 'The light lab',
    sub: 'Switch modes and feel four ways of learning first-hand.',
    hintLearn: 'Tap a glowing word to light up its explanation:',
    hintAsk: 'Tap a phrase and summon explain, note or highlight:',
    tabs: { learn: 'Light up a word', ask: 'Unfold meaning', mask: 'Veil & recall', exam: 'Trace the answer' },
  },
  helpers: {
    title: 'Three companions on the path',
    sub: 'Each holds a different lantern.',
    items: [
      { name: 'TutorTurtle', role: 'The guide light', line: 'Patiently explains every sticking point, and cites where it comes from.' },
      { name: 'QuizTurtle', role: 'The forge light', line: 'Tests what you think you know — with handwritten photo grading.' },
      { name: 'DesignTurtle', role: 'The vision light', line: 'Builds animated lessons and little worlds you can interact with.' },
    ],
  },
  scenes: {
    title: 'Real screens behind the glow',
    sub: 'Under every beam of light, a real tool.',
    items: [
      { src: '/media/teaching-doc.png', tag: 'NOTES', title: 'Pure reading surface', desc: 'Nothing competing with the idea.' },
      { src: '/media/outline-canvas.png', tag: 'MAP', title: 'Constellations of thought', desc: 'Everything you learn echoes back.' },
      { src: '/media/classroom.png', tag: 'CINEMA', title: 'Stories in motion', desc: 'Narrated, subtitled visual lessons.' },
      { src: '/media/exam.png', tag: 'PROOF', title: 'A honest test', desc: 'Write on paper, snap it, get feedback.' },
    ],
  },
  download: {
    ...enV1.download,
    titleA: 'Light up your next',
    titleB: 'question.',
  },
}

const zhV3: VariantText = {
  ...zhV1,
  nav: { features: '怎么玩', play: '闯关试试', helpers: '小伙伴', real: '看一看', download: '免费下载' },
  hero: {
    kicker: '学习，本来就该有点意思',
    titleA: '想学的东西，',
    titleB: '点着点着就会了！',
    lead: '背单词、啃专业书、准备考试、学做饭以外的任何新技能——说出你想学的，归一帮你拆成小关、讲成故事、做成小游戏，学起来没那么苦。',
    cta: '马上下载，免费开始',
    secondary: '先玩一下闯关',
    meta: '免费开源 · Windows 10 / 11 · 资料存在自己电脑里',
  },
  features: {
    title: '像闯关一样，把大目标拆开打',
    sub: '不搞压力怪，一次只过一关。',
    items: [
      { title: '第一步：分好关卡', desc: '想学吉他、想入门编程、想看懂财报？先拆成一张清清楚楚的闯关地图。' },
      { title: '第二步：边玩边懂', desc: '讲义里遇到拦路虎，点一下就有讲解；还能做成动画课，像看动画片一样看。' },
      { title: '第三步：打赢小测验', desc: '遮词卡、开卷找答案、闭卷计时赛换着来，错了也不怕，导师龟接着讲。' },
    ],
  },
  play: {
    title: '动手闯关小乐园',
    sub: '点一点下面的圆按钮，直接上手体验！',
    hintLearn: '点一下橙色单词卡，翻开它的秘密：',
    hintAsk: '点词块，再挑一个道具：',
    tabs: { learn: '翻翻乐', ask: '三选一', mask: '盖住它', exam: '找答案' },
  },
  helpers: {
    title: '你的三位闯关队友',
    sub: '三只性格不一样的小乌龟，陪你打怪升级。',
    items: [
      { name: '导师龟', role: '耐心讲解担当', line: '「这题不会？没事，我们换个说法再讲一遍。」' },
      { name: '做题龟', role: '陪练出招担当', line: '「觉得自己会了？来，接我三道题！」' },
      { name: '设计龟', role: '脑洞制作担当', line: '「把这道题做成会动的实验，你拖拖看！」' },
    ],
  },
  scenes: {
    title: '真实的软件界面长这样',
    sub: '可可爱爱的是外壳，认认真真的是内容。',
    items: [
      { src: '/media/teaching-doc.png', tag: '讲义本', title: '读得下去的讲义', desc: '重点标好、条理理顺，不用自己啃大段天书。' },
      { src: '/media/outline-canvas.png', tag: '藏宝图', title: '我的学习地图', desc: '学过的每块知识都在地图上，随时飞回去看。' },
      { src: '/media/classroom.png', tag: '小剧场', title: '会动会讲的课', desc: '画面动、有人讲、带字幕，难懂的原理一下就看懂。' },
      { src: '/media/exam.png', tag: '训练营', title: '纸笔也能交卷', desc: '在纸上写完，拿手机一扫，AI 老师帮你打分。' },
    ],
  },
  own: {
    title: '放心玩，你的笔记永远是你的',
    items: [
      { title: '存在自己电脑', desc: '所有讲义和笔记都是本地文件，清清楚楚躺在你的文件夹里。' },
      { title: '喜欢哪个 AI 用哪个', desc: 'DeepSeek、Kimi、豆包等十多家随便挑，还能用本地模型。' },
      { title: '打包就能带走', desc: '整个学习目标导成一个文件，分享或换电脑都很方便。' },
    ],
  },
  download: {
    ...zhV1.download,
    titleA: '今天的好奇，',
    titleB: '现在就出发！',
    sub: '完全免费开源。下载安装后填一个 DeepSeek 密钥就能开始闯第一关。',
    cta: '免费下载（Windows）',
    github: '在 GitHub 给我们一颗星',
  },
}

const enV3: VariantText = {
  ...enV1,
  nav: { features: 'How it plays', play: 'Play levels', helpers: 'Buddies', real: 'Peek inside', download: 'Get Unyra' },
  hero: {
    kicker: 'LEARNING SHOULD FEEL LIKE PLAY',
    titleA: 'Curious?',
    titleB: 'Just tap in.',
    lead: 'A new language, a tough textbook, a certification exam — name what you want to learn. Unyra breaks it into levels, explains things simply and turns ideas into playful animations.',
    cta: 'Download free',
    secondary: 'Play a mini level',
    meta: 'Free & open source · Windows 10 / 11 · Saved on your PC',
  },
  features: {
    title: 'Big goals, bite-sized levels',
    sub: 'Zero pressure. One little win at a time.',
    items: [
      { title: 'Level 1: Get the map', desc: 'From “I want to code” to a clear trail of small, finishable steps.' },
      { title: 'Level 2: Play with ideas', desc: 'Tap any tricky word for an instant explanation, or watch it as an animated lesson.' },
      { title: 'Level 3: Win the boss quiz', desc: 'Mix flash-recall cards, open-book hunts and timed tests — mistakes just mean another hint.' },
    ],
  },
  play: {
    title: 'Mini level playground',
    sub: 'Press the chunky buttons — they push back!',
    hintLearn: 'Tap a colored word tile to flip its secret:',
    hintAsk: 'Pick a phrase, then pick a power-up:',
    tabs: { learn: 'Flip cards', ask: 'Power-ups', mask: 'Cover it', exam: 'Find it' },
  },
  helpers: {
    title: 'Your three co-op buddies',
    sub: 'Three little turtles, three very different strengths.',
    items: [
      { name: 'TutorTurtle', role: 'The explainer', line: '“Stuck? No worries — let’s try another angle.”' },
      { name: 'QuizTurtle', role: 'The sparring partner', line: '“Think you got it? Catch these three questions!”' },
      { name: 'DesignTurtle', role: 'The toy maker', line: '“Let’s turn that formula into a toy you can drag around.”' },
    ],
  },
  scenes: {
    title: 'What the real app looks like',
    sub: 'Friendly on the outside, serious about what you learn.',
    items: [
      { src: '/media/teaching-doc.png', tag: 'NOTEBOOK', title: 'Notes you’ll actually read', desc: 'Key points highlighted and neatly organized.' },
      { src: '/media/outline-canvas.png', tag: 'MAP', title: 'Your treasure map', desc: 'Fly back to any idea on your personal canvas.' },
      { src: '/media/classroom.png', tag: 'STAGE', title: 'Cartoons for hard ideas', desc: 'Moving visuals with narration and subtitles.' },
      { src: '/media/exam.png', tag: 'DOJO', title: 'Handwritten works too', desc: 'Write on paper, scan with your phone, get graded.' },
    ],
  },
  own: {
    title: 'Your progress stays yours',
    items: [
      { title: 'On your own PC', desc: 'Everything is saved as local files in your folder.' },
      { title: 'Pick your favorite AI', desc: 'DeepSeek, Kimi, Doubao and many more, or run locally.' },
      { title: 'Pack it up', desc: 'Export a whole learning goal to one file and carry it anywhere.' },
    ],
  },
  download: {
    ...enV1.download,
    titleA: 'Ready, set,',
    titleB: 'learn!',
    cta: 'Download for Windows',
    github: 'Star us on GitHub',
  },
}

const zhV4: VariantText = {
  ...zhV1,
  nav: { features: '学理', play: '试读', helpers: '三伴', real: '册页', download: '下载' },
  hero: {
    kicker: '归一 · 探索式学习',
    titleA: '一问一世界，',
    titleB: '所学自成林。',
    lead: '把心里那个「为什么」轻轻放下。归一替你理出次序，写成明白的文字，出几道恰好的题，陪你把零散的一知半解，养成自己的学问。',
    cta: '下载 Windows 版',
    secondary: '入内试读',
    meta: 'Windows 10 / 11 · 免费开源 · 笔记存在自己电脑里',
    verticalMain: '归一',
    verticalSub: '探索式学习',
  },
  features: {
    title: '为学之道，不过三步',
    sub: '',
    items: [
      { title: '立其纲', desc: '先看清全貌，再拾级而上。再大的学问，也有可循的路径。' },
      { title: '究其微', desc: '一字不解，随手点开，便有详尽的注解相候；读过一次，便记在册上。' },
      { title: '固其本', desc: '以遮词自省，以考题相验，温故而知新，记得牢靠。' },
    ],
  },
  play: {
    title: '展卷一试',
    sub: '点朱圈处，看批注浮出。',
    hintLearn: '点文中词组，观朱批注解：',
    hintAsk: '点词选其法：了解、注解、标记。',
    tabs: { learn: '朱批点词', ask: '批注标记', mask: '隐文自记', exam: '寻句作答' },
  },
  helpers: {
    title: '三位书童，各司其职',
    sub: '',
    items: [
      { name: '导师龟', role: '传道授业', line: '循循善诱，将深奥处说得通透明白。' },
      { name: '做题龟', role: '出题考校', line: '温故知新，以题目检验真才实学。' },
      { name: '设计龟', role: '绘图制器', line: '将抽象道理，绘成能动可玩的图画。' },
    ],
  },
  scenes: {
    title: '册页实录',
    sub: '皆取自软件原貌。',
    items: [
      { src: '/media/teaching-doc.png', tag: '卷一', title: '讲义', desc: '条理分明，便于展读。' },
      { src: '/media/outline-canvas.png', tag: '卷二', title: '图谱', desc: '诸学相连，一目了然。' },
      { src: '/media/classroom.png', tag: '卷三', title: '讲堂', desc: '有影有声，娓娓道来。' },
      { src: '/media/exam.png', tag: '卷四', title: '考卷', desc: '纸笔作答，拍照即批。' },
    ],
  },
  own: {
    title: '纸墨安心处',
    items: [
      { title: '文稿藏诸己', desc: '一切笔记皆存于你电脑之中，不假他人之手。' },
      { title: '百家模型任选', desc: 'DeepSeek、Kimi、豆包等十多家皆可接入，亦可用本地模型。' },
      { title: '轻囊携行远', desc: '一门学问可束作一文件，携至他处亦能续学。' },
    ],
  },
  download: {
    titleA: '始于疑问，',
    titleB: '终于通透。',
    sub: '免费开源。备好一枚 DeepSeek 密钥（API Key），便可开启求学之门。',
    cta: '下载 Windows 安装包',
    github: '查阅 GitHub 源码',
    keyTitle: '入门所需密钥（DeepSeek 官方）：',
    topUp: '前往充值',
    keyGen: '生成密钥',
    all: '查阅旧版',
  },
  footer: { line: '归一 · 让好奇有所归', qq: 'QQ 群 851412626', license: 'MIT 开源' },
}

const enV4: VariantText = {
  ...enV1,
  nav: { features: 'Method', play: 'Read a page', helpers: 'Guides', real: 'Pages', download: 'Download' },
  hero: {
    kicker: 'UNYRA · THE ART OF LEARNING',
    titleA: 'One question,',
    titleB: 'a quiet unfolding.',
    lead: 'Set down the “why” on your mind. Unyra arranges a path, writes clear notes, prepares gentle questions, and turns scattered pieces into a body of knowledge on your own machine.',
    cta: 'Download for Windows',
    secondary: 'Read a sample',
    meta: 'Windows 10 / 11 · Free & open source · Kept on your computer',
    verticalMain: '归一',
    verticalSub: 'Exploratory Learning',
  },
  features: {
    title: 'Three quiet steps to understanding',
    sub: '',
    items: [
      { title: 'Find the thread', desc: 'See the whole path first, then walk it one step at a time.' },
      { title: 'Follow the word', desc: 'Tap what you do not know. An explanation waits, saved for next time.' },
      { title: 'Root it deep', desc: 'Recall hidden phrases and test yourself until it stays with you.' },
    ],
  },
  play: {
    title: 'Open a page',
    sub: 'Tap a word with a vermilion dot to read its gloss.',
    hintLearn: 'Tap a phrase to read its margin gloss:',
    hintAsk: 'Select a phrase and choose explain, note or mark.',
    tabs: { learn: 'Margin gloss', ask: 'Annotate', mask: 'Veil & recall', exam: 'Find in text' },
  },
  helpers: {
    title: 'Three patient companions',
    sub: '',
    items: [
      { name: 'TutorTurtle', role: 'The teacher', line: 'Untangles hard ideas with patience and clear examples.' },
      { name: 'QuizTurtle', role: 'The examiner', line: 'Tests gently, and grades handwritten pages from a photo.' },
      { name: 'DesignTurtle', role: 'The illustrator', line: 'Paints abstract thoughts into motion and play.' },
    ],
  },
  scenes: {
    title: 'Pages from the app',
    sub: 'Real captures, untouched.',
    items: [
      { src: '/media/teaching-doc.png', tag: 'I', title: 'Notes', desc: 'Orderly and calm to read.' },
      { src: '/media/outline-canvas.png', tag: 'II', title: 'Atlas', desc: 'Every idea linked together.' },
      { src: '/media/classroom.png', tag: 'III', title: 'Lecture', desc: 'Spoken and drawn in motion.' },
      { src: '/media/exam.png', tag: 'IV', title: 'Paper', desc: 'Handwritten work, thoughtfully graded.' },
    ],
  },
  own: {
    title: 'Where your pages rest',
    items: [
      { title: 'Kept on your desk', desc: 'All notes are local files on your own computer.' },
      { title: 'Choose your model', desc: 'DeepSeek, Kimi, Doubao and more, or run a model locally.' },
      { title: 'Carry it lightly', desc: 'Bundle a whole learning goal into one portable file.' },
    ],
  },
  download: {
    titleA: 'Begin in wonder.',
    titleB: 'Arrive in clarity.',
    sub: 'Free and open source. Prepare a DeepSeek API key and begin.',
    cta: 'Download for Windows',
    github: 'Read source on GitHub',
    keyTitle: 'Official DeepSeek key links:',
    topUp: 'Top up balance',
    keyGen: 'Create API key',
    all: 'Past releases',
  },
  footer: { line: 'Unyra · Give curiosity a home', qq: 'QQ group 851412626', license: 'MIT License' },
}

const zhV5: VariantText = {
  ...zhV1,
  nav: { features: '亮点', play: '体验', helpers: '帮手', real: '功能导览', download: '下载' },
  hero: {
    kicker: '归一 Unyra',
    titleA: '从疑问出发',
    titleB: '到真正学会',
    lead: '一个问题进来。路线、讲义、动画课、练习一起出来。安安静静，全存在你自己的电脑里。',
    cta: '免费下载',
    secondary: '观看导览',
    meta: 'Windows 10 / 11 · 免费开源',
  },
  features: {
    title: '强大，不必喧哗。',
    sub: '把复杂的交给归一，把理解的喜悦留给你。',
    items: [
      { title: '一条清晰的路线。', desc: '从完全陌生，到知道下一步该看什么。' },
      { title: '每句话都听得懂。', desc: '遇到生词点一下，解释随即展开；学过就留在你的知识网里。' },
      { title: '真的会用了才算会。', desc: '遮词回忆、开卷检索、闭卷限时与手写批改，一个都不少。' },
    ],
  },
  play: {
    title: '现在，上手试。',
    sub: '',
    hintLearn: '点击讲义中的高亮词汇：',
    hintAsk: '选择一段文字并调用学习工具：',
    tabs: { learn: '点词学习', ask: '选中处理', mask: '记忆遮挡', exam: '开卷作答' },
  },
  helpers: {
    title: '三位角色。一场接力。',
    sub: '讲懂、练熟、做活，各司其职。',
    items: [
      { name: '导师龟', role: '讲解', line: '把每一个“为什么”，讲到通透。' },
      { name: '做题龟', role: '练习', line: '用恰到好处的题目，确认你真的会了。' },
      { name: '设计龟', role: '创造', line: '把抽象概念做成会动、能操作的课件。' },
    ],
  },
  scenes: {
    title: '导览放映中。',
    sub: '点击画面上的发光标记，亲自探索每一步。',
    items: [
      { src: '/media/teaching-doc.png', tag: '讲义', title: '写得明白。', desc: '重点清晰、排版克制，读起来毫不费力。' },
      { src: '/media/outline-canvas.png', tag: '知识地图', title: '连得起来。', desc: '学过的概念铺成一张网，随时点回去复习。' },
      { src: '/media/classroom.png', tag: '动画课堂', title: '讲得生动。', desc: '16:9 动画画面、语音旁白与字幕，一气呵成。' },
      { src: '/media/exam.png', tag: '考试与批改', title: '练得扎实。', desc: '纸上作答，手机扫码拍照上传，AI 导师逐题批阅。' },
    ],
  },
  own: {
    title: '在你的电脑里。由你掌控。',
    items: [
      { title: '本地文件', desc: '笔记就是电脑里的普通文件，打开就能看，不锁在云端。' },
      { title: '十多家模型', desc: 'DeepSeek、Kimi、豆包自由切换，也可用本地模型离线跑。' },
      { title: '一键打包', desc: '把整个目标导出成一个文件，备份或迁移都简单。' },
    ],
  },
  download: {
    titleA: '开始你的',
    titleB: '下一段学习',
    sub: '免费开源。Windows 10 / 11 即刻安装。',
    cta: '下载 Windows 版',
    github: '在 GitHub 上查看',
    keyTitle: '获取 DeepSeek API Key（官方入口）：',
    topUp: '充值余额',
    keyGen: '创建密钥',
    all: '全部发行版本',
  },
  footer: { line: 'Unyra 归一', qq: 'QQ 群 851412626', license: 'MIT 开源' },
}

const enV5: VariantText = {
  ...enV1,
  nav: { features: 'Highlights', play: 'Try it', helpers: 'Helpers', real: 'Tour', download: 'Download' },
  hero: {
    kicker: 'Unyra',
    titleA: 'From curious.',
    titleB: 'To capable.',
    lead: 'Bring a question. Get a roadmap, clear notes, animated lessons and practice. Quietly saved on your own computer.',
    cta: 'Download free',
    secondary: 'Watch the tour',
    meta: 'Windows 10 / 11 · Free & open source',
  },
  features: {
    title: 'Power. Without the noise.',
    sub: 'Unyra handles the complexity. You get the clarity.',
    items: [
      { title: 'One clear path.', desc: 'From zero to knowing exactly what to learn next.' },
      { title: 'Every word explained.', desc: 'Tap any term for an instant explanation, kept on your knowledge map.' },
      { title: 'Proven, not assumed.', desc: 'Recall masks, open-book hunts, timed tests and handwritten grading.' },
    ],
  },
  play: {
    title: 'Try it hands-on.',
    sub: '',
    hintLearn: 'Tap highlighted words in the lesson:',
    hintAsk: 'Select a phrase and invoke a tool:',
    tabs: { learn: 'Tap to learn', ask: 'Act on text', mask: 'Recall mode', exam: 'Open book' },
  },
  helpers: {
    title: 'Three roles. One relay.',
    sub: 'Explain. Drill. Bring to life.',
    items: [
      { name: 'TutorTurtle', role: 'Explain', line: 'Makes every “why” finally make sense.' },
      { name: 'QuizTurtle', role: 'Drill', line: 'Proves you know it, not just recognize it.' },
      { name: 'DesignTurtle', role: 'Create', line: 'Turns concepts into living, touchable lessons.' },
    ],
  },
  scenes: {
    title: 'Now showing.',
    sub: 'Click the glowing markers on each frame to explore.',
    items: [
      { src: '/media/teaching-doc.png', tag: 'NOTES', title: 'Written to be clear.', desc: 'Calm layout that lets ideas breathe.' },
      { src: '/media/outline-canvas.png', tag: 'KNOWLEDGE MAP', title: 'Built to connect.', desc: 'Every concept linked and one click away.' },
      { src: '/media/classroom.png', tag: 'CLASSROOM', title: 'Made to move.', desc: 'Narrated, subtitled 16:9 animated lessons.' },
      { src: '/media/exam.png', tag: 'EXAM', title: 'Tested for real.', desc: 'Handwrite on paper, scan with your phone, get graded.' },
    ],
  },
  own: {
    title: 'On your computer. Under your control.',
    items: [
      { title: 'Local files', desc: 'Your notes are ordinary files on your disk, not locked in a cloud.' },
      { title: 'Dozens of models', desc: 'DeepSeek, Kimi, Doubao and more — or local models offline.' },
      { title: 'One-click export', desc: 'Pack an entire learning goal into a single file.' },
    ],
  },
  download: {
    titleA: 'Start your next',
    titleB: 'breakthrough.',
    sub: 'Free and open source. For Windows 10 / 11.',
    cta: 'Download for Windows',
    github: 'View on GitHub',
    keyTitle: 'Get a DeepSeek API key (official):',
    topUp: 'Top up balance',
    keyGen: 'Create key',
    all: 'All releases',
  },
  footer: { line: 'Unyra', qq: 'QQ group 851412626', license: 'MIT License' },
}

export function useVariantText(index: 1 | 2 | 3 | 4 | 5): VariantText {
  const { locale } = useI18n()
  const zh = [zhV1, zhV2, zhV3, zhV4, zhV5][index - 1]
  const en = [enV1, enV2, enV3, enV4, enV5][index - 1]
  return locale === 'zh' ? zh : en
}
