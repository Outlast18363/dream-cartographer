"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
  useNodesState,
  type Edge,
  type ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  demoScenario,
  dreamerEdges,
  dreamerEntity,
  dreams,
  edges,
  entities,
  newDreamerEdge,
} from "@/lib/dream-data";
import type { DemoStage, Dream, DreamEdge, Entity } from "@/types/dream";
import { DreamNode, type DreamFlowNode, type DreamNodeData } from "./DreamNode";
import { EntityNode, type EntityFlowNode, type EntityNodeData } from "./EntityNode";
import { FloatingEdge } from "./FloatingEdge";

const initialPositions: Record<string, { x: number; y: number }> = {
  dreamer_johnson: { x: 710, y: 455 },
  dream_001: { x: 90, y: 90 },
  dream_003: { x: 465, y: 130 },
  place_station: { x: 300, y: 20 },
  person_black: { x: 325, y: 345 },
  symbol_clock: { x: 45, y: 360 },
  symbol_train: { x: 600, y: 370 },
  dream_002: { x: 115, y: 590 },
  person_mother: { x: 5, y: 830 },
  place_underwater_home: { x: 350, y: 790 },
  symbol_key: { x: 135, y: 950 },
  dream_004: { x: 870, y: 515 },
  dream_005: { x: 1170, y: 245 },
  place_sea_school: { x: 1130, y: 500 },
  person_friend: { x: 830, y: 820 },
  symbol_desk: { x: 1260, y: 820 },
  dream_006: { x: 1120, y: 655 },
  symbol_red_umbrella: { x: 1470, y: 700 },
};

const nodeTypes = { dream: DreamNode, entity: EntityNode };
const edgeTypes = { floating: FloatingEdge };
type FlowNode = DreamFlowNode | EntityFlowNode;

type PhysicsNode = SimulationNodeDatum & {
  id: string;
  width: number;
  height: number;
};

type PhysicsLink = SimulationLinkDatum<PhysicsNode> & {
  relation: DreamEdge["relation"];
};

type Props = {
  stage: DemoStage;
  integrationStep: number;
  selectedEntityId: string | null;
  focusedDreamId: string | null;
  focusRequestId: number;
  integratedEntities: Entity[];
  integrationEdges: DreamEdge[];
  onEntitySelect: (id: string | null) => void;
  onDreamSelect: (dream: Dream) => void;
};

const dimensionsFor = (node: FlowNode) => {
  if (node.type === "dream") return { width: 168, height: 139 };
  const entity = (node.data as EntityNodeData).entity;
  return entity.type === "dreamer"
    ? { width: 164, height: 58 }
    : { width: 128, height: 46 };
};

export function DreamMap({
  stage,
  integrationStep,
  selectedEntityId,
  focusedDreamId,
  focusRequestId,
  integratedEntities,
  integrationEdges,
  onEntitySelect,
  onDreamSelect,
}: Props) {
  const instance = useRef<ReactFlowInstance<FlowNode, Edge> | null>(null);
  const simulation = useRef<Simulation<PhysicsNode, PhysicsLink> | null>(null);
  const physicsNodes = useRef<Map<string, PhysicsNode>>(new Map());
  const dragFadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didInitialFit = useRef(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState<FlowNode>([]);

  const hasNewDream = integrationStep >= 1 || stage === "echo" || stage === "complete";
  const hasNewEntity = integrationStep >= 3 || stage === "echo" || stage === "complete";
  const visibleNewEdgeCount = stage === "echo" || stage === "complete"
    ? integrationEdges.length
    : Math.max(0, integrationStep - 3);

  const graphEdges = useMemo<DreamEdge[]>(() => [
    ...edges,
    ...dreamerEdges,
    ...integrationEdges.slice(0, visibleNewEdgeCount),
    ...(hasNewDream ? [newDreamerEdge] : []),
  ], [hasNewDream, integrationEdges, visibleNewEdgeCount]);

  const echoEntityIds = useMemo(() => {
    const newEntityIds = new Set(integratedEntities.map((entity) => entity.id));
    return integrationEdges
      .map((edge) => edge.target)
      .filter((id) => !newEntityIds.has(id));
  }, [integratedEntities, integrationEdges]);
  const echoIds = useMemo(
    () => new Set(["dream_004", "dream_006", ...echoEntityIds]),
    [echoEntityIds],
  );

  const dragConnectedIds = useMemo(() => {
    if (!draggingId) return new Set<string>();
    const ids = new Set<string>([draggingId]);
    graphEdges.forEach((edge) => {
      if (edge.source === draggingId) ids.add(edge.target);
      if (edge.target === draggingId) ids.add(edge.source);
    });
    return ids;
  }, [draggingId, graphEdges]);

  const baseNodes = useMemo<FlowNode[]>(() => {
    const allDreams = hasNewDream ? [...dreams, demoScenario.dream] : dreams;
    const allEntities = [
      ...entities,
      dreamerEntity,
      ...(hasNewEntity ? integratedEntities : []),
    ];
    const connectedDreams = selectedEntityId
      ? new Set(
          graphEdges
            .filter((edge) => edge.target === selectedEntityId || edge.source === selectedEntityId)
            .map((edge) => edge.source === selectedEntityId ? edge.target : edge.source)
            .filter((id) => id.startsWith("dream_")),
        )
      : null;

    const dreamNodes: DreamFlowNode[] = allDreams.map((dream) => {
      const isEcho = stage === "echo";
      const isSelectedConnection = connectedDreams?.has(dream.id) ?? false;
      const isDragging = draggingId === dream.id;
      const isDragConnected = !!draggingId && dragConnectedIds.has(dream.id) && !isDragging;
      return {
        id: dream.id,
        type: "dream",
        position: initialPositions[dream.id],
        zIndex: isDragging ? 20 : isSelectedConnection || isDragConnected || echoIds.has(dream.id) ? 8 : 2,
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
            (integrationStep >= 1 && dream.id === "dream_006") ||
            focusedDreamId === dream.id ||
            isDragging,
          connectedActive: isDragConnected,
          dragging: isDragging,
          focusPulse: focusedDreamId === dream.id ? focusRequestId : 0,
          justAdded: dream.id === "dream_006" && integrationStep === 1,
        } satisfies DreamNodeData,
      };
    });

    const integratedTargetIds = new Set(integrationEdges.map((edge) => edge.target));
    const entityNodes: EntityFlowNode[] = allEntities.map((entity, index) => {
      const integrationActive =
        integrationStep >= 2 && integratedTargetIds.has(entity.id);
      const isDragging = draggingId === entity.id;
      const isDragConnected = !!draggingId && dragConnectedIds.has(entity.id) && !isDragging;
      return {
        id: entity.id,
        type: "entity",
        position: initialPositions[entity.id] ?? {
          x: 1440 + (index % 2) * 190,
          y: 560 + (index % 4) * 150,
        },
        zIndex: isDragging ? 20 : selectedEntityId === entity.id || isDragConnected || echoIds.has(entity.id) ? 9 : 3,
        data: {
          kind: "entity",
          entity,
          dimmed:
            stage === "echo"
              ? !echoIds.has(entity.id) && entity.type !== "dreamer"
              : selectedEntityId
                ? selectedEntityId !== entity.id
                : false,
          active:
            selectedEntityId === entity.id ||
            (stage === "echo" && echoIds.has(entity.id)) ||
            integrationActive ||
            (integratedEntities.some((item) => item.id === entity.id) && integrationStep >= 3) ||
            isDragging,
          connectedActive: isDragConnected,
          dragging: isDragging,
          justAdded: integratedEntities.some((item) => item.id === entity.id) && integrationStep === 3,
        } satisfies EntityNodeData,
      };
    });

    return [...dreamNodes, ...entityNodes];
  }, [
    dragConnectedIds,
    draggingId,
    focusRequestId,
    focusedDreamId,
    graphEdges,
    hasNewDream,
    hasNewEntity,
    integratedEntities,
    integrationEdges,
    integrationStep,
    echoIds,
    selectedEntityId,
    stage,
  ]);

  const flowEdges = useMemo(() => {
    const echoEdgeIds = new Set(echoEntityIds.flatMap((id) => [
      `dream_004-${id}`,
      `dream_006-${id}`,
    ]));

    return graphEdges.map((edge): Edge => {
      const id = `${edge.source}-${edge.target}`;
      const isNew = edge.source === "dream_006";
      const isEcho = stage === "echo" && echoEdgeIds.has(id);
      const isSelected = !!selectedEntityId && edge.target === selectedEntityId;
      const isDraggedLink = !!draggingId && (edge.source === draggingId || edge.target === draggingId);
      const isTimelineLink = !!focusedDreamId && edge.source === focusedDreamId;
      const isDreamerLink = edge.relation === "DREAMED_BY";
      const dimmed = stage === "echo"
        ? !isEcho && edge.relation !== "DREAMED_BY"
        : selectedEntityId
          ? !isSelected
          : false;
      const energized = isNew || isEcho || isDraggedLink || isTimelineLink;

      return {
        id,
        source: edge.source,
        target: edge.target,
        type: "floating",
        animated: !isDreamerLink,
        className: [
          "memory-edge",
          isDreamerLink ? "is-dreamer-link" : "is-entity-link",
          energized ? "is-energized" : "",
        ].filter(Boolean).join(" "),
        style: {
          stroke: energized ? "#b7dfff" : "rgba(143, 181, 215, .44)",
          strokeWidth: energized || isSelected ? 1.75 : 1,
          opacity: dimmed ? 0.07 : 1,
          filter: energized ? "drop-shadow(0 0 4px rgba(165, 218, 245, .55))" : undefined,
          transition: "opacity .5s ease, stroke .5s ease, filter .5s ease",
        },
      };
    });
  }, [draggingId, echoEntityIds, focusedDreamId, graphEdges, selectedEntityId, stage]);

  const structureKey = useMemo(
    () => `${baseNodes.map((node) => node.id).join("|")}::${graphEdges.map((edge) => `${edge.source}-${edge.target}`).join("|")}`,
    [baseNodes, graphEdges],
  );

  useEffect(() => {
    setFlowNodes((current) => {
      const existing = new Map(current.map((node) => [node.id, node]));
      return baseNodes.map((node) => {
        const previous = existing.get(node.id);
        return previous
          ? { ...node, position: previous.position, measured: previous.measured }
          : node;
      });
    });
  }, [baseNodes, setFlowNodes]);

  useEffect(() => {
    simulation.current?.stop();

    const previous = physicsNodes.current;
    const nextPhysicsNodes: PhysicsNode[] = baseNodes.map((node) => {
      const size = dimensionsFor(node);
      const saved = previous.get(node.id);
      return {
        id: node.id,
        width: size.width,
        height: size.height,
        x: saved?.x ?? node.position.x + size.width / 2,
        y: saved?.y ?? node.position.y + size.height / 2,
        vx: saved?.vx ?? 0,
        vy: saved?.vy ?? 0,
      };
    });
    const nextPhysicsMap = new Map(nextPhysicsNodes.map((node) => [node.id, node]));
    physicsNodes.current = nextPhysicsMap;

    const physicsLinks: PhysicsLink[] = graphEdges.map((edge) => ({
      source: edge.source,
      target: edge.target,
      relation: edge.relation,
    }));

    const nextSimulation = forceSimulation<PhysicsNode, PhysicsLink>(nextPhysicsNodes)
      .velocityDecay(0.38)
      .alphaDecay(0.035)
      .force(
        "link",
        forceLink<PhysicsNode, PhysicsLink>(physicsLinks)
          .id((node) => node.id)
          .distance((link) => link.relation === "DREAMED_BY" ? 235 : 174)
          .strength((link) => link.relation === "DREAMED_BY" ? 0.075 : 0.16),
      )
      .force(
        "charge",
        forceManyBody<PhysicsNode>()
          .strength((node) => node.id === dreamerEntity.id ? -760 : node.id.startsWith("dream_") ? -510 : -280)
          .distanceMax(820),
      )
      .force(
        "collision",
        forceCollide<PhysicsNode>()
          .radius((node) => Math.max(node.width, node.height) / 2 + 27)
          .strength(0.92)
          .iterations(2),
      )
      .force("x", forceX<PhysicsNode>(760).strength((node) => node.id === dreamerEntity.id ? 0.16 : 0.014))
      .force("y", forceY<PhysicsNode>(510).strength((node) => node.id === dreamerEntity.id ? 0.16 : 0.014))
      .stop();

    const writePhysicsPositions = () => {
      setFlowNodes((current) => current.map((node) => {
        const physical = nextPhysicsMap.get(node.id);
        if (!physical || physical.x === undefined || physical.y === undefined) return node;
        return {
          ...node,
          position: {
            x: physical.x - physical.width / 2,
            y: physical.y - physical.height / 2,
          },
        };
      }));
    };

    nextSimulation.tick(didInitialFit.current ? 32 : 105);
    writePhysicsPositions();
    nextSimulation.on("tick", writePhysicsPositions).alpha(0.28).restart();
    simulation.current = nextSimulation;

    if (!didInitialFit.current) {
      didInitialFit.current = true;
      setTimeout(() => instance.current?.fitView({ padding: 0.18, maxZoom: 0.78, duration: 900 }), 80);
    }

    return () => nextSimulation.stop();
    // structureKey intentionally isolates physics restarts to graph topology changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [structureKey, setFlowNodes]);

  useEffect(() => {
    if (!focusedDreamId || !focusRequestId || !instance.current) return;
    const node = instance.current.getNode(focusedDreamId);
    if (!node) return;
    const width = node.measured?.width ?? 168;
    const height = node.measured?.height ?? 139;
    instance.current.setCenter(
      node.position.x + width / 2 + 135,
      node.position.y + height / 2,
      { zoom: 1.16, duration: 1050 },
    );
  }, [focusRequestId, focusedDreamId]);

  useEffect(() => {
    if (integrationStep === 1 && instance.current) {
      const node = instance.current.getNode("dream_006");
      if (node) instance.current.setCenter(node.position.x + 84, node.position.y + 70, { zoom: 0.88, duration: 1100 });
    }
    if (stage === "echo" && instance.current) {
      const node = instance.current.getNode("dream_006");
      if (node) instance.current.setCenter(node.position.x + 10, node.position.y + 65, { zoom: 0.92, duration: 1200 });
    }
  }, [integrationStep, stage]);

  useEffect(() => () => {
    simulation.current?.stop();
    if (dragFadeTimer.current) clearTimeout(dragFadeTimer.current);
  }, []);

  return (
    <div className="dream-map" aria-label="梦境知识图谱">
      <ReactFlow<FlowNode, Edge>
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onInit={(flow) => { instance.current = flow; }}
        onNodeDragStart={(_, node) => {
          if (dragFadeTimer.current) clearTimeout(dragFadeTimer.current);
          setDraggingId(node.id);
          const physical = physicsNodes.current.get(node.id);
          if (physical) {
            physical.fx = node.position.x + physical.width / 2;
            physical.fy = node.position.y + physical.height / 2;
          }
          simulation.current?.alphaTarget(0.18).alpha(0.7).restart();
        }}
        onNodeDrag={(_, node) => {
          const physical = physicsNodes.current.get(node.id);
          if (!physical) return;
          physical.fx = node.position.x + physical.width / 2;
          physical.fy = node.position.y + physical.height / 2;
          physical.x = physical.fx;
          physical.y = physical.fy;
        }}
        onNodeDragStop={(_, node) => {
          const physical = physicsNodes.current.get(node.id);
          if (physical) {
            physical.fx = null;
            physical.fy = null;
          }
          simulation.current?.alphaTarget(0).alpha(0.58).restart();
          dragFadeTimer.current = setTimeout(() => setDraggingId(null), 850);
        }}
        onNodeClick={(_, node) => {
          if (node.type === "dream") {
            onDreamSelect((node.data as DreamNodeData).dream);
            onEntitySelect(null);
          } else {
            onEntitySelect((node.data as EntityNodeData).entity.id);
          }
        }}
        onPaneClick={() => onEntitySelect(null)}
        minZoom={0.34}
        maxZoom={1.7}
        defaultViewport={{ x: 40, y: 40, zoom: 0.64 }}
        fitView
        fitViewOptions={{ padding: 0.18, maxZoom: 0.78 }}
        nodesDraggable
        elevateNodesOnSelect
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
      <div className="physics-hint"><i /> 拖动节点 · 记忆会自然牵引</div>
      <div className="map-legend" aria-label="图例">
        <span><i className="legend-dot dreamer" /> 梦者</span>
        <span><i className="legend-dot person" /> 人物</span>
        <span><i className="legend-dot place" /> 地点</span>
        <span><i className="legend-dot symbol" /> 象征</span>
      </div>
    </div>
  );
}
