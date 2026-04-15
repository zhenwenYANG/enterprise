import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card'
import { APP_SLOGAN } from '@/app/config/version'

export function DashboardPage() {
  return (
    <div className="p-6 max-w-3xl">
      <Card className="border border-zinc-200 rounded-lg shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-medium text-zinc-900">欢迎使用</CardTitle>
          <CardDescription className="text-sm text-zinc-500">{APP_SLOGAN}</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-zinc-600 leading-relaxed space-y-2">
          <p>技术栈与算法中台前端对齐：React 18、Vite 6、Tailwind CSS v4、shadcn/ui（Radix）、react-router（Hash）、Vitest。</p>
          <p>登录页与算法中台同款（含落地页与「进入系统」登录框）；当前为本地模拟登录，任意非空用户名与密码即可进入。</p>
        </CardContent>
      </Card>
    </div>
  )
}
