import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { CelestialBody, GalaxyData } from '../types';
import { STAR_COLORS, UNIVERSE_HEIGHT, UNIVERSE_WIDTH } from '../constants';

interface GalaxyMapProps {
  data: GalaxyData;
  onStarClick: (star: CelestialBody) => void;
  selectedStarId: string | null;
}

const GalaxyMap: React.FC<GalaxyMapProps> = ({ data, onStarClick, selectedStarId }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomBehavior = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const gRef = useRef<d3.Selection<SVGGElement, unknown, null, undefined> | null>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || data.stars.length === 0) return;

    const container = containerRef.current;
    // 获取精确的像素尺寸
    const width = container.clientWidth;
    const height = container.clientHeight;

    const svg = d3.select(svgRef.current);
    
    // 1. 清理旧内容和监听器
    svg.selectAll("*").remove();
    svg.on(".zoom", null); // 移除旧的 zoom 监听器

    // 设置 SVG 尺寸而非 viewBox，避免坐标系混淆
    svg.attr("width", width)
       .attr("height", height)
       .style("background", "transparent");

    // --- 滤镜定义 ---
    const defs = svg.append("defs");

    // 恒星光晕
    const starGlow = defs.append("filter")
      .attr("id", "star-glow")
      .attr("x", "-50%")
      .attr("y", "-50%")
      .attr("width", "200%")
      .attr("height", "200%");
    starGlow.append("feGaussianBlur").attr("stdDeviation", "2.5").attr("result", "coloredBlur");
    const merge = starGlow.append("feMerge");
    merge.append("feMergeNode").attr("in", "coloredBlur");
    merge.append("feMergeNode").attr("in", "SourceGraphic");

    // 银河尘埃虚化
    const dustBlur = defs.append("filter")
        .attr("id", "dust-blur")
        .attr("stdDeviation", "40"); // 强模糊

    // --- 主图层 ---
    const g = svg.append("g").attr("class", "universe-layer");
    gRef.current = g;

    // 1. 银心光晕 (Galactic Core Glow)
    g.append("circle")
        .attr("cx", UNIVERSE_WIDTH / 2)
        .attr("cy", UNIVERSE_HEIGHT / 2)
        .attr("r", 800)
        .style("fill", "#fdb96e") // 金黄色核心
        .style("opacity", 0.12)
        .style("filter", "url(#dust-blur)");
    
    g.append("ellipse")
        .attr("cx", UNIVERSE_WIDTH / 2)
        .attr("cy", UNIVERSE_HEIGHT / 2)
        .attr("rx", 400)
        .attr("ry", 200)
        .attr("transform", `rotate(45, ${UNIVERSE_WIDTH/2}, ${UNIVERSE_HEIGHT/2})`)
        .style("fill", "#fff") 
        .style("opacity", 0.25)
        .style("filter", "url(#dust-blur)");

    // 2. 尘埃带渲染 (Dust Lanes)
    const nebulaData = data.stars.filter((_, i) => i % 12 === 0); 
    g.append("g")
     .selectAll("circle.dust")
     .data(nebulaData)
     .enter()
     .append("circle")
     .attr("cx", d => d.x)
     .attr("cy", d => d.y)
     .attr("r", d => d.r * 25) 
     .style("fill", d => d.name.includes("core") ? "#fdba74" : "#818cf8") 
     .style("opacity", 0.04) 
     .style("filter", "url(#dust-blur)")
     .style("pointer-events", "none");

    // 3. 恒星层
    g.append("g")
      .selectAll<SVGCircleElement, CelestialBody>("circle.star")
      .data(data.stars)
      .enter()
      .append("circle")
      .attr("class", "star")
      .attr("id", (d) => `star-${d.id}`)
      .attr("cx", (d) => d.x)
      .attr("cy", (d) => d.y)
      .attr("r", (d) => d.r)
      .style("fill", (d) => STAR_COLORS[d.type])
      .style("opacity", (d) => {
          if (d.name.includes("太阳") || d.name.includes("Sun")) return 1;
          if (d.id.startsWith("real")) return 0.9;
          return 0.8;
      })
      .style("cursor", "pointer")
      .append("title").text(d => d.name);

    // 交互事件
    g.selectAll("circle.star")
      .on("mouseover", function(event, d: any) {
          d3.select(this)
            .transition().duration(200)
            .attr("r", d.r * 2.5)
            .style("fill", "#ffffff")
            .style("filter", "url(#star-glow)");
      })
      .on("mouseout", function(event, d: any) {
          if (selectedStarId !== d.id) {
            d3.select(this)
                .transition().duration(500)
                .attr("r", d.r)
                .style("fill", STAR_COLORS[d.type])
                .style("filter", "none");
          }
      })
      .on("click", (event, d: any) => {
        event.stopPropagation(); 
        onStarClick(d);
      });
    
    // 4. 太阳系特异性标记 (HUD Style Marker)
    const sun = data.stars.find(s => s.name.includes("Sun") || s.name.includes("太阳"));
    if (sun) {
        const sunGroup = g.append("g")
            .attr("transform", `translate(${sun.x}, ${sun.y})`)
            .style("pointer-events", "none");

        // A. 持续扩散的雷达波 (Ping)
        sunGroup.append("circle")
            .attr("r", 10)
            .style("fill", "none")
            .style("stroke", "#0ea5e9") // Sky Blue
            .style("stroke-width", 1.5)
            .style("opacity", 0.8)
            .append("animate")
            .attr("attributeName", "r")
            .attr("from", "10")
            .attr("to", "80")
            .attr("dur", "3s")
            .attr("repeatCount", "indefinite");
        
        sunGroup.append("circle")
            .attr("r", 10)
            .style("fill", "none")
            .style("stroke", "#0ea5e9")
            .style("stroke-width", 0.5)
            .style("opacity", 0.8)
            .append("animate")
            .attr("attributeName", "opacity")
            .attr("values", "0.8; 0")
            .attr("dur", "3s")
            .attr("repeatCount", "indefinite");

        // B. 旋转的虚线瞄准环
        sunGroup.append("circle")
            .attr("r", 35)
            .style("fill", "none")
            .style("stroke", "#ffffff")
            .style("stroke-width", 1)
            .style("stroke-dasharray", "4, 6") // 虚线
            .style("opacity", 0.4)
            .append("animateTransform")
            .attr("attributeName", "transform")
            .attr("type", "rotate")
            .attr("from", "0 0 0")
            .attr("to", "360 0 0")
            .attr("dur", "30s")
            .attr("repeatCount", "indefinite");

        // C. 括弧锁定框 (Brackets)
        const bracketSize = 25;
        const offset = 20;
        // 左上
        sunGroup.append("path")
            .attr("d", `M -${offset} -${offset + 10} L -${offset} -${offset} L -${offset + 10} -${offset}`)
            .style("stroke", "#facc15") // Yellow/Gold
            .style("stroke-width", 2)
            .style("fill", "none");
        // 右下
        sunGroup.append("path")
            .attr("d", `M ${offset} ${offset + 10} L ${offset} ${offset} L ${offset + 10} ${offset}`)
            .style("stroke", "#facc15")
            .style("stroke-width", 2)
            .style("fill", "none");

        // D. 标记线和文字
        sunGroup.append("line")
            .attr("x1", 25)
            .attr("y1", -25)
            .attr("x2", 60)
            .attr("y2", -60)
            .style("stroke", "#facc15")
            .style("stroke-width", 1);
        
        sunGroup.append("line")
            .attr("x1", 60)
            .attr("y1", -60)
            .attr("x2", 140)
            .attr("y2", -60)
            .style("stroke", "#facc15")
            .style("stroke-width", 1);

        sunGroup.append("text")
            .attr("x", 65)
            .attr("y", -70)
            .text("太阳系 (当前位置)")
            .attr("fill", "#facc15")
            .attr("font-family", "monospace")
            .attr("font-size", "14px")
            .attr("font-weight", "bold")
            .style("text-shadow", "0px 0px 5px rgba(250, 204, 21, 0.5)");
        
        sunGroup.append("text")
            .attr("x", 65)
            .attr("y", -45)
            .text("SOLAR SYSTEM")
            .attr("fill", "#facc15")
            .attr("font-family", "monospace")
            .attr("font-size", "10px")
            .style("opacity", 0.8);
    }

    // --- 缩放控制 ---
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.05, 100]) // 扩大缩放范围，防止初始化比例被截断
      .on("start", (event) => {
          // 关键：如果是用户手动操作（有 sourceEvent），则中断当前的飞入动画
          if (event.sourceEvent) {
             svg.interrupt(); 
          }
      })
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
    
    zoomBehavior.current = zoom;
    svg.call(zoom);

    // --- 开场镜头动画 ---
    const focusX = sun ? sun.x : UNIVERSE_WIDTH / 2;
    const focusY = sun ? sun.y : UNIVERSE_HEIGHT / 2;
    
    // 调整初始比例，确保能够看到全貌
    const initialFitScale = Math.min(width, height) / UNIVERSE_WIDTH;
    const startScale = initialFitScale * 0.8; 
    const startX = width / 2 - (UNIVERSE_WIDTH / 2) * startScale;
    const startY = height / 2 - (UNIVERSE_HEIGHT / 2) * startScale;

    // 结束位置：推进到太阳系
    const endScale = 1.2; 
    const endX = width / 2 - focusX * endScale;
    const endY = height / 2 - focusY * endScale;

    // 立即设置初始位置
    svg.call(zoom.transform, d3.zoomIdentity.translate(startX, startY).scale(startScale));

    // 延迟执行飞入动画
    svg.transition()
       .delay(800)
       .duration(3500)
       .ease(d3.easeExpOut)
       .call(zoom.transform, d3.zoomIdentity.translate(endX, endY).scale(endScale));

  }, [data]); 

  // 选中恒星时的镜头移动
  useEffect(() => {
     if (!svgRef.current || !zoomBehavior.current || !gRef.current || !containerRef.current || !selectedStarId) return;
     
     const svg = d3.select(svgRef.current);
     const { width, height } = containerRef.current.getBoundingClientRect();
     const star = data.stars.find(s => s.id === selectedStarId);
     
     if (!star) return;

     const scale = 4; 
     const x = width / 2 - star.x * scale;
     const y = height / 2 - star.y * scale;

     const g = gRef.current;
     
     // 高亮选中的恒星
     g.selectAll("circle.star").style("opacity", 0.4).style("filter", "none");
     g.select(`#star-${selectedStarId}`)
        .style("opacity", 1)
        .style("fill", "#fff")
        .style("filter", "url(#star-glow)")
        .attr("r", (d: any) => d.r * 4); 

     // 平滑移动
     svg.transition()
        .duration(1500)
        .call(zoomBehavior.current.transform, d3.zoomIdentity.translate(x, y).scale(scale));

  }, [selectedStarId, data.stars]);

  return (
    <div ref={containerRef} className="w-full h-full bg-black overflow-hidden relative select-none">
        <div className="absolute inset-0 z-0 opacity-60 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
        <svg 
            ref={svgRef} 
            className="w-full h-full block cursor-move z-10 relative active:cursor-grabbing"
        ></svg>
    </div>
  );
};

export default GalaxyMap;