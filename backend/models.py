from dataclasses import asdict, dataclass


@dataclass
class Dream:
    id: str
    title: str
    date: str
    raw_text: str
    summary: str
    themes: list[str]
    emotions: list[str]
    dominant_emotion: str
    scenes: list[str]
    image: str
    image_path: str | None = None

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class Entity:
    id: str
    type: str
    name: str
    description: str

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class Edge:
    source: str
    target: str
    relation: str

    def to_dict(self) -> dict:
        return asdict(self)
