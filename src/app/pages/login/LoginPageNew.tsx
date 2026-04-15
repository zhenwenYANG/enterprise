import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Loader2 } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAuth } from '@/app/contexts/AuthContext';
import { ParticleBackground } from './ParticleBackground';
import { SemanticGraphPanel } from './SemanticGraphPanel';
import { PipelinePanel } from './PipelinePanel';
import { ZeroShotLogicPanel } from './ZeroShotLogicPanel';
import { ComputeTopoPanel } from './ComputeTopoPanel';
import { AgentReviewPanel } from './AgentReviewPanel';
import { EdgeDeployPanel } from './EdgeDeployPanel';
import iconConstituencyStar from '@/assets/icons/nav/3cbdb954e72dceaf90f408c26a937cd34b910520.svg';
import iconConstituencyVec from '@/assets/icons/nav/9d85f63ad2763d0d9dba2b6432c48bd9402ffbf4.svg';
import iconHomeBase from '@/assets/icons/nav/792add70bfeb9b6872da5ee3aec75703bf5af3c9.svg';
import iconHomeStar1 from '@/assets/icons/nav/eeee506f1ce57c063894a94e701b5822938ceefd.svg';
import iconHomeStar2 from '@/assets/icons/nav/d2b791491f5d286156566e8cae80d24ea3105460.svg';
import iconPlane from '@/assets/icons/nav/66f2cb4da15a14204e2d49317bc4025047600323.svg';
import iconLogo from '@/assets/icons/nav/709c62dacb55d59b4644821598f068760acad748.svg';
import sceneRoad from '@/assets/images/scenes/scene_ingest_road.jpg';
import sceneWaterway from '@/assets/images/scenes/scene_ingest_waterway.jpg';
import sceneHighway from '@/assets/images/scenes/scene_ingest_highway.jpg';
import sceneDrone from '@/assets/images/scenes/scene_ingest_drone.jpg';
import sceneTunnel from '@/assets/images/scenes/scene_ingest_tunnel.jpg';
import sceneBridge from '@/assets/images/scenes/scene_ingest_bridge.jpg';
import sceneParking from '@/assets/images/scenes/scene_agent_parking.jpg';
import sceneYolo from '@/assets/images/scenes/scene_pipeline_yolo.jpg';

gsap.registerPlugin(ScrollTrigger);

export function LoginPageNew() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const seqContainerRef = useRef<HTMLDivElement>(null);
  const yoloContainerRef = useRef<HTMLDivElement>(null);
  const rippleContainerRef = useRef<HTMLDivElement>(null);
  const insightGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nodesEl = document.querySelector('.nodes-count');
    const latEl = document.querySelector('.latency-value');
    
    const dataInterval = setInterval(() => {
      if (nodesEl) {
        let currentNodes = parseInt(nodesEl.textContent?.replace(',', '') || '10240');
        currentNodes += Math.floor((Math.random() - 0.3) * 10);
        nodesEl.textContent = currentNodes.toLocaleString();
      }
      
      if (latEl) {
        let lat = parseFloat(latEl.textContent || '12');
        lat = Math.max(8, lat + (Math.random() - 0.5) * 2);
        latEl.textContent = lat.toFixed(1) + 'ms';
      }
    }, 2000);

    const bars = document.querySelectorAll('.m-bar');
    const barsInterval = setInterval(() => {
      bars.forEach(bar => {
        const newHeight = Math.floor(Math.random() * 80) + 10;
        (bar as HTMLElement).style.height = `${newHeight}%`;
      });
    }, 1000);

    const words = [
      document.getElementById('word-1'),
      document.getElementById('word-2'),
      document.getElementById('word-3'),
      document.getElementById('word-4'),
    ].filter(Boolean);

    if (words.length === 0) return;

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    const duration = 2.5;

    tl.to(words[0], {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
    }).to(words[0], {
      opacity: 0,
      y: -20,
      duration: 0.5,
      delay: duration,
      ease: 'power2.in',
    });

    tl.to(words[1], {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      onStart: () => {
        if (!yoloContainerRef.current) return;
        yoloContainerRef.current.innerHTML = '';
        for (let i = 0; i < 3; i++) {
          const box = document.createElement('div');
          box.className =
            'absolute border border-[#F97316] bg-[rgba(249,115,22,0.05)] opacity-0 pointer-events-none z-20';
          const label = document.createElement('div');
          label.className =
            'absolute -top-[18px] -left-[1px] bg-[#F97316] text-white text-[10px] px-1.5 py-0.5 font-mono whitespace-nowrap';
          label.innerText = `obj_${Math.floor(Math.random() * 99)} ${(
            Math.random() * 0.5 +
            0.5
          ).toFixed(2)}`;
          box.appendChild(label);
          yoloContainerRef.current!.appendChild(box);

          gsap.set(box, {
            left: `${40 + Math.random() * 20}%`,
            top: `${30 + Math.random() * 40}%`,
            width: `${100 + Math.random() * 150}px`,
            height: `${50 + Math.random() * 80}px`,
            opacity: 0,
          });

          gsap.to(box, {
            opacity: 1,
            duration: 0.2,
            delay: i * 0.3,
          });
          gsap.to(box, {
            left: `+=${(Math.random() - 0.5) * 100}`,
            top: `+=${(Math.random() - 0.5) * 50}`,
            width: `+=${(Math.random() - 0.5) * 30}`,
            duration: 2,
            ease: 'sine.inOut',
          });
        }
      },
    }).to(words[1], {
      opacity: 0,
      y: -20,
      duration: 0.5,
      delay: duration - 0.3,
      ease: 'power2.in',
    });

    tl.to(words[2], {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      onStart: () => {
        if (!rippleContainerRef.current) return;
        rippleContainerRef.current.innerHTML = '';
        for (let i = 0; i < 3; i++) {
          const ring = document.createElement('div');
          ring.className =
            'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border border-[#0EA5E9] rounded-full opacity-0 pointer-events-none';
          rippleContainerRef.current!.appendChild(ring);
          gsap.fromTo(
            ring,
            { width: 0, height: 0, opacity: 0.8 },
            {
              width: 300 + i * 100,
              height: 300 + i * 100,
              opacity: 0,
              duration: 2,
              delay: i * 0.4,
              ease: 'power1.out',
            }
          );
        }
      },
    }).to(words[2], {
      opacity: 0,
      y: -20,
      duration: 0.5,
      delay: duration,
      ease: 'power2.in',
    });

    tl.to(words[3], {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      onStart: () => {
        if (insightGlowRef.current) {
          gsap.to(insightGlowRef.current, {
            opacity: 1,
            scale: 1.5,
            duration: 1.5,
            ease: 'power2.out',
          });
        }
      },
    }).to(words[3], {
      opacity: 0,
      y: -20,
      duration: 0.5,
      delay: duration - 0.5,
      ease: 'power2.in',
    });

    gsap.utils.toArray('.bento-card').forEach((card, i) => {
      gsap.from(card as HTMLElement, {
        scrollTrigger: {
          trigger: card as HTMLElement,
          start: 'top 85%',
        },
        y: 50,
        opacity: 0,
        rotationX: 10,
        duration: 0.8,
        ease: 'power3.out',
        delay: i * 0.1,
      });
    });

    const tiltCards = document.querySelectorAll('.card-tilt');
    const tiltHandlers: Array<{ card: Element; move: (e: MouseEvent) => void; leave: () => void }> = [];
    
    tiltCards.forEach(card => {
      const moveHandler = (e: MouseEvent) => {
        const rect = (card as HTMLElement).getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;
        gsap.to(card, {
          rotationX: rotateX,
          rotationY: rotateY,
          duration: 0.4,
          ease: 'power2.out',
        });
      };
      
      const leaveHandler = () => {
        gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.5, ease: 'power2.out' });
      };
      
      card.addEventListener('mousemove', moveHandler as EventListener);
      card.addEventListener('mouseleave', leaveHandler);
      
      tiltHandlers.push({ card, move: moveHandler, leave: leaveHandler });
    });

    return () => {
      clearInterval(dataInterval);
      clearInterval(barsInterval);
      tl.kill();
      ScrollTrigger.getAll().forEach(st => st.kill());
      tiltHandlers.forEach(({ card, move, leave }) => {
        card.removeEventListener('mousemove', move as EventListener);
        card.removeEventListener('mouseleave', leave);
      });
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await signIn(username, password);
    if (error) {
      setError(error);
    } else {
      setShowLoginModal(false);
      setTimeout(() => {
        navigate('/');
      }, 100);
    }
    setLoading(false);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f8fafc]">
      <ParticleBackground />

      {/* 顶部导航栏 */}
      <header className="fixed top-0 left-0 right-0 z-50 h-[50px] grid grid-cols-2 items-center bg-[rgba(248,250,252,0.42)] backdrop-blur-[20px] border-b border-white/55">
        <div className="flex items-center justify-start pl-[60px] h-[50px]">
          <div className="w-9 h-9 flex items-center justify-center">
            <img src={iconLogo} width="24" height="24" alt="" className="block" />
          </div>
          <div className="w-9 h-9 flex items-center justify-center">
            <div className="relative w-6 h-6">
              <img
                src={iconConstituencyStar}
                className="absolute left-[15.62px] top-[1.62px] w-[6.758px] h-[6.758px]"
                alt=""
              />
              <img
                src={iconConstituencyVec}
                className="absolute left-[2.5px] top-[2.5px] w-[19px] h-[19px]"
                alt=""
              />
            </div>
          </div>
          <div className="w-9 h-9 flex items-center justify-center">
            <div className="relative w-6 h-6">
              <img
                src={iconHomeBase}
                className="absolute left-1/2 top-[calc(50%+0.45px)] -translate-x-1/2 -translate-y-1/2 w-[18px] h-[18.103px]"
                alt=""
              />
              <img
                src={iconHomeStar1}
                className="absolute left-[13.64px] top-[3.64px] w-[7.724px] h-[7.724px]"
                alt=""
              />
              <img
                src={iconHomeStar2}
                className="absolute right-[0.15px] top-[1.15px] w-[3.707px] h-[3.707px]"
                alt=""
              />
            </div>
          </div>
          <div className="w-9 h-9 flex items-center justify-center">
            <img src={iconPlane} width="24" height="24" alt="" className="block" />
          </div>
          <div className="min-w-[106px] h-11 flex items-center justify-start px-2.5">
            <div className="flex flex-col gap-0">
              <span className="text-xs leading-3 h-3 font-bold tracking-[2px] text-[#0a0a0a] whitespace-nowrap">
                企业中台产品
              </span>
              <span className="text-[8px] leading-3 h-3 text-[#171717] whitespace-nowrap">
                Rethinking Minor Works
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end pr-[60px] h-[50px]">
          <button
            type="button"
            onClick={() => setShowLoginModal(true)}
            className="min-h-[34px] px-[18px] py-1.5 bg-white/72 backdrop-blur-[8px] border-[0.5px] border-[rgba(212,212,212,0.65)] rounded-full text-sm font-medium text-[#0a0a0a] shadow-sm hover:border-[rgba(14,165,233,0.4)] hover:bg-white/88 hover:shadow-[0_2px_10px_rgba(14,165,233,0.1)] transition-all"
          >
            进入系统
          </button>
        </div>
      </header>

      {/* Hero 区域 */}
      <main className="relative min-h-screen flex justify-center items-center pt-0 z-[5]">
        <div
          ref={seqContainerRef}
          className="relative w-[600px] h-[200px] flex justify-center items-center z-[2]"
        >
          <div
            id="word-1"
            className="absolute text-7xl font-bold tracking-wider opacity-0 translate-y-5 text-[#0f172a] bg-gradient-to-r from-[#0f172a] to-[#334155] bg-clip-text text-transparent whitespace-nowrap"
          >
            极致性能
          </div>
          <div
            id="word-2"
            className="absolute text-7xl font-bold tracking-wider opacity-0 translate-y-5 text-[#0f172a] bg-gradient-to-r from-[#0f172a] to-[#334155] bg-clip-text text-transparent whitespace-nowrap"
          >
            实时检测
          </div>
          <div
            id="word-3"
            className="absolute text-7xl font-bold tracking-wider opacity-0 translate-y-5 text-[#0f172a] bg-gradient-to-r from-[#0f172a] to-[#334155] bg-clip-text text-transparent whitespace-nowrap"
          >
            深度语义
          </div>
          <div
            id="word-4"
            className="absolute text-7xl font-bold tracking-wider opacity-0 translate-y-5 text-[#0f172a] bg-gradient-to-r from-[#0f172a] to-[#334155] bg-clip-text text-transparent whitespace-nowrap"
          >
            视觉洞察
          </div>

          <div ref={yoloContainerRef} />
          <div ref={rippleContainerRef} />
          <div
            ref={insightGlowRef}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] opacity-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
              filter: 'blur(20px)',
            }}
          />
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-0 animate-[fadeIn_2s_forwards_8s]">
          <div className="w-5 h-[30px] border border-[#64748b] rounded-xl relative">
            <div className="w-0.5 h-1.5 bg-[#0f172a] absolute top-1 left-1/2 -translate-x-1/2 rounded-sm animate-[scrollWheel_1.5s_infinite]" />
          </div>
          <span className="text-[0.7rem] text-[#64748b] tracking-[0.1em] uppercase">Scroll</span>
        </div>
      </main>

      {/* UI 底部元信息 */}
      <div className="fixed top-0 left-0 w-full h-screen z-10 pointer-events-none p-10 flex flex-col justify-end">
        <footer className="flex justify-between items-end">
          <div className="font-mono text-[0.65rem] text-[#64748b] flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <span className="uppercase tracking-[0.1em] opacity-70">SYS.STAT</span>
              <span className="font-semibold text-[#0f172a]">ONLINE</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="uppercase tracking-[0.1em] opacity-70">NODES_ACT</span>
              <span className="font-semibold text-[#0f172a] nodes-count">10,240</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="uppercase tracking-[0.1em] opacity-70">INF_LATENCY</span>
              <span className="font-semibold text-[#0f172a] latency-value">12ms</span>
            </div>
          </div>
          <div className="font-mono text-[0.7rem] tracking-[0.05em] text-[#0f172a] font-medium px-3 py-1 border border-black/10 rounded bg-white/50 backdrop-blur-sm">
            0.26.14.01
          </div>
        </footer>
      </div>

      {/* 企业中台区域 */}
      <section className="relative py-[120px] bg-white/40 backdrop-blur-[20px] border-t border-white/80 z-20">
        <div className="max-w-[1440px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)]">
          <div className="mb-12 flex flex-col items-start gap-2">
            <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">ALGO.HUB</div>
            <h2 className="text-[2rem] font-semibold tracking-tight">企业中台</h2>
          </div>

          <div className="grid grid-cols-4 gap-5 auto-rows-[304px]">
          {/* 01. 万级点位接入 */}
          <div className="bento-card bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">01. INGEST</div>
                <h3 className="text-[1.125rem] font-semibold">万级点位接入</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  实时视频流统一编排架构。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#F97316]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 7l-7 5 7 5V7z" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              </div>
            </div>
            {/* mock-ui mock-ui--ingest */}
            <div className="absolute bottom-0 left-0 w-full h-[64%] min-h-[162px] z-[1] pointer-events-none px-[24px] pb-[20px] flex items-stretch box-border">
              {/* mock-module mock-module--ingest */}
              <div className="w-full h-full min-h-0 flex-auto flex flex-col">
                {/* mock-module__stage mock-module__stage--ingest (no background gradient) */}
                <div className="flex-auto min-h-0 flex flex-col px-[10px] py-2 box-border">
                  {/* mock-grid mock-grid--scene-feed */}
                  <div className="grid grid-cols-3 gap-[6px] w-full h-full flex-auto min-h-0 grid-rows-[repeat(2,minmax(0,1fr))] content-stretch">
                    {/* mock-vid */}
                    <div className="relative rounded overflow-hidden border-none bg-transparent min-h-0 h-full max-h-none aspect-none">
                      <img src={sceneRoad} alt="公路交通" className="w-full h-full object-cover object-center block" style={{ filter: 'saturate(0.92) contrast(1.05) brightness(0.96)' }} />
                      <span className="absolute left-0 right-0 bottom-0 min-h-[15px] flex items-center justify-center px-1 py-[3px] text-[6.5px] font-semibold leading-[1.2] text-white/[0.96] text-center tracking-[0.06em]" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)', background: 'linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.12))' }}>
                        公路交通
                      </span>
                      <div className="absolute top-1 right-1 w-1 h-1 bg-[#F97316] rounded-full animate-[blink_1s_infinite] z-[2]" />
                    </div>
                    <div className="relative rounded overflow-hidden border-none bg-transparent min-h-0 h-full max-h-none aspect-none">
                      <img src={sceneWaterway} alt="航道水运" className="w-full h-full object-cover object-center block" style={{ filter: 'saturate(0.92) contrast(1.05) brightness(0.96)' }} />
                      <span className="absolute left-0 right-0 bottom-0 min-h-[15px] flex items-center justify-center px-1 py-[3px] text-[6.5px] font-semibold leading-[1.2] text-white/[0.96] text-center tracking-[0.06em]" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)', background: 'linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.12))' }}>
                        航道水运
                      </span>
                      <div className="absolute top-1 right-1 w-1 h-1 bg-[#F97316] rounded-full animate-[blink_1s_infinite] z-[2]" />
                    </div>
                    <div className="relative rounded overflow-hidden border-none bg-transparent min-h-0 h-full max-h-none aspect-none">
                      <img src={sceneHighway} alt="高速交通" className="w-full h-full object-cover object-center block" style={{ filter: 'saturate(0.92) contrast(1.05) brightness(0.96)' }} />
                      <span className="absolute left-0 right-0 bottom-0 min-h-[15px] flex items-center justify-center px-1 py-[3px] text-[6.5px] font-semibold leading-[1.2] text-white/[0.96] text-center tracking-[0.06em]" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)', background: 'linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.12))' }}>
                        高速交通
                      </span>
                      <div className="absolute top-1 right-1 w-1 h-1 bg-[#F97316] rounded-full animate-[blink_1s_infinite] z-[2]" />
                    </div>
                    <div className="relative rounded overflow-hidden border-none bg-transparent min-h-0 h-full max-h-none aspect-none">
                      <img src={sceneDrone} alt="无人机巡检" className="w-full h-full object-cover object-[50%_35%] block" style={{ filter: 'saturate(0.92) contrast(1.05) brightness(0.96)' }} />
                      <span className="absolute left-0 right-0 bottom-0 min-h-[15px] flex items-center justify-center px-1 py-[3px] text-[6.5px] font-semibold leading-[1.2] text-white/[0.96] text-center tracking-[0.06em]" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)', background: 'linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.12))' }}>
                        无人机巡检
                      </span>
                      <div className="absolute top-1 right-1 w-1 h-1 bg-[#F97316] rounded-full animate-[blink_1s_infinite] z-[2]" />
                    </div>
                    <div className="relative rounded overflow-hidden border-none bg-transparent min-h-0 h-full max-h-none aspect-none">
                      <img src={sceneTunnel} alt="隧道监控" className="w-full h-full object-cover object-[50%_55%] block" style={{ filter: 'saturate(0.92) contrast(1.05) brightness(0.96)' }} />
                      <span className="absolute left-0 right-0 bottom-0 min-h-[15px] flex items-center justify-center px-1 py-[3px] text-[6.5px] font-semibold leading-[1.2] text-white/[0.96] text-center tracking-[0.06em]" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)', background: 'linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.12))' }}>
                        隧道监控
                      </span>
                      <div className="absolute top-1 right-1 w-1 h-1 bg-[#F97316] rounded-full animate-[blink_1s_infinite] z-[2]" />
                    </div>
                    <div className="relative rounded overflow-hidden border-none bg-transparent min-h-0 h-full max-h-none aspect-none">
                      <img src={sceneBridge} alt="桥梁监控" className="w-full h-full object-cover object-center block" style={{ filter: 'saturate(0.92) contrast(1.05) brightness(0.96)' }} />
                      <span className="absolute left-0 right-0 bottom-0 min-h-[15px] flex items-center justify-center px-1 py-[3px] text-[6.5px] font-semibold leading-[1.2] text-white/[0.96] text-center tracking-[0.06em]" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.85)', background: 'linear-gradient(to top, rgba(0,0,0,0.78), rgba(0,0,0,0.12))' }}>
                        桥梁监控
                      </span>
                      <div className="absolute top-1 right-1 w-1 h-1 bg-[#F97316] rounded-full animate-[blink_1s_infinite] z-[2]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 02. yolo视觉语义图谱 */}
          <div className="bento-card bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">02. GRAPH</div>
                <h3 className="text-[1.125rem] font-semibold">yolo视觉语义图谱</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  目标、事件与关系自动结构化，沉淀跨场景知识网络。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#0EA5E9]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="6" cy="6" r="2" />
                  <circle cx="18" cy="7" r="2" />
                  <circle cx="12" cy="18" r="2" />
                  <path d="M8 6h8M7 8l4 8M17 9l-4 7" />
                </svg>
              </div>
            </div>
            <SemanticGraphPanel />
          </div>

          {/* 05. 标注训练一体化 */}
          <div className="bento-card col-span-2 bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">05. PIPELINE</div>
                <h3 className="text-[1.125rem] font-semibold">标注训练一体化</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  将多年沉淀的工程能力产品化，助您从数据到可上线模型一站式交付；选用本平台，即在业务中同步落地可复用的算法工程范式与团队能力。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#8B5CF6]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
            </div>
            <PipelinePanel />
          </div>

          {/* 03. 零样本视觉规则编排 */}
          <div className="bento-card col-span-2 bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">03. LOGIC</div>
                <h3 className="text-[1.125rem] font-semibold">零样本视觉规则编排</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  拖拽式配置 + 零样本模板，快速适配新场景判别逻辑。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#8B5CF6]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <path d="M9 3v18M15 3v18" />
                </svg>
              </div>
            </div>
            <ZeroShotLogicPanel />
          </div>

          {/* 04. 推理资源节点管理 */}
          <div className="bento-card bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">04. COMPUTE</div>
                <h3 className="text-[1.125rem] font-semibold">推理资源节点管理</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  算力池调度、动态负载均衡与弹性扩缩容。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#FBBF24]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
                  <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
                  <path d="M6 6h.01M6 18h.01" />
                </svg>
              </div>
            </div>
            <ComputeTopoPanel />
          </div>

          {/* 06. 视觉大模型语义复核 */}
          <div className="bento-card bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">06. AGENT</div>
                <h3 className="text-[1.125rem] font-semibold">视觉大模型语义复核</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  对违停等实景进行大模型语义复核，输出的描述可供业务逻辑判别和审计。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#8B5CF6]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
              </div>
            </div>
            <AgentReviewPanel />
          </div>

          {/* 07. 边缘节点一键分发 */}
          <div className="bento-card col-span-2 bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">07. EDGE</div>
                <h3 className="text-[1.125rem] font-semibold">边缘节点一键分发</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  模型打包、自动部署与远程 OTA，一键发布到边缘设备。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#F97316]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                  <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                  <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
                </svg>
              </div>
            </div>
            <EdgeDeployPanel />
          </div>
        </div>
        </div>
      </section>

      {/* 场景融通区域 */}
      <section className="relative py-[120px] bg-white/40 backdrop-blur-[20px] z-20">
        <div className="max-w-[1440px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)]">
          <div className="mb-12 flex flex-col items-start gap-2">
            <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">BIZ.CONNECT</div>
            <h2 className="text-[2rem] font-semibold tracking-tight">场景融通</h2>
          </div>

          <div className="grid grid-cols-3 gap-6 auto-rows-[280px]">
          {/* 低空巡检 */}
          <div className="bento-card bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all group">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">BIZ.01 / AERIAL</div>
                <h3 className="text-[1.125rem] font-semibold">低空巡检（慧飞巡）</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  无人机巡检数据直连算法中台，任务、告警与工单状态统一编排。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#0EA5E9]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17.657 18.657A8 8 0 0 1 6.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0 1 20 13a7.975 7.975 0 0 1-2.343 5.657z" />
                  <path d="m9.824 14.176-.902-1.353" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-3/5 z-[1] pointer-events-auto p-6 pb-0 flex items-end">
              <div className="w-full h-full relative rounded-[10px] overflow-hidden bg-gradient-to-b from-[rgba(248,250,252,0.9)] to-[rgba(241,245,249,0.95)] border border-[rgba(15,23,42,0.06)]">
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid meet">
                  <path
                    id="aerialRoute"
                    d="M16,88 Q80,24 160,52 T304,28"
                    fill="none"
                    stroke="#0EA5E9"
                    strokeWidth="1.5"
                    strokeDasharray="6 5"
                    className="animate-[bizDash_18s_linear_infinite] group-hover:[animation-duration:12s]"
                  />
                  <circle cx="80" cy="40" r="3" fill="#F97316" opacity="0.85" className="animate-[bizPulse_2s_ease-in-out_infinite]" />
                  <circle cx="160" cy="52" r="3" fill="#F97316" opacity="0.85" className="animate-[bizPulse_2s_ease-in-out_infinite] [animation-delay:0.4s]" />
                  <circle cx="240" cy="36" r="3" fill="#F97316" opacity="0.85" className="animate-[bizPulse_2s_ease-in-out_infinite] [animation-delay:0.8s]" />
                  <circle r="4" fill="#0EA5E9" className="group-hover:[filter:drop-shadow(0_0_6px_rgba(14,165,233,0.65))]">
                    <animateMotion dur="18s" repeatCount="indefinite" rotate="auto">
                      <mpath href="#aerialRoute" />
                    </animateMotion>
                  </circle>
                </svg>
              </div>
            </div>
          </div>

          {/* 路网视频监控 */}
          <div className="bento-card bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all group">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">BIZ.02 / ROADNET</div>
                <h3 className="text-[1.125rem] font-semibold">路网视频监控</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  对接道路既有监控体系，构建跨路段实时检测、追踪与联动处置能力。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#F97316]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M23 7l-7 5 7 5V7z" />
                  <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-3/5 z-[1] pointer-events-auto p-6 pb-0 flex items-end">
              <div className="w-full h-full relative rounded-[10px] overflow-hidden bg-gradient-to-b from-[rgba(248,250,252,0.9)] to-[rgba(241,245,249,0.95)] border border-[rgba(15,23,42,0.06)]">
                <div className="absolute left-[8%] right-[8%] bottom-[18%] h-11 bg-[rgba(51,65,85,0.12)] rounded-md border border-[rgba(15,23,42,0.08)]">
                  <div className="absolute left-[10%] right-[10%] top-1/2 h-0 border-t-2 border-dashed border-[rgba(15,23,42,0.2)]" />
                </div>
                <div className="absolute bottom-[calc(18%+38px)] left-[18%] w-2.5 h-2.5 rounded-full border-2 border-[#F97316] bg-[rgba(249,115,22,0.15)] shadow-[0_0_0_3px_rgba(249,115,22,0.12)] animate-[bizCam_2.4s_ease-in-out_infinite]" />
                <div className="absolute bottom-[calc(18%+38px)] left-[46%] w-2.5 h-2.5 rounded-full border-2 border-[#F97316] bg-[rgba(249,115,22,0.15)] shadow-[0_0_0_3px_rgba(249,115,22,0.12)] animate-[bizCam_2.4s_ease-in-out_infinite] [animation-delay:0.3s]" />
                <div className="absolute bottom-[calc(18%+38px)] left-[74%] w-2.5 h-2.5 rounded-full border-2 border-[#F97316] bg-[rgba(249,115,22,0.15)] shadow-[0_0_0_3px_rgba(249,115,22,0.12)] animate-[bizCam_2.4s_ease-in-out_infinite] [animation-delay:0.6s]" />
                <div className="absolute bottom-[calc(18%+14px)] left-[12%] w-[22px] h-2.5 bg-[#0EA5E9] rounded-sm animate-[bizCar_2.8s_ease-in-out_infinite_alternate] group-hover:[animation-duration:1.2s]" />
              </div>
            </div>
          </div>

          {/* 航道船舶监控 */}
          <div className="bento-card bg-white/60 border border-[rgba(15,23,42,0.1)] rounded-2xl pt-[22px] px-6 pb-6 relative overflow-hidden backdrop-blur-[10px] flex flex-col hover:border-[rgba(15,23,42,0.25)] transition-all group">
            <div className="flex justify-between items-start mb-auto z-[2]">
              <div>
                <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">BIZ.03 / WATERWAY</div>
                <h3 className="text-[1.125rem] font-semibold">航道船舶监控</h3>
                <p className="text-[0.875rem] text-[#64748b] mt-2 leading-[1.5]">
                  融合航道视频与船舶目标识别，支持航运秩序、异常行为与风险预警。
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg flex justify-center items-center bg-[rgba(0,0,0,0.05)] flex-shrink-0 text-[#8B5CF6]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 20h20l-3-12H5L2 20z" />
                  <path d="M6 8L12 2l6 6" />
                </svg>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-3/5 z-[1] pointer-events-auto p-6 pb-0 flex items-end">
              <div className="w-full h-full relative rounded-[10px] overflow-hidden bg-gradient-to-b from-[rgba(248,250,252,0.9)] to-[rgba(241,245,249,0.95)] border border-[rgba(15,23,42,0.06)]">
                <div 
                  className="absolute left-0 right-0 bottom-0 h-[42%] animate-[bizWave_3.5s_ease-in-out_infinite] group-hover:[animation-duration:2.5s]"
                  style={{
                    background: 'repeating-linear-gradient(90deg, rgba(14, 165, 233, 0.12) 0 12px, rgba(14, 165, 233, 0.04) 12px 24px)'
                  }}
                />
                <div className="absolute left-[42%] bottom-[38%] w-9 h-3.5 bg-[rgba(51,65,85,0.85)] rounded-[2px_8px_4px_4px] origin-[center_bottom] animate-[bizRock_3s_ease-in-out_infinite]">
                  <div className="absolute left-2.5 -top-2.5 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[10px] border-b-[rgba(51,65,85,0.65)]" />
                </div>
                <div className="absolute left-[38%] bottom-[34%] w-11 h-7 border border-[#F97316] rounded bg-[rgba(249,115,22,0.06)] animate-[bizBox_2s_ease-in-out_infinite]">
                  <span className="absolute -top-4 -left-0.5 text-[7px] font-mono px-1 py-0.5 bg-[#F97316] text-white rounded-sm whitespace-nowrap">
                    VESSEL 0.92
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* 性能基线区域 */}
      <section className="relative py-[120px] bg-white/40 backdrop-blur-[20px] z-20">
        <div className="max-w-[1440px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)]">
          <div className="mb-12 flex flex-col items-start gap-2">
            <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">SPEC.BASELINE</div>
            <h2 className="text-[2rem] font-semibold tracking-tight">性能基线</h2>
          </div>

          <table className="w-full border-collapse mt-5 bg-white/55 border border-[rgba(15,23,42,0.1)] rounded-2xl overflow-hidden">
          <thead>
            <tr>
              <th className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-left text-[0.78rem] tracking-wider text-[#64748b] font-semibold bg-white/68">
                指标维度 (Metric)
              </th>
              <th className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-left text-[0.78rem] tracking-wider text-[#64748b] font-semibold bg-white/68">
                参数阈值 (Threshold)
              </th>
              <th className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-left text-[0.78rem] tracking-wider text-[#64748b] font-semibold bg-white/68">
                协议/标准 (Standard)
              </th>
              <th className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-left text-[0.78rem] tracking-wider text-[#64748b] font-semibold bg-white/68">
                环境要求 (Env)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                模型处理延迟 (Latency)
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                <span className="text-[#0EA5E9] font-semibold">12ms - 25ms</span>
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                TensorRT / ONNX Runtime
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                NVIDIA T4 / A10+
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                单节点并发 (Streams)
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                <span className="text-[#0EA5E9] font-semibold">Up to 128 (1080p, 15fps)</span>
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                RTSP, RTMP, HLS, WebRTC
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                32-Core CPU, 64GB RAM
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                多目标追踪准度 (MOTA)
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                <span className="text-[#0EA5E9] font-semibold">&gt; 94.5%</span>
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                ByteTrack / DeepSORT 融合
              </td>
              <td className="px-4 py-3.5 border-b border-[rgba(15,23,42,0.08)] text-[0.86rem]">
                标准监控视角
              </td>
            </tr>
            <tr>
              <td className="px-4 py-3.5 text-[0.86rem]">语义图谱生成速率</td>
              <td className="px-4 py-3.5 text-[0.86rem]">
                <span className="text-[#0EA5E9] font-semibold">60 图/秒</span>
              </td>
              <td className="px-4 py-3.5 text-[0.86rem]">Neo4j 兼容格式</td>
              <td className="px-4 py-3.5 text-[0.86rem]">SSD 存储依赖</td>
            </tr>
          </tbody>
        </table>

        <footer className="mt-6 flex justify-between items-center border-t border-[rgba(15,23,42,0.08)] pt-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0f172a]">
            <span className="w-3 h-3 rounded-full bg-gradient-to-br from-[#0EA5E9] to-[#8B5CF6]" />
            <span>由huggingface提供评测benchmark</span>
          </div>
          <div className="text-[10px] tracking-[0.12em] text-[#64748b]">rethinking minor works.</div>
        </footer>
        </div>
      </section>

      {/* 客户群体轮播 */}
      <section className="relative z-20 w-full bg-white border-t border-[rgba(15,23,42,0.06)] pb-18 overflow-hidden">
        <div className="max-w-[1440px] mx-auto py-22 px-[clamp(1.25rem,4vw,2.5rem)]">
          <div className="mb-12 flex flex-col items-start gap-2">
            <div className="text-[9px] tracking-[0.2em] uppercase text-[#64748b]">ECO.PARTNER</div>
            <h2 className="text-[2rem] font-semibold tracking-tight">客户群体</h2>
          </div>
        </div>
        <div className="w-full py-2 pb-7 min-h-[72px] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="flex items-center w-max min-h-[52px] animate-[marquee_42s_linear_infinite] hover:[animation-play-state:paused]">
            <div className="flex items-center gap-[140px] px-20 shrink-0">
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">江苏电信</span>
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">江苏移动</span>
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">安徽联通</span>
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">公路路网</span>
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">南京交控</span>
            </div>
            <div className="flex items-center gap-[140px] px-20 shrink-0">
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">江苏电信</span>
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">江苏移动</span>
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">安徽联通</span>
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">公路路网</span>
              <span className="text-[1.05rem] font-medium text-[#64748b] whitespace-nowrap">南京交控</span>
            </div>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="relative z-20 bg-white border-t border-[rgba(15,23,42,0.08)] py-14">
        <div className="max-w-[1440px] mx-auto px-[clamp(1.25rem,4vw,2.5rem)]">
          <div className="grid grid-cols-4 gap-10 items-start mb-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <img src={iconLogo} width="24" height="24" alt="" />
                <span className="text-lg font-bold text-[#0f172a] tracking-tight">企业智能体 · 管理后台</span>
              </div>
              <p className="text-sm text-[#64748b] leading-[1.65] max-w-[320px]">
                连接物理世界，重塑视觉智能。我们致力于提供全球领先的视觉 AI 基础设施与全栈管理方案。
              </p>
            </div>
            
            <nav>
              <h3 className="text-[0.9375rem] font-semibold text-[#0f172a] mb-[18px]">产品中心</h3>
              <ul className="flex flex-col gap-3">
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    YOLO 检测云
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    LLVM 多模态
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    边缘节点管理
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    标注平台
                  </a>
                </li>
              </ul>
            </nav>
            
            <nav>
              <h3 className="text-[0.9375rem] font-semibold text-[#0f172a] mb-[18px]">资源文档</h3>
              <ul className="flex flex-col gap-3">
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    API 文档
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    SDK 下载
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    最佳实践
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    白皮书
                  </a>
                </li>
              </ul>
            </nav>
            
            <nav>
              <h3 className="text-[0.9375rem] font-semibold text-[#0f172a] mb-[18px]">关于公司</h3>
              <ul className="flex flex-col gap-3">
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    新闻中心
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    加入我们
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    服务条款
                  </a>
                </li>
                <li>
                  <a href="#" className="text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
                    隐私政策
                  </a>
                </li>
              </ul>
            </nav>
          </div>
          
          <div className="pt-6 border-t border-[rgba(15,23,42,0.08)] text-xs text-[#64748b]">
            © 2026 江苏正方交通科技有限公司
          </div>
        </div>
      </footer>

      {/* 登录模态框 */}
      {showLoginModal && (
        <div
          className="fixed inset-0 z-[100] flex justify-center items-center bg-[rgba(248,250,252,0.4)] backdrop-blur-[8px] animate-[fadeIn_0.5s_cubic-bezier(0.16,1,0.3,1)]"
          onClick={() => setShowLoginModal(false)}
        >
          <div
            className="bg-white/70 backdrop-blur-[24px] border border-white rounded-3xl p-12 w-full max-w-[420px] shadow-[0_24px_64px_rgba(0,0,0,0.08),inset_0_0_0_1px_rgba(255,255,255,0.5)] animate-[modalSlideIn_0.5s_cubic-bezier(0.16,1,0.3,1)]"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              className="absolute top-6 right-6 text-2xl text-[#64748b] hover:text-[#0f172a] transition-colors"
            >
              ×
            </button>
            <h2 className="text-2xl font-bold mb-2">验证身份</h2>
            <p className="text-[0.85rem] text-[#64748b] mb-8">企业智能体 · 管理后台</p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="系统账号 / 工号"
                  required
                  className="w-full px-5 py-4 bg-white/80 border border-black/8 rounded-xl text-[0.95rem] outline-none shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] focus:border-[#0EA5E9] focus:bg-white focus:shadow-[0_0_0_4px_rgba(14,165,233,0.1),inset_0_2px_4px_rgba(0,0,0,0.01)] transition-all"
                />
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="访问密钥"
                  required
                  autoComplete="off"
                  className="w-full px-5 py-4 bg-white/80 border border-black/8 rounded-xl text-[0.95rem] outline-none shadow-[inset_0_2px_4px_rgba(0,0,0,0.01)] focus:border-[#0EA5E9] focus:bg-white focus:shadow-[0_0_0_4px_rgba(14,165,233,0.1),inset_0_2px_4px_rgba(0,0,0,0.01)] transition-all"
                />
              </div>

              {error && (
                <div className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-4 bg-[#0f172a] text-white rounded-xl text-base font-semibold hover:bg-[#8B5CF6] hover:shadow-[0_8px_24px_rgba(139,92,246,0.3)] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                建立安全连接
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          to { opacity: 1; }
        }
        @keyframes scrollWheel {
          0% { transform: translate(-50%, 0); opacity: 1; }
          100% { transform: translate(-50%, 10px); opacity: 0; }
        }
        @keyframes modalSlideIn {
          from { transform: translateY(20px) scale(0.95); }
          to { transform: translateY(0) scale(1); }
        }
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes pulseFlow {
          0% { left: -100%; }
          100% { left: 100%; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes bizDash {
          to { stroke-dashoffset: -200; }
        }
        @keyframes bizPulse {
          0%, 100% { opacity: 0.45; transform: scale(0.9); }
          50% { opacity: 1; transform: scale(1); }
        }
        @keyframes bizCam {
          0%, 100% { box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.12); }
          50% { box-shadow: 0 0 0 6px rgba(249, 115, 22, 0.2); }
        }
        @keyframes bizCar {
          0% { left: 12%; }
          100% { left: 68%; }
        }
        @keyframes bizWave {
          0%, 100% { transform: translateY(0); opacity: 0.85; }
          50% { transform: translateY(-4px); opacity: 1; }
        }
        @keyframes bizRock {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(2deg); }
        }
        @keyframes bizBox {
          0%, 100% { opacity: 0.65; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
