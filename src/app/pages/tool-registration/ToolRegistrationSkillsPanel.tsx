import { ChevronLeft, ChevronRight, GitBranch, History, Search, Tag } from 'lucide-react'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Input } from '@/app/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { Switch } from '@/app/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/app/components/ui/tabs'
import { Button } from '@/app/components/ui/button'
import { cn } from '@/app/components/ui/utils'
import type { ToolRegistrationTab, ToolRow } from '@/app/pages/tool-registration/toolRegistrationMock'

type Props = {
  tab: ToolRegistrationTab
  onTabChange: (v: ToolRegistrationTab) => void
  branch: string
  onBranchChange: (v: string) => void
  search: string
  onSearchChange: (v: string) => void
  /** 主区搜索框占位：技能 / 插件等 */
  searchPlaceholder?: string
  /** 表格上方灰条说明文案 */
  commitSummaryText?: string
  /** 系统 Tab 下未实现的运行期子项：居中占位，替代表格 */
  idleMessage?: string | null
  filteredRows: ToolRow[]
  selection: Set<string>
  onSelectionChange: (next: Set<string>) => void
  enabledById: Record<string, boolean>
  onEnabledChange: (rowId: string, value: boolean) => void
}

export function ToolRegistrationSkillsPanel({
  tab,
  onTabChange,
  branch,
  onBranchChange,
  search,
  onSearchChange,
  searchPlaceholder = '搜索技能',
  commitSummaryText = 'Added recommendation to grill-me skill',
  idleMessage,
  filteredRows,
  selection,
  onSelectionChange,
  enabledById,
  onEnabledChange,
}: Props) {
  const toggleAllVisible = (checked: boolean) => {
    const next = new Set(selection)
    for (const r of filteredRows) {
      if (checked) next.add(r.id)
      else next.delete(r.id)
    }
    onSelectionChange(next)
  }

  const allVisibleSelected =
    filteredRows.length > 0 && filteredRows.every(r => selection.has(r.id))

  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-3 px-2.5 pb-2.5">
        <Tabs value={tab} onValueChange={v => onTabChange(v as ToolRegistrationTab)}>
          <TabsList className="h-auto gap-0 rounded-[10px] bg-zinc-100 p-[3px]">
            <TabsTrigger
              value="enterprise"
              className={cn(
                'rounded-[10px] px-2 py-1 text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm',
              )}
            >
              企业
            </TabsTrigger>
            <TabsTrigger
              value="system"
              className={cn(
                'rounded-[10px] px-2 py-1 text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm',
              )}
            >
              系统
            </TabsTrigger>
            <TabsTrigger
              value="external"
              className={cn(
                'rounded-[10px] px-2 py-1 text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm',
              )}
            >
              外部
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Select value={branch} onValueChange={onBranchChange} disabled={tab === 'external'}>
              <SelectTrigger className="h-9 w-[106px] rounded-lg border-zinc-200 disabled:opacity-50">
                <GitBranch className="h-4 w-4 shrink-0 text-zinc-500" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="main">main</SelectItem>
                <SelectItem value="dev">dev</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-zinc-500">
              <GitBranch className="h-4 w-4 shrink-0" />
              11个分支
            </div>
            <div className="flex h-9 items-center gap-2 rounded-lg px-3 text-sm text-zinc-500">
              <Tag className="h-4 w-4 shrink-0" />
              180个标签
            </div>
          </div>
          <div className="relative w-full max-w-[294px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <Input
              value={search}
              onChange={e => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              disabled={tab === 'external' || Boolean(idleMessage)}
              className="h-9 rounded-lg border-zinc-200 pl-9 pr-3 text-sm disabled:opacity-50"
            />
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col px-2.5 pb-2.5">
        {tab === 'external' ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-zinc-200 bg-white py-16">
            <p className="text-sm text-zinc-500">暂无外部技能</p>
            <p className="mt-1 text-xs text-zinc-400">接入外部源后将在此展示</p>
          </div>
        ) : idleMessage ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-zinc-200 bg-white py-16">
            <p className="text-sm text-zinc-500">{idleMessage}</p>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-zinc-200">
            <div className="flex h-[60px] shrink-0 items-center justify-between bg-zinc-50 px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div
                  className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300"
                  aria-hidden
                />
                <span className="truncate text-sm text-zinc-500">{commitSummaryText}</span>
              </div>
              <div className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-500">
                <History className="h-4 w-4" />
                17次提交
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full min-w-[800px] border-collapse">
                <thead className="sticky top-0 z-10 bg-zinc-50">
                  <tr className="border-b border-zinc-200">
                    <th className="h-[38px] w-8 px-2 py-0">
                      <div className="flex items-center justify-center">
                        <Checkbox
                          checked={allVisibleSelected}
                          onCheckedChange={v => toggleAllVisible(v === true)}
                          aria-label="全选"
                          className="size-4"
                        />
                      </div>
                    </th>
                    <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                      名称
                    </th>
                    <th className="h-[38px] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                      描述
                    </th>
                    <th className="h-[38px] w-48 px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                      路径
                    </th>
                    <th className="h-[38px] w-36 px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                      启用
                    </th>
                    <th className="h-[38px] min-w-[12rem] px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                      最近提交
                    </th>
                    <th className="h-[38px] w-28 px-4 py-0 text-left text-base font-medium leading-6 text-zinc-900">
                      更新
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {filteredRows.map(row => (
                    <tr key={row.id} className="bg-white hover:bg-zinc-50">
                      <td className="h-[38px] px-2 py-0">
                        <div className="flex items-center justify-center">
                          <Checkbox
                            checked={selection.has(row.id)}
                            onCheckedChange={v => {
                              const next = new Set(selection)
                              if (v === true) next.add(row.id)
                              else next.delete(row.id)
                              onSelectionChange(next)
                            }}
                            className="size-4"
                          />
                        </div>
                      </td>
                      <td className="h-[38px] max-w-[16rem] truncate px-4 py-0 font-mono text-sm leading-5 text-zinc-500">
                        {row.name}
                      </td>
                      <td className="h-[38px] max-w-md px-4 py-0 text-sm leading-5 text-zinc-500">
                        <span className="line-clamp-2">{row.description}</span>
                      </td>
                      <td className="h-[38px] whitespace-nowrap px-4 py-0 font-mono text-sm leading-5 text-zinc-500">
                        {row.path}
                      </td>
                      <td className="h-[38px] px-4 py-0">
                        <Switch
                          checked={enabledById[row.id] ?? row.enabled}
                          disabled={row.toggleLocked}
                          onCheckedChange={v =>
                            onEnabledChange(row.id, v)
                          }
                          className="data-[state=checked]:bg-lime-500 disabled:opacity-60"
                        />
                      </td>
                      <td className="h-[38px] max-w-xs truncate px-4 py-0 text-sm leading-5 text-zinc-500">
                        {row.lastCommit}
                      </td>
                      <td className="h-[38px] whitespace-nowrap px-4 py-0 text-sm leading-5 text-zinc-500">
                        {row.updatedAgo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-zinc-200 bg-white p-3">
              <p className="text-xs text-zinc-500">共 {filteredRows.length} 条</p>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 border-zinc-200"
                  disabled
                  aria-label="上一页"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 border-zinc-200"
                  disabled
                  aria-label="下一页"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <span className="px-2 text-xs text-zinc-500">1 / 1</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
