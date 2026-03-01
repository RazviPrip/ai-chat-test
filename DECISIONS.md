# Feature Implementation Decision - Q2

## Data-Driven Insight

The usage data revealed a trust problem that is the no.1 barrier for customers. From the usage_events.csv file:

- **16.2%** of AI responses cited zero sources from documents
- **24.5%** of all feedback was negative (thumbs down)
- Responses WITH citations received **89.9%** positive feedback vs **80%** for responses without
- In conversations with negative feedback, **18.9%** of responses had no source citations

This pattern was confirmed evemn more so in the customer feedback:

- "It's given me an answer that sounds completely authoritative and is just... not in the document. That's terrifying when you're advising a client on a £40M acquisition." — Partner, Firm A
- "I'd pay double the licence fee if the AI would just tell me when it's not sure rather than making something up. A confidence indicator would change everything for me." — Partner, Firm A
- "She got an answer that was completely fabricated — cited a clause that doesn't exist. She doesn't trust it now and I can't blame her. In our world, being confidently wrong is worse than being slow." — Partner, Firm B

For this issue, I implemented a feature revolving around the **Trust System** consisting of three interconnected steps:

1. **Confidence Scoring** — Visual indicators (High/Medium/Low) on every AI response based on source citation quality
2. **Inline Citation System** — Clickable citations that transform text like `[Document Name, p.X]` into interactive elements that navigate directly to the cited page in the PDF viewer
3. **Enhanced UI Flexibility** — A panel swap feature allowing users to reposition the chat and document viewer for better side-by-side document review

## What I'd Do Next With More Time

### 1. **Workspace Structure with Shared Document Libraries**

The data showed that users are re-uploading the same documents across different conversations. Instead of the current chat-based model, I would implement a folder structure as follows:

- **Workspaces (Cases/Matters)**: Top-level containers representing a case, deal, or project, having all documents available to every chat within that workspace
- **Multiple Conversations per Workspace**: Users can have different conversations within a workspace, all accessing the same document set. However, each chat should still be able to have its own unique document set if needed.

This idea is based on the feedback: "I had to re-upload the same lease agreement in three different chats because I was asking different types of questions about it each time. Feels like the tool should just remember my documents." — Senior Associate, Firm D

### 2. **Document Analytics Dashboard**

Create an insights/analytics page that helps users understand their document usage patterns and prioritize their reading. This would help clients concentrate and prioritize the documents they need to delve into.
