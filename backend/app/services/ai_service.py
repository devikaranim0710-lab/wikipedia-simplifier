import os
import json
import re
from typing import Dict, Any, List
from openai import OpenAI

class AIService:
    """Service handling AI text simplification, key point extraction, and grounded Q&A."""

    @classmethod
    def get_client(self):
        api_key = os.getenv("OPENAI_API_KEY")
        if api_key and api_key != "your_openai_api_key_here":
            return OpenAI(api_key=api_key)
        return None

    @classmethod
    def simplify_article(cls, title: str, full_content: str, level: str = "student") -> Dict[str, Any]:
        """
        Simplifies full_content for target level (beginner, student, advanced)
        and extracts key points (facts, people, dates, locations).
        """
        client = cls.get_client()
        model_name = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

        level_instructions = {
            "beginner": (
                "Explain this article like I am 8 years old. Use fun, relatable analogies, "
                "simple words, short sentences, and break down hard words with simple definitions."
            ),
            "student": (
                "Provide a clear, engaging high-school educational summary. "
                "Highlight core concepts, key takeaways, and structured bullet points."
            ),
            "advanced": (
                "Provide an executive, technical breakdown. Preserve precise terminology, "
                "key frameworks, systemic impacts, and strategic details while making it readable."
            )
        }
        
        target_prompt = level_instructions.get(level.lower(), level_instructions["student"])

        if client:
            try:
                system_prompt = (
                    "You are Wikipedia Simplifier AI, an expert science communicator and educator. "
                    "Analyze the provided Wikipedia article text and generate a structured JSON response.\n\n"
                    "JSON Output Schema Required:\n"
                    "{\n"
                    '  "simplified_summary": "Markdown text of simplified explanation",\n'
                    '  "key_points": {\n'
                    '    "facts": ["Fact 1", "Fact 2", "Fact 3", "Fact 4"],\n'
                    '    "people": ["Important Person 1 (Role)", ...],\n'
                    '    "dates": ["Important Date/Year - Event", ...],\n'
                    '    "locations": ["Important Location/Country", ...]\n'
                    "  }\n"
                    "}"
                )

                user_prompt = (
                    f"Article Title: {title}\n"
                    f"Target Audience Level: {level.upper()}\n"
                    f"Simplification Instructions: {target_prompt}\n\n"
                    f"Article Text Excerpt:\n{full_content[:7000]}"
                )

                response = client.chat.completions.create(
                    model=model_name,
                    response_format={"type": "json_object"},
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.4,
                )
                
                content = response.choices[0].message.content
                result = json.loads(content)
                return {
                    "simplified_summary": result.get("simplified_summary", ""),
                    "key_points": result.get("key_points", {
                        "facts": [], "people": [], "dates": [], "locations": []
                    })
                }
            except Exception as e:
                print(f"Error calling OpenAI API: {e}. Falling back to smart heuristic generator.")

        # Heuristic Rule-Based Fallback Generator
        return cls._heuristic_simplifier(title, full_content, level)

    @classmethod
    def answer_question(cls, title: str, full_content: str, simplified_summary: str, question: str) -> str:
        """Answers user question grounded STRICTLY in article context."""
        client = cls.get_client()
        model_name = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

        if client:
            try:
                system_prompt = (
                    "You are a helpful, precise Q&A tutor for Wikipedia Simplifier AI. "
                    "Answer the user's question using ONLY the provided article content and simplified summary. "
                    "If the answer cannot be found in the article text, state clearly: "
                    "'I couldn't find that specific detail in this Wikipedia article.'"
                )

                user_prompt = (
                    f"Article Title: {title}\n"
                    f"Article Text Excerpt:\n{full_content[:6000]}\n\n"
                    f"Simplified Summary:\n{simplified_summary[:2000]}\n\n"
                    f"User Question: {question}"
                )

                response = client.chat.completions.create(
                    model=model_name,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.2,
                )
                return response.choices[0].message.content.strip()
            except Exception as e:
                print(f"Error calling OpenAI API for QA: {e}")

        # Fallback keyword matching Q&A
        return cls._heuristic_qa(full_content, question)

    @classmethod
    def _heuristic_simplifier(cls, title: str, content: str, level: str) -> Dict[str, Any]:
        """Provides offline heuristic simplification when API key is missing."""
        paragraphs = [p.strip() for p in content.split("\n") if len(p.strip()) > 40]
        lead = paragraphs[0] if paragraphs else f"{title} is a fascinating subject."
        
        # Simple entity extractors
        dates = list(set(re.findall(r'\b(?:1[5-9]|20)\d{2}\b', content)))[:5]
        formatted_dates = [f"Year {d} - Key historical milestone mentioned in article" for d in dates]
        
        words = content.split()
        capitalized = list(set(re.findall(r'\b[A-Z][a-z]+ (?:[A-Z][a-z]+\b)', content)))
        
        people = [p for p in capitalized if p.lower() not in ["wikipedia", "united states", "main page"]][:4]
        locations = [l for l in capitalized if l not in people and len(l) > 4][:4]
        
        facts = [
            f"{title} involves key concepts explained across {len(paragraphs)} primary sections.",
            f"Major historical & technological developments span years including {', '.join(dates[:3]) if dates else 'recent history'}.",
            f"Relevant core entities include: {', '.join(people[:2]) if people else title}.",
            f"The article provides comprehensive context for study and reference."
        ]

        if level == "beginner":
            summary = (
                f"### 🎈 Imagine {title} Explained Simply!\n\n"
                f"Think of **{title}** as a big puzzle. {lead}\n\n"
                f"#### 🌟 What is it in simple words?\n"
                f"- It helps us understand how things work in our world.\n"
                f"- People studied **{title}** to make new discoveries and build cool technology.\n"
                f"- Key facts: {facts[0]}\n"
            )
        elif level == "advanced":
            summary = (
                f"### 🔬 Technical Analysis: {title}\n\n"
                f"**Executive Abstract**: {lead}\n\n"
                f"#### Core Architectural Principles\n"
                f"1. **Primary Framework**: {paragraphs[1] if len(paragraphs) > 1 else lead}\n"
                f"2. **Domain Implications**: {paragraphs[2] if len(paragraphs) > 2 else facts[1]}\n"
            )
        else: # Student
            summary = (
                f"### 📚 Student Guide: {title}\n\n"
                f"**Overview**: {lead}\n\n"
                f"#### Key Concepts & Structure\n"
                f"- **Core Topic**: {title} represents an important subject in history and science.\n"
                f"- **Main Focus**: {paragraphs[1] if len(paragraphs) > 1 else facts[0]}\n"
                f"- **Significance**: {paragraphs[2] if len(paragraphs) > 2 else facts[1]}\n"
            )

        return {
            "simplified_summary": summary,
            "key_points": {
                "facts": facts,
                "people": people or [f"Contributors to {title}"],
                "dates": formatted_dates or ["Contemporary era"],
                "locations": locations or ["Global context"]
            }
        }

    @classmethod
    def _heuristic_qa(cls, content: str, question: str) -> str:
        """Simple keyword matching fallback for Q&A."""
        q_words = [w.lower() for w in re.findall(r'\w+', question) if len(w) > 3]
        sentences = re.split(r'(?<=[.!?]) +', content)
        
        matches = []
        for sentence in sentences:
            score = sum(1 for word in q_words if word in sentence.lower())
            if score > 0:
                matches.append((score, sentence))

        matches.sort(key=lambda x: x[0], reverse=True)
        if matches:
            top_sentences = [m[1] for m in matches[:3]]
            return "Based on the article context:\n\n" + " ".join(top_sentences)

        return f"I couldn't find a direct answer to '{question}' in this Wikipedia article."
