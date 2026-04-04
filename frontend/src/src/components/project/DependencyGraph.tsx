import React, { useState, useEffect, useRef } from 'react';
import { DependencyGraphNode, DependencyGraphEdge } from '../../types';

interface Props {
  nodes: DependencyGraphNode[];
  edges: DependencyGraphEdge[];
  onNodeClick: (nodeId: string) => void;
}

interface Position {
  x: number;
  y: number;
}

const DependencyGraph: React.FC<Props> = ({ nodes, edges, onNodeClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [positions, setPositions] = useState<Record<string, Position>>({});
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });

  const nodeWidth = 240;
  const nodeHeight = 100;

  // Simple force-directed layout
  useEffect(() => {
    if (nodes.length === 0) return;

    const width = svgRef.current?.parentElement?.clientWidth || 800;
    const height = svgRef.current?.parentElement?.clientHeight || 600;

    setContainerSize({ width, height });

    // Initialize positions randomly
    const newPositions: Record<string, Position> = {};
    nodes.forEach((node) => {
      newPositions[node.id] = {
        x: Math.random() * width,
        y: Math.random() * height,
      };
    });

    // Arrange tasks by dependency depth to create a readable DAG layout.
    const levels: Record<string, number> = {};
    const visited = new Set<string>();

    const calculateLevel = (nodeId: string): number => {
      if (levels[nodeId] !== undefined) return levels[nodeId];
      if (visited.has(nodeId)) return 0; // Prevent infinite recursion

      visited.add(nodeId);
      const deps = edges.filter(e => e.to === nodeId).map(e => e.from);

      if (deps.length === 0) {
        levels[nodeId] = 0;
      } else {
        levels[nodeId] = Math.max(...deps.map(d => calculateLevel(d))) + 1;
      }

      return levels[nodeId];
    };

    nodes.forEach(node => calculateLevel(node.id));

    // Position nodes by level with spacing that keeps labels inside cards.
    const levelCounts: Record<number, number> = {};
    const levelIndexes: Record<number, number> = {};

    nodes.forEach((node) => {
      const level = levels[node.id] || 0;
      levelCounts[level] = (levelCounts[level] || 0) + 1;
    });

    nodes.forEach((node) => {
      const level = levels[node.id] || 0;
      const index = levelIndexes[level] || 0;
      levelIndexes[level] = index + 1;

      const nodesInLevel = levelCounts[level];
      const safeLevelCount = Math.max(...Object.keys(levels).map(Number), 0) + 1;
      const horizontalGap = Math.max(nodeWidth + 24, width / Math.max(nodesInLevel, 1));
      const verticalGap = Math.max(nodeHeight + 40, height / (safeLevelCount + 1));

      const totalRowWidth = (nodesInLevel - 1) * horizontalGap;
      const startX = (width - totalRowWidth) / 2;

      const x = startX + index * horizontalGap;
      const y = 50 + level * verticalGap;

      newPositions[node.id] = { x, y };
    });

    setPositions(newPositions);
  }, [nodes, edges]);

  const getNodeColor = (node: DependencyGraphNode) => {
    if (node.status === 'done') return '#3EBD8A';
    if (node.isBlocked) return '#E05252';
    if (node.status === 'in_progress') return '#E8993C';
    return '#2D6352';
  };

  const getPriorityBorder = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#E05252';
      case 'medium':
        return '#E8993C';
      case 'low':
        return '#3EBD8A';
      default:
        return '#6B9E8A';
    }
  };

  const getLabelLines = (label: string): string[] => {
    const words = label.split(' ');
    const lines: string[] = [];
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= 22) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
      if (lines.length === 2) break;
    }

    if (current && lines.length < 2) lines.push(current);

    if (lines.length === 2 && words.join(' ').length > (lines[0].length + lines[1].length + 1)) {
      lines[1] = `${lines[1].slice(0, Math.max(0, lines[1].length - 3))}...`;
    }

    return lines;
  };

  return (
    <div className="w-full h-full bg-brand-surface rounded-lg border border-brand-border overflow-hidden">
      {nodes.length === 0 ? (
        <div className="flex items-center justify-center h-full text-brand-muted">
          <p>No tasks yet. Create a task to see the dependency graph.</p>
        </div>
      ) : (
        <svg
          ref={svgRef}
          width={containerSize.width}
          height={containerSize.height}
          className="w-full h-full"
        >
          {/* Draw edges (dependencies) */}
          {edges.map((edge) => {
            const from = positions[edge.from];
            const to = positions[edge.to];
            if (!from || !to) return null;

            return (
              <g key={`${edge.from}-${edge.to}`}>
                {/* Arrow line */}
                <line
                  x1={from.x}
                  y1={from.y + nodeHeight / 2}
                  x2={to.x}
                  y2={to.y - nodeHeight / 2}
                  stroke="#1C3D35"
                  strokeWidth={2}
                  markerEnd="url(#arrowhead)"
                  className="opacity-80"
                />
                {/* Label */}
                <text
                  x={(from.x + to.x) / 2}
                  y={(from.y + to.y) / 2 - 5}
                  fontSize="11"
                  fill="#6B9E8A"
                  textAnchor="middle"
                  className="pointer-events-none"
                >
                  {edge.label}
                </text>
              </g>
            );
          })}

          {/* Arrow marker definition */}
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="9"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 10 3, 0 6" fill="#1C3D35" />
            </marker>
          </defs>

          {/* Draw nodes (tasks) */}
          {nodes.map((node) => {
            const pos = positions[node.id];
            if (!pos) return null;

            const borderColor = getPriorityBorder(node.priority);
            const fillColor = getNodeColor(node);
            const labelLines = getLabelLines(node.label);

            return (
              <g key={node.id} className="cursor-pointer">
                {/* Node background */}
                <rect
                  x={pos.x - nodeWidth / 2}
                  y={pos.y - nodeHeight / 2}
                  width={nodeWidth}
                  height={nodeHeight}
                  rx={14}
                  fill={fillColor}
                  stroke={borderColor}
                  strokeWidth={3}
                  opacity={0.95}
                  onClick={() => onNodeClick(node.id)}
                  className="transition-all hover:opacity-100"
                />
                {/* Status indicator */}
                <circle
                  cx={pos.x + nodeWidth / 2 - 12}
                  cy={pos.y - nodeHeight / 2 + 12}
                  r={5}
                  fill={node.status === 'done' ? '#3EBD8A' : node.isBlocked ? '#E05252' : '#E4F5EE'}
                  stroke="#07100F"
                  strokeWidth={2}
                />
                {/* Blocked indicator */}
                {node.isBlocked && (
                  <g>
                    <rect
                      x={pos.x - nodeWidth / 2 - 4}
                      y={pos.y - nodeHeight / 2 - 4}
                      width={nodeWidth + 8}
                      height={nodeHeight + 8}
                      rx={16}
                      fill="none"
                      stroke="#E05252"
                      strokeWidth={2}
                      strokeDasharray="5,5"
                    />
                    <text
                      x={pos.x + nodeWidth / 2 - 42}
                      y={pos.y + nodeHeight / 2 - 8}
                      fontSize="10"
                      fill="#E4F5EE"
                      textAnchor="start"
                      fontWeight="bold"
                    >
                      BLOCKED
                    </text>
                  </g>
                )}
                {/* Label rendered with SVG text/tspan for better cross-browser support */}
                <text
                  x={pos.x}
                  y={pos.y}
                  fontSize={13}
                  fill="#E4F5EE"
                  textAnchor="middle"
                  style={{ pointerEvents: 'none', fontWeight: 600 }}
                >
                  {labelLines.map((line, i) => (
                    <tspan
                      key={i}
                      x={pos.x}
                      dy={i === 0 ? (labelLines.length === 1 ? '0.35em' : '-0.35em') : '1.2em'}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
};

export default DependencyGraph;
