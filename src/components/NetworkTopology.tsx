import React, { useEffect, useState } from 'react';
import { Cpu, Zap, Activity, Info } from 'lucide-react';

interface NetworkTopologyProps {
  interactive?: boolean;
}

export const NetworkTopology: React.FC<NetworkTopologyProps> = ({ interactive = true }) => {
  const [pulseIndex, setPulseIndex] = useState(0);
  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null);
  const [speed, setSpeed] = useState<number>(400);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulseIndex((prev) => (prev + 1) % 5);
    }, speed);
    return () => clearInterval(interval);
  }, [speed]);

  const layers = [
    { id: 0, name: 'Input DICOM', details: '512x512 Mono2 Matrix', count: 6, x: 25, color: '#38bdf8' },
    { id: 1, name: 'Conv2D Block 1', details: '64 Filters • 3x3 • ReLU', count: 7, x: 80, color: '#f27d26' },
    { id: 2, name: 'ResNet Deep Layers', details: 'Residual Feature Maps', count: 8, x: 135, color: '#a855f7' },
    { id: 3, name: 'Dense Classifier', details: '14 Pathology Class Logits', count: 6, x: 190, color: '#ec4899' },
    { id: 4, name: 'Grad-CAM Layer', details: '14x14 Guided Attention Heatmap', count: 5, x: 245, color: '#4ade80' },
  ];

  interface Connection {
    id: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    fromLayer: number;
    toLayer: number;
    active: boolean;
  }

  const connections: Connection[] = [];

  layers.forEach((layer, lIdx) => {
    if (lIdx < layers.length - 1) {
      const nextLayer = layers[lIdx + 1];
      for (let i = 0; i < layer.count; i++) {
        const y1 = 20 + i * (100 / (layer.count - 1));
        for (let j = 0; j < nextLayer.count; j++) {
          const y2 = 20 + j * (100 / (nextLayer.count - 1));
          connections.push({
            id: `${lIdx}-${i}-${j}`,
            x1: layer.x,
            y1,
            x2: nextLayer.x,
            y2,
            fromLayer: lIdx,
            toLayer: lIdx + 1,
            active: lIdx === pulseIndex,
          });
        }
      }
    }
  });

  return (
    <div className="relative w-full flex flex-col items-center justify-center p-2 bg-[#050505] rounded-xl border border-[#1a1a1a] shadow-inner select-none">
      {/* Header bar */}
      <div className="w-full flex items-center justify-between mb-2 text-[10px] font-mono border-b border-[#1a1a1a] pb-1.5 px-1">
        <div className="flex items-center gap-1.5 text-[#f27d26] font-bold">
          <Cpu className="w-3.5 h-3.5 animate-pulse" />
          <span>CNN-V4 Neural Signal Flow</span>
        </div>
        <div className="flex items-center gap-2">
          {interactive && (
            <button
              onClick={() => setSpeed((s) => (s === 400 ? 200 : s === 200 ? 700 : 400))}
              className="px-2 py-0.5 rounded bg-[#111111] hover:bg-[#1a1a1a] border border-[#262626] text-[#a3a3a3] hover:text-white transition-colors cursor-pointer flex items-center gap-1"
            >
              <Zap className="w-3 h-3 text-[#f27d26]" />
              <span>{speed === 200 ? 'FAST' : speed === 700 ? 'SLOW' : 'NORM'}</span>
            </button>
          )}
          <span className="flex items-center gap-1 text-[#4ade80]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80] animate-ping" />
            <span>LIVE INFERENCE</span>
          </span>
        </div>
      </div>

      {/* SVG Canvas for Neural Network Pathways */}
      <svg className="w-full h-32" viewBox="0 0 270 140" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="activeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f27d26" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#4ade80" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Animated Connecting Pathways */}
        {connections.map((conn) => {
          const isHighlighted =
            conn.active ||
            (hoveredLayer !== null && (conn.fromLayer === hoveredLayer || conn.toLayer === hoveredLayer));

          return (
            <g key={conn.id}>
              {/* Base pathway line */}
              <line
                x1={conn.x1}
                y1={conn.y1}
                x2={conn.x2}
                y2={conn.y2}
                stroke={isHighlighted ? 'url(#activeGrad)' : '#1a1a1a'}
                strokeWidth={isHighlighted ? 1.4 : 0.5}
                opacity={isHighlighted ? 0.95 : 0.3}
                className="transition-all duration-300"
              />

              {/* Real-time stroke-dasharray signal particle flow */}
              {conn.active && (
                <line
                  x1={conn.x1}
                  y1={conn.y1}
                  x2={conn.x2}
                  y2={conn.y2}
                  stroke="#38bdf8"
                  strokeWidth={2}
                  strokeDasharray="4, 8"
                  opacity={0.9}
                  className="animate-dash"
                  style={{
                    animation: 'dashAnimation 0.8s linear infinite',
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Layer Nodes & Labels */}
        {layers.map((layer) => {
          const isLayerActive = layer.id === pulseIndex;
          const isHovered = hoveredLayer === layer.id;

          return (
            <g
              key={layer.id}
              onMouseEnter={() => setHoveredLayer(layer.id)}
              onMouseLeave={() => setHoveredLayer(null)}
              className="cursor-pointer"
            >
              {/* Layer Title Label at Top */}
              <text
                x={layer.x}
                y={8}
                textAnchor="middle"
                fill={isLayerActive ? '#ffffff' : '#737373'}
                fontSize="6"
                fontFamily="monospace"
                fontWeight={isLayerActive ? 'bold' : 'normal'}
              >
                {layer.name.split(' ')[0]}
              </text>

              {/* Vertical Layer Line Anchor */}
              <line
                x1={layer.x}
                y1={15}
                x2={layer.x}
                y2={125}
                stroke={layer.color}
                strokeWidth={0.5}
                strokeDasharray="2, 2"
                opacity={0.3}
              />

              {/* Nodes */}
              {Array.from({ length: layer.count }).map((_, nIdx) => {
                const cy = 20 + nIdx * (100 / (layer.count - 1));
                return (
                  <g key={nIdx}>
                    {/* Glowing outer halo if active */}
                    {(isLayerActive || isHovered) && (
                      <circle
                        cx={layer.x}
                        cy={cy}
                        r={6}
                        fill={layer.color}
                        opacity={0.25}
                        className="animate-ping"
                      />
                    )}

                    <circle
                      cx={layer.x}
                      cy={cy}
                      r={isLayerActive || isHovered ? 3.8 : 2.5}
                      fill={isLayerActive || isHovered ? layer.color : '#262626'}
                      stroke={isLayerActive ? '#ffffff' : '#0a0a0a'}
                      strokeWidth={1}
                      className="transition-all duration-200"
                    />
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>

      {/* Layer Inspector Bar / Stage Details */}
      <div className="w-full mt-1.5 pt-1 border-t border-[#1a1a1a] flex items-center justify-between text-[10px] font-mono text-[#737373]">
        {hoveredLayer !== null ? (
          <div className="flex items-center gap-1.5 text-white font-semibold animate-fadeIn">
            <Info className="w-3 h-3 text-[#f27d26]" />
            <span>
              Stage {hoveredLayer + 1}: <strong className="text-[#f27d26]">{layers[hoveredLayer].name}</strong> — {layers[hoveredLayer].details}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <span className="text-[#a3a3a3]">Active Prop: Stage {pulseIndex + 1} ({layers[pulseIndex].name})</span>
            <span className="text-[9px] text-[#f27d26] font-bold">14x14 Heatmap Active</span>
          </div>
        )}
      </div>

      <style>{`
        @keyframes dashAnimation {
          from {
            stroke-dashoffset: 24;
          }
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
};
