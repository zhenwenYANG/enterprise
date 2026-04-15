import { useState, Fragment } from 'react';

const steps = [
  { id: 'ingest', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="2" y="7" width="20" height="15" rx="2"/><path d="M17 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v2"/></svg>, label: '监控接入', sub: '点位与码流', tier: '视频接入', detail: 'GB/T、RTSP 等多协议接入与在线质检。' },
  { id: 'pull', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 3v12M8 11l4 4 4-4M5 21h14"/></svg>, label: '拉流', sub: '分发与缓冲', tier: '拉流调度', detail: '负载均衡、鉴权与录制索引。' },
  { id: 'decode', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>, label: '解码', sub: '帧同步', tier: '解码对齐', detail: '帧时间戳与多路同步。' },
  { id: 'inference', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 2a7 7 0 0 1 7 10l-7 10-7-10A7 7 0 0 1 12 2z"/><circle cx="12" cy="10" r="2.5"/></svg>, label: '零样本推理', sub: 'Prompt→事件', tier: '零样本推理', detail: '多模态 / 开放词汇推理：Prompt 即规则，输出候选事件与置信。', highlight: true },
  { id: 'event', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>, label: '事件', sub: '结构化', tier: '规则事件', detail: '与业务规则引擎对齐，生成可审计事件。' },
  { id: 'push', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 21V9M8 13l4 4 4-4M5 3h14"/></svg>, label: '推流', sub: '输出', tier: '推流呈现', detail: '告警画面、叠加与第三方对接。' },
];

export function ZeroShotLogicPanel() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [hoveredMemory, setHoveredMemory] = useState(false);
  const [pinnedMemory, setPinnedMemory] = useState(false);
  
  const displayId = pinnedId || hoveredId || (pinnedMemory || hoveredMemory ? 'memory' : null);
  
  let tierText = '零样本编排';
  let detailText = '点击步骤卡片或全局记忆，查看链路职责与零样本作用点。';
  
  if (displayId === 'memory') {
    tierText = '全局记忆';
    detailText = pinnedMemory 
      ? '跨帧状态窗：如「拥堵」需连续 30 分钟满足条件才触发，与零样本输出一起参与规则。（已固定）'
      : '跨帧状态窗：如「拥堵」需连续 30 分钟满足条件才触发，与零样本输出一起参与规则。';
  } else if (displayId) {
    const step = steps.find(s => s.id === displayId);
    if (step) {
      tierText = step.tier;
      detailText = pinnedId === displayId ? step.detail + '（已固定）' : step.detail;
    }
  }

  return (
    <div className="absolute bottom-0 left-0 w-full h-[64%] min-h-[162px] z-[1] pointer-events-auto px-[24px] pb-[20px] flex items-end box-border">
      {/* mock-module */}
      <div className="w-full h-full min-h-0 flex-auto flex flex-col">
        {/* mock-module__stage */}
        <div className="flex-auto min-h-[72px] relative flex items-stretch justify-center px-[10px] pt-2 pb-[6px] box-border" style={{ background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.65) 0%, rgba(255, 255, 255, 0.9) 100%)' }}>
          <div className="flex-1 flex flex-col gap-3 w-full">
          <div className="flex items-center gap-2 px-3 py-2 bg-[rgba(139,92,246,0.12)] border border-[rgba(139,92,246,0.25)] rounded-full">
            <span className="text-[6.5px] font-bold tracking-[0.04em] text-[#8B5CF6]">零样本 · 文本/视觉 Prompt</span>
            <span className="text-[6.5px] text-[#64748b] flex-1">无需为新类别单独训练：用 Prompt 定义「可见而未标注」的判别语义，与推理链和记忆联动。</span>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-[5px]">
            {steps.map((step, idx) => (
              <Fragment key={step.id}>
                <div
                  className={`flex flex-col items-center gap-[3px] px-[7px] py-[6px] min-w-[52px] max-w-[76px] rounded-lg bg-white border border-[rgba(15,23,42,0.1)] shadow-[0_1px_2px_rgba(15,23,42,0.04)] text-[7px] font-bold text-[#0f172a] text-center leading-tight cursor-pointer transition-all hover:shadow-[0_4px_12px_rgba(15,23,42,0.08)] hover:-translate-y-px ${step.highlight ? 'text-[#8B5CF6]' : ''}`}
                  onMouseEnter={() => !pinnedId && setHoveredId(step.id)}
                  onMouseLeave={() => !pinnedId && setHoveredId(null)}
                  onClick={() => setPinnedId(pinnedId === step.id ? null : step.id)}
                >
                  <div className={`w-4 h-4 flex-shrink-0 ${step.highlight ? 'text-[#8B5CF6]' : 'text-[#0EA5E9]'}`}>
                    {step.icon}
                  </div>
                  {step.label}
                  <span className="text-[5.5px] font-medium text-[#64748b]">{step.sub}</span>
                </div>
                {idx < steps.length - 1 && <span className="text-[#64748b] self-center text-[10px]">→</span>}
              </Fragment>
            ))}
          </div>
          
          <div
            className="px-3 py-2 bg-[rgba(14,165,233,0.08)] border border-[rgba(14,165,233,0.2)] rounded-lg text-[6.5px] text-[#0f172a] leading-[1.4] cursor-pointer hover:bg-[rgba(14,165,233,0.12)] transition-colors"
            onMouseEnter={() => !pinnedMemory && setHoveredMemory(true)}
            onMouseLeave={() => !pinnedMemory && setHoveredMemory(false)}
            onClick={() => setPinnedMemory(!pinnedMemory)}
          >
            <strong className="font-semibold">全局记忆 · 长窗口状态</strong>
            <br />
            与 Prompt 推理并行，维护占有率、车速等时序，用于长周期规则（示例：拥堵≥30min）。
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
