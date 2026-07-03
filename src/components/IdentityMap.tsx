import React, { useState, useMemo } from 'react';
import { IdentityItem, Connection } from '../types';
import { 
  Award, 
  Layers, 
  Briefcase, 
  BookOpen, 
  TrendingUp, 
  FileText,
  Share2,
  Info,
  ExternalLink,
  HelpCircle
} from 'lucide-react';

interface IdentityMapProps {
  items: IdentityItem[];
  onSelectItem: (item: IdentityItem) => void;
}

interface Node {
  id: string;
  title: string;
  category: string;
  x: number;
  y: number;
  item: IdentityItem;
}

interface Link {
  sourceId: string;
  targetId: string;
  type: string;
  description: string;
}

export default function IdentityMap({ items, onSelectItem }: IdentityMapProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Constants for dimensions
  const width = 800;
  const height = 500;
  const padding = 60;

  // Compute node positions using deterministic layouts based on category
  const nodes = useMemo<Node[]>(() => {
    // Columns by Category groups
    // Col 0: Academics & Certifications (Foundations)
    // Col 1: Projects (Applications)
    // Col 2: Internships, Achievements (Outcomes)
    
    const columns: Record<string, number> = {
      'Academics': 0,
      'Certifications': 0,
      'Projects': 1,
      'Internships': 2,
      'Achievements': 2,
    };

    // Group items into columns
    const colGroups: Record<number, IdentityItem[]> = { 0: [], 1: [], 2: [] };
    items.forEach(item => {
      const col = columns[item.category] !== undefined ? columns[item.category] : 1;
      colGroups[col].push(item);
    });

    const computedNodes: Node[] = [];

    // Map each group to screen space
    Object.keys(colGroups).forEach(colKey => {
      const col = parseInt(colKey);
      const groupItems = colGroups[col];
      const count = groupItems.length;

      groupItems.forEach((item, index) => {
        // Calculate X coordinate based on column
        const x = padding + (col * (width - 2 * padding) / 2);
        
        // Calculate Y coordinate based on vertical spacing within column
        let y;
        if (count === 1) {
          y = height / 2;
        } else {
          y = padding + (index * (height - 2 * padding) / (count - 1));
        }

        computedNodes.push({
          id: item.id,
          title: item.title,
          category: item.category,
          x,
          y,
          item
        });
      });
    });

    return computedNodes;
  }, [items]);

  // Extract links (relationships) between nodes
  const links = useMemo<Link[]>(() => {
    const extractedLinks: Link[] = [];
    items.forEach(item => {
      item.connections?.forEach(conn => {
        // Only include connection if both source and target exist in nodes
        const sourceExists = items.some(i => i.id === item.id);
        const targetExists = items.some(i => i.id === conn.targetId);
        
        if (sourceExists && targetExists) {
          extractedLinks.push({
            sourceId: item.id,
            targetId: conn.targetId,
            type: conn.type,
            description: conn.description
          });
        }
      });
    });
    return extractedLinks;
  }, [items]);

  const categoriesConfig: Record<string, { color: string; ringColor: string; bg: string; icon: any; stroke: string }> = {
    'Certifications': { color: '#2563eb', ringColor: 'blue-500', bg: 'bg-blue-50 border-blue-200 text-blue-700', stroke: '#60a5fa', icon: Award },
    'Projects': { color: '#10b981', ringColor: 'emerald-500', bg: 'bg-emerald-50 border-emerald-200 text-emerald-700', stroke: '#34d399', icon: Layers },
    'Internships': { color: '#f59e0b', ringColor: 'amber-500', bg: 'bg-amber-50 border-amber-200 text-amber-700', stroke: '#fbbf24', icon: Briefcase },
    'Academics': { color: '#0ea5e9', ringColor: 'sky-500', bg: 'bg-sky-50 border-sky-200 text-sky-700', stroke: '#38bdf8', icon: BookOpen },
    'Achievements': { color: '#f43f5e', ringColor: 'rose-500', bg: 'bg-rose-50 border-rose-200 text-rose-700', stroke: '#f43f5e', icon: TrendingUp },
  };

  const getActiveState = (nodeId: string) => {
    if (!hoveredNodeId && !selectedNodeId) return 'normal';
    
    const targetId = hoveredNodeId || selectedNodeId;
    if (nodeId === targetId) return 'active';

    // Check if connected via any link
    const isConnected = links.some(l => 
      (l.sourceId === nodeId && l.targetId === targetId) || 
      (l.targetId === nodeId && l.sourceId === targetId)
    );

    return isConnected ? 'connected' : 'faded';
  };

  // Find detailed selected node info
  const selectedNode = nodes.find(n => n.id === selectedNodeId);

  return (
    <div id="identity-map" className="space-y-6">
      {/* Description header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 tracking-tight">AI Knowledge Connect</h2>
          <p className="text-sm text-gray-500 mt-1">
            An interactive representation of your professional growth tree. Hover over any milestone node to highlight direct academic and career connections.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-gray-500">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Academics</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Certs</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Projects</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Interns</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dynamic Knowledge Tree Screen */}
        <div className="lg:col-span-2 bg-slate-900 rounded-3xl p-4 md:p-6 border border-slate-950 shadow-md relative overflow-hidden min-h-[500px] flex items-center justify-center">
          
          {/* Subtle grid background pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

          {/* Canvas SVG */}
          <svg 
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-full relative z-10 select-none overflow-visible"
          >
            {/* Markers for curved arrows */}
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="26"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
              </marker>
              <marker
                id="arrow-active"
                viewBox="0 0 10 10"
                refX="26"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
              </marker>
            </defs>

            {/* Stage Columns Label markers on background */}
            <g className="opacity-15" pointerEvents="none">
              <text x={padding} y={35} fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle" letterSpacing="1">FOUNDATIONS</text>
              <line x1={padding} y1={50} x2={padding} y2={height - 20} stroke="#fff" strokeWidth="1" strokeDasharray="4" />

              <text x={width/2} y={35} fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle" letterSpacing="1">PRACTICAL APPLICATIONS</text>
              <line x1={width/2} y1={50} x2={width/2} y2={height - 20} stroke="#fff" strokeWidth="1" strokeDasharray="4" />

              <text x={width - padding} y={35} fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle" letterSpacing="1">CAREER OUTCOMES</text>
              <line x1={width - padding} y1={50} x2={width - padding} y2={height - 20} stroke="#fff" strokeWidth="1" strokeDasharray="4" />
            </g>

            {/* Draw Links / Connections */}
            <g>
              {links.map((link, idx) => {
                const source = nodes.find(n => n.id === link.sourceId);
                const target = nodes.find(n => n.id === link.targetId);
                if (!source || !target) return null;

                const activeStateSource = getActiveState(source.id);
                const activeStateTarget = getActiveState(target.id);
                
                const isActiveLink = (hoveredNodeId === source.id || hoveredNodeId === target.id) || 
                                     (selectedNodeId === source.id || selectedNodeId === target.id);

                const strokeColor = isActiveLink ? '#3b82f6' : '#334155';
                const strokeWidth = isActiveLink ? 2.5 : 1.5;
                const strokeDash = isActiveLink ? '0' : '0';
                const opacity = (hoveredNodeId || selectedNodeId) ? (isActiveLink ? 1 : 0.15) : 0.6;

                // Create a beautiful smooth Bezier curve
                const dx = target.x - source.x;
                const dy = target.y - source.y;
                const cx1 = source.x + dx / 2;
                const cy1 = source.y;
                const cx2 = source.x + dx / 2;
                const cy2 = target.y;

                return (
                  <g key={`link-${idx}`} className="transition-opacity duration-300" style={{ opacity }}>
                    <path
                      d={`M ${source.x} ${source.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${target.x} ${target.y}`}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={strokeDash}
                      markerEnd={isActiveLink ? "url(#arrow-active)" : "url(#arrow)"}
                    />
                    {/* Tiny connecting label on path */}
                    {isActiveLink && (
                      <foreignObject 
                        x={(source.x + target.x) / 2 - 50} 
                        y={(source.y + target.y) / 2 - 10} 
                        width="100" 
                        height="20"
                      >
                        <div className="bg-blue-950 border border-blue-500/30 px-1.5 py-0.5 rounded text-[8px] font-bold text-center text-blue-300 uppercase tracking-wider truncate">
                          {link.type}
                        </div>
                      </foreignObject>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Draw Nodes */}
            <g>
              {nodes.map(node => {
                const activeState = getActiveState(node.id);
                const config = categoriesConfig[node.category] || { color: '#94a3b8', stroke: '#cbd5e1' };
                
                const scale = activeState === 'active' ? 1.25 : (activeState === 'connected' ? 1.1 : 1);
                const opacity = activeState === 'faded' ? 0.25 : 1;
                
                return (
                  <g 
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y}) scale(${scale})`}
                    className="cursor-pointer transition-all duration-300"
                    style={{ opacity }}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onClick={() => {
                      setSelectedNodeId(node.id === selectedNodeId ? null : node.id);
                    }}
                  >
                    {/* Ambient glow for active/selected node */}
                    {(activeState === 'active' || activeState === 'connected') && (
                      <circle 
                        r="24" 
                        fill={config.color} 
                        opacity="0.25" 
                        className="animate-ping"
                      />
                    )}

                    {/* Node Core circle */}
                    <circle 
                      r="16" 
                      fill="#0f172a" 
                      stroke={config.color} 
                      strokeWidth={activeState === 'active' ? 3 : 2}
                      className="shadow-md"
                    />

                    {/* Small inner category indicator dot */}
                    <circle r="4" fill={config.color} />

                    {/* Node Text Label */}
                    <text
                      y="30"
                      fill={activeState === 'active' ? '#fff' : '#94a3b8'}
                      fontSize="10"
                      fontWeight={activeState === 'active' ? 'bold' : 'normal'}
                      textAnchor="middle"
                      className="pointer-events-none font-medium tracking-tight"
                    >
                      {node.title.length > 20 ? `${node.title.slice(0, 18)}...` : node.title}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Right Column: Connection Details and Highlight Cards */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-3">Ties Inspection Hub</h3>
            
            {!selectedNode && (
              <div className="py-12 text-center text-gray-400">
                <Share2 className="w-10 h-10 mx-auto text-gray-300 mb-2 animate-pulse" />
                <p className="text-xs font-semibold text-gray-700">No Milestone Selected</p>
                <p className="text-[11px] max-w-xs mx-auto mt-1 leading-relaxed">
                  Click on any credential node in the interactive tree to inspect its details and trace how it connects to your professional path.
                </p>
              </div>
            )}

            {selectedNode && (
              <div className="space-y-4">
                {/* Node Summary details card */}
                <div className="p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-gray-400 font-semibold">{selectedNode.item.date}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${categoriesConfig[selectedNode.category]?.bg}`}>
                      {selectedNode.category}
                    </span>
                  </div>
                  <h4 className="font-bold text-gray-950 mt-2 text-sm leading-snug">{selectedNode.title}</h4>
                  <p className="text-xs text-gray-500 font-medium mt-0.5">{selectedNode.item.organization}</p>
                  <p className="text-xs text-gray-600 mt-2.5 leading-relaxed">{selectedNode.item.description}</p>
                  
                  {/* Skills lists */}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {selectedNode.item.skills?.map((skill, sIdx) => (
                      <span 
                        key={sIdx}
                        className="text-[9px] font-medium bg-white text-gray-500 border border-gray-100 px-1.5 py-0.5 rounded-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Direct relationships details */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Identified Career Ties</span>
                  {selectedNode.item.connections?.length === 0 ? (
                    <p className="text-[11px] text-gray-400 italic">This milestone has no connected paths yet. Use the Data Ingester to link it to other projects or certifications.</p>
                  ) : (
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                      {selectedNode.item.connections?.map((conn, idx) => {
                        const targetNode = nodes.find(n => n.id === conn.targetId);
                        return (
                          <div key={idx} className="p-3 bg-blue-50/40 border border-blue-100/40 rounded-xl text-xs space-y-1.5">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-gray-900 block truncate max-w-[150px]">
                                To: {conn.targetTitle}
                              </span>
                              <span className="text-[9px] uppercase font-bold text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded">
                                {conn.type}
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-600 leading-normal">{conn.description}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {selectedNode && (
            <button
              onClick={() => onSelectItem(selectedNode.item)}
              className="mt-6 w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold transition"
            >
              Open Original Credentials
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
