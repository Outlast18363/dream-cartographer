"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { CornerDownLeft } from "lucide-react";
import type { Dream } from "@/types/dream";
import { formatChineseDate } from "@/lib/dream-data";

export type DreamNodeData = {
  kind: "dream";
  dream: Dream;
  dimmed?: boolean;
  active?: boolean;
  justAdded?: boolean;
};

export type DreamFlowNode = Node<DreamNodeData, "dream">;

export function DreamNode({ data }: NodeProps<DreamFlowNode>) {
  return (
    <motion.article
      initial={data.justAdded ? { opacity: 0, scale: 0.72, y: 20 } : false}
      animate={{
        opacity: data.dimmed ? 0.2 : 1,
        scale: data.active ? 1.045 : 1,
        y: 0,
      }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
      className={`dream-node emotion-${data.dream.dominant_emotion} ${data.active ? "is-active" : ""}`}
      aria-label={`梦境：${data.dream.title}`}
    >
      <Handle type="source" position={Position.Top} className="map-handle" />
      <Handle type="source" position={Position.Right} className="map-handle" />
      <Handle type="source" position={Position.Bottom} className="map-handle" />
      <Handle type="source" position={Position.Left} className="map-handle" />

      <div className={`dream-art art-${data.dream.image}`}>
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
