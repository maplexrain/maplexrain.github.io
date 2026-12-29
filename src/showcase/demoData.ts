import { useI18n } from '../i18n'

/** 概念小卡片（概念索引也共用） */
export interface ConceptDocData {
  termId: 'w1' | 'w2' | 'w3'
  term: string
  hint: string
  tags: string[]
  lead: string
  sections: { heading: string; body: string }[]
  formulaType: 'limit' | 'chain' | 'compose'
  formulaCaption: string
  tip: string
  exampleHeading: string
  exampleBody: string
}

interface QuizSegment {
  text: string
  id?: 'd1' | 'answer' | 'd2' | 'd3'
}

export interface AskSelectable {
  id: string
  text: string
  explain: string
}

const zhLearnDocs: Record<'w1' | 'w2' | 'w3', ConceptDocData> = {
  w1: {
    termId: 'w1',
    term: '导数',
    hint: '函数在某一点瞬时变化率的精确刻画',
    tags: ['高等数学', '微分学'],
    lead: '导数回答的是一个非常朴素的问题：就在这一瞬间，函数值变化得有多快？它是微积分里最基础也最常用的概念。',
    sections: [
      {
        heading: '从平均速度到瞬时速度',
        body: '汽车仪表盘显示的是此刻车速，而不是一整段路程的平均速度。要算某一点的瞬时速度，可以先取一小段时间 Δx，算出这段时间的平均变化率 Δy/Δx；再让 Δx 不断缩小、无限趋近于 0，平均变化率稳定靠近的那个值就是导数。',
      },
    ],
    formulaType: 'limit',
    formulaCaption: '当 Δx 趋近于 0 时，差商 (f(x+Δx) − f(x)) / Δx 的极限就是 f′(x)',
    tip: '几何直觉：导数就是曲线在该点处切线的斜率。上坡越陡，切线越斜，导数的值越大；走平路时切线水平，导数为 0。',
    exampleHeading: '亲手算一个：f(x) = x²',
    exampleBody: '间隔为 Δx 时，差商是 ((x+Δx)² − x²) / Δx，展开化简得到 2x + Δx。让 Δx 趋近于 0，多出来的 Δx 消失，剩下 f′(x) = 2x。所以曲线在 x = 3 处的导数是 6：横坐标每往前走一点点，纵坐标就以 6 倍的速度往上走。',
  },
  w2: {
    termId: 'w2',
    term: '复合函数',
    hint: '把一个函数的输出，当作下一个函数的输入',
    tags: ['高等数学', '函数'],
    lead: '把函数想成一条加工流水线：如果前一道工序做出的半成品，直接送进下一道工序继续加工，连起来的整条线就叫复合函数。',
    sections: [
      {
        heading: '分清「内层」与「外层」',
        body: '记作 y = f(g(x)) 时，先算最里面的 u = g(x)，再算外层的 y = f(u)。比如 y = sin(2x) 中，u = 2x 是内层，y = sin u 是外层；y = (3x + 1)² 中，u = 3x + 1 是内层，平方是外层。',
      },
    ],
    formulaType: 'compose',
    formulaCaption: '先算内层 u = g(x)，再把 u 代入外层 y = f(u)',
    tip: '拆得准才好求导：求复合函数的导数出错，十有八九是没分清谁包着谁。先找最里面那个带 x 的整体，把它设成 u，层次立刻清楚。',
    exampleHeading: '一眼拆解：y = √(3x + 1)',
    exampleBody: '最里面是一次的 3x + 1，所以内层是 u = 3x + 1；外面套着一层开平方，所以外层是 y = √u（也就是 u 的 1/2 次方）。拆出这两层，后面用链式法则就只剩按部就班地求导。',
  },
  w3: {
    termId: 'w3',
    term: '极限',
    hint: '无限靠近时，数值稳定趋向的目标',
    tags: ['高等数学', '微积分基础'],
    lead: '极限关心的不是「刚好等于」的那一刹那，而是「无限靠近」的过程中，数值越来越逼近哪个确定的数。',
    sections: [
      {
        heading: '为什么偏偏不能直接把 Δx 设成 0？',
        body: '在差商 Δy/Δx 里，一旦直接令 Δx = 0，分子分母会同时变成 0，变成没有意义的 0/0。极限的巧妙之处就在于不去碰这个除零的瞬间，而是看 Δx 越来越接近 0 时，整个分式往哪里去。',
      },
    ],
    formulaType: 'limit',
    formulaCaption: '差商里的 Δx 项在趋近于 0 时消失，只留下稳定的 2x',
    tip: '割线变切线：曲线上取两点连线得到割线，让第二点沿曲线滑向第一点，割线就绕着切点转，最终停下来的那条直线就是切线。',
    exampleHeading: '看个例子：lim(Δx→0) (2x + Δx)',
    exampleBody: 'Δx 取 0.1 时式子是 2x + 0.1，取 0.001 时是 2x + 0.001，取 0.000001 时离 2x 更近。它无限靠近的目标是 2x，所以极限值就是 2x——这正是 x² 导数公式里的最后一步。',
  },
}

const enLearnDocs: Record<'w1' | 'w2' | 'w3', ConceptDocData> = {
  w1: {
    termId: 'w1',
    term: 'Derivative',
    hint: 'The exact rate of change of a function at a single point',
    tags: ['Calculus', 'Differentiation'],
    lead: 'A derivative answers one simple question: right at this instant, how fast is the value changing? It is the workhorse of calculus.',
    sections: [
      {
        heading: 'From average speed to instantaneous speed',
        body: 'A speedometer shows your speed right now, not an average over the whole trip. Take a tiny interval Δx and compute the average rate Δy/Δx; as Δx shrinks toward zero, the value that average approaches is the derivative.',
      },
    ],
    formulaType: 'limit',
    formulaCaption: 'The limit of the difference quotient as Δx approaches 0 is f′(x)',
    tip: 'Geometric intuition: a derivative is the slope of the tangent line at that point. Steeper hill, steeper tangent; flat ground means a derivative of 0.',
    exampleHeading: 'Try one by hand: f(x) = x²',
    exampleBody: 'The difference quotient is ((x+Δx)² − x²) / Δx, which simplifies to 2x + Δx. Let Δx go to 0 and the extra Δx vanishes, leaving f′(x) = 2x. At x = 3 the slope is 6: move x forward a tiny bit and y rises six times as much.',
  },
  w2: {
    termId: 'w2',
    term: 'Composite function',
    hint: 'Feeding the output of one function into another',
    tags: ['Calculus', 'Functions'],
    lead: 'Think of a function as an assembly line. A composite function is two stations joined end to end: the half-finished piece from station one goes straight into station two.',
    sections: [
      {
        heading: 'Outer layer vs. inner layer',
        body: 'In y = f(g(x)), compute u = g(x) inside first, then y = f(u) outside. For y = sin(2x), u = 2x is the inner layer and sin is the outer; for y = (3x + 1)², 3x + 1 is inner and squaring is outer.',
      },
    ],
    formulaType: 'compose',
    formulaCaption: 'Compute the inner u = g(x) first, then plug it into y = f(u)',
    tip: 'Peel the onion from inside out: most chain-rule mistakes come from mixing up the layers. Pick the whole expression involving x that sits deepest inside and call it u.',
    exampleHeading: 'Quick breakdown: y = √(3x + 1)',
    exampleBody: 'Deepest inside is 3x + 1, so u = 3x + 1. Wrapped around it is a square root, so the outer is y = √u (u to the power 1/2). Once split into two layers, the chain rule becomes routine.',
  },
  w3: {
    termId: 'w3',
    term: 'Limit',
    hint: 'The number a value steadily approaches',
    tags: ['Calculus', 'Foundations'],
    lead: 'A limit is not about what happens at the exact instant — it is about which number you get closer and closer to.',
    sections: [
      {
        heading: 'Why not just plug in Δx = 0?',
        body: 'In Δy/Δx, setting Δx = 0 makes both top and bottom zero: the meaningless 0/0. The limit sidesteps that exact instant and asks where the whole ratio is heading as Δx gets closer to 0.',
      },
    ],
    formulaType: 'limit',
    formulaCaption: 'The Δx term fades away, leaving a stable 2x',
    tip: 'Secant to tangent: connect two nearby points to make a secant line. Slide the second point toward the first, and the line settles onto the tangent.',
    exampleHeading: 'Example: lim(Δx→0) (2x + Δx)',
    exampleBody: 'At Δx = 0.1 you get 2x + 0.1; at 0.001 you get 2x + 0.001. It closes in on 2x from arbitrarily near, so the limit is 2x — the last step in finding the derivative of x².',
  },
}

const zhData = {
  learn: {
    title: '链式法则：一层套一层怎么求导',
    tags: ['高等数学', '导数'],
    docTitle: '导数与链式法则',
    paragraphs: [
      [
        { text: '开车上坡时，坡度时陡时缓；气温曲线也有升得快和慢的时候。想知道某个瞬间变化得有多快，就要先弄清什么是' },
        { text: '导数', term: 'w1' as const },
        { text: '——它刻画的是函数在某一点的瞬时变化快慢。' },
      ],
      [
        { text: '但真实世界的问题很少只套一层公式。气温随海拔变，海拔又随你爬山的距离变；像这样把一个函数的输出交给另一个函数继续算的结构，叫做' },
        { text: '复合函数', term: 'w2' as const },
        { text: '。要算最终结果对最初自变量的变化率，关键就在于理解' },
        { text: '极限', term: 'w3' as const },
        { text: '如何帮我们把无穷小段的变化无缝接起来。' },
      ],
    ],
    formulaExpr: 'chain',
    formulaNote: '链式法则的核心就一句话：外层的导数 × 内层的导数。',
    docs: zhLearnDocs,
    leftHint: '点击左侧带 ＋ 的名词，为这个概念生成专属讲解文档。生成一次后，再点就会立即打开，不再重新生成。',
  },
  ask: {
    title: '链式法则：变化率怎样接力',
    tags: ['高等数学', '链式法则'],
    introBefore: '求 ',
    introFormula: 'y = sin(2x)',
    introMid: ' 的导数时，先把它拆成 u = 2x 与 y = sin u。外层求导得到的是',
    sel1: '外层的导数',
    mid1: '，它只回答「u 变一点，y 变多少」；接下来还要乘上',
    sel2: '内层函数的导数',
    mid2: '，把 u 跟着 x 一起变的倍数补回来。理解这两部分如何配合，也就抓住了',
    sel3: '链式法则的乘法结构',
    outro: '，以后遇到再复杂的嵌套函数都能一层层拆开算。',
    h3Title: '为什么顺序不能颠倒？',
    extraParagraph: '如果只对最外层的 sin 求导就停下，等于假设内层的 u 根本没有随 x 改变——这相当于把 u 当成了固定常数。但在这里 u = 2x，x 每往前走 1 小格，u 其实悄悄往前走了 2 小格；y 的变化自然要跟着放大 2 倍。',
    extraParagraph2: '以后遇到 y = (x² + 1)³、y = e^(3x) 这类多层嵌套的式子，都可以用同样的办法处理：先圈出最里层设成 u，写出两层的导数，再把它们乘在一起。',
    selectables: [
      {
        id: 'sel1',
        text: '外层的导数',
        explain: '把复合函数拆成 u = g(x) 和 y = f(u) 后，外层函数对中间变量 u 求导就是 f′(u)。比如 y = sin u 的外层导数是 cos u，这一步先不管 u 里面装的是什么。',
      },
      {
        id: 'sel2',
        text: '内层函数的导数',
        explain: '内层函数 u = g(x) 对自变量 x 的导数，即 g′(x)。例如 u = 2x 时内层导数是 2，u = 3x + 1 时内层导数是 3。乘上它，才能把「u 的变化」换算回「x 的变化」。',
      },
      {
        id: 'sel3',
        text: '链式法则的乘法结构',
        explain: '链式法则写成 dy/dx = (dy/du) · (du/dx)。它之所以相乘，是因为两段变化前后接力：u 每变 1 份 y 变 f′(u) 份，而 x 每变 1 份 u 变 g′(x) 份，合起来 x 变 1 份时 y 就变 f′(u)·g′(x) 份。',
      },
    ] as AskSelectable[],
    notePlaceholder: '记下你的理解、疑问或提醒自己注意的点…',
    annotatedByYou: '你的注解',
    loadingExplain: 'AI 正在为这个选中文本写注解…',
    clearAll: '清空标记与注解',
  },
  mask: {
    title: '导数核心概念速记',
    tags: ['高等数学', '记忆模式'],
    intro: '启用记忆模式后，核心词组会被纸色块盖住一部分（下面直接展示了原应用的遮词效果）。把鼠标停在色块上就能看到原文，点一下色块可以钉住显字；左侧滑块调整遮挡比例。',
    introEn: 'Memory mode covers key phrases so you can recall them yourself. Hover a mask to peek, or click to keep it revealed. Use the slider on the left to adjust coverage.',
    tokens: [
      { text: '函数在一点处的变化快慢由' },
      { text: '瞬时变化率', key: true },
      { text: '刻画，它的几何意义是曲线在该点的' },
      { text: '切线斜率', key: true },
      { text: '。严格定义要借助' },
      { text: '极限', key: true },
      { text: '：让' },
      { text: '平均变化率', key: true },
      { text: '里的时间间隔不断缩小、' },
      { text: '趋近于零', key: true },
      { text: '。遇到一层套一层的' },
      { text: '复合函数', key: true },
      { text: '时，不要硬猜，先用' },
      { text: '链式法则', key: true },
      { text: '把它拆成外层与内层，再把两层的导数' },
      { text: '相乘', key: true },
      { text: '，就能稳稳算对。' },
    ],
    coverageLabel: '覆盖范围',
    shuffleLabel: '刷新随机分布',
    extraParagraph: '记忆的小窍门是「先回忆，再核对」：看到纸色块时先在心里默念这个词，再让鼠标移上去确认。能想出来的词会记得越来越牢，想不起来的正好暴露薄弱点，比从头到尾反复重读效率高得多。',
    tipTitle: '为什么遮住反而记得更牢？',
    memOnHint: '记忆模式已开启 · 悬停遮块显示原文',
    memOffHint: '记忆模式已关闭（点击左侧大脑图标开启）',
  },
  quiz: {
    title: '随堂小测 · 链式法则',
    tags: ['开卷考试', '高等数学'],
    questionBefore: '求 y = sin(2x) 对 x 的导数时，外层 sin 求导得到 cos(2x) 后，还必须乘上什么？请在下方原文里点选答案。空位是：',
    questionAfter: '。',
    sourceTitle: '参考资料 · 链式法则讲义节选',
    segments: [
      { text: '把 u = 2x 记作中间变量后，y = sin u 对 u 的变化率是 ' },
      { text: '外层函数 sin u 的导数', id: 'd1' as const },
      { text: '（也就是 cos u），它只刻画了 u 每变一点时 y 怎么变。而 u 本身跟着 x 变快的倍数，取决于 ' },
      { text: '内层函数 2x 对 x 的导数', id: 'answer' as const },
      { text: '。把两部分乘在一起，就得到完整答案 2cos(2x)。至于 ' },
      { text: '原函数在 x = 0 处的函数值', id: 'd2' as const },
      { text: ' 或者 ' },
      { text: '曲线与坐标轴的交点', id: 'd3' as const },
      { text: '，都不参与这条求导链条的计算。' },
    ] as QuizSegment[],
    correct: '找对了！链式法则 = 外层的导数 × 内层的导数，这里内层导数是 2，所以结果是 2cos(2x)。',
    wrong: '这句不在求导链条上，再读读原文，找找决定「u 随 x 变化快慢」的那一项。',
    retry: '重新作答',
    kindLabel: '开卷考试',
    examHintTitle: '答题提示',
    examHint: '这类题不需要背公式：先用铅笔（或在心里）把中间变量 u 标出来，顺着原文找哪一句负责描述「u 本身怎么随 x 变」。',
  },
}

const enData: typeof zhData = {
  learn: {
    title: 'Chain Rule: Derivatives of Nested Functions',
    tags: ['Calculus', 'Derivatives'],
    docTitle: 'Derivatives & Chain Rule',
    paragraphs: [
      [
        { text: 'Driving uphill, the slope gets steeper and gentler; a temperature curve rises fast at noon and slowly at dawn. To know how fast something changes at one instant, you need the ' },
        { text: 'derivative', term: 'w1' as const },
        { text: ' — the instantaneous rate of change of a function.' },
      ],
      [
        { text: 'Real problems rarely come in one layer. Air temperature depends on altitude, and altitude depends on how far up the trail you walk. Feeding one function’s output into another gives a ' },
        { text: 'composite function', term: 'w2' as const },
        { text: '. To connect those tiny changes smoothly, calculus leans on the ' },
        { text: 'limit', term: 'w3' as const },
        { text: '.' },
      ],
    ],
    formulaExpr: 'chain',
    formulaNote: 'The chain rule in one line: outer derivative × inner derivative.',
    docs: enLearnDocs,
    leftHint: 'Click a ＋ term in the note to generate its own lesson document. Once generated, clicking it again opens it instantly.',
  },
  ask: {
    title: 'Chain Rule: How Rates of Change Pass Along',
    tags: ['Calculus', 'Chain rule'],
    introBefore: 'To differentiate ',
    introFormula: 'y = sin(2x)',
    introMid: ', split it into u = 2x and y = sin u. Differentiating the outside gives the ',
    sel1: 'derivative of the outer function',
    mid1: ', which only tells you how much y changes when u moves. Next you multiply by the ',
    sel2: 'derivative of the inner function',
    mid2: ', to account for how fast u itself moves with x. Seeing how these two parts cooperate is the heart of ',
    sel3: 'the multiplicative structure of the chain rule',
    outro: ' — once it clicks, even deep nesting unravels layer by layer.',
    h3Title: 'Why does the order matter?',
    extraParagraph: 'If you stop after differentiating the outer sin, you are implicitly assuming u never changes with x — treating it as a constant. But u = 2x: every step x takes forward, u quietly moves two steps. The change in y scales up accordingly.',
    extraParagraph2: 'The same routine handles y = (x² + 1)³ or y = e^(3x): circle the innermost expression and call it u, write down both derivatives, and multiply them together.',
    selectables: [
      {
        id: 'sel1',
        text: 'derivative of the outer function',
        explain: 'With y = f(g(x)) split into u = g(x) and y = f(u), the outer derivative is f′(u). For y = sin u it is cos u — you do not touch what is inside u at this step.',
      },
      {
        id: 'sel2',
        text: 'derivative of the inner function',
        explain: 'This is g′(x), the rate at which u = g(x) itself changes with x. For u = 2x it is 2; for u = 3x + 1 it is 3. Multiplying by it converts “change in u” back into “change in x”.',
      },
      {
        id: 'sel3',
        text: 'the multiplicative structure of the chain rule',
        explain: 'Written as dy/dx = (dy/du) · (du/dx), the rule multiplies because the two rates pass the baton: 1 unit of x gives g′(x) units of u, and each unit of u gives f′(u) units of y — so 1 unit of x gives f′(u)·g′(x) units of y in total.',
      },
    ],
    notePlaceholder: 'Write down your own summary or reminder…',
    annotatedByYou: 'Your note',
    loadingExplain: 'The AI tutor is writing an annotation for this selection…',
    clearAll: 'Clear marks & notes',
  },
  mask: {
    title: 'Key Ideas in Derivatives',
    tags: ['Calculus', 'Memory mode'],
    intro: 'Memory mode covers part of the key phrases with paper-colored masks (shown live below). Hover a mask to peek, or click it to pin the text open. Adjust coverage with the slider on the left.',
    introEn: 'Memory mode covers key phrases so you can recall them yourself.',
    tokens: [
      { text: 'How fast a function changes at a point is captured by its ' },
      { text: 'instantaneous rate of change', key: true },
      { text: ', whose geometric meaning is the ' },
      { text: 'slope of the tangent line', key: true },
      { text: ' there. Its rigorous definition uses a ' },
      { text: 'limit', key: true },
      { text: ': let the interval in the ' },
      { text: 'average rate of change', key: true },
      { text: ' shrink until it ' },
      { text: 'approaches zero', key: true },
      { text: '. For nested ' },
      { text: 'composite functions', key: true },
      { text: ', reach for the ' },
      { text: 'chain rule', key: true },
      { text: ': split into outer and inner layers, then ' },
      { text: 'multiply', key: true },
      { text: ' their derivatives.' },
    ],
    coverageLabel: 'Coverage',
    shuffleLabel: 'Reshuffle',
    extraParagraph: 'The trick is "recall first, check second": say the hidden phrase in your head before hovering to reveal it. Phrases you retrieve stick around much longer than ones you simply reread.',
    tipTitle: 'Why hiding words helps memory',
    memOnHint: 'Memory mode on · hover a mask to reveal',
    memOffHint: 'Memory mode off (click the brain icon on the left to turn on)',
  },
  quiz: {
    title: 'Quick Quiz · The Chain Rule',
    tags: ['Open-book', 'Calculus'],
    questionBefore: 'When differentiating y = sin(2x), after the outer sin gives cos(2x), what must still be multiplied? Click the answer in the passage below. Blank: ',
    questionAfter: '.',
    sourceTitle: 'Reference · Excerpt from chain-rule notes',
    segments: [
      { text: 'Let u = 2x be the intermediate variable. The rate of change of y = sin u with respect to u is the ' },
      { text: 'derivative of the outer function sin u', id: 'd1' as const },
      { text: ' (namely cos u), which only says how y moves when u moves. How much faster u itself changes as x moves depends on ' },
      { text: 'the derivative of the inner function 2x with respect to x', id: 'answer' as const },
      { text: '. Multiplying the two gives 2cos(2x). Neither the ' },
      { text: 'value of the original function at x = 0', id: 'd2' as const },
      { text: ' nor the ' },
      { text: 'intercepts of the curve with the axes', id: 'd3' as const },
      { text: ' take part in that chain of derivatives.' },
    ],
    correct: 'Spot on! Chain rule = outer derivative × inner derivative. Here the inner derivative is 2, giving 2cos(2x).',
    wrong: 'That phrase is not part of the differentiation chain. Read on for what controls how fast u changes with x.',
    retry: 'Try again',
    kindLabel: 'Open-book exam',
    examHintTitle: 'Hint',
    examHint: 'You do not need to memorize formulas here: pick out the intermediate variable u, then look for the sentence describing how fast u itself changes with x.',
  },
}

export function useDemoData() {
  const { locale } = useI18n()
  const images = {
    doc: '/media/teaching-doc.png',
    map: '/media/outline-canvas.png',
    class: '/media/classroom.png',
    exam: '/media/exam.png',
  }
  return { ...(locale === 'zh' ? zhData : enData), images }
}
