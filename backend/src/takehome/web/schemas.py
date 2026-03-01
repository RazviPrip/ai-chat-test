"""Shared schemas for API responses."""
from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel


class Citation(BaseModel):
    """A citation to a specific location in a document."""
    
    document_id: str
    document_name: str
    page_number: int
    text_snippet: str | None = None


class MessageOut(BaseModel):
    """Message response schema with confidence and citation support."""
    
    id: str
    conversation_id: str
    role: str
    content: str
    sources_cited: int
    created_at: datetime
    
    # Confidence and citation fields
    confidence_level: Literal["high", "medium", "low", "none"] | None = None
    confidence_score: float | None = None
    citations: list[Citation] = []

    model_config = {"from_attributes": True}

