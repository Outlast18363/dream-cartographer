import json
from pathlib import Path

from models import Dream, Edge, Entity


DATA_DIR = Path(__file__).parent / "data"


class DreamGraphService:
    def __init__(self) -> None:
        self.dreams = [Dream(**item) for item in self._read("dreams.json")]
        self.entities = [Entity(**item) for item in self._read("entities.json")]
        self.edges = [Edge(**item) for item in self._read("edges.json")]
        self.scenario = self._read("demo_scenario.json")

    @staticmethod
    def _read(filename: str):
        return json.loads((DATA_DIR / filename).read_text(encoding="utf-8"))

    def graph(self) -> dict:
        return {
            "dreams": [dream.to_dict() for dream in self.dreams],
            "entities": [entity.to_dict() for entity in self.entities],
            "edges": [edge.to_dict() for edge in self.edges],
        }

    def dream_detail(self, dream_id: str) -> dict | None:
        dream = next((item for item in self.dreams if item.id == dream_id), None)
        if not dream:
            return None
        linked_ids = {edge.target for edge in self.edges if edge.source == dream_id}
        return {
            **dream.to_dict(),
            "entities": [entity.to_dict() for entity in self.entities if entity.id in linked_ids],
        }

    def add_demo_dream(self, raw_text: str) -> dict:
        result = json.loads(json.dumps(self.scenario, ensure_ascii=False))
        result["dream"]["raw_text"] = raw_text

        if not any(dream.id == result["dream"]["id"] for dream in self.dreams):
            self.dreams.append(Dream(**result["dream"]))
            new_entity = Entity(**result["new_entity"])
            self.entities.append(new_entity)
            self.edges.extend(Edge(**edge) for edge in result["new_edges"])

        return {
            "dream": result["dream"],
            "extracted": result["extracted"],
            "resolution": result["resolution"],
            "echo": result["echo"],
        }
