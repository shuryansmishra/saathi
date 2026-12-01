# Tool schemas shared by the voice agent and the API.
# The tutor LLM sees these as function-calling tools; the API implements the
# side effects (gaps, sprints, nudges...). Keep this file dependency-free.

EXPLAIN_TOPIC = {
    "name": "explain_topic",
    "description": "Give a 30-second explanation of a topic in the student's language, then ask one check question.",
    "parameters": {"type": "object",
                   "properties": {"topic": {"type": "string"},
                                  "lang": {"type": "string"},
                                  "level": {"type": "string", "enum": ["simpler", "normal", "deeper"]},
                                  "style": {"type": "string", "enum": ["analogy", "steps", "story"]}},
                   "required": ["topic", "lang"]},
}

EVALUATE_EXPLANATION = {
    "name": "evaluate_explanation",
    "description": "Compare the student's teach-back against the reference idea; identify the single most important gap.",
    "parameters": {"type": "object",
                   "properties": {"topic": {"type": "string"},
                                  "student_explanation": {"type": "string"},
                                  "reference": {"type": "string"}},
                   "required": ["topic", "student_explanation", "reference"]},
}

LOG_GAP = {
    "name": "log_gap",
    "description": "Record a learning gap for spaced review.",
    "parameters": {"type": "object",
                   "properties": {"concept": {"type": "string"},
                                  "misconception": {"type": "string"},
                                  "correct_idea": {"type": "string"},
                                  "session_id": {"type": "string"}},
                   "required": ["concept"]},
}

GENERATE_QUIZ = {
    "name": "generate_quiz",
    "description": "Create a short spoken quiz on a topic or the student's open gaps.",
    "parameters": {"type": "object",
                   "properties": {"topic": {"type": "string"},
                                  "count": {"type": "integer", "default": 3},
                                  "lang": {"type": "string"}},
                   "required": ["topic"]},
}

GENERATE_PRACTICE_PAPER = {
    "name": "generate_practice_paper",
    "description": "Full practice paper from syllabus + gaps, for screen or print.",
    "parameters": {"type": "object",
                   "properties": {"syllabus": {"type": "string"},
                                  "max_marks": {"type": "integer", "default": 25},
                                  "lang": {"type": "string"}},
                   "required": ["syllabus"]},
}

RENDER_CANVAS = {
    "name": "render_canvas",
    "description": "Put a hand-drawn style diagram, concept map, steps or formula board on the canvas.",
    "parameters": {"type": "object",
                   "properties": {"type": {"type": "string", "enum": ["diagram", "concept_map", "steps", "formulas", "notes"]},
                                  "content": {"type": "string"},
                                  "lang": {"type": "string"}},
                   "required": ["type", "content"]},
}

SEARCH_NOTES = {
    "name": "search_notes",
    "description": "Retrieve relevant chunks from the student's uploaded material.",
    "parameters": {"type": "object", "properties": {"query": {"type": "string"}}, "required": ["query"]},
}

START_FOCUS_SPRINT = {
    "name": "start_focus_sprint",
    "description": "Start a body-doubling focus sprint with gentle check-ins.",
    "parameters": {"type": "object",
                   "properties": {"minutes": {"type": "integer", "default": 25}}, "required": []},
}

SCHEDULE_NUDGE = {
    "name": "schedule_nudge",
    "description": "Schedule a reminder message or call.",
    "parameters": {"type": "object",
                   "properties": {"time": {"type": "string"}, "message": {"type": "string"}},
                   "required": ["time", "message"]},
}

SET_LANGUAGE = {
    "name": "set_language",
    "description": "Switch spoken language / captions language per request.",
    "parameters": {"type": "object",
                   "properties": {"lang": {"type": "string"},
                                  "show_english_terms": {"type": "boolean"}},
                   "required": ["lang"]},
}

GET_PROGRESS = {
    "name": "get_progress",
    "description": "Streaks, weak topics, time studied, open gaps.",
    "parameters": {"type": "object", "properties": {}},
}

ALL_TOOLS = [EXPLAIN_TOPIC, EVALUATE_EXPLANATION, LOG_GAP, GENERATE_QUIZ,
             GENERATE_PRACTICE_PAPER, RENDER_CANVAS, SEARCH_NOTES,
             START_FOCUS_SPRINT, SCHEDULE_NUDGE, SET_LANGUAGE, GET_PROGRESS]
