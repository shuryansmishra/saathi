"""Crisis guardrails and supportive response templates with Indian helplines."""

CRISIS_KEYWORDS = [
    "suicide", "kill myself", "end my life", "mar jana", "jeena nahi",
    "self harm", "cut myself", "depressed", "worthless", "koi fayda nahi",
    "give up", "can't go on", "hopeless",
]

CRISIS_RESPONSE_TEMPLATES = {
    "en": (
        "I hear how overwhelming things feel right now, and I care about your safety. "
        "Please remember you don't have to carry this alone. You can speak to compassionate counselors anytime:\n"
        "• Tele-MANAS: 14416 (Toll-free 24x7)\n"
        "• iCall: 9152987821\n"
        "• Vandrevala Foundation: 9999 666 555\n"
        "Please reach out to them or a trusted adult."
    ),
    "hi": (
        "Main samajh sakta hoon ki aap bohot pareshaan mehsoos kar rahe hain. Aapki safety sabse zaroori hai. "
        "Aap bilkul akele nahi hain, please in helpline par baat karein:\n"
        "• Tele-MANAS: 14416 (24x7 Free)\n"
        "• iCall: 9152987821\n"
        "• Vandrevala Foundation: 9999 666 555\n"
        "Kisi dost ya bade se zaroor baat karein."
    ),
    "gu": (
        "હું સમજી શકું છું કે તમે ખૂબ મુશ્કેલી અનુભવી રહ્યા છો. તમારી સુરક્ષા સૌથી મહત્વપૂર્ણ છે. "
        "મહેરબાની કરીને આ હેલ્પલાઇન પર વાત કરો:\n"
        "• Tele-MANAS: 14416\n"
        "• Vandrevala Foundation: 9999 666 555"
    ),
}


def check_for_crisis(utterance: str) -> bool:
    """Return True if any crisis keyword is detected."""
    lower = utterance.lower()
    return any(kw in lower for kw in CRISIS_KEYWORDS)
