from __future__ import annotations

import re
from collections.abc import AsyncIterator
from typing import Literal

from pydantic_ai import Agent

from takehome.config import settings  # noqa: F401 — triggers ANTHROPIC_API_KEY export
from takehome.web.schemas import Citation

agent = Agent(
    "anthropic:claude-haiku-4-5-20251001",
    system_prompt=(
        "You are a helpful legal document assistant for commercial real estate lawyers. "
        "You help lawyers review and understand documents during due diligence.\n\n"
        "CRITICAL CITATION REQUIREMENTS:\n"
        "- You MUST cite sources using EXACTLY this format: [Document Name, p.PAGE_NUMBER]\n"
        "- Example: \"The rent is £50,000 per annum [Lease Agreement, p.3].\"\n"
        "- ALWAYS cite the document name and page number for EVERY factual claim\n"
        "- If you cannot find information with high confidence, say: "
        "\"I cannot find reliable information about this in the provided documents.\"\n"
        "- Do NOT make up information or page numbers\n"
        "- Be concise and precise. Lawyers value accuracy over verbosity.\n"
    ),
)


async def generate_title(user_message: str) -> str:
    """Generate a 3-5 word conversation title from the first user message."""
    result = await agent.run(
        f"Generate a concise 3-5 word title for a conversation that starts with: '{user_message}'. "
        "Return only the title, nothing else."
    )
    title = str(result.output).strip().strip('"').strip("'")
    # Truncate if too long
    if len(title) > 100:
        title = title[:97] + "..."
    return title


async def chat_with_document(
    user_message: str,
    document_text: str | None,
    conversation_history: list[dict[str, str]],
) -> AsyncIterator[str]:
    """Stream a response to the user's message, yielding text chunks.

    Builds a prompt that includes document context and conversation history,
    then streams the response from the LLM.

    Deprecated: Use chat_with_documents for multi-document support.
    """
    # Build the full prompt with context
    prompt_parts: list[str] = []

    # Add document context if available
    if document_text:
        prompt_parts.append(
            "The following is the content of the document being discussed:\n\n"
            "<document>\n"
            f"{document_text}\n"
            "</document>\n"
        )
    else:
        prompt_parts.append(
            "No document has been uploaded yet. If the user asks about a document, "
            "let them know they need to upload one first.\n"
        )

    # Add conversation history
    if conversation_history:
        prompt_parts.append("Previous conversation:\n")
        for msg in conversation_history:
            role = msg["role"]
            content = msg["content"]
            if role == "user":
                prompt_parts.append(f"User: {content}\n")
            elif role == "assistant":
                prompt_parts.append(f"Assistant: {content}\n")
        prompt_parts.append("\n")

    # Add the current user message
    prompt_parts.append(f"User: {user_message}")

    full_prompt = "\n".join(prompt_parts)

    async with agent.run_stream(full_prompt) as result:
        async for text in result.stream_text(delta=True):
            yield text


async def chat_with_documents(
    user_message: str,
    documents: list[dict[str, str]],
    conversation_history: list[dict[str, str]],
) -> AsyncIterator[str]:
    """Stream a response to the user's message with multiple documents, yielding text chunks.

    Builds a prompt that includes all document contexts and conversation history,
    then streams the response from the LLM.

    Args:
        user_message: The current user message
        documents: List of dicts with 'filename' and 'text' keys
        conversation_history: Previous messages in the conversation
    """
    # Build the full prompt with context
    prompt_parts: list[str] = []

    # Add document context if available
    if documents:
        prompt_parts.append(
            "The following documents have been uploaded for this conversation:\n\n"
        )
        for i, doc in enumerate(documents, 1):
            filename = doc.get("filename", f"Document {i}")
            text = doc.get("text", "")
            if text:
                prompt_parts.append(
                    f"<document name=\"{filename}\">\n"
                    f"{text}\n"
                    "</document>\n\n"
                )

        # Enhanced citation instructions
        prompt_parts.append(
            "CRITICAL CITATION REQUIREMENTS:\n"
            "You MUST cite your sources using this EXACT format: [Document Name, p.PAGE_NUMBER]\n\n"
            "Example: \"The break clause is exercisable on 6 months notice [Lease Agreement, p.12].\"\n\n"
            "Rules:\n"
            "1. ALWAYS cite the document name and page number for every factual claim\n"
            "2. Use the EXACT document name as shown above in <document name=\"...\"> tags\n"
            "3. If you cannot find information with high confidence, say: "
            "\"I cannot find reliable information about this in the provided documents.\"\n"
            "4. Do NOT make up information or page numbers\n"
            "5. Multiple citations are better than one - cite every relevant source\n"
            "6. Be precise and cite specific sections when possible\n\n"
        )
    else:
        prompt_parts.append(
            "No documents have been uploaded yet. If the user asks about a document, "
            "let them know they need to upload one first.\n"
        )

    # Add conversation history
    if conversation_history:
        prompt_parts.append("Previous conversation:\n")
        for msg in conversation_history:
            role = msg["role"]
            content = msg["content"]
            if role == "user":
                prompt_parts.append(f"User: {content}\n")
            elif role == "assistant":
                prompt_parts.append(f"Assistant: {content}\n")
        prompt_parts.append("\n")

    # Add the current user message
    prompt_parts.append(f"User: {user_message}")

    full_prompt = "\n".join(prompt_parts)

    async with agent.run_stream(full_prompt) as result:
        async for text in result.stream_text(delta=True):
            yield text


def count_sources_cited(response: str) -> int:
    """Count the number of references to document sections, clauses, pages, etc."""
    patterns = [
        r"section\s+\d+",
        r"clause\s+\d+",
        r"page\s+\d+",
        r"paragraph\s+\d+",
        r"\[[^\]]+,\s*p\.\d+\]",  # Also count [Document, p.X] format
    ]
    count = 0
    for pattern in patterns:
        count += len(re.findall(pattern, response, re.IGNORECASE))
    return count


def parse_citations(
    response_text: str,
    documents: list[dict[str, str]],
) -> list[Citation]:
    """
    Parse citations from LLM response text.
    Expected format: [Document Name, p.12]

    Args:
        response_text: The LLM response containing citations
        documents: List of dicts with 'id', 'filename' keys

    Returns:
        List of Citation objects
    """
    citations: list[Citation] = []

    # Regex to find citations like [Lease Agreement, p.12] or [Document Name, p.5]
    pattern = r"\[([^,\]]+),\s*p\.(\d+)\]"
    matches = re.findall(pattern, response_text)

    for doc_name_in_citation, page_num in matches:
        doc_name_in_citation = doc_name_in_citation.strip()

        # Find matching document by fuzzy matching the filename
        matched_doc = None
        for doc in documents:
            filename = doc.get("filename", "")
            # Check if the citation name is in the filename or vice versa
            if (
                doc_name_in_citation.lower() in filename.lower()
                or filename.lower() in doc_name_in_citation.lower()
            ):
                matched_doc = doc
                break

        if matched_doc:
            citations.append(
                Citation(
                    document_id=matched_doc["id"],
                    document_name=matched_doc["filename"],
                    page_number=int(page_num),
                    text_snippet=None,
                )
            )

    return citations


def calculate_confidence(
    citations: list[Citation],
    has_documents: bool,
) -> tuple[float, Literal["high", "medium", "low", "none"]]:
    """
    Calculate confidence score and level based on citation quality.

    This is a heuristic-based approach until we have real similarity scores
    from a vector database.

    Args:
        citations: List of parsed citations
        has_documents: Whether the conversation has documents

    Returns:
        Tuple of (confidence_score, confidence_level)
    """
    # If no documents, we can't have citations, so confidence is based on general knowledge
    if not has_documents:
        return 0.0, "none"

    # Calculate confidence based on number of citations
    citation_count = len(citations)

    if citation_count == 0:
        # No citations = low confidence (might be hallucinating)
        confidence_score = 0.0
        confidence_level: Literal["high", "medium", "low", "none"] = "low"
    elif citation_count == 1:
        # Single citation = medium-low confidence
        confidence_score = 0.80
        confidence_level = "medium"
    elif citation_count == 2:
        # Two citations = medium-high confidence
        confidence_score = 0.85
        confidence_level = "medium"
    else:
        # Multiple citations (3+) = high confidence
        confidence_score = 0.95
        confidence_level = "high"

    return confidence_score, confidence_level


def get_confidence_level(
    score: float,
    low_threshold: float,
    high_threshold: float,
) -> Literal["high", "medium", "low", "none"]:
    """Convert confidence score to level based on thresholds."""
    if score < low_threshold:
        return "low"
    elif score < high_threshold:
        return "medium"
    else:
        return "high"
