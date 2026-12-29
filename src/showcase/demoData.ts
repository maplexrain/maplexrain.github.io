import { useI18n } from '../i18n'

export interface LearnToken {
  text: string
  term?: 'w1' | 'w2'
}
export interface TextToken {
  text: string
  id?: string
}

export function useDemoData() {
  const { locale } = useI18n()
  if (locale === 'en') {
    return {
      learn: {
        lessonTitle: 'Why coffee wakes you up',
        tokens: [
          { text: 'When you feel clear after coffee, it is not giving you energy. A substance called ' },
          { text: 'adenosine', term: 'w1' },
          { text: ' builds up in your brain, and the more of it you have, the sleepier you feel. Caffeine simply sits in ' },
          { text: 'adenosine receptors', term: 'w2' },
          { text: ' ahead of time, so your brain stops hearing the “time to rest” signal.' },
        ] as LearnToken[],
        notes: {
          w1: {
            title: 'Adenosine — your brain’s fatigue messenger',
            body: 'The longer you stay awake, the more adenosine accumulates. Sleep clears it out so you wake up refreshed.',
          },
          w2: {
            title: 'Adenosine receptors — the docking point',
            body: 'Caffeine looks just like adenosine to these receptors. It parks in the seat without triggering tiredness, blocking the real signal.',
          },
        },
        newTag: 'Explained and added to your map for next time.',
        againTag: 'Already on your map — opened the existing note, no rewrite.',
        learnedTag: 'Learned',
      },
      ask: {
        hintZh: false,
        tokens: [
          { text: 'People assume “free” costs nothing, but economics calls the hidden price ' },
          { text: 'opportunity cost', id: 'opp' },
          { text: ' — the value of whatever else you gave up to get it.' },
        ] as TextToken[],
        opp: {
          label: 'Opportunity cost',
          explain: 'In plain words: what did you give up for this? Two hours on short videos also costs the chapter you could have finished in them.',
        },
        know: 'Explain',
        note: 'Annotate',
        mark: 'Highlight',
        save: 'Save',
        knowTag: 'Tutor note',
      },
      mask: {
        coverageLabel: 'Amount hidden',
        shuffleLabel: 'Shuffle',
        peekHint: 'Hover or tap a block to peek at the word underneath.',
        tokens: [
          { text: 'Sleep is not just switching off. Deep inside, your brain ' },
          { text: 'replays', key: true },
          { text: ' what you learned today, moving ' },
          { text: 'short-term traces', key: true },
          { text: ' into long-term memory. Connections you used get ' },
          { text: 'strengthened', key: true },
          { text: ', while noise gets ' },
          { text: 'weakened', key: true },
          { text: '. That is why staying up all night rarely beats ' },
          { text: 'a good night of sleep', key: true },
          { text: ', and why spaced review works better than cramming.' },
        ] as { text: string; key?: boolean }[],
      },
      quiz: {
        hint: 'Open-book practice: click the blank, then click the right phrase in the source below.',
        question: 'Caffeine keeps you alert mainly by blocking the brain’s',
        blank: 'Click to fill',
        sourceTitle: 'From your lesson · Why we feel tired',
        segments: [
          { text: 'Drowsiness builds up with ' },
          { text: 'melatonin', id: 'd1' },
          { text: ' cycles and adenosine. Caffeine has a molecular shape very close to ' },
          { text: 'adenosine receptors', id: 'answer' },
          { text: ' itself, letting it slip into receptors first. Pleasant chemicals like ' },
          { text: 'dopamine', id: 'd2' },
          { text: ' and energy sources like ' },
          { text: 'blood glucose', id: 'd3' },
          { text: ' are not the main reason coffee wakes you up.' },
        ] as TextToken[],
        correct: 'Correct — the answer was right there in the text.',
        wrong: 'Not quite — try another phrase in the passage.',
        retry: 'Try again',
        closedNote: 'Prefer real exam pressure? Closed-book mode is fullscreen and timed. Write on paper, scan with your phone QR code, and AI grades your handwriting.',
      },
      roles: [
        { name: 'TutorTurtle', zhName: '导师龟' },
        { name: 'QuizTurtle', zhName: '做题龟' },
        { name: 'DesignTurtle', zhName: '设计龟' },
      ],
      images: {
        doc: '/media/teaching-doc.png',
        map: '/media/outline-canvas.png',
        class: '/media/classroom.png',
        exam: '/media/exam.png',
      },
    }
  }

  return {
    learn: {
      lessonTitle: '咖啡为什么能让人清醒？',
      tokens: [
        { text: '喝完咖啡觉得清醒，并不是咖啡给了你能量。大脑里有一种叫 ' },
        { text: '腺苷', term: 'w1' },
        { text: ' 的物质，它攒得越多，你就越困。咖啡因的巧妙之处，是提前占住了 ' },
        { text: '腺苷受体', term: 'w2' },
        { text: '，让大脑暂时收不到「该休息了」的信号。' },
      ] as LearnToken[],
      notes: {
        w1: {
          title: '腺苷：身体里的「疲劳信号兵」',
          body: '你醒着的时间越久，腺苷在大脑里攒得越多，困意就越浓。好好睡一觉把它清掉，第二天又精神了。',
        },
        w2: {
          title: '腺苷受体：接收困意信号的座位',
          body: '咖啡因的长相和腺苷很像，抢先坐进这个座位却不干活，真正的腺苷挤不进来，你就暂时不觉得困了。',
        },
      },
      newTag: '新名词已写好讲解，并收进你的知识网。',
      againTag: '这篇笔记已经在你的知识网里，直接打开，不再重写。',
      learnedTag: '已学过',
    },
    ask: {
      hintZh: true,
      tokens: [
        { text: '很多人以为「免费」就是一分钱不花，但经济学里有个词叫' },
        { text: '机会成本', id: 'opp' },
        { text: '——你为了得到它而放弃的其他可能，才是真正付出的代价。' },
      ] as TextToken[],
      opp: {
        label: '机会成本',
        explain: '说白了：为了选它，你放弃了什么。拿两小时刷短视频，放弃的不只是电费，还有这两小时本可以读完的一章书。',
      },
      know: '了解',
      note: '注解',
      mark: '标记',
      save: '存好',
      knowTag: '导师的解释',
    },
    mask: {
      coverageLabel: '遮住重点的比例',
      shuffleLabel: '换一批',
      peekHint: '鼠标悬停或点按色块，即可看到原文',
      tokens: [
        { text: '白天' },
        { text: '背下的内容', key: true },
        { text: '，并不是背完就存好了。睡着以后，大脑会把白天留下的痕迹重新' },
        { text: '回放', key: true },
        { text: '，把' },
        { text: '临时记忆', key: true },
        { text: '搬进长期仓库。常用的连接会被' },
        { text: '加强', key: true },
        { text: '，不重要的杂音被淡去。所以熬夜硬撑往往不如' },
        { text: '好好睡一觉', key: true },
        { text: '。复习之后隔开几天再回想，第二天反而记得更牢。' },
      ] as { text: string; key?: boolean }[],
    },
    quiz: {
      hint: '这是开卷练习，允许翻资料：先点上面的空，再去下面原文里点正确答案。',
      question: '咖啡因能提神，是因为它暂时占住了大脑里的',
      blank: '点原文填入',
      sourceTitle: '原文资料 · 摘自你的讲义《提神的秘密》',
      segments: [
        { text: '困意来自大脑里' },
        { text: '褪黑激素', id: 'd1' },
        { text: '的变化和腺苷的积累，而咖啡因并不会直接改变它。喝咖啡之所以让你精神，是因为咖啡因的分子形状和' },
        { text: '腺苷受体', id: 'answer' },
        { text: '非常相似，能抢先坐进受体的位置。至于让人愉悦的' },
        { text: '多巴胺', id: 'd2' },
        { text: '和提供能量的' },
        { text: '血糖浓度', id: 'd3' },
        { text: '，都不是咖啡提神的主要原因。' },
      ] as TextToken[],
      correct: '答对了！答案就藏在原文里。',
      wrong: '还不太对，再去原文里找一找那句话。',
      retry: '再练一次',
      closedNote: '想试试真正的考场手感？还有闭卷模拟：全屏计时做题。手写在纸上的答案，用手机扫码拍下来传上去，交卷后 AI 导师帮你批。',
    },
    roles: [
      { name: 'TutorTurtle', zhName: '导师龟' },
      { name: 'QuizTurtle', zhName: '做题龟' },
      { name: 'DesignTurtle', zhName: '设计龟' },
    ],
    images: {
      doc: '/media/teaching-doc.png',
      map: '/media/outline-canvas.png',
      class: '/media/classroom.png',
      exam: '/media/exam.png',
    },
  }
}
