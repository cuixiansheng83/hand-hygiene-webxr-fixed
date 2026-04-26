export const washSteps = [
  {
    id: 'palm',
    name: '第一步：掌心相对揉搓',
    shortName: '掌心相对',
    instruction: '双手掌心相对，手指并拢，相互揉搓，覆盖掌心中央与掌根区域。',
    commonError: '只快速搓指尖，掌心与掌根接触不足。',
    mastered: '掌心、掌根和手指正面能够被完整覆盖。',
    motion: 'parallel',
  },
  {
    id: 'back',
    name: '第二步：手心对手背沿指缝揉搓',
    shortName: '手背指缝',
    instruction: '右手掌心覆盖左手手背，沿指缝揉搓，双手交换进行。',
    commonError: '忽略手背和指缝根部，左右手没有交换。',
    mastered: '双手手背和指缝外侧都完成揉搓。',
    motion: 'cross-back',
  },
  {
    id: 'interlace',
    name: '第三步：掌心相对，双手交叉沿指缝揉搓',
    shortName: '交叉指缝',
    instruction: '掌心相对，双手手指交叉，沿指缝来回揉搓。',
    commonError: '手指没有完全交叉，指缝内侧清洁不足。',
    mastered: '双手指缝内侧都得到充分接触。',
    motion: 'interlace',
  },
  {
    id: 'knuckle',
    name: '第四步：弯曲手指关节，在掌心旋转揉搓',
    shortName: '关节旋转',
    instruction: '弯曲手指，使指背关节面在另一手掌心旋转揉搓，双手交换。',
    commonError: '只搓手指末端，没有清洁指背关节面。',
    mastered: '指背、指关节褶皱处得到清洁。',
    motion: 'knuckle',
  },
  {
    id: 'thumb',
    name: '第五步：拇指旋转揉搓',
    shortName: '拇指旋转',
    instruction: '一手握住另一手拇指，旋转揉搓，双手交换。',
    commonError: '拇指根部和虎口区域容易遗漏。',
    mastered: '两侧拇指、拇指根部和虎口区域完成揉搓。',
    motion: 'thumb',
  },
  {
    id: 'fingertip',
    name: '第六步：指尖在掌心旋转揉搓',
    shortName: '指尖掌心',
    instruction: '五指并拢，将指尖放在另一手掌心旋转揉搓，双手交换。',
    commonError: '指甲缘、指尖和甲沟区域清洁时间不足。',
    mastered: '指尖、指甲缘和甲沟区域得到重点清洁。',
    motion: 'fingertip',
  },
]

export const scenarios = [
  {
    id: 'before-patient',
    title: '接触患者前',
    scene: '护理实习生准备为患者测量生命体征，尚未接触患者皮肤。',
    answer: true,
    rationale: '接触患者前需要手卫生，目的是保护患者，避免将手部暂居菌带给患者。',
    wrongFeedback: '接触患者前不是“可选项”，应在接触前完成手卫生。',
    weakArea: '五个手卫生时刻：接触患者前',
  },
  {
    id: 'aseptic',
    title: '无菌操作前',
    scene: '护士准备进行静脉输液穿刺，并已完成物品准备。',
    answer: true,
    rationale: '进行无菌操作前必须进行手卫生，必要时配合无菌手套与无菌技术。',
    wrongFeedback: '无菌操作前遗漏手卫生会增加医源性感染风险。',
    weakArea: '无菌操作前的感染风险控制',
  },
  {
    id: 'contaminated-device',
    title: '接触污染器械后',
    scene: 'CSSD 学员整理完污染器械转运篮，准备记录交接信息。',
    answer: true,
    rationale: '接触污染器械后手部可能被污染，应立即进行手卫生。',
    wrongFeedback: '污染器械属于高风险接触，不能直接转入下一项操作。',
    weakArea: '污染物接触后的手卫生',
  },
  {
    id: 'after-gloves',
    title: '摘手套后',
    scene: '完成导尿护理后，操作者按流程脱下手套。',
    answer: true,
    rationale: '手套不能替代手卫生，摘手套过程中手部仍可能被污染。',
    wrongFeedback: '摘手套后仍需手卫生，这是培训中常见遗漏点。',
    weakArea: '手套不能替代手卫生',
  },
  {
    id: 'leave-cssd',
    title: '离开 CSSD 去污区前',
    scene: '去污区工作结束，人员准备离开去污区进入清洁通道。',
    answer: true,
    rationale: '离开去污区前需要手卫生，并按区域流程处理防护用品。',
    wrongFeedback: '去污区到清洁区域的转换需要阻断污染传播。',
    weakArea: 'CSSD 分区流线与手卫生',
  },
  {
    id: 'patient-surrounding',
    title: '接触患者周围环境后',
    scene: '整理患者床旁桌、床栏和输液架后，准备去护理站。',
    answer: true,
    rationale: '患者周围环境可能被污染，接触后应进行手卫生。',
    wrongFeedback: '即使没有直接接触患者，患者周围环境接触后也需要手卫生。',
    weakArea: '接触患者周围环境后',
  },
  {
    id: 'disinfectant',
    title: '配置消毒液后',
    scene: '完成含氯消毒液配置并贴好浓度标签，准备记录配置时间。',
    answer: true,
    rationale: '配置消毒液后应进行手卫生，并注意化学品防护与手部皮肤保护。',
    wrongFeedback: '消毒液配置涉及污染和化学暴露风险，操作后需要手卫生。',
    weakArea: '消毒剂配置后的个人防护',
  },
  {
    id: 'medical-waste',
    title: '处理医疗废物后',
    scene: '将感染性废物扎口、称重并放入暂存点后，准备离开处置区。',
    answer: true,
    rationale: '处理医疗废物后必须进行手卫生，减少污染扩散。',
    wrongFeedback: '医疗废物处置后属于明确的手卫生指征。',
    weakArea: '医疗废物处置后的手卫生',
  },
]

export const learningModules = [
  {
    id: 'meaning',
    title: '手卫生意义',
    points: [
      '手卫生是切断接触传播最经济、最有效的感染防控措施之一。',
      '规范手卫生能够保护患者、保护操作者，也保护医疗团队的工作环境。',
      '训练重点不是“记住口号”，而是在关键时刻形成稳定动作习惯。',
    ],
  },
  {
    id: 'moments',
    title: '五个手卫生时刻',
    points: [
      '接触患者前。',
      '进行清洁或无菌操作前。',
      '接触患者体液、血液或污染物后。',
      '接触患者后。',
      '接触患者周围环境后。',
    ],
  },
  {
    id: 'six-steps',
    title: '六步洗手法',
    points: washSteps.map((step) => `${step.shortName}：${step.instruction}`),
  },
  {
    id: 'gloves',
    title: '手套不能替代手卫生',
    points: [
      '戴手套前需要判断是否已经完成手卫生。',
      '手套可能破损，摘手套过程也可能污染手部。',
      '同一副手套不能跨患者、跨区域、跨清洁污染流程使用。',
    ],
  },
  {
    id: 'after-gloves',
    title: '摘手套后仍需进行手卫生',
    points: [
      '摘手套后应立即进行手卫生，再接触清洁物品或环境。',
      '如果手部可见污染，优先使用流动水和洗手液洗手。',
      '无可见污染时，可使用速干手消毒剂进行卫生手消毒。',
    ],
  },
]

export function createAnswerRecord(question, selected) {
  return {
    questionId: question.id,
    selected,
    correct: selected === question.answer,
    weakArea: question.weakArea,
  }
}

export function calculateReport(answers) {
  const total = scenarios.length
  const completed = answers.length
  const correct = answers.filter((answer) => answer.correct).length
  const accuracy = completed > 0 ? Math.round((correct / completed) * 100) : 0
  const missedAreas = answers
    .filter((answer) => !answer.correct)
    .map((answer) => answer.weakArea)

  return {
    total,
    completed,
    correct,
    score: correct * 12.5,
    accuracy,
    mastered:
      correct >= 6
        ? ['关键手卫生时刻判断', '手套后手卫生意识', '污染接触后的风险识别']
        : ['六步洗手法基础流程', '手卫生核心概念'],
    weakAreas: [...new Set(missedAreas)],
    advice:
      missedAreas.length > 0
        ? '建议回到学习模块复习薄弱场景，并在 VR 训练中重新完成情景判断。'
        : '表现稳定，可继续练习动作细节和真实科室流程衔接。',
  }
}
