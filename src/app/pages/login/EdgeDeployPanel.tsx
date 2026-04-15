import { useState } from 'react';

interface EdgeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  tier: string;
  detail: string;
}

const nodes: EdgeNode[] = [
  { id: 'cloud', label: '云端', x: 140, y: 15, tier: '云端控制层', detail: '云端总控：策略下发、模型仓库与 OTA。' },
  { id: 'region1', label: '区域网关 1', x: 48, y: 42, tier: '区域网关', detail: '区域 1 网关：负责区内边缘节点调度与远程诊断。' },
  { id: 'region2', label: '区域网关 2', x: 140, y: 42, tier: '区域网关', detail: '区域 2 网关：负责区内边缘节点调度与远程诊断。' },
  { id: 'region3', label: '区域网关 3', x: 232, y: 42, tier: '区域网关', detail: '区域 3 网关：负责区内边缘节点调度与远程诊断。' },
  { id: 'edge1', label: 'reCAM-A01', x: 28, y: 72, tier: '边缘设备', detail: '边缘相机实例 A01：在端侧运行轻量模型，上报事件与帧。' },
  { id: 'edge2', label: 'reCAM-A02', x: 68, y: 72, tier: '边缘设备', detail: '边缘相机实例 A02：在端侧运行轻量模型，上报事件与帧。' },
  { id: 'edge3', label: 'reCAM-B01', x: 120, y: 72, tier: '边缘设备', detail: '边缘相机实例 B01：在端侧运行轻量模型，上报事件与帧。' },
  { id: 'edge4', label: 'reCAM-B02', x: 160, y: 72, tier: '边缘设备', detail: '边缘相机实例 B02：在端侧运行轻量模型，上报事件与帧。' },
  { id: 'edge5', label: 'reCAM-C01', x: 212, y: 72, tier: '边缘设备', detail: '边缘相机实例 C01：在端侧运行轻量模型，上报事件与帧。' },
  { id: 'edge6', label: 'reCAM-C02', x: 252, y: 72, tier: '边缘设备', detail: '边缘相机实例 C02：在端侧运行轻量模型，上报事件与帧。' },
];

export function EdgeDeployPanel() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  
  const displayId = pinnedId || hoveredId;
  const currentNode = nodes.find(n => n.id === displayId);
  
  const tierText = currentNode?.tier || '边缘拓扑';
  const detailText = currentNode
    ? pinnedId === displayId
      ? currentNode.detail + '（已固定）'
      : currentNode.detail
    : '树状分发拓扑：云 → 网关 → reCamera 边缘相机；点击节点查看层级职责。';

  return (
    <div className="absolute bottom-0 left-0 w-full h-[64%] min-h-[162px] z-[1] pointer-events-auto px-[24px] pb-[20px] flex items-end box-border">
      {/* mock-module */}
      <div className="w-full h-full min-h-0 flex-auto flex flex-col">
        {/* mock-module__stage */}
        <div className="flex-auto min-h-[72px] relative flex items-stretch justify-center px-[10px] pt-2 pb-[6px] box-border" style={{ background: 'linear-gradient(180deg, rgba(248, 250, 252, 0.65) 0%, rgba(255, 255, 255, 0.9) 100%)' }}>
          <div className="flex-1 bg-white rounded-lg border border-[rgba(15,23,42,0.06)] p-1">
          <svg className="w-full h-auto max-h-[100px] block" viewBox="0 0 280 95" xmlns="http://www.w3.org/2000/svg">
            <path className="fill-none stroke-[#e5e7eb] stroke-[1]" d="M140 22 L48 35 M140 22 L140 35 M140 22 L232 35 M48 49 L28 65 M48 49 L68 65 M140 49 L120 65 M140 49 L160 65 M232 49 L212 65 M232 49 L252 65"/>
            
            {nodes.map(node => {
              const isCloud = node.id === 'cloud';
              const isRegion = node.id.startsWith('region');
              const fill = isCloud ? '#10b981' : isRegion ? '#3b82f6' : '#f97316';
              const fillDim = isCloud ? 'rgba(16,185,129,0.15)' : isRegion ? 'rgba(59,130,246,0.15)' : 'rgba(249,115,22,0.15)';
              const r = isCloud ? 11 : isRegion ? 10 : 5;
              const fontSize = isCloud ? '7px' : isRegion ? '5.5px' : '4.5px';
              const active = hoveredId === node.id || pinnedId === node.id;
              
              return (
                <g
                  key={node.id}
                  className="cursor-pointer"
                  onMouseEnter={() => !pinnedId && setHoveredId(node.id)}
                  onMouseLeave={() => !pinnedId && setHoveredId(null)}
                  onClick={() => setPinnedId(pinnedId === node.id ? null : node.id)}
                >
                  <circle cx={node.x} cy={node.y} r={r + 4} fill="transparent"/>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={r}
                    fill={fillDim}
                    stroke={fill}
                    strokeWidth={active ? '1.5' : '1'}
                    className={active ? '[filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.2))]' : ''}
                  />
                  {isCloud && (
                    <path
                      d={`M${node.x - 4.5},${node.y - 1} c0,-1.8 1.2,-3.3 2.7,-3.8 c0.5,-1.2 1.6,-2.1 3,-2.1 c1.2,0 2.2,0.7 2.8,1.7 c0.3,-0.05 0.5,-0.08 0.8,-0.08 c1.8,0 3.2,1.4 3.2,3.2 c0,0.3 -0.04,0.6 -0.12,0.9 c1.1,0.5 1.8,1.6 1.8,2.9 c0,1.8 -1.4,3.2 -3.2,3.2 h-8 c-1.8,0 -3.2,-1.4 -3.2,-3.2 c0,-1.3 0.8,-2.4 1.9,-2.9 z`}
                      fill="white"
                      className="pointer-events-none"
                    />
                  )}
                  {!isCloud && (
                    <circle cx={node.x} cy={node.y} r={isRegion ? 2.8 : 1.8} fill={fill} />
                  )}
                  <text
                    x={node.x}
                    y={node.y + (isCloud ? 18 : isRegion ? 16 : 10.5)}
                    textAnchor="middle"
                    className={`font-semibold pointer-events-none ${isCloud || isRegion ? 'fill-[#0f172a]' : 'fill-[#64748b]'}`}
                    style={{ fontSize, fontFamily: 'Inter, sans-serif' }}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        </div>
        {/* mock-module__hud */}
        <div className="flex-shrink-0 min-h-[28px] px-2 py-[6px] flex gap-2 text-[7px] leading-[1.35] text-[#64748b] bg-[rgba(248,250,252,0.6)] border-t border-[rgba(15,23,42,0.06)]">
          <span className="font-mono text-[6.5px] font-semibold tracking-[0.04em] text-[#F97316]">{tierText}</span>
          <span className="text-[7px] text-[#0f172a] opacity-88">{detailText}</span>
        </div>
      </div>
    </div>
  );
}
