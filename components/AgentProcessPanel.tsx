"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BrainCircuit,
  Check,
  ChevronRight,
  CirclePlus,
  Database,
  GitBranch,
  ImageIcon,
  MapPin,
  MoonStar,
  Search,
  Sparkles,
  UserRound,
  Waves,
  X,
} from "lucide-react";
import { dreams } from "@/lib/dream-data";
import type { DemoStage, Dream, ExtractedEntity, EntityType } from "@/types/dream";
import { DreamArtworkImage } from "./DreamArtworkImage";

type Props = {
  stage: DemoStage;
  dream: Dream;
  extractedEntities: ExtractedEntity[];
  approvedEntityIds: string[];
  searchProgress: number;
  onExtractedChange: (entities: ExtractedEntity[]) => void;
  onToggleApproved: (id: string) => void;
  onInspectEntity: (entity: ExtractedEntity) => void;
  onConfirmExtraction: () => void;
  onConfirmSearch: () => void;
  onConfirmVisualization: () => void;
};

const understandingSteps = ["识别梦境场景", "提取人物", "提取地点", "寻找特殊元素", "分析情绪与主题"];

const searchTasks = [
  { label: "切分梦境片段并生成语义向量", short: "语义编码", icon: Sparkles },
  { label: "通过 RAG 检索相似梦境内容", short: "RAG 检索", icon: Database },
  { label: "在知识图谱中推理相关场景与人物", short: "图谱推理", icon: GitBranch },
  { label: "比对实体描述与历史意象", short: "实体消歧", icon: Search },
  { label: "整理可召回记忆，等待你的确认", short: "召回完成", icon: Check },
];

const typeMeta: Record<Exclude<EntityType, "dreamer">, { label: string; icon: typeof UserRound }> = {
  person: { label: "人物", icon: UserRound },
  place: { label: "地点", icon: MapPin },
  symbol: { label: "象征", icon: Sparkles },
};

export const searchTaskCount = searchTasks.length;
const visualizationDelay = 2_800;

export function AgentProcessPanel({
  stage,
  dream,
  extractedEntities,
  approvedEntityIds,
  searchProgress,
  onExtractedChange,
  onToggleApproved,
  onInspectEntity,
  onConfirmExtraction,
  onConfirmSearch,
  onConfirmVisualization,
}: Props) {
  const [newType, setNewType] = useState<Exclude<EntityType, "dreamer">>("symbol");
  const [newName, setNewName] = useState("");
  const [visualReady, setVisualReady] = useState(false);
  const resultsReady = searchProgress >= searchTasks.length;

  useEffect(() => {
    if (stage !== "visualizing") return;

    const reveal = window.setTimeout(() => setVisualReady(true), visualizationDelay);

    return () => window.clearTimeout(reveal);
  }, [stage]);

  const addEntity = () => {
    const name = newName.trim();
    if (!name) return;
    const id = `custom_${Date.now()}`;
    onExtractedChange([
      ...extractedEntities,
      {
        id,
        type: newType,
        name,
        description: `${name}是你从这段梦境中补充的意象，等待梦境地图建立它与其他记忆的联系。`,
        status: "new",
        resolvedEntityId: `entity_${id}`,
        note: "由你补充 · 将创建新实体",
      },
    ]);
    setNewName("");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-backdrop process-backdrop"
    >
      <motion.section
        layout
        initial={{ y: 20, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        className={`process-panel glass-panel process-stage-${stage}`}
        aria-live="polite"
      >
        <div className="agent-orbit" aria-hidden="true">
          <span /><span /><i><BrainCircuit size={25} strokeWidth={1.3} /></i>
        </div>

        <div className="process-title">
          <span>{stage === "visualizing" ? "DREAM IMAGER" : stage === "searching" ? "DREAM CARTOGRAPHER" : "DREAM PARSER"}</span>
          <h2>
            {stage === "visualizing"
              ? visualReady ? "梦境影像已生成" : "正在让这段梦慢慢显影……"
              : stage === "searching"
              ? resultsReady ? "寻迹完成，请确认召回的记忆" : "正在循迹你的梦境地图……"
              : stage === "extracting" ? "这些意象提取得准确吗？" : "正在理解你的梦……"}
          </h2>
        </div>

        <div className="stage-track">
          {[["understanding", "理解"], ["extracting", "提取"], ["searching", "循迹"], ["visualizing", "成像"]].map(([key, label], index) => {
            const current = ["understanding", "extracting", "searching", "visualizing"].indexOf(stage);
            return (
              <div key={key} className={current >= index ? "done" : ""}>
                <i>{current > index ? <Check size={10} /> : index + 1}</i>
                <span>{label}</span>
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {stage === "understanding" && (
            <motion.div key="understanding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -8 }} className="understanding-list">
              {understandingSteps.map((item, index) => (
                <motion.p
                  key={item}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.75, duration: 0.72, ease: "easeOut" }}
                >
                  <Check size={13} /> {item}
                </motion.p>
              ))}
            </motion.div>
          )}

          {stage === "extracting" && (
            <motion.div key="extracting" className="extraction-review" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="review-instruction">删去错误意象，或补上梦里仍然重要的人、地点和象征。</p>
              <div className="extracted-review-list">
                {!extractedEntities.length && (
                  <div className="process-empty-state">
                    <MoonStar size={15} /> 暂不保留任何实体；你仍可继续记录这段梦。
                  </div>
                )}
                {extractedEntities.map((item, index) => {
                  const Icon = typeMeta[item.type].icon;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.78, duration: 0.66, ease: "easeOut" }}
                    >
                      <span className={`resolution-icon ${item.type}`}><Icon size={14} /></span>
                      <p><small>{typeMeta[item.type].label}</small><strong>{item.name}</strong></p>
                      <button
                        type="button"
                        className="remove-extraction"
                        onClick={() => onExtractedChange(extractedEntities.filter((entity) => entity.id !== item.id))}
                        aria-label={`删除${item.name}`}
                      ><X size={14} /> 删除</button>
                    </motion.div>
                  );
                })}
              </div>

              <div className="add-extracted-entity">
                <label htmlFor="entity-type">添加实体</label>
                <select id="entity-type" value={newType} onChange={(event) => setNewType(event.target.value as typeof newType)}>
                  <option value="person">人物</option>
                  <option value="place">地点</option>
                  <option value="symbol">象征</option>
                </select>
                <input
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter") addEntity(); }}
                  placeholder="输入遗漏的意象…"
                  aria-label="新增实体名称"
                />
                <button type="button" onClick={addEntity} disabled={!newName.trim()}><CirclePlus size={14} /> 添加</button>
              </div>

              <div className="parser-context-summary">
                <span><Waves size={13} /> 情绪 <strong>怀念 · 焦虑</strong></span>
                <span><Sparkles size={13} /> 主题 <strong>回归 · 寻找</strong></span>
              </div>
              <button className="primary-button process-confirm" onClick={onConfirmExtraction}>
                确认提取结果 <ChevronRight size={15} />
              </button>
            </motion.div>
          )}

          {stage === "searching" && (
            <motion.div key="searching" className="search-review" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="search-progress-tags" aria-label="寻迹进度">
                {searchTasks.map((task, index) => {
                  const Icon = task.icon;
                  const state = searchProgress > index ? "done" : searchProgress === index ? "active" : "waiting";
                  return (
                    <motion.span key={task.short} className={state} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.18 }}>
                      {state === "done" ? <Check size={11} /> : <Icon size={11} />}{task.short}
                    </motion.span>
                  );
                })}
              </div>

              {!resultsReady ? (
                <div className="cartographer-working">
                  <span className="search-radar"><i /><Search size={20} /></span>
                  <strong>{searchTasks[Math.min(searchProgress, searchTasks.length - 1)].label}</strong>
                  <small>正在穿行于 5 段历史梦境与 10 个记忆实体</small>
                </div>
              ) : (
                <motion.div className="search-results" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <section className="recalled-dreams">
                    <div className="result-heading"><span>召回的相似梦境</span><small>RAG TOP 2</small></div>
                    {[dreams[3], dreams[4]].map((dream, index) => (
                      <article key={dream.id}>
                        <span className={`recall-thumb art-${dream.image} ${dream.imagePath ? "has-image" : ""}`}>
                          <DreamArtworkImage dream={dream} />
                          <i />
                        </span>
                        <p><strong>{dream.title}</strong><small>{dream.summary}</small></p>
                        <em>{index === 0 ? "92%" : "76%"}</em>
                      </article>
                    ))}
                  </section>

                  <section className="recalled-entities">
                    <div className="result-heading"><span>召回与新生成实体</span><small>点击查看详情 · 勾选决定是否加入</small></div>
                    {!extractedEntities.length && (
                      <div className="process-empty-state search-empty-state">
                        <MoonStar size={15} /> 没有待加入实体；Dream 将仅连接到梦者。
                      </div>
                    )}
                    {extractedEntities.map((item, index) => {
                      const Icon = typeMeta[item.type].icon;
                      const approved = approvedEntityIds.includes(item.id);
                      return (
                        <motion.article key={item.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.65 }} className={approved ? "approved" : "excluded"}>
                          <button type="button" className="entity-inspect" onClick={() => onInspectEntity(item)}>
                            <span className={`resolution-icon ${item.type}`}><Icon size={14} /></span>
                            <p><strong>{item.name}</strong><small>{item.note}</small></p>
                          </button>
                          <span className={`resolution-status ${item.status}`}>{item.status === "existing" ? "已召回" : "新实体"}</span>
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={approved}
                            className="entity-approval"
                            onClick={() => onToggleApproved(item.id)}
                          ><i>{approved && <Check size={11} />}</i>{approved ? "将加入" : "不加入"}</button>
                        </motion.article>
                      );
                    })}
                  </section>
                  <button className="primary-button process-confirm search-confirm" onClick={onConfirmSearch}>
                    确认寻迹结果，开始成像 <ChevronRight size={15} />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {stage === "visualizing" && (
            <motion.div
              key="visualizing"
              className={`visualization-review ${visualReady ? "is-ready" : "is-loading"}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              {!visualReady ? (
                <div className="visualization-loading-card" role="status" aria-label="梦境影像生成中">
                  <div className="visualization-portal" aria-hidden="true">
                    <span className="visualization-orbit visualization-orbit-one" />
                    <span className="visualization-orbit visualization-orbit-two" />
                    <span className="visualization-scan" />
                    <ImageIcon size={28} strokeWidth={1.1} />
                  </div>
                  <p className="visualization-loading-copy">
                    <strong>梦境影像生成中</strong>
                    <span>正在重构记忆中的光线与空间</span>
                  </p>
                  <div className="visualization-progress" aria-hidden="true">
                    <i />
                  </div>
                  <div className="visualization-tasks" aria-hidden="true">
                    <span><Sparkles size={11} /> 匹配梦境意象</span>
                    <span><Waves size={11} /> 调和情绪色彩</span>
                    <span><ImageIcon size={11} /> 重构记忆画面</span>
                  </div>
                  <small>海上的学校 · 蓝色走廊 · 童年朋友 · 红色雨伞</small>
                </div>
              ) : (
                <motion.figure
                  className="generated-dream-card"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                >
                  <span className="generated-dream-media">
                    <DreamArtworkImage dream={dream} alt={`${dream.title}的梦境影像`} />
                    <i aria-hidden="true" />
                  </span>
                  <figcaption>
                    <span>NEW DREAM VISUAL</span>
                    <strong>{dream.title}</strong>
                    <p>{dream.summary}</p>
                  </figcaption>
                </motion.figure>
              )}
              {visualReady && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  className="primary-button process-confirm visualization-confirm"
                  onClick={onConfirmVisualization}
                >
                  确认影像并加入 Dream Map <ChevronRight size={15} />
                </motion.button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
}
