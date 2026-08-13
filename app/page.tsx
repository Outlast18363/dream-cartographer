"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MoonStar, Plus, Radio, Sparkles } from "lucide-react";
import { DreamMap } from "@/components/DreamMap";
import { DreamTimeline } from "@/components/DreamTimeline";
import { DreamDetailPanel } from "@/components/DreamDetailPanel";
import { AddDreamModal } from "@/components/AddDreamModal";
import { AgentProcessPanel } from "@/components/AgentProcessPanel";
import { DreamEchoOverlay } from "@/components/DreamEchoOverlay";
import { demoScenario, dreams } from "@/lib/dream-data";
import type { DemoStage, Dream } from "@/types/dream";

const stageLabels: Record<DemoStage, string> = {
  idle: "梦境地图已同步",
  understanding: "正在理解梦境",
  extracting: "正在提取记忆",
  searching: "正在搜索梦境地图",
  integrating: "正在重建记忆星图",
  echo: "检测到 Dream Echo",
  complete: "新梦境已收录",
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
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const isRunning = ["understanding", "extracting", "searching", "integrating"].includes(stage);
  const showNewDream = integrationStep >= 1 || stage === "echo" || stage === "complete";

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
    setFocusedDreamId(null);
    setIntegrationStep(0);
    setStage("understanding");

    schedule(() => setStage("extracting"), 2_650);
    schedule(() => setStage("searching"), 6_900);
    schedule(() => setStage("integrating"), 11_300);
    schedule(() => setIntegrationStep(1), 11_500);
    schedule(() => setIntegrationStep(2), 11_950);
    schedule(() => setIntegrationStep(3), 12_350);
    schedule(() => setIntegrationStep(4), 12_750);
    schedule(() => setIntegrationStep(5), 13_080);
    schedule(() => setIntegrationStep(6), 13_400);
    schedule(() => setStage("echo"), 13_900);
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
        <a className="brand" href="#" aria-label="SOMNIA 梦屿首页">
          <span className="brand-mark"><MoonStar size={18} strokeWidth={1.5} /></span>
          <span>
            <strong>SOMNIA</strong>
            <small>梦屿 · DREAM CARTOGRAPHER</small>
          </span>
        </a>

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

          <DreamDetailPanel dream={selectedDream} onClose={() => setSelectedDream(null)} />
        </section>
      </div>

      <footer className="statusbar">
        <p>
          <strong>1</strong> 位梦者
          <span />
          <strong>{showNewDream ? 6 : 5}</strong> 个梦境
          <span />
          <strong>3</strong> 个地点
          <span />
          <strong>3</strong> 个人物
          <span />
          <strong>{showNewDream ? 5 : 4}</strong> 个象征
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
        {["understanding", "extracting", "searching"].includes(stage) && (
          <AgentProcessPanel stage={stage} />
        )}
        {stage === "echo" && (
          <DreamEchoOverlay
            onOpenRelated={openRelatedDream}
            onClose={() => setStage("complete")}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
