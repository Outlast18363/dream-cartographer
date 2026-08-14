"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Link2, MapPin, Sparkles, UserRound, X } from "lucide-react";
import { dreams, demoScenario, formatChineseDate } from "@/lib/dream-data";
import type { Entity } from "@/types/dream";
import { DreamArtworkImage } from "./DreamArtworkImage";

type Props = {
  onOpenRelated: () => void;
  onClose: () => void;
  sharedEntities: Entity[];
};

export function DreamEchoOverlay({ onOpenRelated, onClose, sharedEntities }: Props) {
  const related = dreams.find((dream) => dream.id === demoScenario.echo.related_dream)!;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="echo-layer"
    >
      <motion.section
        initial={{ opacity: 0, y: 30, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ delay: 0.25, type: "spring", stiffness: 190, damping: 24 }}
        className="echo-card glass-panel"
        aria-live="assertive"
      >
        <button className="icon-button echo-close" onClick={onClose} aria-label="关闭 Dream Echo">
          <X size={16} />
        </button>
        <div className="echo-signal"><span /><Link2 size={17} /></div>
        <span className="echo-kicker">DREAM ECHO DETECTED</span>
        <h2>你曾经来过这里。</h2>
        <p className="echo-intro">新的梦与一段旧记忆正在彼此回应。</p>

        <button className="echo-memory" onClick={onOpenRelated}>
          <span className={`echo-thumb art-${related.image} ${related.imagePath ? "has-image" : ""}`}>
            <DreamArtworkImage dream={related} />
            <i />
          </span>
          <span>
            <small>相似梦境 · {formatChineseDate(related.date, true)}</small>
            <strong>{related.title}</strong>
            <em>打开这段记忆 <ArrowUpRight size={12} /></em>
          </span>
        </button>

        <div className="shared-memory">
          <span>共同记忆</span>
          {sharedEntities.length ? sharedEntities.map((entity) => (
            <div key={entity.id}>
              {entity.type === "place" ? <MapPin size={14} /> : <UserRound size={14} />}
              {entity.name}
            </div>
          )) : <div className="no-shared-entity"><Sparkles size={14} /> 仅保留语义相似</div>}
        </div>

        <div className="similarity">
          <span><Sparkles size={13} /> 梦境相似度</span>
          <div><i style={{ width: "92%" }} /></div>
          <strong>92%</strong>
        </div>
      </motion.section>
    </motion.div>
  );
}
