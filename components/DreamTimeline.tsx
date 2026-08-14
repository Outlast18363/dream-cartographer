"use client";

import { motion } from "framer-motion";
import { dreams, formatChineseDate, demoScenario } from "@/lib/dream-data";
import type { Dream } from "@/types/dream";
import { DreamArtworkImage } from "./DreamArtworkImage";

const emotionColors: Record<string, string> = {
  怀念: "#aab6ff",
  焦虑: "#6684c7",
  平静: "#79c9d6",
  快乐: "#f3e4bf",
  恐惧: "#786aa7",
  孤独: "#8194aa",
};

type Props = {
  selectedDreamId?: string;
  showNewDream: boolean;
  onSelect: (dream: Dream) => void;
};

export function DreamTimeline({ selectedDreamId, showNewDream, onSelect }: Props) {
  const visibleDreams = showNewDream ? [demoScenario.dream, ...dreams] : [...dreams].reverse();

  return (
    <aside className="timeline-panel">
      <div className="timeline-heading">
        <span>ARCHIVE</span>
        <h2>梦境记录</h2>
        <p>2026 · 你的第二世界</p>
      </div>

      <div className="timeline-list">
        {visibleDreams.map((dream, index) => (
          <motion.button
            key={dream.id}
            initial={dream.id === "dream_006" ? { opacity: 0, x: -16 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: dream.id === "dream_006" ? 0.15 : index * 0.02 }}
            className={`timeline-item ${selectedDreamId === dream.id ? "active" : ""}`}
            onClick={() => onSelect(dream)}
          >
            <span className={`timeline-thumb art-${dream.image} ${dream.imagePath ? "has-image" : ""}`} aria-hidden="true">
              <DreamArtworkImage dream={dream} />
              <i />
            </span>
            <span className="timeline-copy">
              <span className="timeline-date">{formatChineseDate(dream.date, true)}</span>
              <strong>{dream.title}</strong>
              <small>{dream.themes.join(" · ")}</small>
            </span>
            <span
              className="emotion-dot"
              style={{ background: emotionColors[dream.dominant_emotion] ?? "#aab6ff" }}
              title={dream.dominant_emotion}
            />
          </motion.button>
        ))}
      </div>

      <div className="timeline-year">
        <span>2026</span>
        <i />
        <small>浮游中的记忆</small>
      </div>
    </aside>
  );
}
