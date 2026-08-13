"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
  type Node,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { dreams, edges, entities, demoScenario, newEdges, newEntity } from "@/lib/dream-data";
import type { DemoStage, Dream } from "@/types/dream";
import { DreamNode, type DreamFlowNode, type DreamNodeData } from "./DreamNode";
import { EntityNode, type EntityFlowNode, type EntityNodeData } from "./EntityNode";

const positions: Record<string, { x: number; y: number }> = {
  dream_001: { x: 120, y: 110 },
  dream_003: { x: 520, y: 170 },
  place_station: { x: 385, y: 45 },
  person_black: { x: 375, y: 380 },
  symbol_clock: { x: 90, y: 390 },
  symbol_train: { x: 690, y: 410 },
  dream_002: { x: 150, y: 605 },
  person_mother: { x: 10, y: 830 },
  place_underwater_home: { x: 375, y: 810 },
  symbol_key: { x: 150, y: 960 },
  dream_004: { x: 875, y: 515 },
  dream_005: { x: 1190, y: 245 },
  place_sea_school: { x: 1135, y: 495 },
  person_friend: { x: 835, y: 825 },
  symbol_desk: { x: 1290, y: 830 },
  dream_006: { x: 1160, y: 650 },
  symbol_red_umbrella: { x: 1505, y: 705 },
};

const nodeTypes = { dream: DreamNode, entity: EntityNode };

type Props = {
  stage: DemoStage;
  integrationStep: number;
  selectedEntityId: string | null;
  onEntitySelect: (id: string | null) => void;
  onDreamSelect: (dream: Dream) => void;
};

export function DreamMap({
  stage,
  integrationStep,
  selectedEntityId,
  onEntitySelect,
  onDreamSelect,
}: Props) {
  const instance = useRef<ReactFlowInstance<Node, Edge> | null>(null);
  const hasNewDream = integrationStep >= 1 || stage === "echo" || stage === "complete";
  const hasNewEntity = integrationStep >= 3 || stage === "echo" || stage === "complete";
  const visibleNewEdgeCount = stage === "echo" || stage === "complete" ? 3 : Math.max(0, integrationStep - 3);
  const echoIds = new Set(["dream_004", "dream_006", "person_friend", "place_sea_school"]);

  const flowNodes = useMemo(() => {
    const allDreams = hasNewDream ? [...dreams, demoScenario.dream] : dreams;
    const allEntities = hasNewEntity ? [...entities, newEntity] : entities;
    const connectedDreams = selectedEntityId
      ? new Set(
          [...edges, ...(hasNewDream ? newEdges : [])]
            .filter((edge) => edge.target === selectedEntityId)
            .map((edge) => edge.source),
        )
      : null;

    const dreamNodes: DreamFlowNode[] = allDreams.map((dream) => {
      const isEcho = stage === "echo";
      const isSelectedConnection = connectedDreams?.has(dream.id) ?? false;
      return {
        id: dream.id,
        type: "dream",
        position: positions[dream.id],
        zIndex: isSelectedConnection || echoIds.has(dream.id) ? 8 : 2,
        data: {
          kind: "dream",
          dream,
          dimmed: isEcho
            ? !echoIds.has(dream.id)
            : selectedEntityId
              ? !isSelectedConnection
              : false,
          active:
            (isEcho && echoIds.has(dream.id)) ||
            isSelectedConnection ||
            (integrationStep >= 1 && dream.id === "dream_006"),
          justAdded: dream.id === "dream_006" && integrationStep === 1,
        } satisfies DreamNodeData,
      };
    });

    const entityNodes: EntityFlowNode[] = allEntities.map((entity) => {
      const integrationActive =
        integrationStep >= 2 && ["person_friend", "place_sea_school"].includes(entity.id);
      return {
        id: entity.id,
        type: "entity",
        position: positions[entity.id],
        zIndex: selectedEntityId === entity.id || echoIds.has(entity.id) ? 9 : 3,
        data: {
          kind: "entity",
          entity,
          dimmed:
            stage === "echo"
              ? !echoIds.has(entity.id)
              : selectedEntityId
                ? selectedEntityId !== entity.id
                : false,
          active:
            selectedEntityId === entity.id ||
            (stage === "echo" && echoIds.has(entity.id)) ||
            integrationActive ||
            (entity.id === "symbol_red_umbrella" && integrationStep >= 3),
          justAdded: entity.id === "symbol_red_umbrella" && integrationStep === 3,
        } satisfies EntityNodeData,
      };
    });

    return [...dreamNodes, ...entityNodes];
  }, [hasNewDream, hasNewEntity, integrationStep, selectedEntityId, stage]);

  const flowEdges = useMemo(() => {
    const connectedIds = selectedEntityId
      ? new Set(
          [...edges, ...newEdges]
            .filter((edge) => edge.target === selectedEntityId)
            .flatMap((edge) => [edge.source, edge.target]),
        )
      : null;
    const echoEdgeIds = new Set([
      "dream_004-place_sea_school",
      "dream_004-person_friend",
      "dream_006-place_sea_school",
      "dream_006-person_friend",
    ]);
    const allEdges = [...edges, ...newEdges.slice(0, visibleNewEdgeCount)];

    return allEdges.map((edge, index): Edge => {
      const id = `${edge.source}-${edge.target}`;
      const isNew = index >= edges.length;
      const isEcho = stage === "echo" && echoEdgeIds.has(id);
      const isFocused = connectedIds?.has(edge.source) && edge.target === selectedEntityId;
      const dimmed = stage === "echo" ? !isEcho : selectedEntityId ? !isFocused : false;
      return {
        id,
        source: edge.source,
        target: edge.target,
        animated: isNew || isEcho,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 11,
          height: 11,
          color: isNew || isEcho ? "#b7dfff" : "rgba(158, 194, 225, .58)",
        },
        style: {
          stroke: isNew || isEcho ? "#b7dfff" : "rgba(143, 181, 215, .44)",
          strokeWidth: isNew || isEcho || isFocused ? 1.8 : 1,
          opacity: dimmed ? 0.08 : 1,
          transition: "opacity .5s ease, stroke .5s ease",
        },
      };
    });
  }, [selectedEntityId, stage, visibleNewEdgeCount]);

  useEffect(() => {
    if (integrationStep === 1 && instance.current) {
      instance.current.setCenter(1160, 600, { zoom: 0.8, duration: 1000 });
    }
    if (stage === "echo" && instance.current) {
      instance.current.setCenter(1070, 610, { zoom: 0.92, duration: 1200 });
    }
  }, [integrationStep, stage]);

  return (
    <div className="dream-map" aria-label="梦境知识图谱">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onInit={(flow) => { instance.current = flow; }}
        onNodeClick={(_, node) => {
          if (node.type === "dream") {
            onDreamSelect((node.data as DreamNodeData).dream);
            onEntitySelect(null);
          } else {
            onEntitySelect((node.data as EntityNodeData).entity.id);
          }
        }}
        onPaneClick={() => onEntitySelect(null)}
        minZoom={0.38}
        maxZoom={1.55}
        defaultViewport={{ x: 40, y: 40, zoom: 0.67 }}
        fitView
        fitViewOptions={{ padding: 0.16, maxZoom: 0.76 }}
        nodesDraggable={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={28}
          size={1}
          color="rgba(173, 206, 230, .12)"
        />
        <Controls showInteractive={false} position="bottom-right" />
      </ReactFlow>
      <div className="map-title">
        <span>MEMORY CONSTELLATION</span>
        <h2>Dream Map</h2>
      </div>
      <div className="map-legend" aria-label="图例">
        <span><i className="legend-dot person" /> 人物</span>
        <span><i className="legend-dot place" /> 地点</span>
        <span><i className="legend-dot symbol" /> 象征</span>
      </div>
    </div>
  );
}
