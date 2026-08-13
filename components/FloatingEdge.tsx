"use client";

import { type CSSProperties } from "react";
import {
  BaseEdge,
  getBezierPath,
  Position,
  useInternalNode,
  type EdgeProps,
  type InternalNode,
  type XYPosition,
} from "@xyflow/react";

function centerOf(node: InternalNode) {
  const width = node.measured?.width ?? 0;
  const height = node.measured?.height ?? 0;
  return {
    x: node.internals.positionAbsolute.x + width / 2,
    y: node.internals.positionAbsolute.y + height / 2,
    width,
    height,
  };
}

// Finds the point where the center-to-center line exits a node. Unlike fixed
// handles, this lets an edge meet any point around the node's 360-degree rim.
function getNodeIntersection(node: InternalNode, other: InternalNode): XYPosition {
  const current = centerOf(node);
  const target = centerOf(other);
  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const halfWidth = Math.max(current.width / 2, 1);
  const halfHeight = Math.max(current.height / 2, 1);
  const scale = 1 / Math.max(Math.abs(dx) / halfWidth, Math.abs(dy) / halfHeight, 0.001);

  return { x: current.x + dx * scale, y: current.y + dy * scale };
}

function getEdgePosition(node: InternalNode, point: XYPosition) {
  const { x, y, width, height } = centerOf(node);
  const normalizedX = (point.x - x) / Math.max(width / 2, 1);
  const normalizedY = (point.y - y) / Math.max(height / 2, 1);

  if (Math.abs(normalizedX) > Math.abs(normalizedY)) {
    return normalizedX > 0 ? Position.Right : Position.Left;
  }
  return normalizedY > 0 ? Position.Bottom : Position.Top;
}

export function FloatingEdge({ id, source, target, style, className }: EdgeProps) {
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);

  if (!sourceNode || !targetNode) return null;

  const sourcePoint = getNodeIntersection(sourceNode, targetNode);
  const targetPoint = getNodeIntersection(targetNode, sourceNode);
  const [path] = getBezierPath({
    sourceX: sourcePoint.x,
    sourceY: sourcePoint.y,
    sourcePosition: getEdgePosition(sourceNode, sourcePoint),
    targetX: targetPoint.x,
    targetY: targetPoint.y,
    targetPosition: getEdgePosition(targetNode, targetPoint),
    curvature: 0.18,
  });

  return (
    <BaseEdge
      id={id}
      path={path}
      className={className}
      style={style as CSSProperties}
    />
  );
}
