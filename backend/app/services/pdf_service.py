import io
import re
from fpdf import FPDF
from typing import Dict, Any

class PDFService:
    """Service to generate downloadable PDF reports of simplified Wikipedia articles."""

    @classmethod
    def generate_pdf(cls, title: str, level: str, summary: str, key_points: Dict[str, Any], wiki_url: str) -> bytes:
        """Generates a clean PDF document and returns PDF bytes."""
        
        def sanitize(text: str) -> str:
            if not text:
                return ""
            return re.sub(r'[^\x00-\x7F]+', '', text)

        pdf = FPDF()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)

        # Header Title
        pdf.set_font("Helvetica", style="B", size=20)
        pdf.set_text_color(30, 41, 59)
        safe_title = sanitize(title).strip()
        pdf.multi_cell(0, 10, text=f"Wikipedia Simplifier AI Report\n{safe_title}", align="L", wrapmode="CHAR")
        pdf.ln(4)

        # Meta Badge line
        pdf.set_font("Helvetica", style="B", size=10)
        pdf.set_text_color(79, 70, 229)
        pdf.cell(0, 8, text=f"Reading Level: {level.upper()} | Source: Wikipedia", new_x="LMARGIN", new_y="NEXT")
        pdf.set_text_color(100, 116, 139)
        pdf.set_font("Helvetica", size=9)
        pdf.cell(0, 6, text=f"URL: {wiki_url}", new_x="LMARGIN", new_y="NEXT")
        pdf.ln(6)

        # Divider line
        pdf.set_draw_color(226, 232, 240)
        pdf.line(10, pdf.get_y(), 200, pdf.get_y())
        pdf.ln(6)

        # Simplified Summary Section
        pdf.set_font("Helvetica", style="B", size=14)
        pdf.set_text_color(15, 23, 42)
        pdf.cell(0, 8, text="Simplified Summary", new_x="LMARGIN", new_y="NEXT")
        pdf.ln(2)

        pdf.set_font("Helvetica", size=10)
        pdf.set_text_color(51, 65, 85)

        clean_text = re.sub(r'#+\s*', '', summary)
        clean_text = re.sub(r'\*+', '', clean_text)
        clean_text = sanitize(clean_text).strip()
        
        if clean_text:
            pdf.multi_cell(0, 6, text=clean_text, wrapmode="CHAR")
            pdf.ln(8)

        # Key Points Section
        if key_points:
            pdf.set_font("Helvetica", style="B", size=14)
            pdf.set_text_color(15, 23, 42)
            pdf.cell(0, 8, text="Key Extracted Highlights", new_x="LMARGIN", new_y="NEXT")
            pdf.ln(2)

            pdf.set_font("Helvetica", size=10)
            
            # Facts
            facts = key_points.get("facts", [])
            if facts:
                pdf.set_font("Helvetica", style="B", size=10)
                pdf.cell(0, 6, text="Core Facts:", new_x="LMARGIN", new_y="NEXT")
                pdf.set_font("Helvetica", size=9)
                for fact in facts:
                    safe_fact = sanitize(fact).strip()
                    if safe_fact:
                        pdf.multi_cell(0, 5, text=f"- {safe_fact}", wrapmode="CHAR")
                pdf.ln(3)

            # People
            people = key_points.get("people", [])
            if people:
                pdf.set_font("Helvetica", style="B", size=10)
                pdf.cell(0, 6, text="Key People & Entities:", new_x="LMARGIN", new_y="NEXT")
                pdf.set_font("Helvetica", size=9)
                safe_people = [sanitize(p).strip() for p in people if sanitize(p).strip()]
                if safe_people:
                    pdf.multi_cell(0, 5, text=f"- {', '.join(safe_people)}", wrapmode="CHAR")
                    pdf.ln(3)

            # Dates
            dates = key_points.get("dates", [])
            if dates:
                pdf.set_font("Helvetica", style="B", size=10)
                pdf.cell(0, 6, text="Key Dates & Events:", new_x="LMARGIN", new_y="NEXT")
                pdf.set_font("Helvetica", size=9)
                for date in dates:
                    safe_date = sanitize(date).strip()
                    if safe_date:
                        pdf.multi_cell(0, 5, text=f"- {safe_date}", wrapmode="CHAR")
                pdf.ln(3)

        # Footer
        pdf.ln(10)
        pdf.set_font("Helvetica", style="I", size=8)
        pdf.set_text_color(148, 163, 184)
        pdf.cell(0, 6, text="Generated autonomously by Wikipedia Simplifier AI", align="C")

        return bytes(pdf.output())