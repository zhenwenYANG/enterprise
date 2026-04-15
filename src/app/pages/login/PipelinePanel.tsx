import { useState } from 'react';
import sceneYolo from '@/assets/images/scenes/scene_pipeline_yolo.jpg';

export function PipelinePanel() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [pinnedItem, setPinnedItem] = useState<string | null>(null);
  
  const displayItem = pinnedItem || hoveredItem;
  
  const hudInfo: Record<string, { tier: string; detail: string }> = {
    'yolo1': { tier: '标注 · 行人框', detail: '人工/半自动校验后的高置信框进入训练集与难例池。' },
    'yolo2': { tier: '标注 · 机动车框', detail: '类别与框坐标导出为 COCO/YOLO 格式，供训练管线消费。' },
  };
  
  const currentInfo = displayItem && hudInfo[displayItem];
  const tierText = currentInfo?.tier || '标注 → 训练';
  const detailText = currentInfo
    ? pinnedItem === displayItem
      ? currentInfo.detail + '（已固定）'
      : currentInfo.detail
    : '左：实景框选；右：训练曲线与指标；中间表示样本回流。';

  return (
    <div className="absolute bottom-0 left-0 w-full h-[64%] min-h-[162px] z-[1] pointer-events-auto px-[24px] pb-[20px] flex items-end box-border">
      {/* mock-module */}
      <div className="w-full h-full min-h-0 flex-auto flex flex-col">
        {/* mock-module__stage */}
        <div className="flex-auto min-h-[72px] relative flex items-stretch justify-center px-[10px] pt-2 pb-[6px] box-border" style={{ background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.65) 0%, rgba(255, 255, 255, 0.9) 100%)' }}>
          <div className="flex-1 flex gap-2 w-full">
          <div className="flex-1 flex flex-col">
            <div className="text-[6.5px] font-semibold tracking-[0.06em] text-[#64748b] mb-1 px-1">① 实景 · 标注与质检</div>
            <div className="flex-1 relative rounded-lg overflow-hidden bg-[#e5e7eb]">
              <img src={sceneYolo} alt="标注实景" className="absolute inset-0 w-full h-full object-cover object-center z-0 pointer-events-none" />
              <div
                className="absolute top-[20%] left-[20%] w-[30%] h-[50%] border border-[#0EA5E9] bg-white/10 cursor-pointer"
                onMouseEnter={() => !pinnedItem && setHoveredItem('yolo1')}
                onMouseLeave={() => !pinnedItem && setHoveredItem(null)}
                onClick={() => setPinnedItem(pinnedItem === 'yolo1' ? null : 'yolo1')}
              >
                <span className="absolute -top-[14px] -left-[1px] bg-[#0EA5E9] text-white text-[8px] font-mono px-1 py-0.5 whitespace-nowrap">
                  行人 0.98
                </span>
              </div>
              <div
                className="absolute top-[40%] left-[60%] w-[25%] h-[40%] border border-[#8B5CF6] bg-white/10 cursor-pointer"
                onMouseEnter={() => !pinnedItem && setHoveredItem('yolo2')}
                onMouseLeave={() => !pinnedItem && setHoveredItem(null)}
                onClick={() => setPinnedItem(pinnedItem === 'yolo2' ? null : 'yolo2')}
              >
                <span className="absolute -top-[14px] -left-[1px] bg-[#8B5CF6] text-white text-[8px] font-mono px-1 py-0.5 whitespace-nowrap">
                  机动车 0.85
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col items-center justify-center gap-1 px-2">
            <svg className="w-8 h-5" viewBox="0 0 32 20">
              <path d="M2 10h20M22 10l-6-5M22 10l-6 5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[5.5px] text-[#64748b] text-center leading-tight">难例与<br/>标签回流</span>
          </div>
          
          <div className="flex-1 flex flex-col">
            <div className="text-[6.5px] font-semibold tracking-[0.06em] text-[#64748b] mb-1 px-1">② 训练 · 收敛与评测</div>
            <div className="flex-1 bg-white rounded-lg border border-[rgba(15,23,42,0.1)] p-2 flex flex-col">
              <div className="flex justify-between text-[7px] mb-1 px-1">
                <span className="font-medium">任务 Det-YOLO</span>
                <span className="text-[#10b981] font-semibold">mAP +0.4</span>
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-[6px] font-medium text-[#64748b]">Metrics</span>
                  <span className="text-[5px] text-[#94a3b8]">Model accuracy on validation set</span>
                </div>
                <div className="flex-1 bg-[#f8fafc] rounded relative">
                  <svg className="w-full h-full" viewBox="0 0 200 56" preserveAspectRatio="xMidYMid meet">
                    <g stroke="#e2e8f0" strokeWidth="0.4">
                      <line x1="12" y1="14" x2="188" y2="14"/>
                      <line x1="12" y1="23" x2="188" y2="23"/>
                      <line x1="12" y1="32" x2="188" y2="32"/>
                      <line x1="12" y1="41" x2="188" y2="41"/>
                      <line x1="12" y1="50" x2="188" y2="50"/>
                    </g>
                    <path fill="none" stroke="#dc2626" strokeWidth="1.15" strokeLinecap="round" d="M12,48.2 L20.95,22.1 L38.88,19.4 L71.73,18.05 L125.42,17.375 L188,17.15"/>
                    <path fill="none" stroke="#f97371" strokeWidth="1.05" strokeLinecap="round" d="M12,48.65 L20.95,23 L38.88,20.3 L71.73,18.95 L125.42,18.275 L188,18.05"/>
                    <path fill="none" stroke="#0f172a" strokeWidth="1.05" strokeLinecap="round" d="M12,49.1 L20.95,26.15 L38.88,23 L71.73,21.65 L125.42,20.75 L188,20.3"/>
                  </svg>
                </div>
                <div className="text-[5px] text-[#94a3b8] font-mono px-1">验证集多指标：前期陡升、后期震荡趋稳；达标后发布回推理集群。</div>
              </div>
            </div>
          </div>
        </div>
        </div>
        {/* mock-module__hud */}
        <div className="flex-shrink-0 min-h-[28px] px-2 py-[6px] flex gap-2 text-[7px] leading-[1.35] text-[#64748b] bg-[rgba(248,250,252,0.6)] border-t border-[rgba(15,23,42,0.06)]">
          <span className="font-mono text-[6.5px] font-semibold tracking-[0.04em] text-[#8B5CF6]">{tierText}</span>
          <span className="text-[7px] text-[#0f172a] opacity-88">{detailText}</span>
        </div>
      </div>
    </div>
  );
}
