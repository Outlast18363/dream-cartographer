export type EntityType = "person" | "place" | "symbol" | "dreamer";

export type DemoStage =
  | "idle"
  | "understanding"
  | "extracting"
  | "searching"
  | "visualizing"
  | "integrating"
  | "echo"
  | "complete";

export interface Dream {
  id: string;
  title: string;
  date: string;
  raw_text: string;
  summary: string;
  themes: string[];
  emotions: string[];
  dominant_emotion: string;
  scenes: string[];
  image: string;
  imagePath?: string;
}

export interface Entity {
  id: string;
  type: EntityType;
  name: string;
  description: string;
}

export interface ExtractedEntity {
  id: string;
  type: Exclude<EntityType, "dreamer">;
  name: string;
  description: string;
  status: "existing" | "new";
  resolvedEntityId: string;
  note: string;
}

export interface DreamEdge {
  source: string;
  target: string;
  relation: "HAS_PERSON" | "HAS_PLACE" | "HAS_SYMBOL" | "DREAMED_BY";
}

export interface DemoScenario {
  input: string;
  dream: Dream;
  people: string[];
  places: string[];
  symbols: string[];
  resolution: Array<{
    name: string;
    type: EntityType;
    status: "existing" | "new";
    note: string;
  }>;
  echo: {
    echo_detected: boolean;
    related_dream: string;
    similarity: number;
    shared_entities: string[];
  };
}
