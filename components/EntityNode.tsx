"use client";

import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { CircleUserRound, MapPin, Sparkles, UserRound } from "lucide-react";
import type { Entity } from "@/types/dream";

export type EntityNodeData = {
  kind: "entity";
  entity: Entity;
  dimmed?: boolean;
  active?: boolean;
  connectedActive?: boolean;
  dragging?: boolean;
  justAdded?: boolean;
};

export type EntityFlowNode = Node<EntityNodeData, "entity">;

const icons = {
  person: UserRound,
  place: MapPin,
  symbol: Sparkles,
  dreamer: CircleUserRound,
};

const labels = {
  person: "人物",
  place: "地点",
  symbol: "象征",
  dreamer: "梦者",
};

export function EntityNode({ data }: NodeProps<EntityFlowNode>) {
  const Icon = icons[data.entity.type];

  return (
    <motion.div
      initial={data.justAdded ? { opacity: 0, scale: 0.55 } : false}
      animate={{
        opacity: data.dimmed ? 0.16 : 1,
        scale: data.dragging ? 1.1 : data.active || data.connectedActive ? 1.06 : 1,
      }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      className={`entity-node entity-${data.entity.type} ${data.active ? "is-active" : ""} ${data.connectedActive ? "is-connected" : ""} ${data.dragging ? "is-dragging" : ""}`}
      aria-label={`${labels[data.entity.type]}：${data.entity.name}`}
    >
      <span className="node-energy-ring" aria-hidden="true" />
      <Handle type="target" position={Position.Top} className="map-handle" />
      <Handle type="target" position={Position.Right} className="map-handle" />
      <Handle type="target" position={Position.Bottom} className="map-handle" />
      <Handle type="target" position={Position.Left} className="map-handle" />
      <span className="entity-icon"><Icon size={15} strokeWidth={1.6} /></span>
      <span>{data.entity.name}</span>
    </motion.div>
  );
}
