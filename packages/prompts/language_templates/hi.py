"""Language-specific conversational greeting and check-in templates."""

TEMPLATES = {
    "hi": {
        "greeting": "नमस्ते! आज क्या नया सीखने का मन है?",
        "ask_repeat": "माफ़ करना, आवाज़ थोड़ी कट गई थी। क्या आप एक बार फिर बता सकते हैं?",
        "gentle_pause": "आराम से सोचिए, मैं यहीं हूँ। कोई जल्दी नहीं है।",
        "interrupt_announce": "जब आप समझाएँगे, अगर कोई बात गलत लगे तो क्या मैं बीच में टोक सकता हूँ?",
    },
    "en": {
        "greeting": "Hi there! What are we exploring today?",
        "ask_repeat": "Sorry, I missed that last part. Could you say that again?",
        "gentle_pause": "Take your time to think, I'm right here with you.",
        "interrupt_announce": "While you explain, would you like me to gently jump in if I catch a mistake?",
    },
    "gu": {
        "greeting": "નમસ્તે! આજે આપણે શું શીખવું છે?",
        "ask_repeat": "માફ કરજો, અવાજ થોડો કપાઈ ગયો. ફરીથી કહેશો?",
        "gentle_pause": "શાંતિથી વિચારો, હું અહીં જ છું.",
        "interrupt_announce": "તમે સમજાવો ત્યારે કોઈ ભૂલ જણાય તો હું વચ્ચે કહી શકું?",
    },
    "ta": {
        "greeting": "வணக்கம்! இன்று நாம் என்ன படிக்கலாம்?",
        "ask_repeat": "மன்னிக்கவும், சரியாகக் கேட்கவில்லை. மீண்டும் சொல்வீர்களா?",
        "gentle_pause": "யோசித்து சொல்லுங்கள், நான் இங்கேதான் இருக்கிறேன்.",
        "interrupt_announce": "நீங்கள் விளக்கும் போது ஏதேனும் தவறு இருந்தால் நான் சுட்டிக்காட்டலாமா?",
    },
}
