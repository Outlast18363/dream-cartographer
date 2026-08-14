"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CircleUserRound,
  MapPin,
  MoonStar,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import {
  dreamerEdges,
  dreams as archivedDreams,
  edges as archivedEdges,
  formatChineseDate,
} from "@/lib/dream-data";
import type { Dream, DreamEdge, Entity } from "@/types/dream";
import { DreamArtworkImage } from "./DreamArtworkImage";

type Props = {
  entity: Entity | null;
  onClose: () => void;
  dreams?: Dream[];
  edges?: DreamEdge[];
  previewDreamId?: string;
  variant?: "map" | "process";
};

const icons = {
  person: UserRound,
  place: MapPin,
  symbol: Sparkles,
  dreamer: CircleUserRound,
};

const labels = {
  person: "人物意象",
  place: "地点意象",
  symbol: "象征意象",
  dreamer: "意识中心",
};

export function EntityDetailPanel({
  entity,
  onClose,
  dreams = archivedDreams,
  edges = [...archivedEdges, ...dreamerEdges],
  previewDreamId,
  variant = "map",
}: Props) {
  const relatedDreams = entity
    ? dreams.filter((dream) => edges.some((edge) => (
        (edge.source === dream.id && edge.target === entity.id) ||
        (edge.target === dream.id && edge.source === entity.id)
      )))
    : [];
  const themes = [...new Set(relatedDreams.flatMap((dream) => dream.themes))];
  const emotions = [...new Set(relatedDreams.flatMap((dream) => dream.emotions))];

  return (
    <AnimatePresence>
      {entity && (
        <motion.aside
          initial={{ x: 48, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 48, opacity: 0 }}
          transition={{ type: "spring", stiffness: 250, damping: 30 }}
          className={`detail-panel entity-detail-panel glass-panel ${variant === "process" ? "process-entity-detail" : ""}`}
          aria-label={`${entity.name}实体详情`}
        >
          <button className="icon-button detail-close" onClick={onClose} aria-label="关闭实体详情">
            <X size={18} />
          </button>

          <div className="detail-kicker"><Sparkles size={14} /> MEMORY ENTITY</div>
          <div className={`entity-detail-orb entity-${entity.type}`}>
            {(() => {
              const Icon = icons[entity.type];
              return <Icon size={24} strokeWidth={1.35} />;
            })()}
          </div>
          <span className="entity-detail-type">{labels[entity.type]}</span>
          <h2>{entity.name}</h2>
          <p className="entity-imagery">“{entity.description}”</p>

          <section className="entity-occurrences">
            <div className="entity-section-heading">
              <span>出现过的梦境</span>
              <small>{relatedDreams.length} 段记忆</small>
            </div>
            {relatedDreams.length ? relatedDreams.map((dream) => (
              <article key={dream.id} className={previewDreamId === dream.id ? "is-preview" : ""}>
                <span className={`entity-dream-thumb art-${dream.image} ${dream.imagePath ? "has-image" : ""}`}>
                  <DreamArtworkImage dream={dream} />
                  <i />
                </span>
                <span>
                  <strong>{dream.title}</strong>
                  <small>{formatChineseDate(dream.date, true)} · {dream.summary}</small>
                </span>
                {previewDreamId === dream.id && <em>待收录</em>}
              </article>
            )) : (
              <div className="entity-empty-memory">
                <MoonStar size={16} /> 这是第一次被梦境地图辨认出的意象
              </div>
            )}
          </section>

          <div className="entity-context-grid">
            <section>
              <span>相连梦境主题</span>
              <div className="entity-tag-row">
                {(themes.length ? themes : ["尚待关联"]).map((item) => <i key={item}>{item}</i>)}
              </div>
            </section>
            <section>
              <span>情绪痕迹</span>
              <div className="entity-tag-row emotion-tags">
                {(emotions.length ? emotions : ["尚待关联"]).map((item) => <i key={item}>{item}</i>)}
              </div>
            </section>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
