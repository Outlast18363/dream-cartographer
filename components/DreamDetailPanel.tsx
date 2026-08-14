"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, UserRound, MapPin, Sparkles, Waves } from "lucide-react";
import { edges, entities, formatChineseDate } from "@/lib/dream-data";
import type { Dream, DreamEdge, Entity, EntityType } from "@/types/dream";
import { DreamArtworkImage } from "./DreamArtworkImage";

type Props = {
  dream: Dream | null;
  onClose: () => void;
  availableEntities?: Entity[];
  availableEdges?: DreamEdge[];
};

const sectionMeta: Record<EntityType, { label: string; icon: typeof UserRound }> = {
  person: { label: "人物", icon: UserRound },
  place: { label: "地点", icon: MapPin },
  symbol: { label: "象征", icon: Sparkles },
  dreamer: { label: "梦者", icon: UserRound },
};

export function DreamDetailPanel({ dream, onClose, availableEntities = entities, availableEdges = edges }: Props) {
  const linked = dream
    ? availableEdges
        .filter((edge) => edge.source === dream.id)
        .map((edge) => availableEntities.find((entity) => entity.id === edge.target))
        .filter((entity) => entity !== undefined)
    : [];

  return (
    <AnimatePresence>
      {dream && (
        <motion.aside
          initial={{ x: 46, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 46, opacity: 0 }}
          transition={{ type: "spring", stiffness: 250, damping: 30 }}
          className="detail-panel glass-panel"
          aria-label={`${dream.title}梦境详情`}
        >
          <button className="icon-button detail-close" onClick={onClose} aria-label="关闭详情">
            <X size={18} />
          </button>

          <div className="detail-kicker"><Waves size={14} /> DREAM MEMORY</div>
          <h2>{dream.title}</h2>
          <time>{formatChineseDate(dream.date)}</time>

          <div className={`detail-art art-${dream.image} ${dream.imagePath ? "has-image" : ""}`}>
            <DreamArtworkImage dream={dream} alt={`${dream.title}梦境画面`} />
            <span className="dream-art-orb" />
            <span className="detail-art-horizon" />
            <small>{dream.id.replace("dream_", "ARCHIVE · ")}</small>
          </div>

          <p className="detail-summary">{dream.summary}</p>

          <div className="detail-metadata">
            <section>
              <span>情绪</span>
              <p>{dream.emotions.join(" · ")}</p>
            </section>
            <section>
              <span>主题</span>
              <p>{dream.themes.join(" · ")}</p>
            </section>
          </div>

          <div className="detail-entities">
            {(Object.keys(sectionMeta) as EntityType[]).map((type) => {
              const items = linked.filter((entity) => entity.type === type);
              if (!items.length) return null;
              const Icon = sectionMeta[type].icon;
              return (
                <section key={type}>
                  <span><Icon size={14} /> {sectionMeta[type].label}</span>
                  <p>{items.map((entity) => entity.name).join(" · ")}</p>
                </section>
              );
            })}
          </div>

          <div className="scene-list">
            <span>梦境片段</span>
            {dream.scenes.map((scene, index) => (
              <p key={scene}><i>{String(index + 1).padStart(2, "0")}</i>{scene}</p>
            ))}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
