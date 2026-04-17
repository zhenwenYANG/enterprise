import { useState } from 'react'
import {
  AlertTriangle,
  Camera,
  Globe,
  Info,
  DoorOpen,
  Wifi,
} from 'lucide-react'
import { Checkbox } from '@/app/components/ui/checkbox'
import { Label } from '@/app/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select'
import { cn } from '@/app/components/ui/utils'

function SectionLabel({
  children,
  info,
}: {
  children: React.ReactNode
  info?: boolean
}) {
  return (
    <div className="flex items-center gap-1.5 text-sm font-medium text-zinc-900">
      {children}
      {info ? <Info className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden /> : null}
    </div>
  )
}

function BrandWindowsMark({ className }: { className?: string }) {
  return (
    <span
      className={cn('inline-grid grid-cols-2 gap-px rounded-sm p-px', className)}
      aria-hidden
      title="Microsoft"
    >
      <span className="size-1.5 rounded-[1px] bg-[#f35325]" />
      <span className="size-1.5 rounded-[1px] bg-[#81bc06]" />
      <span className="size-1.5 rounded-[1px] bg-[#05a6f0]" />
      <span className="size-1.5 rounded-[1px] bg-[#ffba08]" />
    </span>
  )
}

function BrandGoogleMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 w-5 items-center justify-center rounded-full border border-zinc-200 bg-white text-xs font-bold text-blue-600',
        className,
      )}
      aria-hidden
      title="Google"
    >
      G
    </span>
  )
}

const checkboxBlue =
  'border-zinc-200 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white'

export function SettingsUnifiedIdentityPage() {
  const [svcAccess, setSvcAccess] = useState(true)
  const [svcWifi, setSvcWifi] = useState(true)
  const [svcVpn, setSvcVpn] = useState(true)
  const [svcCamera, setSvcCamera] = useState(false)
  const [credAutoInvite, setCredAutoInvite] = useState(true)
  const [credVerify, setCredVerify] = useState(false)
  const [inviteDays, setInviteDays] = useState('7')

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-white">
      <div className="mx-auto w-full max-w-3xl space-y-10 px-4 py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
          <div className="w-36 shrink-0">
            <SectionLabel>网站标志</SectionLabel>
          </div>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 via-blue-500 to-cyan-400 text-xl font-bold text-white shadow-sm"
              aria-hidden
            >
              Z
            </div>
            <button type="button" className="text-sm text-blue-600 hover:underline">
              改变
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-10">
          <div className="w-36 shrink-0 pt-0.5">
            <SectionLabel info>服务</SectionLabel>
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <label className="flex cursor-pointer items-center gap-3">
              <Checkbox
                checked={svcAccess}
                onCheckedChange={v => setSvcAccess(v === true)}
                className={checkboxBlue}
              />
              <DoorOpen className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
              <span className="text-sm text-zinc-900">智能门禁</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <Checkbox
                checked={svcWifi}
                onCheckedChange={v => setSvcWifi(v === true)}
                className={checkboxBlue}
              />
              <Wifi className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
              <span className="text-sm text-zinc-900">一键WiFi</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <Checkbox
                checked={svcVpn}
                onCheckedChange={v => setSvcVpn(v === true)}
                className={checkboxBlue}
              />
              <Globe className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
              <span className="text-sm text-zinc-900">一键VPN</span>
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" aria-hidden title="注意" />
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <Checkbox
                checked={svcCamera}
                onCheckedChange={v => setSvcCamera(v === true)}
                className={checkboxBlue}
              />
              <Camera className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
              <span className="text-sm text-zinc-900">摄像头共享</span>
            </label>
            <button type="button" className="text-sm text-blue-600 hover:underline">
              服务设置
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-10">
          <div className="w-36 shrink-0 pt-0.5">
            <SectionLabel>身份凭证</SectionLabel>
          </div>
          <div className="min-w-0 flex-1 space-y-4">
            <label className="flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={credAutoInvite}
                onCheckedChange={v => setCredAutoInvite(v === true)}
                className={cn('mt-0.5', checkboxBlue)}
              />
              <span className="flex flex-1 flex-wrap items-center gap-1.5 text-sm text-zinc-900">
                当用户拥有电子邮件地址时，自动发送邀请
                <Info className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden />
              </span>
            </label>
            <label className="flex cursor-pointer items-center gap-3">
              <Checkbox
                checked={credVerify}
                onCheckedChange={v => setCredVerify(v === true)}
                className={checkboxBlue}
              />
              <span className="text-sm text-zinc-900">加载凭证时需要验证码</span>
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <Label htmlFor="invite-expire" className="text-sm text-zinc-900 whitespace-nowrap">
                邀请函过期
              </Label>
              <Select value={inviteDays} onValueChange={setInviteDays}>
                <SelectTrigger
                  id="invite-expire"
                  className="h-9 w-full max-w-[200px] rounded-lg border-zinc-200 bg-zinc-50 text-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1天</SelectItem>
                  <SelectItem value="3">3天</SelectItem>
                  <SelectItem value="7">7天</SelectItem>
                  <SelectItem value="14">14天</SelectItem>
                  <SelectItem value="30">30天</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
          <div className="w-36 shrink-0">
            <SectionLabel>目录集成</SectionLabel>
          </div>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
            <button type="button" className="text-sm text-blue-600 hover:underline">
              设置
            </button>
            <BrandWindowsMark />
            <BrandGoogleMark />
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-10">
          <div className="w-36 shrink-0">
            <SectionLabel>管理</SectionLabel>
          </div>
          <div className="min-w-0 flex-1">
            <button type="button" className="text-sm text-red-600 hover:underline">
              停用 UniFi 身份
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
