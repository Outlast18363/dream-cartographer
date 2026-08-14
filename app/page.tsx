"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { MoonStar, Plus, Radio, Sparkles } from "lucide-react";
import { DreamMap } from "@/components/DreamMap";
import { DreamTimeline } from "@/components/DreamTimeline";
import { DreamDetailPanel } from "@/components/DreamDetailPanel";
import { AddDreamModal } from "@/components/AddDreamModal";
import { AgentProcessPanel } from "@/components/AgentProcessPanel";
import { DreamEchoOverlay } from "@/components/DreamEchoOverlay";
import { EntityDetailPanel } from "@/components/EntityDetailPanel";
import {
  demoScenario,
  dreamerEdges,
  dreamerEntity,
  dreams,
  edges,
  entities,
  newEntity,
} from "@/lib/dream-data";
import type { DemoStage, Dream, DreamEdge, Entity, ExtractedEntity } from "@/types/dream";

const stageLabels: Record<DemoStage, string> = {
  idle: "梦境地图已同步",
  understanding: "正在理解梦境",
  extracting: "正在提取记忆",
  searching: "正在搜索梦境地图",
  visualizing: "正在生成梦境影像",
  integrating: "正在重建记忆星图",
  echo: "检测到 Dream Echo",
  complete: "新梦境已收录",
};

const initialExtractedEntities: ExtractedEntity[] = [
  {
    id: "extract_person_friend",
    type: "person",
    name: "童年朋友",
    description: entities.find((item) => item.id === "person_friend")?.description ?? "来自校园记忆的旧友。",
    status: "existing",
    resolvedEntityId: "person_friend",
    note: "图谱中已有 · 曾出现在 1 个梦境中",
  },
  {
    id: "extract_place_school",
    type: "place",
    name: "海上的学校",
    description: entities.find((item) => item.id === "place_sea_school")?.description ?? "漂浮在海上的学校。",
    status: "existing",
    resolvedEntityId: "place_sea_school",
    note: "图谱中已有 · 上次出现于 6 月 21 日",
  },
  {
    id: "extract_symbol_umbrella",
    type: "symbol",
    name: "红色雨伞",
    description: newEntity.description,
    status: "new",
    resolvedEntityId: newEntity.id,
    note: "未发现历史记录 · 将创建新实体",
  },
];

const relationForType = (type: ExtractedEntity["type"]): DreamEdge["relation"] => {
  if (type === "person") return "HAS_PERSON";
  if (type === "place") return "HAS_PLACE";
  return "HAS_SYMBOL";
};

export default function Home() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [input, setInput] = useState(demoScenario.input);
  const [stage, setStage] = useState<DemoStage>("idle");
  const [integrationStep, setIntegrationStep] = useState(0);
  const [selectedDream, setSelectedDream] = useState<Dream | null>(null);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [focusedDreamId, setFocusedDreamId] = useState<string | null>(null);
  const [focusRequestId, setFocusRequestId] = useState(0);
  const [extractedEntities, setExtractedEntities] = useState<ExtractedEntity[]>(initialExtractedEntities);
  const [approvedEntityIds, setApprovedEntityIds] = useState<string[]>(initialExtractedEntities.map((item) => item.id));
  const [searchProgress, setSearchProgress] = useState(0);
  const [inspectedProcessEntity, setInspectedProcessEntity] = useState<Entity | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const isRunning = ["understanding", "extracting", "searching", "visualizing", "integrating"].includes(stage);
  const showNewDream = integrationStep >= 1 || stage === "echo" || stage === "complete";
  const approvedEntities = extractedEntities.filter((item) => approvedEntityIds.includes(item.id));
  const integratedEntities: Entity[] = approvedEntities
    .filter((item) => item.status === "new")
    .map((item) => item.resolvedEntityId === newEntity.id
      ? newEntity
      : { id: item.resolvedEntityId, type: item.type, name: item.name, description: item.description });
  const echoSharedEntities = approvedEntities
    .filter((item) => item.status === "existing")
    .map((item) => entities.find((entity) => entity.id === item.resolvedEntityId))
    .filter((entity): entity is Entity => entity !== undefined);
  const integrationEdges: DreamEdge[] = approvedEntities.map((item) => ({
    source: demoScenario.dream.id,
    target: item.resolvedEntityId,
    relation: relationForType(item.type),
  }));
  const allEntities = [...entities, dreamerEntity, ...integratedEntities];
  const selectedEntity = allEntities.find((item) => item.id === selectedEntityId) ?? null;
  const visibleDreams = showNewDream ? [...dreams, demoScenario.dream] : dreams;
  const visibleEntityEdges: DreamEdge[] = [
    ...edges,
    ...dreamerEdges,
    ...(showNewDream ? integrationEdges : []),
    ...(showNewDream ? [{ source: demoScenario.dream.id, target: dreamerEntity.id, relation: "DREAMED_BY" as const }] : []),
  ];

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const schedule = (callback: () => void, delay: number) => {
    timers.current.push(setTimeout(callback, delay));
  };

  const startDreamProcess = () => {
    if (!input.trim()) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setIsAddOpen(false);
    setSelectedDream(null);
    setSelectedEntityId(null);
    setInspectedProcessEntity(null);
    setFocusedDreamId(null);
    setIntegrationStep(0);
    setExtractedEntities(initialExtractedEntities);
    setApprovedEntityIds(initialExtractedEntities.map((item) => item.id));
    setSearchProgress(0);
    setStage("understanding");

    schedule(() => setStage("extracting"), 5_150);
  };

  const confirmExtraction = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setApprovedEntityIds(extractedEntities.map((item) => item.id));
    setSearchProgress(0);
    setStage("searching");
    [1, 2, 3, 4, 5].forEach((progress) => {
      schedule(() => setSearchProgress(progress), progress * 1_700);
    });
  };

  const confirmSearch = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setInspectedProcessEntity(null);
    setStage("visualizing");
  };

  const confirmVisualization = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStage("integrating");
    schedule(() => setIntegrationStep(1), 220);
    schedule(() => setIntegrationStep(2), 820);
    schedule(() => setIntegrationStep(3), 1_420);
    integrationEdges.forEach((_, index) => schedule(() => setIntegrationStep(4 + index), 2_050 + index * 520));
    schedule(() => setStage("echo"), 2_850 + integrationEdges.length * 520);
  };

  const inspectExtractedEntity = (candidate: ExtractedEntity) => {
    const existing = entities.find((item) => item.id === candidate.resolvedEntityId);
    setInspectedProcessEntity(existing ?? (candidate.resolvedEntityId === newEntity.id
      ? newEntity
      : {
          id: candidate.resolvedEntityId,
          type: candidate.type,
          name: candidate.name,
          description: candidate.description,
        }));
  };

  const openAddDream = () => {
    if (isRunning) return;
    setInput(demoScenario.input);
    setIsAddOpen(true);
  };

  const openRelatedDream = () => {
    const related = dreams.find((dream) => dream.id === demoScenario.echo.related_dream) ?? null;
    setSelectedDream(related);
    setStage("complete");
  };

  return (
    <main className="somnia-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="ambient ambient-three" />
      <div className="noise" />

      <header className="topbar">
        <Link className="brand" href="/" aria-label="SOMNIA 梦屿首页">
          <span className="brand-mark"><MoonStar size={18} strokeWidth={1.5} /></span>
          <span>
            <strong>SOMNIA</strong>
            <small>梦屿 · DREAM CARTOGRAPHER</small>
          </span>
        </Link>

        <div className={`system-status stage-${stage}`}>
          <i><Radio size={12} /></i>
          <span>{stageLabels[stage]}</span>
        </div>

        <button className="primary-button add-dream-button" onClick={openAddDream} disabled={isRunning}>
          <Plus size={16} />
          <span>{showNewDream ? "再次记录" : "记录梦境"}</span>
        </button>
      </header>

      <div className="workspace">
        <DreamTimeline
          selectedDreamId={selectedDream?.id}
          showNewDream={showNewDream}
          onSelect={(dream) => {
            setSelectedDream(dream);
            setSelectedEntityId(null);
            setFocusedDreamId(dream.id);
            setFocusRequestId((current) => current + 1);
            if (stage === "echo") setStage("complete");
          }}
        />

        <section className="map-workspace">
          <DreamMap
            stage={stage}
            integrationStep={integrationStep}
            integratedEntities={integratedEntities}
            integrationEdges={integrationEdges}
            selectedEntityId={selectedEntityId}
            focusedDreamId={focusedDreamId}
            focusRequestId={focusRequestId}
            onEntitySelect={(id) => {
              setSelectedEntityId(id);
              if (id) setSelectedDream(null);
              if (id) setFocusedDreamId(null);
            }}
            onDreamSelect={(dream) => {
              setSelectedDream(dream);
              setFocusedDreamId(dream.id);
              if (stage === "echo") setStage("complete");
            }}
          />

          <AnimatePresence>
            {selectedEntityId && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="entity-focus-note glass-panel"
              >
                <Sparkles size={13} /> 已高亮所有与这段记忆相连的梦
              </motion.div>
            )}
          </AnimatePresence>

          <DreamDetailPanel
            dream={selectedDream}
            onClose={() => setSelectedDream(null)}
            availableEntities={allEntities}
            availableEdges={visibleEntityEdges}
          />
          <EntityDetailPanel
            entity={selectedEntity}
            onClose={() => setSelectedEntityId(null)}
            dreams={visibleDreams}
            edges={visibleEntityEdges}
          />
        </section>
      </div>

      <footer className="statusbar">
        <p>
          <strong>1</strong> 位梦者
          <span />
          <strong>{showNewDream ? 6 : 5}</strong> 个梦境
          <span />
          <strong>{entities.filter((item) => item.type === "place").length + (showNewDream ? integratedEntities.filter((item) => item.type === "place").length : 0)}</strong> 个地点
          <span />
          <strong>{entities.filter((item) => item.type === "person").length + (showNewDream ? integratedEntities.filter((item) => item.type === "person").length : 0)}</strong> 个人物
          <span />
          <strong>{entities.filter((item) => item.type === "symbol").length + (showNewDream ? integratedEntities.filter((item) => item.type === "symbol").length : 0)}</strong> 个象征
        </p>
        <p className="status-hint">
          <i /> 拖动节点感受记忆牵引 · 点击实体追踪重复记忆
        </p>
      </footer>

      <AnimatePresence>
        {isAddOpen && (
          <AddDreamModal
            value={input}
            onChange={setInput}
            onSubmit={startDreamProcess}
            onClose={() => setIsAddOpen(false)}
          />
        )}
        {["understanding", "extracting", "searching", "visualizing"].includes(stage) && (
          <AgentProcessPanel
            stage={stage}
            dream={demoScenario.dream}
            extractedEntities={extractedEntities}
            approvedEntityIds={approvedEntityIds}
            searchProgress={searchProgress}
            onExtractedChange={setExtractedEntities}
            onToggleApproved={(id) => setApprovedEntityIds((current) => current.includes(id)
              ? current.filter((item) => item !== id)
              : [...current, id])}
            onInspectEntity={inspectExtractedEntity}
            onConfirmExtraction={confirmExtraction}
            onConfirmSearch={confirmSearch}
            onConfirmVisualization={confirmVisualization}
          />
        )}
        {stage === "searching" && inspectedProcessEntity && (
          <EntityDetailPanel
            entity={inspectedProcessEntity}
            onClose={() => setInspectedProcessEntity(null)}
            variant="process"
            dreams={[...dreams, demoScenario.dream]}
            edges={[
              ...edges,
              ...dreamerEdges,
              {
                source: demoScenario.dream.id,
                target: inspectedProcessEntity.id,
                relation: inspectedProcessEntity.type === "dreamer" ? "DREAMED_BY" : relationForType(inspectedProcessEntity.type),
              },
            ]}
            previewDreamId={demoScenario.dream.id}
          />
        )}
        {stage === "echo" && (
          <DreamEchoOverlay
            onOpenRelated={openRelatedDream}
            onClose={() => setStage("complete")}
            sharedEntities={echoSharedEntities}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
