import type { DemoScenario, Dream, DreamEdge, Entity } from "@/types/dream";

export const dreams: Dream[] = [
  {
    id: "dream_001",
    title: "无尽站台",
    date: "2026-01-14",
    raw_text: "我站在一个巨大的车站里，天空是紫色的。所有钟都停了，一个穿黑衣服的人站在远处。",
    summary: "你独自站在紫色天空下的巨大车站，凝视停摆的钟与远处沉默的黑衣人。",
    themes: ["等待", "寻找"],
    emotions: ["孤独", "焦虑"],
    dominant_emotion: "孤独",
    scenes: ["紫色天空下的站台", "所有钟停止走动", "黑衣人站在远处"],
    image: "station",
    imagePath: "/dreams/dream_001.png",
  },
  {
    id: "dream_002",
    title: "水下的旧家",
    date: "2026-02-02",
    raw_text: "我回到了小时候住过的家，但是整栋房子沉在清澈的海水下面。",
    summary: "你回到沉入清澈海水的童年旧家，在安静的房间里寻找熟悉的痕迹。",
    themes: ["回归", "探索"],
    emotions: ["怀念", "平静"],
    dominant_emotion: "平静",
    scenes: ["潜入清澈海水", "推开旧家的门", "在房间中寻找记忆"],
    image: "underwater",
    imagePath: "/dreams/dream_002.png",
  },
  {
    id: "dream_003",
    title: "没有窗户的列车",
    date: "2026-03-16",
    raw_text: "我坐上一辆没有窗户的列车。黑衣人坐在我的对面，但一直没有说话。",
    summary: "你登上一辆没有窗户的列车，黑衣人沉默地坐在对面，旅程不知去向。",
    themes: ["旅程", "等待"],
    emotions: ["焦虑", "好奇"],
    dominant_emotion: "焦虑",
    scenes: ["登上无窗列车", "与黑衣人对坐", "驶向未知方向"],
    image: "train",
    imagePath: "/dreams/dream_003.png",
  },
  {
    id: "dream_004",
    title: "海上的学校",
    date: "2026-06-21",
    raw_text: "我回到了高中，但整座学校建在海上。我一直在寻找以前的教室。",
    summary: "你回到一座漂浮在海上的高中，并不断寻找记忆中的教室。",
    themes: ["寻找", "回归"],
    emotions: ["焦虑", "怀念"],
    dominant_emotion: "怀念",
    scenes: ["走在学校走廊里", "透过窗户看到无边的海", "寻找过去的教室"],
    image: "school",
    imagePath: "/dreams/dream_004.png",
  },
  {
    id: "dream_005",
    title: "蓝色走廊",
    date: "2026-07-30",
    raw_text: "我走在一条很长的蓝色走廊里。两边全是学校课桌，窗外传来海浪声。",
    summary: "你独自穿过漫长的蓝色走廊，成排课桌与窗外海浪唤起熟悉感。",
    themes: ["寻找", "探索"],
    emotions: ["好奇", "怀念"],
    dominant_emotion: "怀念",
    scenes: ["走进蓝色走廊", "经过成排课桌", "听见窗外海浪"],
    image: "corridor",
    imagePath: "/dreams/dream_005.png",
  },
];

export const entities: Entity[] = [
  { id: "person_black", type: "person", name: "黑衣人", description: "总在遥远或封闭的旅途中沉默出现的人。" },
  { id: "person_mother", type: "person", name: "母亲", description: "与童年旧家相连的温和身影。" },
  { id: "person_friend", type: "person", name: "童年朋友", description: "来自校园记忆、总在走廊尽头出现的旧友。" },
  { id: "place_station", type: "place", name: "紫色车站", description: "天空永远是紫色、时间似乎已经停摆的巨大车站。" },
  { id: "place_underwater_home", type: "place", name: "水下旧家", description: "沉在清澈海水中，却依然保留童年布局的房子。" },
  { id: "place_sea_school", type: "place", name: "海上的学校", description: "被海水包围、具有熟悉校园结构的漂浮学校。" },
  { id: "symbol_clock", type: "symbol", name: "停止的钟", description: "停留在同一刻的钟，像一段未完成的等待。" },
  { id: "symbol_key", type: "symbol", name: "旧钥匙", description: "一把磨损的钥匙，可能打开被遗忘的房间。" },
  { id: "symbol_train", type: "symbol", name: "无窗列车", description: "没有出口也看不见终点的列车。" },
  { id: "symbol_desk", type: "symbol", name: "教室课桌", description: "反复出现在校园与走廊中的旧课桌。" },
];

export const dreamerEntity: Entity = {
  id: "dreamer_johnson",
  type: "dreamer",
  name: "梦者：「Johnson」",
  description: "所有梦境与记忆实体共同归属的意识中心。",
};

export const dreamerEdges: DreamEdge[] = dreams.map((dream) => ({
  source: dream.id,
  target: dreamerEntity.id,
  relation: "DREAMED_BY",
}));

export const edges: DreamEdge[] = [
  { source: "dream_001", target: "person_black", relation: "HAS_PERSON" },
  { source: "dream_001", target: "place_station", relation: "HAS_PLACE" },
  { source: "dream_001", target: "symbol_clock", relation: "HAS_SYMBOL" },
  { source: "dream_002", target: "person_mother", relation: "HAS_PERSON" },
  { source: "dream_002", target: "place_underwater_home", relation: "HAS_PLACE" },
  { source: "dream_002", target: "symbol_key", relation: "HAS_SYMBOL" },
  { source: "dream_003", target: "person_black", relation: "HAS_PERSON" },
  { source: "dream_003", target: "place_station", relation: "HAS_PLACE" },
  { source: "dream_003", target: "symbol_train", relation: "HAS_SYMBOL" },
  { source: "dream_004", target: "person_friend", relation: "HAS_PERSON" },
  { source: "dream_004", target: "place_sea_school", relation: "HAS_PLACE" },
  { source: "dream_004", target: "symbol_desk", relation: "HAS_SYMBOL" },
  { source: "dream_005", target: "place_sea_school", relation: "HAS_PLACE" },
  { source: "dream_005", target: "symbol_desk", relation: "HAS_SYMBOL" },
];

export const demoScenario: DemoScenario = {
  input: "昨晚我又回到了那所海上的学校。我走进一栋蓝色建筑，看见以前的同学站在走廊尽头。我手里还拿着一把红色雨伞，但完全不知道为什么。",
  dream: {
    id: "dream_006",
    title: "再次回到海上的学校",
    date: "2026-08-13",
    raw_text: "昨晚我又回到了那所海上的学校。我走进一栋蓝色建筑，看见以前的同学站在走廊尽头。我手里还拿着一把红色雨伞，但完全不知道为什么。",
    summary: "你重新回到海上的学校，并在蓝色走廊尽头再次看到童年朋友。",
    themes: ["回归", "寻找"],
    emotions: ["怀念", "焦虑"],
    dominant_emotion: "怀念",
    scenes: ["重返海上的学校", "走进蓝色建筑", "看见童年朋友", "握着红色雨伞"],
    image: "return",
    imagePath: "/dreams/dream_006.png",
  },
  people: ["童年朋友"],
  places: ["海上的学校"],
  symbols: ["红色雨伞"],
  resolution: [
    { name: "海上的学校", type: "place", status: "existing", note: "上次出现：6 月 21 日" },
    { name: "童年朋友", type: "person", status: "existing", note: "曾出现在 1 个梦境中" },
    { name: "红色雨伞", type: "symbol", status: "new", note: "创建新的象征节点" },
  ],
  echo: {
    echo_detected: true,
    related_dream: "dream_004",
    similarity: 0.92,
    shared_entities: ["海上的学校", "童年朋友"],
  },
};

export const newEntity: Entity = {
  id: "symbol_red_umbrella",
  type: "symbol",
  name: "红色雨伞",
  description: "第一次出现的鲜明象征，像一小片被带入海蓝梦境的暖色。",
};

export const newEdges: DreamEdge[] = [
  { source: "dream_006", target: "person_friend", relation: "HAS_PERSON" },
  { source: "dream_006", target: "place_sea_school", relation: "HAS_PLACE" },
  { source: "dream_006", target: "symbol_red_umbrella", relation: "HAS_SYMBOL" },
];

export const newDreamerEdge: DreamEdge = {
  source: demoScenario.dream.id,
  target: dreamerEntity.id,
  relation: "DREAMED_BY",
};

export const formatChineseDate = (date: string, compact = false) => {
  const parsed = new Date(`${date}T00:00:00`);
  const month = parsed.getMonth() + 1;
  const day = parsed.getDate();
  if (compact) return `${String(month).padStart(2, "0")} / ${String(day).padStart(2, "0")}`;
  return `${parsed.getFullYear()} 年 ${month} 月 ${day} 日`;
};
