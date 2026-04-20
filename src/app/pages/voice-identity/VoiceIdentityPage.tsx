import { useMemo, useState } from 'react'
import {
  AudioLines,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Fingerprint,
  MoreHorizontal,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/app/components/ui/button'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/app/components/ui/collapsible'
import { Input } from '@/app/components/ui/input'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/app/components/ui/sheet'
import { cn } from '@/app/components/ui/utils'

type ResourceTab = 'voiceprint' | 'timbre'
type VoiceprintUserGroup = 'all' | 'recent' | 'test'
type VoiceprintStatus = 'ok' | 'invalid'
type TimbreGender = 'female' | 'male'
type TimbreStatus = 'on' | 'off'

type VoiceprintRow = {
  id: string
  userId: string
  name: string
  phone: string
  email: string
  audioFormat: string
  registrationSource: string
  userGroup: VoiceprintUserGroup
  status: VoiceprintStatus
  registeredAt: string
}

type TimbreRow = {
  id: string
  displayName: string
  timbreType: string
  gender: string
  language: string
  status: string
}

type VoiceprintColumnKey =
  | 'userId'
  | 'name'
  | 'phone'
  | 'email'
  | 'audioFormat'
  | 'registrationSource'
  | 'registeredAt'

type TimbreColumnKey = 'id' | 'displayName' | 'timbreType' | 'gender' | 'language' | 'status'

const VOICEPRINT_COLUMN_DEFS: { key: VoiceprintColumnKey; label: string }[] = [
  { key: 'userId', label: '用户ID' },
  { key: 'name', label: '姓名' },
  { key: 'phone', label: '手机号' },
  { key: 'email', label: '邮箱' },
  { key: 'audioFormat', label: '音频格式' },
  { key: 'registrationSource', label: '注册来源' },
  { key: 'registeredAt', label: '注册时间' },
]

const TIMBRE_COLUMN_DEFS: { key: TimbreColumnKey; label: string }[] = [
  { key: 'id', label: '音色ID' },
  { key: 'displayName', label: '展示名称' },
  { key: 'timbreType', label: '音色类型' },
  { key: 'gender', label: '性别' },
  { key: 'language', label: '语言' },
  { key: 'status', label: '状态' },
]

function createDefaultVoiceprintColumnVisibility(): Record<VoiceprintColumnKey, boolean> {
  return Object.fromEntries(VOICEPRINT_COLUMN_DEFS.map(d => [d.key, true])) as Record<
    VoiceprintColumnKey,
    boolean
  >
}

function createDefaultTimbreColumnVisibility(): Record<TimbreColumnKey, boolean> {
  return Object.fromEntries(TIMBRE_COLUMN_DEFS.map(d => [d.key, true])) as Record<TimbreColumnKey, boolean>
}

function countVisibleInRecord(rec: Record<string, boolean>): number {
  return Object.values(rec).filter(Boolean).length
}

const VOICEPRINT_MOCK: VoiceprintRow[] = [
  {
    id: 'vp-1',
    userId: '13333333333',
    name: '赵敏',
    phone: '-',
    email: '-',
    audioFormat: 'mp3',
    registrationSource: 'web_api',
    userGroup: 'recent',
    status: 'ok',
    registeredAt: '2026/1/14 11:32:19',
  },
  {
    id: 'vp-2',
    userId: '14444444444',
    name: '王锦升',
    phone: '-',
    email: '-',
    audioFormat: 'mp3',
    registrationSource: 'web_api',
    userGroup: 'recent',
    status: 'ok',
    registeredAt: '2026/1/14 11:28:03',
  },
  {
    id: 'vp-3',
    userId: '15555555555',
    name: '李四',
    phone: '-',
    email: '-',
    audioFormat: 'mp3',
    registrationSource: 'web_api',
    userGroup: 'all',
    status: 'ok',
    registeredAt: '2026/1/13 16:20:41',
  },
  {
    id: 'vp-4',
    userId: '16666666666',
    name: '周八',
    phone: '-',
    email: '-',
    audioFormat: 'mp3',
    registrationSource: 'web_api',
    userGroup: 'all',
    status: 'ok',
    registeredAt: '2026/1/12 09:15:22',
  },
  {
    id: 'vp-5',
    userId: '17777777777',
    name: '吴九',
    phone: '-',
    email: '-',
    audioFormat: 'mp3',
    registrationSource: 'web_api',
    userGroup: 'test',
    status: 'invalid',
    registeredAt: '2026/1/10 14:55:00',
  },
]

const TIMBRE_MOCK: TimbreRow[] = [
  {
    id: 'zh_female_wenrouxiaoya_moon_bigtts',
    displayName: '温柔小雅(豆包)',
    timbreType: 'zh_female_wenrouxiaoya_moon_bigtts',
    gender: '女',
    language: 'zh-CN',
    status: '已启用',
  },
  {
    id: 'zh_male_yangguang_qingnian_moon_bigtts',
    displayName: '阳光青年',
    timbreType: 'zh_male_yangguang_qingnian_moon_bigtts',
    gender: '男',
    language: 'zh',
    status: '已启用',
  },
]

function getVisiblePageItems(current: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 1) return [1]
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1)
  }
  const pages = new Set<number>()
  pages.add(1)
  pages.add(totalPages)
  for (let p = current - 1; p <= current + 1; p++) {
    if (p > 1 && p < totalPages) pages.add(p)
  }
  const sorted = [...pages].sort((a, b) => a - b)
  const out: Array<number | 'ellipsis'> = []
  let prev = 0
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push('ellipsis')
    out.push(p)
    prev = p
  }
  return out
}

function EnabledBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-green-200 bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
      <span className="size-1.5 rounded-full bg-green-500" aria-hidden />
      已启用
    </span>
  )
}

function ResourceSidebar({
  tab,
  onTabChange,
  voiceprintSearch,
  onVoiceprintSearchChange,
  voiceprintUserSelected,
  onToggleVoiceprintUser,
  voiceprintStatusSelected,
  onToggleVoiceprintStatus,
  timbreSearch,
  onTimbreSearchChange,
  timbreGenderSelected,
  onToggleTimbreGender,
  timbreStatusSelected,
  onToggleTimbreStatus,
  onCreateClick,
  onClearFilters,
  onOpenColumnSettings,
}: {
  tab: ResourceTab
  onTabChange: (t: ResourceTab) => void
  voiceprintSearch: string
  onVoiceprintSearchChange: (v: string) => void
  voiceprintUserSelected: Set<VoiceprintUserGroup>
  onToggleVoiceprintUser: (v: VoiceprintUserGroup) => void
  voiceprintStatusSelected: Set<VoiceprintStatus>
  onToggleVoiceprintStatus: (v: VoiceprintStatus) => void
  timbreSearch: string
  onTimbreSearchChange: (v: string) => void
  timbreGenderSelected: Set<TimbreGender>
  onToggleTimbreGender: (v: TimbreGender) => void
  timbreStatusSelected: Set<TimbreStatus>
  onToggleTimbreStatus: (v: TimbreStatus) => void
  onCreateClick: () => void
  onClearFilters: () => void
  onOpenColumnSettings: () => void
}) {
  const [groupOpen, setGroupOpen] = useState({
    vpUser: true,
    vpStatus: true,
    timbreGender: true,
    timbreStatus: true,
  })

  const searchValue = tab === 'voiceprint' ? voiceprintSearch : timbreSearch
  const searchPlaceholder = tab === 'voiceprint' ? '搜索声纹名称、用户名…' : '搜索音色ID、名称…'

  return (
    <aside className="flex max-h-full min-h-0 w-[280px] shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex flex-col gap-2.5 p-2.5">
        <div className="flex w-full gap-0 rounded-[10px] bg-zinc-100 p-[3px]">
          <button
            type="button"
            onClick={() => onTabChange('voiceprint')}
            className={cn(
              'flex min-h-[29px] flex-1 items-center justify-center gap-1.5 rounded-[10px] px-2 py-1 text-sm transition-colors',
              tab === 'voiceprint' ? 'bg-white text-zinc-900' : 'text-zinc-900 hover:bg-white/70',
            )}
          >
            <Fingerprint className="h-5 w-5 shrink-0 text-zinc-600" />
            <span className="whitespace-nowrap">声纹</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('timbre')}
            className={cn(
              'flex min-h-[29px] flex-1 items-center justify-center gap-1.5 rounded-[10px] px-2 py-1 text-sm transition-colors',
              tab === 'timbre' ? 'bg-white text-zinc-900' : 'text-zinc-900 hover:bg-white/70',
            )}
          >
            <AudioLines className="h-5 w-5 shrink-0 text-zinc-600" />
            <span className="whitespace-nowrap">音色</span>
          </button>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input
            value={searchValue}
            onChange={e =>
              tab === 'voiceprint'
                ? onVoiceprintSearchChange(e.target.value)
                : onTimbreSearchChange(e.target.value)
            }
            placeholder={searchPlaceholder}
            className="h-9 rounded-lg border border-zinc-200 bg-white pl-9 text-sm placeholder:text-zinc-400 focus-visible:border-zinc-900 focus-visible:ring-zinc-900/20"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {tab === 'voiceprint' ? (
        <>
          <Collapsible
            open={groupOpen.vpUser}
            onOpenChange={v => setGroupOpen(prev => ({ ...prev, vpUser: v }))}
            className="w-full border-b border-zinc-200"
          >
            <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-zinc-50">
              <span className="text-xs font-semibold text-zinc-800">用户</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="px-3 pb-2">
              <div className="space-y-2 pt-1">
                {[
                  { id: 'all' as const, label: '所有用户（5）' },
                  { id: 'recent' as const, label: '最近注册（2）' },
                  { id: 'test' as const, label: '测试账号（1）' },
                ].map(item => (
                  <label key={item.id} className="flex h-6 cursor-pointer items-center gap-3">
                    <Checkbox
                      checked={voiceprintUserSelected.has(item.id)}
                      onCheckedChange={() => onToggleVoiceprintUser(item.id)}
                    />
                    <span className="text-sm font-normal leading-5 text-zinc-500">{item.label}</span>
                  </label>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>

          <Collapsible
            open={groupOpen.vpStatus}
            onOpenChange={v => setGroupOpen(prev => ({ ...prev, vpStatus: v }))}
            className="w-full border-b border-zinc-200"
          >
            <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-zinc-50">
              <span className="text-xs font-semibold text-zinc-800">状态</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="px-3 pb-2">
              <div className="space-y-2 pt-1">
                {[
                  { id: 'ok' as const, label: '有效（4）' },
                  { id: 'invalid' as const, label: '无效（1）' },
                ].map(item => (
                  <label key={item.id} className="flex h-6 cursor-pointer items-center gap-3">
                    <Checkbox
                      checked={voiceprintStatusSelected.has(item.id)}
                      onCheckedChange={() => onToggleVoiceprintStatus(item.id)}
                    />
                    <span className="text-sm font-normal leading-5 text-zinc-500">{item.label}</span>
                  </label>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </>
      ) : (
        <>
          <Collapsible
            open={groupOpen.timbreGender}
            onOpenChange={v => setGroupOpen(prev => ({ ...prev, timbreGender: v }))}
            className="w-full border-b border-zinc-200"
          >
            <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-zinc-50">
              <span className="text-xs font-semibold text-zinc-800">性别</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="px-3 pb-2">
              <div className="space-y-2 pt-1">
                {[
                  { id: 'female' as const, label: '女（1）' },
                  { id: 'male' as const, label: '男（1）' },
                ].map(item => (
                  <label key={item.id} className="flex h-6 cursor-pointer items-center gap-3">
                    <Checkbox
                      checked={timbreGenderSelected.has(item.id)}
                      onCheckedChange={() => onToggleTimbreGender(item.id)}
                    />
                    <span className="text-sm font-normal leading-5 text-zinc-500">{item.label}</span>
                  </label>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>

          <Collapsible
            open={groupOpen.timbreStatus}
            onOpenChange={v => setGroupOpen(prev => ({ ...prev, timbreStatus: v }))}
            className="w-full border-b border-zinc-200"
          >
            <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-zinc-50">
              <span className="text-xs font-semibold text-zinc-800">状态</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="px-3 pb-2">
              <div className="space-y-2 pt-1">
                {[
                  { id: 'on' as const, label: '已启用（2）' },
                  { id: 'off' as const, label: '已禁用（0）' },
                ].map(item => (
                  <label key={item.id} className="flex h-6 cursor-pointer items-center gap-3">
                    <Checkbox
                      checked={timbreStatusSelected.has(item.id)}
                      onCheckedChange={() => onToggleTimbreStatus(item.id)}
                    />
                    <span className="text-sm font-normal leading-5 text-zinc-500">{item.label}</span>
                  </label>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </>
      )}
      </div>

      <div className="shrink-0 space-y-1 border-t border-zinc-200 px-3 py-2">
        <Button
          type="button"
          className="h-9 w-full rounded-lg bg-zinc-900 text-sm text-white hover:bg-zinc-800"
          onClick={onCreateClick}
        >
          {tab === 'voiceprint' ? '注册新声纹' : '新增音色'}
        </Button>
        <button
          type="button"
          className="block w-full rounded-md px-1 py-1.5 text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
          onClick={onClearFilters}
        >
          清空条件
        </button>
        <button
          type="button"
          className="block w-full rounded-md px-1 py-1.5 text-left text-sm text-zinc-900 transition-colors hover:bg-zinc-50"
          onClick={onOpenColumnSettings}
        >
          自定义列
        </button>
      </div>
    </aside>
  )
}

export function VoiceIdentityPage() {
  const [resourceTab, setResourceTab] = useState<ResourceTab>('voiceprint')
  const [vpSearch, setVpSearch] = useState('')
  const [timbreSearch, setTimbreSearch] = useState('')
  const [page, setPage] = useState(1)

  const [vpUserSelected, setVpUserSelected] = useState<Set<VoiceprintUserGroup>>(() => new Set())
  const [vpStatusSelected, setVpStatusSelected] = useState<Set<VoiceprintStatus>>(() => new Set())
  const [timbreGenderSelected, setTimbreGenderSelected] = useState<Set<TimbreGender>>(() => new Set())
  const [timbreStatusSelected, setTimbreStatusSelected] = useState<Set<TimbreStatus>>(() => new Set())

  const [vpColumnVisibility, setVpColumnVisibility] = useState(createDefaultVoiceprintColumnVisibility)
  const [timbreColumnVisibility, setTimbreColumnVisibility] = useState(createDefaultTimbreColumnVisibility)
  const [columnSheetOpen, setColumnSheetOpen] = useState(false)

  const setVoiceprintColumnVisible = (key: VoiceprintColumnKey, checked: boolean) => {
    setVpColumnVisibility(prev => {
      if (!checked && countVisibleInRecord(prev) <= 1 && prev[key]) {
        toast.message('至少保留一列')
        return prev
      }
      return { ...prev, [key]: checked }
    })
  }

  const setTimbreColumnVisible = (key: TimbreColumnKey, checked: boolean) => {
    setTimbreColumnVisibility(prev => {
      if (!checked && countVisibleInRecord(prev) <= 1 && prev[key]) {
        toast.message('至少保留一列')
        return prev
      }
      return { ...prev, [key]: checked }
    })
  }

  const resetColumnVisibilityForCurrentTab = () => {
    if (resourceTab === 'voiceprint') setVpColumnVisibility(createDefaultVoiceprintColumnVisibility())
    else setTimbreColumnVisibility(createDefaultTimbreColumnVisibility())
  }

  const toggleVoiceprintUser = (value: VoiceprintUserGroup) => {
    setVpUserSelected(prev => {
      const next = new Set(prev)
      if (next.has(value)) next.delete(value)
      else next.add(value)
      return next
    })
  }
  const toggleVoiceprintStatus = (value: VoiceprintStatus) => {
    setVpStatusSelected(prev => {
      const next = new Set(prev)
      if (next.has(value)) next.delete(value)
      else next.add(value)
      return next
    })
  }
  const toggleTimbreGender = (value: TimbreGender) => {
    setTimbreGenderSelected(prev => {
      const next = new Set(prev)
      if (next.has(value)) next.delete(value)
      else next.add(value)
      return next
    })
  }
  const toggleTimbreStatus = (value: TimbreStatus) => {
    setTimbreStatusSelected(prev => {
      const next = new Set(prev)
      if (next.has(value)) next.delete(value)
      else next.add(value)
      return next
    })
  }

  const voiceprintRows = useMemo(
    () =>
      resourceTab !== 'voiceprint'
        ? []
        : VOICEPRINT_MOCK.filter(r => {
            const q = vpSearch.trim().toLowerCase()
            const matchSearch =
              !q ||
              r.name.toLowerCase().includes(q) ||
              r.userId.includes(q) ||
              r.registrationSource.toLowerCase().includes(q)
            if (!matchSearch) return false
            if (vpUserSelected.size > 0 && !vpUserSelected.has(r.userGroup)) return false
            if (vpStatusSelected.size > 0 && !vpStatusSelected.has(r.status)) return false
            return true
          }),
    [resourceTab, vpSearch, vpUserSelected, vpStatusSelected],
  )

  const timbreRowsFiltered = useMemo(
    () =>
      resourceTab !== 'timbre'
        ? []
        : TIMBRE_MOCK.filter(r => {
            const q = timbreSearch.trim().toLowerCase()
            const matchSearch =
              !q ||
              r.id.toLowerCase().includes(q) ||
              r.displayName.toLowerCase().includes(q) ||
              r.timbreType.toLowerCase().includes(q)
            if (!matchSearch) return false
            if (timbreGenderSelected.size > 0) {
              const mappedGender: TimbreGender = r.gender === '女' ? 'female' : 'male'
              if (!timbreGenderSelected.has(mappedGender)) return false
            }
            if (timbreStatusSelected.size > 0) {
              const mappedStatus: TimbreStatus = r.status === '已启用' ? 'on' : 'off'
              if (!timbreStatusSelected.has(mappedStatus)) return false
            }
            return true
          }),
    [resourceTab, timbreSearch, timbreGenderSelected, timbreStatusSelected],
  )

  const listLen = resourceTab === 'voiceprint' ? voiceprintRows.length : timbreRowsFiltered.length
  const totalPages = Math.max(1, Math.ceil(listLen / 50))
  const safePage = Math.min(page, totalPages)
  const pageItems = useMemo(() => getVisiblePageItems(safePage, totalPages), [safePage, totalPages])

  const clearFilters = () => {
    setVpSearch('')
    setTimbreSearch('')
    setVpUserSelected(new Set())
    setVpStatusSelected(new Set())
    setTimbreGenderSelected(new Set())
    setTimbreStatusSelected(new Set())
    setPage(1)
    toast.success('已清空条件')
  }

  const handleCreate = () => {
    if (resourceTab === 'voiceprint') toast.message('注册新声纹')
    else toast.message('新增音色')
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] min-h-0 flex-col bg-white lg:flex-row">
      <ResourceSidebar
        tab={resourceTab}
        onTabChange={t => {
          setResourceTab(t)
          setPage(1)
        }}
        voiceprintSearch={vpSearch}
        onVoiceprintSearchChange={setVpSearch}
        voiceprintUserSelected={vpUserSelected}
        onToggleVoiceprintUser={toggleVoiceprintUser}
        voiceprintStatusSelected={vpStatusSelected}
        onToggleVoiceprintStatus={toggleVoiceprintStatus}
        timbreSearch={timbreSearch}
        onTimbreSearchChange={setTimbreSearch}
        timbreGenderSelected={timbreGenderSelected}
        onToggleTimbreGender={toggleTimbreGender}
        timbreStatusSelected={timbreStatusSelected}
        onToggleTimbreStatus={toggleTimbreStatus}
        onCreateClick={handleCreate}
        onClearFilters={clearFilters}
        onOpenColumnSettings={() => setColumnSheetOpen(true)}
      />

      <Sheet open={columnSheetOpen} onOpenChange={setColumnSheetOpen}>
        <SheetContent
          side="right"
          className="w-full border-l border-zinc-200 bg-white p-0 shadow-none sm:max-w-md"
        >
          <SheetHeader className="border-b border-zinc-200 pr-12">
            <SheetTitle className="text-base font-semibold text-zinc-900">自定义列</SheetTitle>
            <p className="text-sm text-zinc-500">
              选择在表格中显示的列；「操作」列固定显示。至少保留一列数据列。
            </p>
          </SheetHeader>
          <div className="flex max-h-[min(480px,70vh)] flex-col gap-1 overflow-y-auto px-6 py-5">
            {resourceTab === 'voiceprint'
              ? VOICEPRINT_COLUMN_DEFS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex h-9 cursor-pointer items-center gap-3 rounded-lg px-1 hover:bg-zinc-50"
                  >
                    <Checkbox
                      checked={vpColumnVisibility[key]}
                      onCheckedChange={v => setVoiceprintColumnVisible(key, v === true)}
                    />
                    <span className="text-sm font-normal leading-5 text-zinc-700">{label}</span>
                  </label>
                ))
              : TIMBRE_COLUMN_DEFS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex h-9 cursor-pointer items-center gap-3 rounded-lg px-1 hover:bg-zinc-50"
                  >
                    <Checkbox
                      checked={timbreColumnVisibility[key]}
                      onCheckedChange={v => setTimbreColumnVisible(key, v === true)}
                    />
                    <span className="text-sm font-normal leading-5 text-zinc-700">{label}</span>
                  </label>
                ))}
          </div>
          <SheetFooter className="border-t border-zinc-200 bg-white sm:flex-row sm:justify-end sm:gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-zinc-200"
              onClick={resetColumnVisibilityForCurrentTab}
            >
              重置
            </Button>
            <SheetClose asChild>
              <Button type="button" className="bg-zinc-900 text-white hover:bg-zinc-800">
                完成
              </Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {resourceTab === 'voiceprint' ? (
          <div className="min-h-0 flex-1 overflow-x-auto overflow-y-auto">
            <div className="inline-block min-w-full px-2.5 pb-2.5 pt-2.5 align-top">
              <table className="w-full min-w-[720px] border-collapse">
                <thead className="sticky top-0 z-10 bg-zinc-50">
                  <tr className="border-b border-zinc-200">
                    {vpColumnVisibility.userId ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">用户ID</th>
                    ) : null}
                    {vpColumnVisibility.name ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">姓名</th>
                    ) : null}
                    {vpColumnVisibility.phone ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">手机号</th>
                    ) : null}
                    {vpColumnVisibility.email ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">邮箱</th>
                    ) : null}
                    {vpColumnVisibility.audioFormat ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">音频格式</th>
                    ) : null}
                    {vpColumnVisibility.registrationSource ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">注册来源</th>
                    ) : null}
                    {vpColumnVisibility.registeredAt ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">注册时间</th>
                    ) : null}
                    <th className="w-[100px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {voiceprintRows.map(r => (
                    <tr key={r.id} className="bg-white hover:bg-zinc-50">
                      {vpColumnVisibility.userId ? (
                        <td className="px-4 py-3 font-mono text-sm font-normal leading-5 text-zinc-500">{r.userId}</td>
                      ) : null}
                      {vpColumnVisibility.name ? (
                        <td className="px-4 py-3 text-sm font-normal leading-5 text-zinc-500">{r.name}</td>
                      ) : null}
                      {vpColumnVisibility.phone ? (
                        <td className="px-4 py-3 text-sm font-normal leading-5 text-zinc-500">{r.phone}</td>
                      ) : null}
                      {vpColumnVisibility.email ? (
                        <td className="px-4 py-3 text-sm font-normal leading-5 text-zinc-500">{r.email}</td>
                      ) : null}
                      {vpColumnVisibility.audioFormat ? (
                        <td className="px-4 py-3 text-sm font-normal leading-5 text-zinc-500">{r.audioFormat}</td>
                      ) : null}
                      {vpColumnVisibility.registrationSource ? (
                        <td className="px-4 py-3 font-mono text-sm font-normal leading-5 text-zinc-500">
                          {r.registrationSource}
                        </td>
                      ) : null}
                      {vpColumnVisibility.registeredAt ? (
                        <td className="px-4 py-3 text-sm font-normal leading-5 text-zinc-500">{r.registeredAt}</td>
                      ) : null}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="rounded p-1 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
                            aria-label="查看"
                            onClick={() => toast.message('查看声纹', { description: r.userId })}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            className="rounded p-1 text-red-600 transition-colors hover:bg-red-50"
                            aria-label="删除"
                            onClick={() => toast.message('删除声纹', { description: r.name })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-x-auto overflow-y-auto">
            <div className="inline-block min-w-full px-2.5 pb-2.5 pt-2.5 align-top">
              <table className="w-full min-w-[720px] border-collapse">
                <thead className="sticky top-0 z-10 bg-zinc-50">
                  <tr className="border-b border-zinc-200">
                    {timbreColumnVisibility.id ? (
                      <th className="min-w-[240px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                        音色ID
                      </th>
                    ) : null}
                    {timbreColumnVisibility.displayName ? (
                      <th className="min-w-[180px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                        展示名称
                      </th>
                    ) : null}
                    {timbreColumnVisibility.timbreType ? (
                      <th className="min-w-[240px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">
                        音色类型
                      </th>
                    ) : null}
                    {timbreColumnVisibility.gender ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">性别</th>
                    ) : null}
                    {timbreColumnVisibility.language ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">语言</th>
                    ) : null}
                    {timbreColumnVisibility.status ? (
                      <th className="px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">状态</th>
                    ) : null}
                    <th className="w-[160px] px-4 py-3 text-left text-base font-medium leading-6 text-zinc-900">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {timbreRowsFiltered.map(r => (
                    <tr key={r.id} className="bg-white hover:bg-zinc-50">
                      {timbreColumnVisibility.id ? (
                        <td className="max-w-[320px] px-4 py-3 font-mono text-sm font-normal leading-5 text-zinc-500 break-all">
                          {r.id}
                        </td>
                      ) : null}
                      {timbreColumnVisibility.displayName ? (
                        <td className="px-4 py-3 text-sm font-normal leading-5 text-zinc-500">{r.displayName}</td>
                      ) : null}
                      {timbreColumnVisibility.timbreType ? (
                        <td className="max-w-[320px] px-4 py-3 font-mono text-sm font-normal leading-5 text-zinc-500 break-all">
                          {r.timbreType}
                        </td>
                      ) : null}
                      {timbreColumnVisibility.gender ? (
                        <td className="px-4 py-3 text-sm font-normal leading-5 text-zinc-500">{r.gender}</td>
                      ) : null}
                      {timbreColumnVisibility.language ? (
                        <td className="px-4 py-3 text-sm font-normal leading-5 text-zinc-500">{r.language}</td>
                      ) : null}
                      {timbreColumnVisibility.status ? (
                        <td className="px-4 py-3">
                          <EnabledBadge />
                        </td>
                      ) : null}
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            className="text-sm text-zinc-900 underline-offset-2 hover:underline"
                            onClick={() => toast.message('编辑', { description: r.displayName })}
                          >
                            编辑
                          </button>
                          <button
                            type="button"
                            className="text-sm text-zinc-900 underline-offset-2 hover:underline"
                            onClick={() => toast.message('禁用', { description: r.id })}
                          >
                            禁用
                          </button>
                          <button
                            type="button"
                            className="rounded p-1 text-red-600 transition-colors hover:bg-red-50"
                            aria-label="删除"
                            onClick={() => toast.message('删除', { description: r.displayName })}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-white p-3">
          <p className="text-xs text-zinc-500">共 {listLen} 条</p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex overflow-hidden rounded-lg border border-zinc-200">
              <button
                type="button"
                aria-label="上一页"
                disabled={safePage <= 1}
                onClick={() => setPage(Math.max(1, safePage - 1))}
                className="flex h-8 w-8 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="下一页"
                disabled={safePage >= totalPages}
                onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                className="flex h-8 w-8 items-center justify-center border-l border-zinc-200 text-zinc-600 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-0.5">
              {pageItems.map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`e-${idx}`}
                    className="flex h-8 min-w-8 items-center justify-center text-zinc-500"
                    aria-hidden
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPage(item)}
                    className={cn(
                      'flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs leading-5 transition-colors',
                      item === safePage ? 'bg-zinc-900 font-medium text-white' : 'text-zinc-600 hover:bg-zinc-50',
                    )}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
