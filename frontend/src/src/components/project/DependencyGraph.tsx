import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DependencyGraphNode, DependencyGraphEdge } from '../../types';
import { Lock, CheckCircle2, Clock, Circle, AlertTriangle, X, GitBranch } from 'lucide-react';

interface Props {
  nodes: DependencyGraphNode[];
  edges: DependencyGraphEdge[];
  onNodeClick?: (nodeId: string) => void;
}
interface Pos { x: number; y: number; }

// ── Animated canvas background ───────────────────────────────────────────────
function AnimatedBackground({ width, height }: { width: number; height: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>();

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !width || !height) return;
    const ctx = c.getContext('2d')!;
    c.width = width; c.height = height;

    const cards = Array.from({ length: 12 }, (_, i) => ({
      x: Math.random() * width, y: Math.random() * height,
      w: 56 + Math.random() * 36, h: 24 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16,
      alpha: 0.03 + Math.random() * 0.04, lines: 2, seed: i,
    }));

    const pulses = Array.from({ length: 10 }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      len: 50 + Math.random() * 100, angle: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 0.2, vy: (Math.random() - 0.5) * 0.2,
      alpha: 0.06 + Math.random() * 0.08, p: Math.random(), speed: 0.004 + Math.random() * 0.003,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      cards.forEach(c2 => {
        ctx.save(); ctx.globalAlpha = c2.alpha;
        ctx.strokeStyle = '#3E8A6E'; ctx.lineWidth = 1; ctx.fillStyle = 'rgba(45,99,82,0.12)';
        const r = 4;
        ctx.beginPath();
        ctx.moveTo(c2.x + r, c2.y);
        ctx.arcTo(c2.x + c2.w, c2.y,     c2.x + c2.w, c2.y + c2.h, r);
        ctx.arcTo(c2.x + c2.w, c2.y + c2.h, c2.x,     c2.y + c2.h, r);
        ctx.arcTo(c2.x,        c2.y + c2.h, c2.x,     c2.y,        r);
        ctx.arcTo(c2.x,        c2.y,        c2.x + c2.w, c2.y,     r);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        for (let l = 0; l < c2.lines; l++) {
          const lw = (c2.w - 8) * (0.4 + 0.5 * ((c2.seed * 7 + l * 3) % 10) / 10);
          ctx.fillStyle = '#3E8A6E'; ctx.globalAlpha = c2.alpha * 1.5;
          ctx.fillRect(c2.x + 6, c2.y + 7 + l * 7, lw, 2);
        }
        ctx.restore();
        c2.x += c2.vx; c2.y += c2.vy;
        if (c2.x < -c2.w)         c2.x = width + 5;
        if (c2.x > width + c2.w)  c2.x = -c2.w;
        if (c2.y < -c2.h)         c2.y = height + 5;
        if (c2.y > height + c2.h) c2.y = -c2.h;
      });

      pulses.forEach(p => {
        p.p = (p.p + p.speed) % 1;
        const ex = p.x + Math.cos(p.angle) * p.len;
        const ey = p.y + Math.sin(p.angle) * p.len;
        ctx.save();
        const g = ctx.createLinearGradient(p.x, p.y, ex, ey);
        g.addColorStop(0, 'rgba(62,138,110,0)');
        g.addColorStop(Math.max(0, p.p - 0.12), 'rgba(62,138,110,0)');
        g.addColorStop(p.p, `rgba(125,219,184,${p.alpha * 3})`);
        g.addColorStop(Math.min(1, p.p + 0.12), 'rgba(62,138,110,0)');
        g.addColorStop(1, 'rgba(62,138,110,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.restore();
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width)  p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      });

      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [width, height]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

// ── Animated SVG edge (dashes flowing from parent → child) ───────────────────
function AnimatedEdge({ from, to, fromStatus, toStatus, active }: {
  from: Pos; to: Pos; fromStatus: string; toStatus: string; active: boolean;
}) {
  const NODE_R = 46;
  const dx = to.x - from.x, dy = to.y - from.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 1) return null;

  const sx = from.x + dx * NODE_R / dist, sy = from.y + dy * NODE_R / dist;
  const ex = to.x   - dx * NODE_R / dist, ey = to.y   - dy * NODE_R / dist;
  const mx = (sx + ex) / 2, my = (sy + ey) / 2 - Math.abs(dy) * 0.25 - 20;
  const d  = `M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`;

  const pathLen = dist * 1.15; // approx

  // Color based on parent status
  const col = fromStatus === 'done'
    ? '#3EBD8A'
    : fromStatus === 'in_progress'
      ? '#E8993C'
      : active ? '#7DDBB8' : '#2D6352';

  const flowing = fromStatus === 'in_progress' || fromStatus === 'done';

  return (
    <g>
      {/* Glow behind active */}
      {active && <path d={d} fill="none" stroke={col} strokeWidth={8} strokeOpacity={0.12} strokeLinecap="round" />}

      {/* Static base line */}
      <path d={d} fill="none" stroke={col} strokeWidth={active ? 2.5 : 1.5}
        strokeOpacity={active ? 1 : 0.6} strokeLinecap="round"
        markerEnd={`url(#arr-${fromStatus === 'done' ? 'done' : fromStatus === 'in_progress' ? 'prog' : 'def'})`}
        style={{ transition: 'stroke 0.3s, stroke-width 0.2s' }} />

      {/* Animated flowing dash overlay */}
      {flowing && (
        <path d={d} fill="none" stroke={fromStatus === 'done' ? '#7DDBB8' : '#F5C97A'}
          strokeWidth={3} strokeLinecap="round" strokeOpacity={0.9}
          strokeDasharray={`${pathLen * 0.18} ${pathLen * 0.82}`}>
          <animate attributeName="stroke-dashoffset"
            from={`${pathLen}`} to="0"
            dur={fromStatus === 'done' ? '1.6s' : '2.2s'}
            repeatCount="indefinite" />
        </path>
      )}
    </g>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
const DependencyGraph: React.FC<Props> = ({ nodes, edges, onNodeClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize]       = useState({ width: 900, height: 560 });
  const [positions, setPos]   = useState<Record<string, Pos>>({});
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const NODE_R = 46;

  // DAG layout
  useEffect(() => {
    if (!nodes.length) return;
    const el  = containerRef.current;
    const w   = el?.clientWidth  || 900;
    const h   = el?.clientHeight || 560;
    setSize({ width: w, height: h });

    const levels: Record<string, number> = {};
    const vis = new Set<string>();
    const calcLvl = (id: string): number => {
      if (levels[id] !== undefined) return levels[id];
      if (vis.has(id)) return 0;
      vis.add(id);
      const deps = edges.filter(e => e.to === id).map(e => e.from);
      levels[id] = deps.length ? Math.max(...deps.map(calcLvl)) + 1 : 0;
      return levels[id];
    };
    nodes.forEach(n => calcLvl(n.id));

    const rows: Record<number, string[]> = {};
    nodes.forEach(n => { const l = levels[n.id] || 0; (rows[l] ||= []).push(n.id); });

    const maxLvl = Math.max(...Object.values(levels), 0);
    const vGap   = Math.min((h - NODE_R * 2 - 100) / Math.max(maxLvl + 1, 1), 155);
    const newPos: Record<string, Pos> = {};

    Object.entries(rows).forEach(([lvl, ids]) => {
      const level = Number(lvl);
      const count = ids.length;
      const hGap  = Math.min((w - NODE_R * 2 - 60) / Math.max(count, 1), 200);
      const totalW = (count - 1) * hGap;
      const startX = (w - totalW) / 2;
      ids.forEach((id, i) => { newPos[id] = { x: startX + i * hGap, y: 95 + level * vGap }; });
    });
    setPos(newPos);
  }, [nodes, edges]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ width: el.clientWidth || 900, height: el.clientHeight || 560 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const getStyle = (n: DependencyGraphNode) => {
    if (n.status === 'done')        return { fill: '#1a4a35', stroke: '#3EBD8A', glow: '#3EBD8A' };
    if (n.isBlocked)                return { fill: '#3a1a1a', stroke: '#E05252', glow: '#E05252' };
    if (n.status === 'in_progress') return { fill: '#3a2a10', stroke: '#E8993C', glow: '#E8993C' };
    return { fill: '#0f2820', stroke: '#3E8A6E', glow: '#3E8A6E' };
  };

  const priCol = (p: string) => p === 'high' ? '#E05252' : p === 'medium' ? '#E8993C' : '#3EBD8A';

  const isConn = (id: string) => {
    const a = selected || hovered;
    if (!a) return true;
    if (a === id) return true;
    return edges.some(e => (e.from === a && e.to === id) || (e.to === a && e.from === id));
  };

  const wrapLabel = (label: string) => {
    const words = label.split(' ');
    const lines: string[] = [];
    let cur = '';
    for (const w of words) {
      const c = cur ? `${cur} ${w}` : w;
      if (c.length <= 10) { cur = c; }
      else { if (cur) lines.push(cur); cur = w; if (lines.length >= 2) break; }
    }
    if (cur && lines.length < 2) lines.push(cur);
    if (lines.length === 2 && label.length > lines.join(' ').length + 2) lines[1] = lines[1].slice(0, 8) + '…';
    return lines.slice(0, 2);
  };

  if (!nodes.length) return (
    <div ref={containerRef} className="relative w-full h-full rounded-2xl overflow-hidden border border-brand-border bg-brand-surface/40 flex items-center justify-center" style={{ minHeight: 400 }}>
      <AnimatedBackground width={size.width} height={size.height} />
      <div className="relative z-10 flex flex-col items-center text-brand-muted space-y-3">
        <GitBranch className="w-10 h-10 opacity-30" />
        <p className="text-sm">No tasks yet — add tasks with dependencies to see them here.</p>
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className="relative w-full h-full rounded-2xl overflow-hidden border border-brand-border bg-brand-surface/30" style={{ minHeight: 480 }}>
      <AnimatedBackground width={size.width} height={size.height} />

      {/* Legend */}
      <div className="absolute top-4 right-4 z-20 glass-panel rounded-xl px-4 py-3 text-xs space-y-1.5">
        <p className="text-brand-muted font-semibold uppercase tracking-wider mb-2">Legend</p>
        {[['bg-[#3EBD8A]','Done — flowing green edge'],['bg-[#E8993C]','In Progress — flowing amber'],['bg-[#3E8A6E]','To Do'],['bg-[#E05252]','Blocked']].map(([col, lbl]) => (
          <div key={lbl} className="flex items-center space-x-2"><span className={`w-2.5 h-2.5 rounded-full ${col}`}/><span className="text-brand-muted">{lbl}</span></div>
        ))}
      </div>

      {/* Stats */}
      <div className="absolute top-4 left-4 z-20 glass-panel rounded-xl px-3 py-2 text-xs text-brand-muted">
        <span className="text-white font-semibold">{nodes.length}</span> tasks &nbsp;·&nbsp; <span className="text-white font-semibold">{edges.length}</span> connections
      </div>

      <svg width={size.width} height={size.height} className="absolute inset-0 w-full h-full">
        <defs>
          <marker id="arr-done" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#3EBD8A"/></marker>
          <marker id="arr-prog" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#E8993C"/></marker>
          <marker id="arr-def"  markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#2D6352"/></marker>
          <marker id="arr-hov"  markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#7DDBB8"/></marker>
        </defs>

        {/* Edges with animation */}
        {edges.map(edge => {
          const f  = positions[edge.from], t2 = positions[edge.to];
          if (!f || !t2) return null;
          const fn = nodes.find(n => n.id === edge.from);
          const active = (selected || hovered) === edge.from || (selected || hovered) === edge.to;
          const dim = !isConn(edge.from) || !isConn(edge.to);
          return (
            <g key={`${edge.from}-${edge.to}`} style={{ opacity: dim ? 0.1 : 1, transition: 'opacity 0.2s' }}>
              <AnimatedEdge
                from={f} to={t2}
                fromStatus={fn?.status || 'todo'}
                toStatus={nodes.find(n => n.id === edge.to)?.status || 'todo'}
                active={active}
              />
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map(node => {
          const pos = positions[node.id];
          if (!pos) return null;
          const { fill, stroke, glow } = getStyle(node);
          const isHov = hovered === node.id, isSel = selected === node.id;
          const dim   = !isConn(node.id);
          const R     = isHov || isSel ? NODE_R + 4 : NODE_R;
          const lines = wrapLabel(node.label);

          return (
            <g key={node.id} transform={`translate(${pos.x},${pos.y})`}
              style={{ opacity: dim ? 0.15 : 1, transition: 'opacity 0.2s', cursor: 'pointer' }}
              onMouseEnter={() => setHovered(node.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => { setSelected(p => p === node.id ? null : node.id); onNodeClick?.(node.id); }}>

              {/* Selection glow ring */}
              {isSel && <circle r={R + 12} fill="none" stroke={stroke} strokeWidth={2} strokeOpacity={0.3}
                style={{ filter: `drop-shadow(0 0 12px ${glow})` }} />}

              {/* Priority outer dashed ring */}
              <circle r={R + 7} fill="none" stroke={priCol(node.priority)} strokeWidth={1.5}
                strokeDasharray={node.priority === 'high' ? '0' : '4 3'} strokeOpacity={0.5} />

              {/* Main circle */}
              <circle r={R} fill={fill} stroke={stroke} strokeWidth={isHov || isSel ? 2.5 : 1.5}
                style={{ filter: isHov || isSel ? `drop-shadow(0 0 12px ${glow}99)` : 'none', transition: 'r 0.15s' }} />

              {/* Blocked spinning dashes */}
              {node.isBlocked && (
                <circle r={R + 2} fill="none" stroke="#E05252" strokeWidth={1.5} strokeDasharray="5 3" strokeOpacity={0.8}>
                  <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="7s" repeatCount="indefinite"/>
                </circle>
              )}

              {/* In-progress pulse ring */}
              {node.status === 'in_progress' && !node.isBlocked && (
                <circle r={R + 1} fill="none" stroke="#E8993C" strokeWidth={1.5} strokeOpacity={0.5}>
                  <animate attributeName="r" values={`${R+1};${R+13};${R+1}`} dur="2.4s" repeatCount="indefinite"/>
                  <animate attributeName="stroke-opacity" values="0.5;0;0.5" dur="2.4s" repeatCount="indefinite"/>
                </circle>
              )}

              {/* Done shimmer fill */}
              {node.status === 'done' && <circle r={R - 8} fill="#3EBD8A" fillOpacity={0.13}/>}

              {/* Label */}
              <text textAnchor="middle" fill="#E4F5EE" fontSize={11} fontWeight={600}
                fontFamily="'Plus Jakarta Sans',sans-serif" style={{ pointerEvents: 'none' }}>
                {lines.map((line, i) => (
                  <tspan key={i} x={0}
                    dy={i === 0 ? (lines.length === 1 ? '0.35em' : `${-(lines.length - 1) * 7}px`) : '14px'}>
                    {line}
                  </tspan>
                ))}
              </text>

              {/* Status badge */}
              <g transform={`translate(0,${R - 10})`}>
                <rect x={-22} y={-9} width={44} height={17} rx={8.5}
                  fill={node.status==='done'?'#3EBD8A':node.isBlocked?'#E05252':node.status==='in_progress'?'#E8993C':'#2D6352'}
                  fillOpacity={0.93}/>
                <text textAnchor="middle" y={3.5} fontSize={8} fill="white" fontWeight={700}
                  fontFamily="'Inter',sans-serif" style={{ pointerEvents: 'none' }}>
                  {node.status==='done'?'DONE':node.isBlocked?'BLOCKED':node.status==='in_progress'?'ACTIVE':'TODO'}
                </text>
              </g>

              {/* Dependency count badge */}
              {(node.dependsOn?.length||0) > 0 && (
                <g transform={`translate(${R - 6},${-R + 6})`}>
                  <circle r={12} fill="#0B1A16" stroke={stroke} strokeWidth={1.5}/>
                  <text textAnchor="middle" y="0.35em" fontSize={9} fill={stroke} fontWeight={700} style={{ pointerEvents:'none' }}>
                    {node.dependsOn!.length}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Detail panel */}
      <AnimatePresence>
        {selected && (() => {
          const n = nodes.find(nd => nd.id === selected);
          if (!n) return null;
          const deps   = edges.filter(e => e.to   === selected).map(e => nodes.find(nd => nd.id === e.from)).filter(Boolean) as DependencyGraphNode[];
          const blocks = edges.filter(e => e.from === selected).map(e => nodes.find(nd => nd.id === e.to  )).filter(Boolean) as DependencyGraphNode[];
          const { stroke } = getStyle(n);

          return (
            <motion.div key="panel" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              className="absolute bottom-4 right-4 z-30 glass-panel rounded-2xl p-5 w-72 shadow-2xl"
              style={{ border: `1px solid ${stroke}55` }}>
              <button onClick={() => setSelected(null)} className="absolute top-3 right-3 p-1 rounded text-brand-muted hover:text-white">
                <X className="w-4 h-4"/>
              </button>

              <div className="flex items-start space-x-3 mb-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: stroke + '22', border: `2px solid ${stroke}` }}>
                  {n.status==='done'?<CheckCircle2 className="w-5 h-5" style={{color:stroke}}/>
                    :n.isBlocked?<Lock className="w-5 h-5" style={{color:stroke}}/>
                    :n.status==='in_progress'?<Clock className="w-5 h-5" style={{color:stroke}}/>
                    :<Circle className="w-5 h-5" style={{color:stroke}}/>}
                </div>
                <div>
                  <h4 className="text-white font-semibold text-sm">{n.label}</h4>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium capitalize
                      ${n.priority==='high'?'bg-brand-danger/20 text-brand-danger':n.priority==='medium'?'bg-brand-warning/20 text-brand-warning':'bg-sky-500/20 text-sky-400'}`}>
                      {n.priority}
                    </span>
                    {n.isBlocked && <span className="text-xs text-brand-danger flex items-center gap-1"><AlertTriangle className="w-3 h-3"/>Blocked</span>}
                  </div>
                </div>
              </div>

              {deps.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs font-semibold text-brand-muted uppercase tracking-wider mb-2">Waits for</p>
                  <div className="space-y-1.5">
                    {deps.map(d => {
                      const ds = getStyle(d);
                      return (
                        <div key={d.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                          style={{ background: ds.fill+'cc', border:`1px solid ${ds.stroke}35` }}>
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: ds.stroke }}/>
                          <span className="text-xs text-brand-text truncate flex-1">{d.label}</span>
                          {d.status==='done'&&<CheckCircle2 className="w-3 h-3 text-[#3EBD8A] flex-shrink-0"/>}
                          {d.status==='in_progress'&&<Clock className="w-3 h-3 text-brand-warning flex-shrink-0"/>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {blocks.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-brand-muted uppercase tracking-wider mb-2">Unlocks</p>
                  <div className="space-y-1.5">
                    {blocks.map(b => {
                      const bs = getStyle(b);
                      return (
                        <div key={b.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
                          style={{ background: bs.fill+'cc', border:`1px solid ${bs.stroke}35` }}>
                          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: bs.stroke }}/>
                          <span className="text-xs text-brand-text truncate flex-1">{b.label}</span>
                          {b.isBlocked&&<Lock className="w-3 h-3 text-brand-danger flex-shrink-0"/>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {deps.length === 0 && blocks.length === 0 && (
                <p className="text-xs text-brand-muted text-center py-2">No dependencies set.</p>
              )}
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};

export default DependencyGraph;
