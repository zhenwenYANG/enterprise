import { FileCode } from 'lucide-react'

export const YUNPAN_KV_ROWS: { key: string; value: string }[] = [
  { key: 'top', value: 'false' },
  { key: 'k', value: 'true' },
  { key: 'json', value: 'default' },
  { key: 'batch_size', value: '16' },
  { key: 'crop_size', value: '224' },
  { key: 'dropout_rate', value: '0.5' },
  { key: 'early_stopping', value: 'true' },
  { key: 'feature_extractor', value: 'resnet50' },
  { key: 'gradient_clipping', value: '5.0' },
  { key: 'initial_learning_rate', value: '0.001' },
  { key: 'learning_rate_decay', value: '0.9' },
  { key: 'momentum', value: '0.9' },
  { key: 'num_epochs', value: '100' },
  { key: 'optimizer', value: 'adam' },
  { key: 'pretrained_weights', value: 'imagenet' },
  { key: 'weight_decay', value: '0.0001' },
  { key: 'validation_split', value: '0.2' },
]

type SettingsAgentDocPanelProps = {
  variant: 'yunpan' | 'file-index'
}

export function SettingsAgentDocPanel({ variant }: SettingsAgentDocPanelProps) {
  const tabLabel = variant === 'yunpan' ? 'YUNPAN.md' : 'FILE_INDEX.md'
  const badge = variant === 'yunpan' ? '1' : '0'

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden">
      <div className="flex h-[50px] shrink-0 flex-col justify-end rounded-lg">
        <div className="inline-flex w-fit rounded-[10px] bg-zinc-100 p-[3px]">
          <div
            className="flex min-h-[29px] items-center gap-1.5 rounded-[10px] bg-white px-2 py-1 shadow-none"
            role="tab"
            aria-selected
          >
            <span className="text-sm font-medium leading-5 text-zinc-900">{tabLabel}</span>
            <span className="flex h-4 min-w-4 items-center justify-center rounded-[10px] bg-zinc-300 px-1 text-xs font-semibold leading-4 text-zinc-900">
              {badge}
            </span>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white p-5 lg:flex-row">
        <div className="flex w-full shrink-0 flex-col gap-2.5 overflow-y-auto border-b border-zinc-200 px-0 pb-5 lg:w-[273px] lg:border-b-0 lg:px-[30px] lg:pb-0">
          <div className="flex shrink-0 items-center gap-4 border-b border-zinc-200 p-4">
            <FileCode className="h-5 w-5 shrink-0 text-zinc-900" aria-hidden />
            <p className="text-sm font-medium leading-5 text-zinc-900">目录</p>
          </div>
          <div className="flex flex-col gap-0">
            {YUNPAN_KV_ROWS.map(row => (
              <div
                key={row.key}
                className="flex items-start justify-between gap-4 px-5 py-0 text-sm leading-5 whitespace-nowrap"
              >
                <span className="shrink-0 text-zinc-900">{row.key}</span>
                <span className="min-w-0 shrink text-right text-zinc-500">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto border-zinc-200 px-6 py-0 text-sm leading-5 text-zinc-600 lg:border-l lg:px-[60px]">
          {variant === 'yunpan' ? <YunpanMarkdownBody /> : <FileIndexPlaceholderBody />}
        </div>
      </div>
    </div>
  )
}

function YunpanMarkdownBody() {
  return (
    <div className="space-y-3.5">
      <div className="space-y-3.5">
        <p>---</p>
        <p>description: Canonical basis; all rule-type md docs must follow this rule</p>
        <p>alwaysApply: true</p>
        <p>---</p>
        <p className="text-zinc-600">&nbsp;</p>
        <p className="font-medium text-zinc-900"># Department</p>
        <p className="text-zinc-600">&nbsp;</p>
        <p>- 部门1ocuments MUST use this rule</p>
        <p>- 部门2and the like — by purpose, not by path</p>
        <p className="text-zinc-600">&nbsp;</p>
        <p className="font-medium text-zinc-900"># Rule Authoring</p>
        <p className="text-zinc-600">&nbsp;</p>
        <p>- One rule file under 200 lines; split into sub-rules with `alwaysApply: false` and load by `description` when needed</p>
        <p>- One concern per file; one line per clause; reference via `@filename`, do not inline</p>
        <p>- Version-control rules; update when Agent repeats the same mistake</p>
        <p className="text-zinc-600">&nbsp;</p>
        <p className="font-medium text-zinc-900"># Markdown (for in-scope docs only)</p>
        <p className="text-zinc-600">&nbsp;</p>
        <p>- Use bullet clauses, not tables; tables only for structured comparison and at most 3 columns</p>
        <p>- Heading order: H1 → H2 → H3; do not skip levels</p>
        <p>- Use paths relative to the project root in references and examples; do not use absolute filesystem paths</p>
        <p className="text-zinc-600">&nbsp;</p>
        <p className="font-medium text-zinc-900"># Agent Behavior</p>
        <p className="text-zinc-600">&nbsp;</p>
        <p>- Project rules override general knowledge</p>
        <p>- Reply in Chinese; code comments, skill names, rule ids in English</p>
        <p>- Read file before edit; after edit run linter and fix new issues</p>
        <p>- No narrative comments in code; comment only non-obvious intent</p>
        <p>
          - When authoring documents whose path or filename contains `template` (case-insensitive): keep section headings as a
          stable English skeleton; use Chinese placeholder body text that downstream copies may trim or replace
        </p>
        <p>
          - Documents whose path or filename contains `template` (case-insensitive): only trim or remove whole section nodes;
          do not rename, add, or change section heading text
        </p>
        <p>- Before editing those documents, ask the user interactive questions to confirm scope and prevent arbitrary edits</p>
      </div>

      <div className="space-y-3.5 pt-2">
        <p className="font-medium text-zinc-900">部署 Qwen3.5</p>
        <p>Qwen3.5 可通过流行的推理框架以 API 形式提供服务。 以下展示了启动 Qwen3.5 模型的 OpenAI 兼容 API 服务器的示例命令。</p>
        <p className="font-medium text-zinc-900">IMPORTANT</p>
        <p>
          不同框架在推理效率和吞吐量方面差异显著。 我们建议使用最新版本的框架，以确保最佳性能和兼容性。 对于生产环境负载或高吞吐场景，强烈推荐使用专用的服务引擎，如
          SGLang、KTransformers 或 vLLM。
        </p>
        <p className="font-medium text-zinc-900">IMPORTANT</p>
        <p>
          该模型默认上下文长度为 262,144 个 token。 如果遇到内存不足（OOM）错误，请考虑减小上下文窗口。 然而，由于 Qwen3.5
          利用扩展上下文处理复杂任务，我们建议保持至少 128K tokens 的上下文长度，以保留其思考能力。
        </p>
      </div>
    </div>
  )
}

function FileIndexPlaceholderBody() {
  return (
    <div className="space-y-3.5">
      <p className="font-medium text-zinc-900"># 文件索引</p>
      <p>此视图用于企业智能体「文件索引」配置。内容结构与云盘目录文档类似，可按业务接入真实索引数据。</p>
    </div>
  )
}
