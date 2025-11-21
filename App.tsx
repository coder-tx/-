import React, { useEffect, useState } from 'react';
import * as d3 from 'd3';
import GalaxyMap from './components/GalaxyMap';
import InfoPanel from './components/InfoPanel';
import { CelestialBody, GalaxyData, StarType } from './types';
import { UNIVERSE_HEIGHT, UNIVERSE_WIDTH, STAR_NAMES_PREFIX, REAL_NEARBY_STARS } from './constants';
import { generateGalaxyIntro, generateStarDescription } from './services/geminiService';

const App: React.FC = () => {
  const [galaxyData, setGalaxyData] = useState<GalaxyData>({ stars: [] });
  const [selectedStar, setSelectedStar] = useState<CelestialBody | null>(null);
  const [starDescription, setStarDescription] = useState<string>("");
  const [loadingDesc, setLoadingDesc] = useState<boolean>(false);
  const [introText, setIntroText] = useState<string>("");

  // 真实银河系生成算法
  useEffect(() => {
    const stars: CelestialBody[] = [];
    const centerX = UNIVERSE_WIDTH / 2;
    const centerY = UNIVERSE_HEIGHT / 2;
    const randomNormal = d3.randomNormal(0, 1);

    // 1. 银核 (Galactic Core) & 棒状结构 (The Bar)
    // 银河系是一个棒旋星系，核心呈棒状，角度约为 45 度
    const barLength = 1200;
    const barWidth = 350;
    const barAngle = Math.PI / 4; // 45度倾斜

    for (let i = 0; i < 600; i++) {
        const t = (Math.random() - 0.5) * 2; 
        const w = (Math.random() - 0.5) * 2; 
        
        // 椭圆棒
        if (t*t + w*w > 1) continue;

        // 核心更亮更密集
        const concentration = Math.pow(Math.random(), 3); // 聚集在中心
        const xBase = t * barLength * 0.5 * (1 - concentration * 0.5);
        const yBase = w * barWidth * 0.5 * (1 - Math.abs(t)*0.6); 

        const x = centerX + xBase * Math.cos(barAngle) - yBase * Math.sin(barAngle);
        const y = centerY + xBase * Math.sin(barAngle) + yBase * Math.cos(barAngle);

        stars.push({
            id: `core-${i}`,
            x: x + randomNormal() * 15,
            y: y + randomNormal() * 15,
            z: Math.random(),
            r: Math.random() * 2 + 1.5,
            name: `银核恒星 GCP-${i}`,
            type: Math.random() > 0.8 ? StarType.K : StarType.M, // 核心多为老年红/橙星
            color: '',
            temperature: 3500 + Math.random() * 1500
        });
    }

    // 2. 主要旋臂 (Spiral Arms)
    // 银河系主要有4条旋臂 + 猎户座支臂
    // 使用对数螺旋方程: r = a * e^(b * theta)
    const arms = [
        { name: "英仙座旋臂", angleOffset: 0, colorOffset: 0 },
        { name: "盾牌-半人马座旋臂", angleOffset: Math.PI, colorOffset: 0 },
        { name: "人马座旋臂", angleOffset: Math.PI * 0.5, colorOffset: 0.1 }, // 稍弱
        { name: "外缘旋臂 (Norma)", angleOffset: Math.PI * 1.5, colorOffset: 0.1 }
    ];

    arms.forEach((arm, armIndex) => {
        const points = 600; // 每条旋臂粒子数
        for (let i = 0; i < points; i++) {
            const t = i / points;
            // 角度从 0 到 2.5 PI
            const theta = t * Math.PI * 2.2; 
            
            // 模拟真实银河系的缠绕紧度
            const b = 0.25; 
            const r = 300 + Math.exp(b * theta) * 200; 

            if (r > UNIVERSE_WIDTH * 0.48) continue;

            const angle = theta + arm.angleOffset + barAngle;
            
            // 旋臂宽度随距离增加
            const spread = 40 + r * 0.12;
            const xSpread = randomNormal() * spread;
            const ySpread = randomNormal() * spread;

            const x = centerX + r * Math.cos(angle) + xSpread;
            const y = centerY + r * Math.sin(angle) + ySpread;

            // 恒星类型分布：外侧年轻（蓝），内侧老（黄/红）
            const rand = Math.random();
            let type = StarType.G;
            let radius = Math.random() * 1.5 + 0.8;

            if (rand > 0.92) { type = StarType.O; radius = 3.0; }
            else if (rand > 0.85) { type = StarType.B; radius = 2.5; }
            else if (rand > 0.7) { type = StarType.A; radius = 2; }
            else if (rand > 0.5) type = StarType.F;

            stars.push({
                id: `arm-${armIndex}-${i}`,
                x, y, z: Math.random(), r: radius,
                name: `${arm.name} 恒星-${Math.floor(Math.random()*999)}`,
                type, color: '', temperature: 5000
            });
        }
    });

    // 3. 猎户座支臂 (Orion Spur) & 太阳系定位
    // 太阳距离银心约 8.2 kpc。假设画面中心到边缘为 15kpc。
    // 猎户座支臂位于人马座旋臂和英仙座旋臂之间
    
    // 我们设定太阳在 (-800, -400) 这样的相对位置，处于棒的左下方
    const sunDistFromCenter = 1200; // 视觉单位
    const sunAngle = barAngle + Math.PI * 1.1; // 调整角度使其在旋臂间隙中

    const solarSystemX = centerX + Math.cos(sunAngle) * sunDistFromCenter;
    const solarSystemY = centerY + Math.sin(sunAngle) * sunDistFromCenter;

    // 填充猎户座支臂的背景星
    for(let i=0; i<150; i++) {
         const offset = (Math.random() - 0.5) * 400; // 长条状
         const width = randomNormal() * 60;
         
         // 沿着切线方向延伸
         const spurAngle = sunAngle + Math.PI/2; 
         
         const sx = solarSystemX + Math.cos(spurAngle) * offset + Math.cos(sunAngle) * width;
         const sy = solarSystemY + Math.sin(spurAngle) * offset + Math.sin(sunAngle) * width;

         stars.push({
            id: `spur-${i}`,
            x: sx, y: sy, z: 0, r: Math.random() * 1.5 + 0.5,
            name: `本地泡恒星-${i}`,
            type: StarType.G, color: '', temperature: 5500
         });
    }

    // 4. 插入真实的著名恒星 (Real Stars)
    REAL_NEARBY_STARS.forEach((star, idx) => {
        // 将真实数据的相对坐标 (光年) 映射到地图视觉坐标
        // 视觉上我们需要放大这块区域，否则它们会挤在一起
        const visualScale = 8.0; 
        
        stars.push({
            id: `real-${idx}`,
            x: solarSystemX + (star.x * visualScale),
            y: solarSystemY + (star.y * visualScale),
            z: 100, // 确保在上层
            r: star.r * 1.2, // 稍微突出显示
            name: star.name,
            type: star.type,
            color: '',
            temperature: star.temperature,
            description: star.description
        });
    });

    setGalaxyData({ stars });
    generateGalaxyIntro().then(setIntroText);
  }, []);

  // 点击处理
  const handleStarClick = async (star: CelestialBody) => {
    if (selectedStar?.id === star.id) return;
    
    setSelectedStar(star);
    setLoadingDesc(true);
    setStarDescription(star.description || ""); 
    
    if (!star.description) {
        setStarDescription(""); 
        // 只有非预设恒星才调用 AI 生成
        const desc = await generateStarDescription(star);
        setStarDescription(desc);
    }
    setLoadingDesc(false);
  };

  const handleClosePanel = () => {
    setSelectedStar(null);
  };

  return (
    <div className="relative w-screen h-screen bg-black font-sans overflow-hidden selection:bg-cyan-500 selection:text-white">
      
      {/* 顶部标题栏 */}
      <header className="absolute top-0 left-0 p-6 z-20 pointer-events-none w-full flex justify-between items-start bg-gradient-to-b from-black/90 to-transparent">
        <div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter drop-shadow-[0_0_25px_rgba(56,189,248,0.5)] font-mono">
              银河系 <span className="text-cyan-500 text-2xl align-top opacity-80">全景探索</span>
            </h1>
            <p className="text-cyan-100/70 text-xs md:text-sm mt-2 max-w-xl pointer-events-auto tracking-wide border-l-2 border-cyan-500 pl-3 font-sans shadow-black drop-shadow-md">
              {introText || "正在初始化银河系星图... 定位猎户座支臂... 太阳系数据加载中..."}
            </p>
        </div>
      </header>

      {/* 星图主区域 */}
      <main className="absolute inset-0 w-full h-full z-10">
        <GalaxyMap 
          data={galaxyData} 
          onStarClick={handleStarClick} 
          selectedStarId={selectedStar?.id || null}
        />
      </main>

      {/* 侧边信息面板 */}
      <InfoPanel 
        selectedStar={selectedStar} 
        description={starDescription} 
        loading={loadingDesc}
        onClose={handleClosePanel}
      />

      {/* 底部状态栏 */}
      <footer className="absolute bottom-0 w-full p-6 z-20 pointer-events-none flex justify-between items-end text-slate-500 text-[10px]">
         <div className="font-mono flex flex-col gap-1">
             <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-green-400/80">系统在线 // 数据源: GAIA DR3 & GEMINI AI</span>
             </div>
             <span>当前区域: 猎户座支臂 (本地泡) // 银经 0°</span>
         </div>
         <div className="text-right opacity-50 font-sans">
             <div>基于真实银河系结构建模</div>
             <div>双指/滚轮缩放 · 拖拽移动 · 点击恒星查看详情</div>
         </div>
      </footer>
    </div>
  );
};

export default App;