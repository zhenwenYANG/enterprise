import { useState } from 'react';

const services = [
  { id: 'pull', cx: 48, cy: 52, label: '拉流', sub: 'svc-pull · 01', tier: '拉流服务', detail: '接入、转码与分发，向上层推理与存储供流。' },
  { id: 'inference', cx: 140, cy: 52, label: '推理', sub: 'svc-inf · 02', tier: '推理服务', detail: '在线检测、批处理与 GPU 池。' },
  { id: 'train', cx: 232, cy: 52, label: '训练', sub: 'svc-train · 03', tier: '训练服务', detail: '分布式训练与模型版本产出。' },
  { id: 'push', cx: 48, cy: 96, label: '推流', sub: 'svc-push · 04', tier: '推流服务', detail: '结果与告警画面输出。' },
  { id: 'storage', cx: 140, cy: 96, label: '存储', sub: 'svc-obj · 05', tier: '存储服务', detail: '录像、特征与制品对象存储。' },
  { id: 'edge', cx: 232, cy: 96, label: '边缘', sub: 'svc-edge · 06', tier: '边缘纳管', detail: '端侧点位与 OTA 状态汇总。' },
];

export function ComputeTopoPanel() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  
  const displayId = pinnedId || hoveredId;
  const currentService = services.find(s => s.id === displayId);
  
  const tierText = currentService?.tier || '资源拓扑';
  const detailText = currentService
    ? pinnedId === displayId
      ? currentService.detail + '（已固定）'
      : currentService.detail
    : '类网络拓扑：正交折线 + 汇接点；点击节点查看职责（演示）。';

  return (
    <div className="absolute bottom-0 left-0 w-full h-[64%] min-h-[162px] z-[1] pointer-events-auto px-[24px] pb-[20px] flex items-end box-border">
      {/* mock-module */}
      <div className="w-full h-full min-h-0 flex-auto flex flex-col">
        {/* mock-module__stage */}
        <div className="flex-auto min-h-[72px] relative flex items-stretch justify-center px-[10px] pt-2 pb-[6px] box-border" style={{ background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.65) 0%, rgba(255, 255, 255, 0.9) 100%)' }}>
          <div className="flex-1 bg-white rounded-lg border border-[rgba(15,23,42,0.06)] p-1">
          <svg className="w-full h-auto max-h-[132px] block" viewBox="0 0 280 124" xmlns="http://www.w3.org/2000/svg">
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M140 27 C140 29.5 140 31.5 140 34"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M48 34 Q140 36.8 232 34"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M48 34 C48 34 48 37.5 48 41"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M140 34 C140 44 140 54 140 63"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M232 34 C232 34 232 37.5 232 41"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M140 63 C140 68 140 73 140 78"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M48 78 Q140 80.6 232 78"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M48 78 C48 78 48 81.5 48 85"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M140 78 C140 81 140 83 140 85"/>
            <path className="fill-none stroke-[#93c5fd] stroke-[1] stroke-round" d="M232 78 C232 78 232 81.5 232 85"/>
            
            {[{cx:140,cy:34,r:2.5}, {cx:48,cy:34,r:2}, {cx:232,cy:34,r:2}, {cx:140,cy:78,r:2.5}, {cx:48,cy:78,r:2}, {cx:232,cy:78,r:2}].map((j,i) => (
              <circle key={i} cx={j.cx} cy={j.cy} r={j.r} fill="#3b82f6" />
            ))}
            
            <rect x="104" y="5" width="72" height="22" rx="5" fill="white" stroke="#3b82f6" strokeWidth="1"/>
            <text x="140" y="16" textAnchor="middle" dominantBaseline="central" className="text-[6.5px] font-semibold fill-[#0f172a]" style={{ fontFamily: 'Inter, sans-serif' }}>算法中台</text>
            
            {services.map(service => (
              <g
                key={service.id}
                className="cursor-pointer"
                onMouseEnter={() => !pinnedId && setHoveredId(service.id)}
                onMouseLeave={() => !pinnedId && setHoveredId(null)}
                onClick={() => setPinnedId(pinnedId === service.id ? null : service.id)}
              >
                <circle
                  cx={service.cx}
                  cy={service.cy}
                  r="10"
                  fill="white"
                  stroke="#93c5fd"
                  strokeWidth="1"
                  className={`transition-all ${hoveredId === service.id || pinnedId === service.id ? 'stroke-[#3b82f6] [filter:drop-shadow(0_1px_3px_rgba(59,130,246,0.25))]' : ''}`}
                />
                <text
                  x={service.cx}
                  y={service.cy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="text-[6.5px] font-semibold fill-[#0f172a] pointer-events-none"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  {service.label}
                </text>
                <text
                  x={service.cx}
                  y={service.cy + 17}
                  textAnchor="middle"
                  className="text-[5px] font-medium fill-[#64748b] pointer-events-none"
                  style={{ fontFamily: 'ui-monospace, monospace' }}
                >
                  {service.sub}
                </text>
              </g>
            ))}
          </svg>
        </div>
        </div>
        {/* mock-module__hud */}
        <div className="flex-shrink-0 min-h-[28px] px-2 py-[6px] flex gap-2 text-[7px] leading-[1.35] text-[#64748b] bg-[rgba(248,250,252,0.6)] border-t border-[rgba(15,23,42,0.06)]">
          <span className="font-mono text-[6.5px] font-semibold tracking-[0.04em] text-[#FBBF24]">{tierText}</span>
          <span className="text-[7px] text-[#0f172a] opacity-88">{detailText}</span>
        </div>
      </div>
    </div>
  );
}
