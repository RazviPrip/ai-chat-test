# Usage Data Analysis — Key Findings

## Overview

- **Period:** Jan 19 - Feb 6, 2026 (3 weeks)
- **Users:** 50 beta users across 8 law firms
- **Total Events:** 1,088
- **Sessions:** 102 (avg 2.0 per user)
- **Conversations:** 115 (avg 2.3 per user)

---

## 🔴 Critical Issue: Trust & Hallucination Problem

### The Data

- **16.2%** of AI responses cite **zero sources** from the document
- **24.5%** of all feedback is negative (thumbs down)
- In conversations with negative feedback, **18.9%** of responses had no source citations
- When responses DO cite sources, **89.9%** get thumbs up vs **80%** for thumbs down

### Customer Quotes

> "It's given me an answer that sounds completely authoritative and is just... not in the document. That's terrifying when you're advising a client on a £40M acquisition." — Partner, Firm A

> "She got an answer that was completely fabricated — cited a clause that doesn't exist. She doesn't trust it now and I can't blame her. In our world, being confidently wrong is worse than being slow." — Partner, Firm B

> "I'd pay double the licence fee if the AI would just tell me when it's not sure rather than making something up. A confidence indicator would change everything for me." — Partner, Firm A

### Impact

- **Trust is the #1 barrier to adoption** in legal tech
- Users are abandoning the tool after a single hallucination incident
- Partners (decision-makers) explicitly mention this as a dealbreaker

---

## 🟡 High-Value Opportunity: Multi-Document Support

### The Data

- Only **3.3%** of conversations have multiple documents uploaded
- **47%** of conversations have NO documents at all (users asking general questions)
- **12 uploads** of "Headlease - 100 Bishopsgate.pdf" across different conversations
- **48 total document re-uploads** (76% of all uploads are duplicates)
- Users are uploading the same document to different conversations to ask different questions

### Customer Quotes

> "I had to re-upload the same lease agreement in three different chats because I was asking different types of questions about it each time. Feels like the tool should just remember my documents." — Senior Associate, Firm D

> "I'd love to be able to compare what two different documents say about the same topic — like pulling up the indemnity clause from both the purchase agreement and the lease side by side." — Associate, Firm F

### Impact

- **Workflow friction:** Users manually re-uploading documents wastes time
- **Missed use case:** Document comparison is a core legal workflow
- **Already partially implemented:** We just added multi-document support!

---

## 🟢 Quick Wins

### 1. Document Search (Ctrl+F)

> "The document viewer is functional but I miss being able to ctrl+F within it. I know exactly what clause I'm looking for sometimes and I just want to jump to it." — Trainee, Firm H

### 2. Export/Report Generation

> "Could you add some kind of report export? I'm copy-pasting answers from the chat into a Word doc for the client, which defeats the purpose of saving time." — Senior Associate, Firm E

### 3. Annotation/Highlighting

> "I find myself taking screenshots of the document viewer to highlight sections for my team. Would be nice to have actual annotation or highlighting." — Associate, Firm C

---

## 📊 Usage Patterns

### Engagement

- **Average session:** 25.7 minutes (median: 27 minutes)
- **Average prompts per user:** 6.0
- **Most active user:** 14 prompts
- **Feedback rate:** 33.8% of responses get feedback (102/302)

### Source Citation Distribution

- 0 sources: 16.2%
- 1 source: 8.3%
- 2 sources: 19.9%
- 3 sources: 20.2% ← Most common
- 4 sources: 18.5%
- 5 sources: 16.9%

### Document Usage

- **15 unique documents** in the system
- **63 total uploads** (4.2x re-upload rate)
- Top document: "Headlease - 100 Bishopsgate.pdf" (12 uploads)

---

## 🎯 Recommended Priority

### 1. **Source Citation & Confidence (CRITICAL)**

**Why:** Directly addresses trust issues that are causing user abandonment. Partners willing to pay 2x for this.

**What to build:**

- Visual confidence indicators on responses
- Mandatory source citations with page numbers
- "I don't know" responses when confidence is low
- Highlight cited text in the document viewer

### 2. **Multi-Document Workflow (HIGH VALUE)**

**Why:** Already partially built, addresses real pain point, enables new use case (comparison).

**What to build:**

- ✅ Already done: Multiple documents per conversation
- Document library/workspace across conversations
- Side-by-side document comparison view
- Cross-document search

### 3. **Quick Wins (LOW EFFORT, HIGH IMPACT)**

- PDF text search (Ctrl+F)
- Export conversation to Word/PDF
- Basic highlighting in PDF viewer

---

## 💡 Key Takeaway

**The #1 blocker to adoption is trust, not features.** Users love the speed and convenience, but a single hallucination incident causes permanent abandonment. The data shows a clear correlation between source citations and positive feedback.

**We should prioritize building trust mechanisms** (confidence indicators, better citations, uncertainty acknowledgment) over new features. In legal tech, being reliably accurate at 80% of questions is more valuable than being unreliably accurate at 100% of questions.
