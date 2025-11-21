import { StarType } from './types';

export const GALAXY_STAR_COUNT = 2000; // 增加粒子数以获得更好的视觉密度
export const UNIVERSE_WIDTH = 6000;
export const UNIVERSE_HEIGHT = 6000;

// 真实银河系比例：1 unit approx 10 light years for local bubble, scaled differently for galaxy view
// 为了视觉效果，我们采用混合比例：银河系宏观结构 + 太阳系附近的微观放大

export const STAR_COLORS: Record<StarType, string> = {
  [StarType.O]: '#9bb0ff', // 蓝超巨星
  [StarType.B]: '#aabfff', // 蓝白
  [StarType.A]: '#cad7ff', // 白
  [StarType.F]: '#f8f7ff', // 黄白
  [StarType.G]: '#fff4ea', // 黄 (太阳)
  [StarType.K]: '#ffd2a1', // 橙
  [StarType.M]: '#ffcc6f', // 红矮星/红巨星
  [StarType.BlackHole]: '#ffffff',
};

export const STAR_NAMES_PREFIX = [
  'HIP', 'HD', 'Kepler', 'Gliese', 'Trappist', 'Proxima', 'Wolf', 'Luyten', 'Ross'
];

// 真实的恒星数据 (相对于太阳的坐标，单位近似光年，视觉上会放大显示)
// 太阳位于银河系猎户座支臂
export const REAL_NEARBY_STARS = [
  { name: "太阳 (Sun)", type: StarType.G, temperature: 5778, x: 0, y: 0, r: 4, description: "我们的母恒星，位于银河系猎户座支臂的主序星。它是地球生命的能量来源，拥有八大行星。" },
  { name: "比邻星 (Proxima Centauri)", type: StarType.M, temperature: 3042, x: -4.2, y: -1, r: 2, description: "距离太阳最近的恒星，是一颗红矮星，位于半人马座方向。" },
  { name: "半人马座α A (Rigil Kentaurus)", type: StarType.G, temperature: 5790, x: -4.3, y: 0, r: 3.5, description: "南门二系统的主星，与太阳非常相似的黄矮星。" },
  { name: "天狼星 A (Sirius)", type: StarType.A, temperature: 9940, x: 8.6, y: -3, r: 4, description: "夜空中最亮的恒星，距离地球约 8.6 光年，是一颗蓝白色的主序星。" },
  { name: "织女星 (Vega)", type: StarType.A, temperature: 9602, x: 15, y: 20, r: 3.8, description: "天琴座最亮的星，夏季大三角之一。它是天文学上校准光度的标准星。" },
  { name: "牛郎星 (Altair)", type: StarType.A, temperature: 7550, x: 16, y: -5, r: 3.5, description: "天鹰座的主星，夏季大三角之一，自转速度极快，导致星体呈现扁平状。" },
  { name: "参宿四 (Betelgeuse)", type: StarType.M, temperature: 3500, x: 500, y: -100, r: 10, description: "猎户座的红超巨星，体积巨大，如果放在太阳系中心，其表面将延伸至木星轨道之外。" },
  { name: "参宿七 (Rigel)", type: StarType.B, temperature: 12100, x: 700, y: -300, r: 8, description: "猎户座最亮的星，一颗极其明亮的蓝超巨星，光度是太阳的数万倍。" },
  { name: "大角星 (Arcturus)", type: StarType.K, temperature: 4290, x: 20, y: 30, r: 5, description: "牧夫座最亮的星，也是北天球最亮的恒星，一颗橙色的红巨星。" },
  { name: "心宿二 (Antares)", type: StarType.M, temperature: 3400, x: -400, y: -200, r: 9, description: "天蝎座的心脏，一颗红超巨星，颜色火红，常被称为'火星的对手'。" },
  { name: "天津四 (Deneb)", type: StarType.A, temperature: 8525, x: 1500, y: 800, r: 7, description: "天鹅座的主星，夏季大三角之一。它是一颗极其遥远的白超巨星。" },
  { name: "毕宿五 (Aldebaran)", type: StarType.K, temperature: 3900, x: 65, y: -20, r: 5.5, description: "金牛座的主星，红巨星，位置在毕星团的前方。" },
  { name: "角宿一 (Spica)", type: StarType.B, temperature: 22400, x: 200, y: -100, r: 4, description: "室女座最亮的星，实际上是一对靠得很近的双星系统。" },
  { name: "北极星 (Polaris)", type: StarType.F, temperature: 6015, x: 300, y: 300, r: 4.5, description: "目前的小熊座勾陈一，最靠近北天极的亮星，是夜空导航的重要指引。" },
  { name: "老人星 (Canopus)", type: StarType.F, temperature: 7350, x: 200, y: -250, r: 6, description: "全天第二亮星，仅次于天狼星，是一颗黄白色的超巨星。" },
  { name: "北河三 (Pollux)", type: StarType.K, temperature: 4666, x: 33, y: 10, r: 3.5, description: "双子座中最亮的星，是一颗橙巨星，拥有至少一颗行星。" },
  { name: "北落师门 (Fomalhaut)", type: StarType.A, temperature: 8590, x: 25, y: -25, r: 3.5, description: "南鱼座的主星，周围有一个著名的尘埃盘，看起来像一只'眼睛'。" },
  { name: "巴纳德星 (Barnard's Star)", type: StarType.M, temperature: 3134, x: -4, y: 4, r: 1.8, description: "距离太阳第四近的恒星，自行运动速度极快。" },
  { name: "盾牌座UY (UY Scuti)", type: StarType.M, temperature: 3365, x: 2000, y: -1500, r: 12, description: "已知体积最大的恒星之一，一颗位于盾牌座的红超巨星。" },
];