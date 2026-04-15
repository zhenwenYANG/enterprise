import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { User, Lock, Eye, EyeOff, Loader2, Network } from 'lucide-react';
import { useAuth } from '@/app/contexts/AuthContext';
import { Input } from '@/app/components/ui/input';
import { Label } from '@/app/components/ui/label';
import { Button } from '@/app/components/ui/button';
import { Checkbox } from '@/app/components/ui/checkbox';
import { Alert, AlertDescription } from '@/app/components/ui/alert';

export function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await signIn(username, password);
    if (error) {
      setError(error);
    } else {
      if (rememberMe) {
        localStorage.setItem('remembered_creds', JSON.stringify({
          username,
          password
        }));
      } else {
        localStorage.removeItem('remembered_creds');
      }
      navigate('/');
    }

    setLoading(false);
  };

  React.useEffect(() => {
    const rememberedCreds = localStorage.getItem('remembered_creds');
    if (rememberedCreds) {
      try {
        const { username: savedUsername, password: savedPassword } = JSON.parse(rememberedCreds);
        setUsername(savedUsername);
        setPassword(savedPassword);
        setRememberMe(true);
      } catch (err) {
        localStorage.removeItem('remembered_creds');
      }
    }
  }, []);

  return (
    <div className="h-screen w-screen flex">
      {/* Left side - Brand illustration */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Gradient background */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #00AEEF 0%, #001A80 100%)'
          }}
        />
        
        {/* Decorative pattern */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />

        {/* Decorative nodes - algorithm flow representation */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg width="400" height="400" viewBox="0 0 400 400" className="opacity-20">
            {/* Connection lines */}
            <line x1="200" y1="80" x2="120" y2="200" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <line x1="200" y1="80" x2="280" y2="200" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <line x1="120" y1="200" x2="200" y2="320" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <line x1="280" y1="200" x2="200" y2="320" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <line x1="120" y1="200" x2="280" y2="200" stroke="white" strokeWidth="3" strokeLinecap="round" />
            
            {/* Nodes */}
            <circle cx="200" cy="80" r="24" fill="white" />
            <circle cx="120" cy="200" r="24" fill="white" />
            <circle cx="280" cy="200" r="24" fill="white" />
            <circle cx="200" cy="320" r="24" fill="white" />
            <circle cx="200" cy="200" r="16" fill="white" />
          </svg>
        </div>

        {/* Brand text */}
        <div className="absolute bottom-16 left-16 text-white">
          <h2 className="text-3xl font-bold mb-3">算法中台</h2>
          <p className="text-white/80 text-base max-w-md leading-relaxed">
            可视化编排引擎 · 双路计算架构<br />
            智能算法调度与管理平台
          </p>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white px-6 lg:px-16 relative">
        <div className="w-full max-w-[400px]">
          {/* Logo section */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-sky-500 mb-4 shadow-lg">
              <Network className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-zinc-900 mb-2">登录</h1>
            <p className="text-zinc-500">欢迎回来，请输入您的账号和密码</p>
          </div>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username field */}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium text-zinc-700">
                用户名
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="请输入用户名称"
                  required
                  autoComplete="username"
                  className="pl-10 h-12 text-base"
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-zinc-700">
                密码
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  required
                  autoComplete="current-password"
                  className="pl-10 pr-10 h-12 text-base"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Options row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                />
                <Label
                  htmlFor="remember"
                  className="text-sm text-zinc-600 cursor-pointer select-none"
                >
                  记住我
                </Label>
              </div>
              <button
                type="button"
                className="text-sm text-sky-500 hover:text-sky-600 hover:underline transition-colors"
              >
                忘记密码？
              </button>
            </div>

            {/* Error message */}
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-base font-semibold bg-sky-500 hover:bg-sky-600"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              登录
            </Button>
          </form>
        </div>

        {/* Copyright */}
        <div className="absolute bottom-6 left-0 right-0 text-center text-sm text-zinc-400">
          版权拥有 江苏正方交通科技有限公司
        </div>
      </div>
    </div>
  );
}
