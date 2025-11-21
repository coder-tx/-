import React from 'react';
import { CelestialBody } from '../types';
import { STAR_COLORS } from '../constants';

interface InfoPanelProps {
  selectedStar: CelestialBody | null;
  description: string;
  loading: boolean;
  onClose: () => void;
}

const InfoPanel: React.FC<InfoPanelProps> = ({ selectedStar, description, loading, onClose }) => {
  if (!selectedStar) return null;

  const starColor = STAR_COLORS[selectedStar.type];

  return (
    <div className="fixed right-0 top-0 h-full w-full md:w-[450px] bg-slate-950/95 backdrop-blur-xl border-l border-cyan-900/50 shadow-[0_0_50px_rgba(0,0,0,0.9)] z-30 flex flex-col overflow-hidden">
      
      {/* 背景扫描特效 */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
         <div className="w-full h-screen bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent animate-[scan_4s_linear_infinite] -translate-y-full"></div>
      </div>

      {/* 顶部装饰条 */}
      <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-purple-500 to-cyan-500 shrink-0 relative z-10"></div>

      {/* 标题区 */}
      <div className="p-6 flex justify-between items-start bg-gradient-to-b from-cyan-950/40 to-transparent shrink-0 relative z-10">
        <div>
            <h2 className="text-2xl md:text-3xl font-black font-sans tracking-wide text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
             {selectedStar.name}
            </h2>
            <div className="flex items-center gap-2 mt-1">
                <span className="inline-block w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: starColor }}></span>
                <p className="text-cyan-400 text-xs font-mono">目标已锁定 (TARGET LOCKED)</p>
            </div>
        </div>
        <button 
          onClick={onClose}
          className="p-2 text-cyan-500 hover:text-white hover:bg-cyan-900/50 rounded transition-all border border-transparent hover:border-cyan-500/30 cursor-pointer z-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* 内容滚动区 */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar relative z-10">
        
        {/* 全息投影可视化 */}
        <div className="relative h-48 w-full flex items-center justify-center border border-cyan-900/30 bg-black/40 rounded-lg overflow-hidden group">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
            
            {/* 星体渲染 */}
            <div 
              className="w-24 h-24 rounded-full relative z-10 shadow-[0_0_40px_var(--star-color)] group-hover:scale-110 transition-transform duration-700"
              style={{ backgroundColor: starColor, '--star-color': starColor } as React.CSSProperties}
            >
                <div className="absolute inset-0 rounded-full bg-white opacity-20 blur-md animate-pulse"></div>
            </div>
            
            {/* 轨道环 */}
            <div className="absolute w-40 h-40 border border-cyan-500/20 rounded-full animate-[spin_10s_linear_infinite]"></div>
            <div className="absolute w-56 h-56 border border-dashed border-cyan-500/10 rounded-full animate-[spin_20s_linear_infinite_reverse]"></div>
        </div>

        {/* 数据网格 */}
        <div className="grid grid-cols-2 gap-3">
           <MetricBox label="光谱类型" value={`${selectedStar.type} 型`} />
           <MetricBox label="表面温度" value={`${selectedStar.temperature.toLocaleString()} K`} />
           <MetricBox label="相对半径" value={`${selectedStar.r.toFixed(2)} R☉`} />
           <MetricBox label="星际坐标" value={`X:${selectedStar.x.toFixed(0)} Y:${selectedStar.y.toFixed(0)}`} />
        </div>

        {/* AI 分析区 */}
        <div className="space-y-2">
            <div className="flex items-center gap-2 mb-2">
                 <svg className="w-4 h-4 text-cyan-400" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"/></svg>
                 <h3 className="text-sm font-mono text-cyan-400 uppercase tracking-widest">星际数据库情报</h3>
            </div>
            
            <div className="relative bg-cyan-950/20 border border-cyan-500/20 p-5 rounded min-h-[160px] shadow-inner">
                {loading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-3">
                        <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                        <div className="text-cyan-500 text-xs font-mono animate-pulse">正在解密信号...</div>
                    </div>
                ) : (
                    <p className="text-slate-200 text-sm leading-relaxed font-sans text-justify">
                        {description}
                    </p>
                )}
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-cyan-500"></div>
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-cyan-500"></div>
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-cyan-500"></div>
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-cyan-500"></div>
            </div>
        </div>
      </div>
    </div>
  );
};

const MetricBox = ({ label, value }: { label: string, value: string }) => (
    <div className="bg-slate-900/60 p-3 rounded border border-white/5 hover:border-cyan-500/50 transition-colors group">
        <div className="text-[10px] text-slate-500 font-mono mb-1 group-hover:text-cyan-400">{label}</div>
        <div className="text-white font-semibold tracking-wide font-mono">{value}</div>
    </div>
);

export default InfoPanel;