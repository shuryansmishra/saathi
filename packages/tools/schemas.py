"""JSON schemas for Saathi LLM tool calling. Shared between Agent and API."""

SAATHI_TOOLS = [
    {
        "name": "explain_topic",
        "description": "Provide a 30-second chunked explanation of a topic in the student's language, followed by a check-in question.",
        "input_schema": {
            "type": "object",
            "properties": {
                "topic": {"type": "string", "description": "Topic or concept to explain"},
                "style": {
                    "type": "string",
                    "enum": ["analogy", "step_by_step", "visual", "story", "formal"],
                    "description": "Pedagogical style chosen by bandit or context",
                },
                "language": {"type": "string", "description": "Language code (hi, en, gu, ta, te, pa)"},
            },
            "required": ["topic"],
        },
    },
    {
        "name": "evaluate_explanation",
        "description": "Evaluate student's verbal teach-back explanation to detect missing concepts or misconceptions.",
        "input_schema": {
            "type": "object",
            "properties": {
                "concept": {"type": "string", "description": "Concept being taught"},
                "student_transcript": {"type": "string", "description": "Transcript of student's spoken explanation"},
                "reference_idea": {"type": "string", "description": "Accurate definition/mechanism"},
            },
            "required": ["concept", "student_transcript", "reference_idea"],
        },
    },
    {
        "name": "log_gap",
        "description": "Log an identified conceptual gap into the spaced repetition database.",
        "input_schema": {
            "type": "object",
            "properties": {
                "concept": {"type": "string", "description": "Name of the concept"},
                "misconception": {"type": "string", "description": "What was misunderstood"},
                "correct_explanation": {"type": "string", "description": "Clear accurate clarification"},
                "severity": {"type": "number", "description": "Gap severity score 0.0 to 1.0"},
            },
            "required": ["concept", "misconception"],
        },
    },
    {
        "name": "render_canvas",
        "description": "Display a diagram, concept map, step-by-step notes or formula on the student's canvas screen.",
        "input_schema": {
            "type": "object",
            "properties": {
                "canvas_type": {
                    "type": "string",
                    "enum": ["diagram", "concept_map", "steps", "formula", "note_card"],
                    "description": "Type of visual representation",
                },
                "title": {"type": "string", "description": "Header title of the canvas item"},
                "elements": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "Text points, flowchart steps, or LaTeX equations to render",
                },
            },
            "required": ["canvas_type", "title", "elements"],
        },
    },
    {
        "name": "search_notes",
        "description": "Search the student's uploaded textbooks, notes, and PDF chapters (Google NotebookLM-style).",
        "input_schema": {
            "type": "object",
            "properties": {
                "query": {"type": "string", "description": "Topic or keyword to retrieve from student materials"},
            },
            "required": ["query"],
        },
    },
    {
        "name": "generate_quiz",
        "description": "Generate an active recall spoken quiz targeting the student's open gaps.",
        "input_schema": {
            "type": "object",
            "properties": {
                "topic": {"type": "string", "description": "Topic to test"},
                "num_questions": {"type": "integer", "default": 2},
            },
            "required": ["topic"],
        },
    },
    {
        "name": "generate_practice_paper",
        "description": "Generate a full practice question paper for print or screen based on syllabus and gaps.",
        "input_schema": {
            "type": "object",
            "properties": {
                "syllabus": {"type": "string", "description": "Syllabus or chapter scope"},
                "marks": {"type": "integer", "default": 25},
            },
            "required": ["syllabus"],
        },
    },
    {
        "name": "start_focus_sprint",
        "description": "Initiate a 25-minute ADHD body-doubling focus sprint with quiet check-ins.",
        "input_schema": {
            "type": "object",
            "properties": {
                "duration_minutes": {"type": "integer", "default": 25},
            },
        },
    },
    {
        "name": "schedule_nudge",
        "description": "Schedule a compassionate non-guilt study reminder at a specific time.",
        "input_schema": {
            "type": "object",
            "properties": {
                "iso_time": {"type": "string", "description": "ISO timestamp for scheduled reminder"},
                "message": {"type": "string", "description": "Warm, encouraging reminder message"},
            },
            "required": ["iso_time", "message"],
        },
    },
    {
        "name": "set_language",
        "description": "Update the student's spoken/text language preference.",
        "input_schema": {
            "type": "object",
            "properties": {
                "language_code": {"type": "string", "enum": ["hi", "en", "gu", "ta", "te", "pa"]},
                "show_english_terms": {"type": "boolean", "default": True},
            },
            "required": ["language_code"],
        },
    },
    {
        "name": "get_progress",
        "description": "Retrieve current learning streaks, weak topics, and study minutes without judgment.",
        "input_schema": {
            "type": "object",
            "properties": {},
        },
    },
]
