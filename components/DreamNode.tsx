"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft } from "lucide-react";
import type { Dream } from "@/types/dream";
import { formatChineseDate } from "@/lib/dream-data";
import { DreamArtworkImage } from "./DreamArtworkImage";

export type DreamNodeData = {
  kind: "dream";
  dream: Dream;
  dimmed?: boolean;
  active?: boolean;
  connectedActive?: boolean;
  dragging?: boolean;
  focusPulse?: number;
  justAdded?: boolean;
};

export type DreamFlowNode = Node<DreamNodeData, "dream">;

export function DreamNode({ data }: NodeProps<DreamFlowNode>) {
  return (
    <motion.article
      initial={data.justAdded ? { opacity: 0, scale: 0.72, y: 20 } : false}
      animate={{
        opacity: data.dimmed ? 0.2 : 1,
        scale: data.dragging ? 1.055 : data.active || data.connectedActive ? 1.035 : 1,
        y: 0,
      }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      className={`dream-node emotion-${data.dream.dominant_emotion} ${data.active ? "is-active" : ""} ${data.connectedActive ? "is-connected" : ""} ${data.dragging ? "is-dragging" : ""}`}
      aria-label={`梦境：${data.dream.title}`}
    >
      <span className="node-energy-ring" aria-hidden="true" />
      <AnimatePresence>
        {!!data.focusPulse && (
          <motion.span
            key={data.focusPulse}
            className="timeline-focus-ripple"
            initial={{ opacity: 0, scale: 0.84 }}
            animate={{ opacity: [0, 0.95, 0.28, 0.82, 0], scale: [0.84, 1.03, 1.09, 1.04, 1.14] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, times: [0, 0.18, 0.48, 0.72, 1], ease: "easeInOut" }}
          />
        )}
      </AnimatePresence>
      <Handle type="source" position={Position.Top} className="map-handle" />
      <Handle type="source" position={Position.Right} className="map-handle" />
      <Handle type="source" position={Position.Bottom} className="map-handle" />
      <Handle type="source" position={Position.Left} className="map-handle" />

      <div className={`dream-art art-${data.dream.image} ${data.dream.imagePath ? "has-image" : ""}`}>
        <DreamArtworkImage dream={data.dream} />
        <span className="dream-art-orb" />
        <span className="dream-art-line line-one" />
        <span className="dream-art-line line-two" />
        <span className="dream-number">{data.dream.id.replace("dream_", "DREAM ")}</span>
      </div>
      <div className="dream-node-copy">
        <h3>{data.dream.title}</h3>
        <p>
          {formatChineseDate(data.dream.date, true)}
          <span aria-hidden="true">·</span>
          <CornerDownLeft size={12} strokeWidth={1.5} />
        </p>
      </div>
    </motion.article>
  );
}
