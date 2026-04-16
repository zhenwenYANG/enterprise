export type EfficiencyEvaluationRow = {
  id: string
  name: string
  strategy: string
  desc: string
  owner: string
  created: string
  status: string
}

export const MOCK_ROWS: EfficiencyEvaluationRow[] = Array.from({ length: 24 }, (_, i) => ({
  id: `DS-${1000 + i}`,
  name: `评测数集 ${i + 1}`,
  strategy: i % 3 === 0 ? '模型能力' : i % 3 === 1 ? '智能体' : '端点评级',
  desc: '用于多轮对话与工具调用场景的综合评测样本。',
  owner: `U${(i % 5) + 1}`,
  created: '2026-03-01 14:20',
  status: i % 3 === 0 ? '草稿' : i % 3 === 1 ? '评估中' : '完成',
}))
