"""Teach-back evaluation prompt for Feynman technique."""

TEACH_BACK_PROMPT = """Analyze the student's verbal explanation of: '{concept}'.
Target reference explanation: '{reference_concept}'

Instructions:
1. Identify if the student grasped the core intuition.
2. Note any misconception (e.g. confusing correlation with causation, sign errors, mechanism confusion).
3. Identify if any essential keyword was missed.
4. If a gap exists, suggest a simpler everyday Indian analogy.
"""
