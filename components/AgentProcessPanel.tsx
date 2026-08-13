"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BrainCircuit, Check, MapPin, Search, Sparkles, UserRound, Waves } from "lucide-react";
import { demoScenario } from "@/lib/dream-data";
import type { DemoStage } from "@/types/dream";

type Props = { stage: DemoStage };

const understandingSteps = ["识别梦境场景", "提取人物", "提取地点", "寻找特殊元素", "分析情绪与主题"];

const extracted = [
  { label: "人物", value: "童年朋友", icon: UserRound },
  { label: "地点", value: "海上的学校", icon: MapPin },
  { label: "象征", value: "红色雨伞", icon: Sparkles },
  { label: "情绪", value: "怀念 · 焦虑", icon: Waves },
];

export function AgentProcessPanel({ stage }: Props) {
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
        className="process-panel glass-panel"
        aria-live="polite"
      >
        <div className="agent-orbit" aria-hidden="true">
          <span /><span /><i><BrainCircuit size={25} strokeWidth={1.3} /></i>
        </div>

        <div className="process-title">
          <span>{stage === "searching" ? "DREAM CARTOGRAPHER" : "DREAM PARSER"}</span>
          <h2>{stage === "searching" ? "正在搜索你的梦境地图……" : "正在理解你的梦……"}</h2>
        </div>

        <div className="stage-track">
          {[
            ["understanding", "理解"],
            ["extracting", "提取"],
            ["searching", "寻迹"],
          ].map(([key, label], index) => {
            const current = ["understanding", "extracting", "searching"].indexOf(stage);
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
            <motion.div
              key="understanding"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="understanding-list"
            >
              {understandingSteps.map((item, index) => (
                <motion.p
                  key={item}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.3, duration: 0.48, ease: "easeOut" }}
                >
                  <Check size={13} /> {item}
                </motion.p>
              ))}
            </motion.div>
          )}

          {stage === "extracting" && (
            <motion.div key="extracting" className="extracted-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {extracted.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.55, duration: 0.52, ease: "easeOut" }}
                  >
                    <span><Icon size={13} /> {item.label}</span>
                    <strong>{item.value}</strong>
                  </motion.div>
                );
              })}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.25, duration: 0.52 }}>
                <span><Sparkles size={13} /> 主题</span>
                <strong>回归 · 寻找</strong>
              </motion.div>
            </motion.div>
          )}

          {stage === "searching" && (
            <motion.div key="searching" className="resolution-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {demoScenario.resolution.map((item, index) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.95, duration: 0.58, ease: "easeOut" }}
                >
                  <span className={`resolution-icon ${item.type}`}>
                    {item.type === "place" ? <MapPin size={14} /> : item.type === "person" ? <UserRound size={14} /> : <Sparkles size={14} />}
                  </span>
                  <p><strong>{item.name}</strong><small>{item.note}</small></p>
                  <span className={`resolution-status ${item.status}`}>
                    {item.status === "existing" ? <><Check size={11} /> 已存在</> : <>＋ 新节点</>}
                  </span>
                </motion.div>
              ))}
              <div className="search-pulse"><Search size={13} /> 与 5 段历史梦境比对中</div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </motion.div>
  );
}
