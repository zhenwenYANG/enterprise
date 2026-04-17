import { useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/app/components/ui/input'
import { Label } from '@/app/components/ui/label'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/app/components/ui/sheet'
import { cn } from '@/app/components/ui/utils'

type TerminalRoutingGlobalConfigSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Figma 2495:15739 Vertical Field — label 与 input 间距 4px（--2xs） */
function FieldRow({
  id,
  label,
  value,
  onChange,
  labelWeight = 'normal',
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  labelWeight?: 'normal' | 'medium'
}) {
  return (
    <div className="flex w-full flex-col gap-1">
      <div className="relative h-[21px] w-full shrink-0">
        <Label
          htmlFor={id}
          className={cn(
            'absolute inset-0 text-sm leading-5 tracking-[0] text-[#737373]',
            labelWeight === 'medium' ? 'font-medium' : 'font-normal',
          )}
        >
          {label}
        </Label>
      </div>
      <Input
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={cn(
          'min-h-9 w-full min-w-0 rounded-lg border border-[#e5e5e5] bg-white px-3 py-[7.5px] text-sm leading-5 text-zinc-900',
          'placeholder:text-zinc-400',
          'focus-visible:border-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/20 focus-visible:ring-offset-0',
        )}
        autoComplete="off"
      />
    </div>
  )
}

/** Figma 2495:15730 / 2495:15873 — 分组标题 12px / 16px 行高 / semibold / #262626 */
function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <p className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold leading-4 tracking-[0] text-[#262626]">
      {children}
    </p>
  )
}

/**
 * Figma node 2495:15719 — properties 面板 1:1（文案「全局配置」为产品命名，稿为缺省配置）
 */
export function TerminalRoutingGlobalConfigSheet({
  open,
  onOpenChange,
}: TerminalRoutingGlobalConfigSheetProps) {
  const [generalModel, setGeneralModel] = useState('')
  const [topicNaming, setTopicNaming] = useState('')
  const [intentRecognition, setIntentRecognition] = useState('')
  const [routeHit, setRouteHit] = useState('')
  const [generalReply, setGeneralReply] = useState('')
  const [routeMemory, setRouteMemory] = useState('')

  const handleConfirm = () => {
    toast.success('全局配置已保存')
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={cn(
          'flex h-full max-h-screen w-full flex-col overflow-hidden border-0 border-l border-[#e5e5e5] bg-white p-0 shadow-none sm:max-w-sm',
          // Figma shadow-md 双层
          'shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)]',
          // 隐藏 shadcn 默认右上角关闭，改由稿面 header 内图标（2495:15728）
          '[&>button.absolute]:hidden',
        )}
      >
        {/*
          根容器 2495:15719：flex col gap 10px p 10px；表单与按钮同一滚动区，按钮紧跟最后一项字段（不贴视窗底）
        */}
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden p-2.5">
          {/* 2495:15720 Header — border-b 0.5px, h 32, title 区 w 226 + 右对齐 14px Regular #171717 */}
          <div className="flex shrink-0 items-center justify-between overflow-hidden rounded-sm border-b border-[#e5e5e5]">
            <div className="flex h-8 w-[226px] shrink-0 items-center justify-end overflow-hidden rounded-sm px-2">
              <SheetTitle className="w-full text-right text-sm font-normal leading-5 tracking-[0] text-[#171717]">
                全局配置
              </SheetTitle>
            </div>
            <div className="flex h-8 min-w-0 flex-1 items-center justify-end overflow-hidden rounded-sm">
              <SheetClose
                type="button"
                className="inline-flex shrink-0 items-center justify-center rounded-br-lg rounded-tr-lg p-2 text-zinc-500 opacity-70 transition-opacity outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-zinc-900/20"
                aria-label="关闭"
              >
                <X className="size-4" strokeWidth={2} />
              </SheetClose>
            </div>
          </div>
          <SheetDescription className="sr-only">配置默认模型与评估策略相关参数</SheetDescription>

          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden">
            {/* 2495:15729 — Sidebar Group：gap 10px px 12 py 8 */}
            <section
              className="flex w-full shrink-0 flex-col gap-2.5 px-3 py-2"
              data-node-id="2495:15729"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <SectionTitle>默认模型</SectionTitle>
                {/* 2495:15732 Switch 稿中为 opacity-0，不占交互 */}
                <div className="h-[18px] w-[33px] shrink-0 opacity-0" aria-hidden />
              </div>
              <FieldRow
                id="tr-global-model"
                label="通用模型"
                value={generalModel}
                onChange={setGeneralModel}
                labelWeight="normal"
              />
              <FieldRow
                id="tr-topic-naming"
                label="话题命名"
                value={topicNaming}
                onChange={setTopicNaming}
                labelWeight="medium"
              />
            </section>

            <section
              className="flex w-full shrink-0 flex-col gap-2.5 px-3 py-2"
              data-node-id="2495:15872"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <SectionTitle>评估策略</SectionTitle>
                <div className="h-[18px] w-[33px] shrink-0 opacity-0" aria-hidden />
              </div>
              <FieldRow
                id="tr-intent"
                label="意图识别"
                value={intentRecognition}
                onChange={setIntentRecognition}
                labelWeight="normal"
              />
              <FieldRow
                id="tr-route-hit"
                label="路由命中"
                value={routeHit}
                onChange={setRouteHit}
                labelWeight="medium"
              />
              <FieldRow
                id="tr-general-reply"
                label="通用回复"
                value={generalReply}
                onChange={setGeneralReply}
                labelWeight="medium"
              />
              <FieldRow
                id="tr-route-memory"
                label="路由记忆"
                value={routeMemory}
                onChange={setRouteMemory}
                labelWeight="medium"
              />
            </section>

            {/* 2498:16000 — 与上一块 gap 10px，紧跟表单底部，不固定在视窗最下方 */}
            <div
              className="flex w-full shrink-0 items-center justify-end gap-2.5 px-3 pb-1 pt-0"
              data-node-id="2498:16000"
            >
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#f5f5f5] px-4 py-2 text-sm font-medium leading-5 tracking-[0] text-[#171717] outline-none transition-colors hover:bg-zinc-200/80 focus-visible:ring-2 focus-visible:ring-zinc-900/20"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#171717] px-4 py-2 text-sm font-medium leading-5 tracking-[0] text-[#fafafa] outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900/20"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
