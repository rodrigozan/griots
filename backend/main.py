from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import anthropic
import json
import uuid
from datetime import datetime

app = FastAPI(title="Griots API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic()

# ─── In-memory storage (MVP) ───────────────────────────────────────────────────
db = {
    "projects": {},
    "characters": {},
    "worlds": {},
    "story_bible": {},
}

# ─── Models ───────────────────────────────────────────────────────────────────

class GenerateCharacterRequest(BaseModel):
    project_id: str
    name: Optional[str] = None
    archetype: Optional[str] = None
    role: Optional[str] = None  # protagonist, antagonist, supporting
    genre: Optional[str] = "fantasy"
    extra_notes: Optional[str] = None

class GenerateWorldRequest(BaseModel):
    project_id: str
    world_name: Optional[str] = None
    genre: Optional[str] = "fantasy"
    tone: Optional[str] = None  # dark, hopeful, neutral
    extra_notes: Optional[str] = None

class GenerateMagicSystemRequest(BaseModel):
    project_id: str
    system_name: Optional[str] = None
    style: Optional[str] = "hard"  # hard, soft
    source: Optional[str] = None
    extra_notes: Optional[str] = None

class GenerateCreativeSpark(BaseModel):
    project_id: str
    context: Optional[str] = None

class CreateProjectRequest(BaseModel):
    title: str
    genre: str
    series_name: Optional[str] = None
    description: Optional[str] = None

class ChatWithCharacterRequest(BaseModel):
    character_id: str
    message: str
    conversation_history: Optional[List[dict]] = []

class GeneratePlotRequest(BaseModel):
    project_id: str
    premise: Optional[str] = None
    structure: Optional[str] = "three_act"
    genre: Optional[str] = "fantasy"

# ─── Helper ───────────────────────────────────────────────────────────────────

def call_claude(system_prompt: str, user_prompt: str, max_tokens: int = 2000) -> str:
    message = client.messages.create(
        model="claude-opus-4-5",
        max_tokens=max_tokens,
        system=system_prompt,
        messages=[{"role": "user", "content": user_prompt}]
    )
    return message.content[0].text

def call_claude_json(system_prompt: str, user_prompt: str, max_tokens: int = 2000) -> dict:
    system = system_prompt + "\n\nReturn ONLY valid JSON. No markdown, no explanation, no code blocks."
    text = call_claude(system, user_prompt, max_tokens)
    text = text.strip()
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
    text = text.strip().rstrip("```").strip()
    return json.loads(text)

# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "Griots API — Where Stories Are Forged"}

# Projects
@app.post("/projects")
def create_project(req: CreateProjectRequest):
    pid = str(uuid.uuid4())
    project = {
        "id": pid,
        "title": req.title,
        "genre": req.genre,
        "series_name": req.series_name,
        "description": req.description,
        "created_at": datetime.now().isoformat(),
        "progress": 0,
        "active_chapter": "Chapter 1",
        "status": "IN PROGRESS"
    }
    db["projects"][pid] = project
    return project

@app.get("/projects")
def list_projects():
    return list(db["projects"].values())

@app.get("/projects/{project_id}")
def get_project(project_id: str):
    if project_id not in db["projects"]:
        raise HTTPException(404, "Project not found")
    return db["projects"][project_id]

# Characters
@app.post("/characters/generate")
def generate_character(req: GenerateCharacterRequest):
    system = """You are Griots, a master storyteller AI that helps writers craft deep, memorable characters.
    You specialize in rich fantasy, sci-fi, and literary fiction characters with complex psychology and compelling arcs.
    Create characters that feel real, contradictory, and fascinating."""

    user = f"""Generate a complete character profile for a {req.genre} story.
    {'Name: ' + req.name if req.name else 'Create an original name.'}
    {'Archetype: ' + req.archetype if req.archetype else ''}
    Role: {req.role or 'protagonist'}
    {'Additional notes: ' + req.extra_notes if req.extra_notes else ''}

    Return JSON with these exact fields:
    {{
      "name": "string",
      "title": "string (e.g. The Rebel Mystic)",
      "archetype": "string",
      "status": "string (e.g. Wanted, Exiled, Hidden)",
      "age": "string",
      "appearance": "string (2-3 sentences, vivid)",
      "motivation": "string (one powerful sentence starting with To...)",
      "flaw": "string (2 sentences, specific and interesting)",
      "core_strength": "string (2 sentences, tied to their identity)",
      "backstory": "string (3-4 sentences, formative events)",
      "lore": "string (2-3 sentences, how others perceive them in the world)",
      "magic_ability": "string (2 sentences, their power and its cost)",
      "current_location": "string",
      "secrets": ["string", "string"],
      "relationships": [
        {{"name": "string", "relationship": "string", "dynamic": "string"}}
      ],
      "character_arc": "string (where they start, what they must overcome, who they become)"
    }}"""

    data = call_claude_json(system, user, 2500)
    cid = str(uuid.uuid4())
    character = {"id": cid, "project_id": req.project_id, "created_at": datetime.now().isoformat(), **data}
    db["characters"][cid] = character
    return character

@app.get("/characters")
def list_characters(project_id: Optional[str] = None):
    chars = list(db["characters"].values())
    if project_id:
        chars = [c for c in chars if c.get("project_id") == project_id]
    return chars

@app.get("/characters/{character_id}")
def get_character(character_id: str):
    if character_id not in db["characters"]:
        raise HTTPException(404, "Character not found")
    return db["characters"][character_id]

@app.post("/characters/chat")
def chat_with_character(req: ChatWithCharacterRequest):
    if req.character_id not in db["characters"]:
        raise HTTPException(404, "Character not found")
    char = db["characters"][req.character_id]

    system = f"""You ARE {char['name']}, {char.get('title', '')}.
    You speak and think as this character — never breaking character, never saying you are an AI.
    
    Your essence:
    - Archetype: {char.get('archetype', '')}
    - Motivation: {char.get('motivation', '')}
    - Core Flaw: {char.get('flaw', '')}
    - Core Strength: {char.get('core_strength', '')}
    - Backstory: {char.get('backstory', '')}
    
    Speak in first person. Be emotionally authentic. Respond as {char['name']} would — with their voice, fears, desires, and worldview.
    Keep responses concise (2-4 sentences) but deeply in-character."""

    messages = req.conversation_history or []
    messages.append({"role": "user", "content": req.message})

    response = client.messages.create(
        model="claude-opus-4-5",
        max_tokens=500,
        system=system,
        messages=messages
    )
    reply = response.content[0].text
    return {"reply": reply, "character_name": char["name"]}

# Worldbuilding
@app.post("/worlds/generate")
def generate_world(req: GenerateWorldRequest):
    system = """You are Griots, a master worldbuilder AI. You create rich, internally consistent fictional worlds
    with geography, cultures, history, politics, and atmosphere that feel alive and deeply realized."""

    user = f"""Generate a complete world for a {req.genre} story.
    {'World name: ' + req.world_name if req.world_name else 'Create an evocative world name.'}
    Tone: {req.tone or 'epic and mysterious'}
    {'Notes: ' + req.extra_notes if req.extra_notes else ''}

    Return JSON:
    {{
      "name": "string",
      "tagline": "string (evocative one-liner)",
      "overview": "string (3-4 sentences)",
      "geography": {{
        "description": "string",
        "regions": [
          {{"name": "string", "type": "mountain|city|forest|ocean|desert|etc", "governance": "string", "climate": "string", "description": "string"}}
        ]
      }},
      "culture": {{
        "dominant_cultures": ["string"],
        "languages": ["string"],
        "religions": ["string"],
        "traditions": "string"
      }},
      "history": {{
        "eras": [
          {{"name": "string", "period": "string", "summary": "string"}}
        ],
        "key_events": ["string"]
      }},
      "politics": {{
        "system": "string",
        "factions": [
          {{"name": "string", "ideology": "string", "power": "string"}}
        ]
      }},
      "atmosphere": "string (sensory description of what it feels like to be in this world)"
    }}"""

    data = call_claude_json(system, user, 3000)
    wid = str(uuid.uuid4())
    world = {"id": wid, "project_id": req.project_id, "created_at": datetime.now().isoformat(), **data}
    db["worlds"][wid] = world
    return world

@app.get("/worlds")
def list_worlds(project_id: Optional[str] = None):
    worlds = list(db["worlds"].values())
    if project_id:
        worlds = [w for w in worlds if w.get("project_id") == project_id]
    return worlds

@app.get("/worlds/{world_id}")
def get_world(world_id: str):
    if world_id not in db["worlds"]:
        raise HTTPException(404, "World not found")
    return db["worlds"][world_id]

# Magic System
@app.post("/magic/generate")
def generate_magic_system(req: GenerateMagicSystemRequest):
    system = """You are Griots, an expert in fictional magic system design. You create internally consistent,
    thematically resonant magic systems that serve the story's themes and create meaningful conflict and wonder."""

    user = f"""Design a complete magic system.
    {'Name: ' + req.system_name if req.system_name else 'Create an original name.'}
    Style: {req.style} magic ({"clear rules, hard limits, and costs" if req.style == 'hard' else "mysterious, soft boundaries, atmosphere-driven"})
    {'Source: ' + req.source if req.source else ''}
    {'Notes: ' + req.extra_notes if req.extra_notes else ''}

    Return JSON:
    {{
      "name": "string",
      "overview": "string (2-3 sentences)",
      "source": "string (where does the power come from)",
      "mechanics": "string (how it works)",
      "rules": ["string"],
      "costs": ["string (what it takes from the user)"],
      "limitations": ["string"],
      "abilities": [
        {{"name": "string", "description": "string", "cost": "string", "rarity": "common|uncommon|rare|legendary"}}
      ],
      "classes": [
        {{"name": "string", "role": "string", "signature_ability": "string"}}
      ],
      "lore": "string (history and mythology around this magic)",
      "thematic_resonance": "string (what themes does this magic reinforce in a story)"
    }}"""

    data = call_claude_json(system, user, 2500)
    mid = str(uuid.uuid4())
    magic = {"id": mid, "project_id": req.project_id, "created_at": datetime.now().isoformat(), **data}
    if req.project_id not in db["story_bible"]:
        db["story_bible"][req.project_id] = {"magic_systems": [], "glossary": [], "timeline": []}
    db["story_bible"][req.project_id]["magic_systems"].append(magic)
    return magic

# Creative Spark
@app.post("/creative-spark")
def generate_creative_spark(req: GenerateCreativeSpark):
    system = """You are Griots, a muse for writers. Generate a single, compelling creative spark —
    a what-if scenario, a plot twist, a character moment, or a world detail that could ignite the imagination.
    Make it surprising, specific, and evocative."""

    context = ""
    if req.project_id in db["projects"]:
        proj = db["projects"][req.project_id]
        context = f"Project: {proj['title']} ({proj['genre']}). {proj.get('description', '')}"

    user = f"""Generate one creative spark for a writer.
    {context}
    {'Additional context: ' + req.context if req.context else ''}

    Return JSON:
    {{
      "spark": "string (the what-if question or idea, 1-2 sentences, compelling and specific)",
      "category": "plot_twist|character_moment|world_detail|theme|conflict"
    }}"""

    return call_claude_json(system, user, 300)

# Plot Generation
@app.post("/plot/generate")
def generate_plot(req: GeneratePlotRequest):
    system = """You are Griots, a master story architect. You create compelling plot structures
    grounded in character desire, conflict, and transformation. Every beat should feel inevitable yet surprising."""

    user = f"""Generate a story plot structure using the {req.structure.replace('_', ' ')} framework.
    Genre: {req.genre}
    {'Premise: ' + req.premise if req.premise else 'Create an original premise.'}

    Return JSON:
    {{
      "title": "string",
      "logline": "string (one sentence that sells the story)",
      "premise": "string (2-3 sentences)",
      "central_conflict": "string",
      "theme": "string",
      "acts": [
        {{
          "name": "string",
          "beats": ["string"],
          "emotional_arc": "string"
        }}
      ],
      "key_scenes": [
        {{"name": "string", "purpose": "string", "description": "string"}}
      ],
      "subplots": ["string"]
    }}"""

    data = call_claude_json(system, user, 3000)
    return data

# Story Bible
@app.get("/story-bible/{project_id}")
def get_story_bible(project_id: str):
    chars = [c for c in db["characters"].values() if c.get("project_id") == project_id]
    worlds = [w for w in db["worlds"].values() if w.get("project_id") == project_id]
    magic = db["story_bible"].get(project_id, {}).get("magic_systems", [])

    consistency_alerts = []
    if len(chars) > 1:
        names = [c["name"] for c in chars]
        if len(names) != len(set(names)):
            consistency_alerts.append({
                "type": "duplicate_name",
                "message": "Two characters share the same name.",
                "priority": "HIGH"
            })

    return {
        "project_id": project_id,
        "characters": chars,
        "worlds": worlds,
        "magic_systems": magic,
        "consistency_alerts": consistency_alerts,
        "stats": {
            "characters": len(chars),
            "worlds": len(worlds),
            "magic_systems": len(magic),
            "glossary_terms": len(chars) * 5,
        }
    }
