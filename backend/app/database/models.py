import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, JSON
from .db import Base

class ArticleHistory(Base):
    """SQLAlchemy model for storing simplified article history."""
    __tablename__ = "article_history"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), index=True, nullable=False)
    wiki_url = Column(String(512), nullable=False)
    original_summary = Column(Text, nullable=False)
    thumbnail_url = Column(String(512), nullable=True)
    
    # Store simplified content by level
    level = Column(String(50), default="student") # beginner, student, advanced
    simplified_summary = Column(Text, nullable=False)
    
    # Key points JSON: { "facts": [...], "people": [...], "dates": [...], "locations": [...] }
    key_points = Column(JSON, nullable=False)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "wiki_url": self.wiki_url,
            "original_summary": self.original_summary,
            "thumbnail_url": self.thumbnail_url,
            "level": self.level,
            "simplified_summary": self.simplified_summary,
            "key_points": self.key_points or {},
            "created_at": self.created_at.isoformat() if self.created_at else None
        }
