import { useEffect, useRef, useState } from 'react';
import sceneParking from '@/assets/images/scenes/scene_agent_parking.jpg';

export function AgentReviewPanel() {
  const [displayText, setDisplayText] = useState('');
  const fullText = '画面为城市路侧泊位区域，可见一机动车停放在禁停标线或人行道边缘一侧，车身与泊位线关系不符合允许停放规则，存在违规停车视觉特征。建议关联泊位与罚单规则库，输出复核结论、置信度与取证关键帧，并推送执勤与业务系统。';
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!wrapperRef.current) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    
    observer.observe(wrapperRef.current);
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    
    let idx = 0;
    let timeout: ReturnType<typeof setTimeout>;
    
    const type = () => {
      if (idx < fullText.length) {
        setDisplayText(fullText.slice(0, idx + 1));
        idx++;
        timeout = setTimeout(type, 38);
      } else {
        timeout = setTimeout(() => {
          idx = 0;
          setDisplayText('');
          type();
        }, 2600);
      }
    };
    
    type();
    
    return () => clearTimeout(timeout);
  }, [isVisible, fullText]);

  return (
    <div ref={wrapperRef} className="absolute bottom-0 left-0 w-full h-[64%] min-h-[162px] z-[1] pointer-events-auto px-[24px] pb-[20px] flex items-end box-border">
      {/* mock-module */}
      <div className="w-full h-full min-h-0 flex-auto flex flex-col">
        {/* mock-module__stage */}
        <div className="flex-auto min-h-[72px] relative flex items-stretch justify-center px-[10px] pt-2 pb-[6px] box-border" style={{ background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.65) 0%, rgba(255, 255, 255, 0.9) 100%)' }}>
          <div className="flex-1 relative rounded-lg overflow-hidden bg-[#e2e8f0]">
          <img src={sceneParking} alt="违停实景" className="w-full h-full object-cover object-center block" />
          <div className="absolute left-0 right-0 bottom-0 bg-gradient-to-t from-[rgba(0,0,0,0.92)] via-[rgba(0,0,0,0.75)] to-transparent px-3 py-2 flex flex-col gap-1">
            <span className="text-[6px] font-medium tracking-[0.04em] text-white/75 uppercase">复核输出 · token 流（对上图逐字生成）</span>
            <p className="text-[7px] leading-[1.4] text-white/95 min-h-[40px]">
              {displayText}
              <span className="inline-block w-[1px] h-[10px] bg-white/90 ml-0.5 animate-pulse">▍</span>
            </p>
          </div>
        </div>
        </div>
        {/* mock-module__hud */}
        <div className="flex-shrink-0 min-h-[28px] px-2 py-[6px] flex gap-2 text-[7px] leading-[1.35] text-[#64748b] bg-[rgba(248,250,252,0.6)] border-t border-[rgba(15,23,42,0.06)]">
          <span className="font-mono text-[6.5px] font-semibold tracking-[0.04em] text-[#8B5CF6]">语义复核</span>
          <span className="text-[7px] text-[#0f172a] opacity-88">流式语义复核演示</span>
        </div>
      </div>
    </div>
  );
}
