from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from app.database.db import get_db
from app.database.models import ArticleHistory
from app.services.wiki_service import WikipediaService
from app.services.ai_service import AIService
from app.services.pdf_service import PDFService

router = APIRouter(prefix="/api")

# Pydantic Request Models
class FetchArticleRequest(BaseModel):
    query_or_url: str

class SimplifyArticleRequest(BaseModel):
    title: str
    wiki_url: str
    summary: str
    full_content: str
    thumbnail_url: Optional[str] = ""
    level: str = "student" # beginner, student, advanced

class QARequest(BaseModel):
    title: str
    full_content: str
    simplified_summary: str
    question: str

class ExportPDFRequest(BaseModel):
    title: str
    level: str
    simplified_summary: str
    key_points: Dict[str, Any]
    wiki_url: str


@router.get("/search")
def search_wikipedia(query: str = Query(..., min_length=1)):
    """Search Wikipedia for topics matching the query."""
    results = WikipediaService.search_topics(query)
    return {"query": query, "results": results}


@router.post("/article/fetch")
def fetch_article(req: FetchArticleRequest):
    """Fetch article content, summary, and metadata from Wikipedia API."""
    if not req.query_or_url.strip():
        raise HTTPException(status_code=400, detail="Search query or URL cannot be empty.")
    
    article_data = WikipediaService.fetch_article(req.query_or_url)
    if not article_data.get("title"):
        raise HTTPException(status_code=404, detail="Wikipedia article not found.")
    
    return article_data


@router.post("/article/simplify")
def simplify_article(req: SimplifyArticleRequest, db: Session = Depends(get_db)):
    """Simplifies Wikipedia article for specified reading level and saves to history."""
    if not req.full_content.strip():
        raise HTTPException(status_code=400, detail="Article content is empty.")
    
    # Generate AI simplification & key points
    ai_result = AIService.simplify_article(req.title, req.full_content, req.level)
    
    simplified_summary = ai_result["simplified_summary"]
    key_points = ai_result["key_points"]

    # Save entry to SQLite History DB
    history_item = ArticleHistory(
        title=req.title,
        wiki_url=req.wiki_url,
        original_summary=req.summary[:1000],
        thumbnail_url=req.thumbnail_url or "",
        level=req.level,
        simplified_summary=simplified_summary,
        key_points=key_points
    )
    db.add(history_item)
    db.commit()
    db.refresh(history_item)

    return {
        "id": history_item.id,
        "title": req.title,
        "wiki_url": req.wiki_url,
        "level": req.level,
        "simplified_summary": simplified_summary,
        "key_points": key_points,
        "created_at": history_item.created_at.isoformat()
    }


@router.post("/article/qa")
def answer_question(req: QARequest):
    """Answers user questions strictly grounded in article context."""
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    
    answer = AIService.answer_question(
        title=req.title,
        full_content=req.full_content,
        simplified_summary=req.simplified_summary,
        question=req.question
    )
    return {"question": req.question, "answer": answer}


@router.post("/export/pdf")
def export_pdf(req: ExportPDFRequest):
    """Generates and downloads a clean PDF summary report."""
    pdf_bytes = PDFService.generate_pdf(
        title=req.title,
        level=req.level,
        summary=req.simplified_summary,
        key_points=req.key_points,
        wiki_url=req.wiki_url
    )
    safe_filename = "".join(c for c in req.title if c.isalnum() or c in (" ", "_")).rstrip().replace(" ", "_")
    headers = {
        "Content-Disposition": f'attachment; filename="Wikipedia_Simplified_{safe_filename}.pdf"'
    }
    return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)


@router.get("/history")
def get_history(db: Session = Depends(get_db)):
    """Fetch recent history of simplified articles."""
    items = db.query(ArticleHistory).order_by(ArticleHistory.created_at.desc()).limit(30).all()
    return {"history": [item.to_dict() for item in items]}


@router.get("/history/{item_id}")
def get_history_item(item_id: int, db: Session = Depends(get_db)):
    """Fetch a specific history entry by ID."""
    item = db.query(ArticleHistory).filter(ArticleHistory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="History item not found.")
    return item.to_dict()


@router.delete("/history/{item_id}")
def delete_history_item(item_id: int, db: Session = Depends(get_db)):
    """Delete a history entry."""
    item = db.query(ArticleHistory).filter(ArticleHistory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="History item not found.")
    db.delete(item)
    db.commit()
    return {"message": f"History item {item_id} deleted successfully."}
