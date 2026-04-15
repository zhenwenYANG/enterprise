import { useState } from 'react';

interface GraphNode {
  id: string;
  cx: number;
  cy: number;
  label: string;
  tier: string;
  detail: string;
  type: 'cyan' | 'magenta';
}

const nodes: GraphNode[] = [
  { id: 'vehicle-a', cx: 32, cy: 17, label: '车辆甲', tier: 'L1 · 实体层', detail: '车辆甲：检测框与轨迹 ID，作为碰撞对端之一。', type: 'cyan' },
  { id: 'vehicle-b', cx: 168, cy: 17, label: '车辆乙', tier: 'L1 · 实体层', detail: '车辆乙：对向或邻车道车辆，与甲形成碰撞关系候选。', type: 'cyan' },
  { id: 'collision', cx: 100, cy: 38, label: '碰撞', tier: 'L2 · 事件层', detail: '碰撞事件：多源特征融合后的中间节点，连接实体与场景。', type: 'magenta' },
  { id: 'intersection', cx: 162, cy: 52, label: '路口', tier: 'L0 · 场景层', detail: '路口路域：车道拓扑与通行语义，约束事件可解释性。', type: 'cyan' },
  { id: 'accident', cx: 38, cy: 60, label: '事故', tier: 'L3 · 输出层', detail: '交通事故判定：结构化输出与置信，供规则引擎与告警。', type: 'cyan' },
];

export function SemanticGraphPanel() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [pinnedNode, setPinnedNode] = useState<string | null>(null);
  
  const displayNode = pinnedNode || hoveredNode;
  const currentNode = nodes.find(n => n.id === displayNode);
  
  const tierText = currentNode?.tier || '层级交互';
  const detailText = currentNode 
    ? pinnedNode === currentNode.id 
      ? currentNode.detail + '（已固定，再次点击取消）'
      : currentNode.detail
    : '悬停查看实体/事件/场景语义；点击固定当前节点说明。';
  
  const handleNodeClick = (nodeId: string) => {
    if (pinnedNode === nodeId) {
      setPinnedNode(null);
    } else {
      setPinnedNode(nodeId);
    }
  };

  return (
    <div className="absolute bottom-0 left-0 w-full h-[64%] min-h-[162px] z-[1] pointer-events-auto px-[24px] pb-[20px] flex items-end box-border">
      <div className="w-full h-full flex flex-col bg-white border border-[rgba(15,23,42,0.1)] rounded-lg overflow-hidden shadow-[0_1px_0_rgba(255,255,255,0.8)_inset]">
        <header className="flex justify-between items-center gap-2 px-2 py-[6px] border-b border-[rgba(15,23,42,0.08)] bg-[rgba(248,250,252,0.85)] flex-shrink-0">
          <span className="text-[8px] font-semibold tracking-[0.06em] text-[#0EA5E9]">深度语义拓扑</span>
          <span className="text-[7px] font-mono font-medium tracking-[0.12em] text-[#64748b]">MOD_02</span>
        </header>
        
        <div className="flex-shrink-0 px-2 py-[6px] min-h-[30px] flex flex-col justify-center gap-0.5 bg-[rgba(248,250,252,0.6)] border-b border-[rgba(15,23,42,0.06)] text-[7px] leading-tight text-[#64748b]">
          <span className="text-[6.5px] font-mono font-semibold tracking-[0.04em] text-[#0EA5E9]">
            {tierText}
          </span>
          <span className="text-[7px] text-[#0f172a] opacity-88">
            {detailText}
          </span>
        </div>
        
        <div className="flex-1 min-h-[96px] max-h-[108px] relative bg-[#f1f5f9] rounded-b-lg overflow-hidden" style={{ backgroundImage: 'linear-gradient(rgba(15,23,42,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.06) 1px, transparent 1px)', backgroundSize: '10px 10px', backgroundPosition: '-1px -1px' }}>
          <svg className="w-full h-auto max-h-[104px] block align-top" viewBox="0 0 200 78" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
            <path
              d="M32 17 L92 35 M168 17 L108 35"
              fill="none"
              stroke="rgba(15,23,42,0.2)"
              strokeWidth="0.55"
              strokeDasharray="2.2 2.8"
              strokeLinecap="round"
            />
            <path
              d="M100 38 L162 52 M100 38 L38 60 M162 52 L38 60"
              fill="none"
              stroke="rgba(15,23,42,0.2)"
              strokeWidth="0.55"
              strokeDasharray="2.2 2.8"
              strokeLinecap="round"
            />
            
            {nodes.map(node => (
              <g
                key={node.id}
                className="cursor-pointer"
                onMouseEnter={() => !pinnedNode && setHoveredNode(node.id)}
                onMouseLeave={() => !pinnedNode && setHoveredNode(null)}
                onClick={() => handleNodeClick(node.id)}
              >
                <circle cx={node.cx} cy={node.cy} r="14" fill="transparent" />
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.type === 'magenta' ? 6 : 5}
                  fill={node.type === 'magenta' ? 'rgba(139,92,246,0.22)' : 'rgba(14,165,233,0.2)'}
                  className={pinnedNode === node.id ? 'opacity-100' : ''}
                />
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.type === 'magenta' ? 2.8 : 2.4}
                  fill={node.type === 'magenta' ? '#8B5CF6' : '#0EA5E9'}
                />
                <text
                  x={node.cx}
                  y={node.cy + (node.type === 'magenta' ? 15 : 12)}
                  textAnchor="middle"
                  className={`text-[5.2px] font-semibold tracking-[0.02em] ${node.type === 'magenta' ? 'fill-[#8B5CF6]' : 'fill-[#64748b]'}`}
                  style={{ fontFamily: 'Inter, PingFang SC, sans-serif' }}
                >
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
