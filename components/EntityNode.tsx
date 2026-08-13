"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { MapPin, Sparkles, UserRound } from "lucide-react";
import type { Entity } from "@/types/dream";

export type EntityNodeData = {
  kind: "entity";
  entity: Entity;
  dimmed?: boolean;
  active?: boolean;
  justAdded?: boolean;
};

export type EntityFlowNode = Node<EntityNodeData, "entity">;

const icons = {
  person: UserRound,
  place: MapPin,
  symbol: Sparkles,
};

const labels = {
  person: "人物",
  place: "地点",
  symbol: "象征",
};

export function EntityNode({ data }: NodeProps<EntityFlowNode>) {
  const Icon = icons[data.entity.type];

  return (
    <motion.div
      initial={data.justAdded ? { opacity: 0, scale: 0.55 } : false}
      animate={{
        opacity: data.dimmed ? 0.16 : 1,
        scale: data.active ? 1.08 : 1,
      }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      className={`entity-node entity-${data.entity.type} ${data.active ? "is-active" : ""}`}
      aria-label={`${labels[data.entity.type]}：${data.entity.name}`}
    >
      <Handle type="target" position={Position.Top} className="map-handle" />
      <Handle type="target" position={Position.Right} className="map-handle" />
      <Handle type="target" position={Position.Bottom} className="map-handle" />
      <Handle type="target" position={Position.Left} className="map-handle" />
      <span className="entity-icon"><Icon size={15} strokeWidth={1.6} /></span>
      <span>{data.entity.name}</span>
    </motion.div>
  );
}
