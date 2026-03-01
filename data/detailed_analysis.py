#!/usr/bin/env python3
"""Deep dive analysis focusing on key product insights."""

import csv
from collections import defaultdict, Counter

# Read the CSV
events = []
with open('data/usage_events.csv', 'r') as f:
    reader = csv.DictReader(f)
    for row in reader:
        events.append(row)

print("=" * 80)
print("KEY INSIGHT #1: DOCUMENT RE-UPLOAD PROBLEM")
print("=" * 80)

# Track document re-uploads by user
user_doc_uploads = defaultdict(lambda: defaultdict(int))
for e in events:
    if e['event_type'] == 'document_uploaded' and e['document_hash']:
        user_doc_uploads[e['user_id']][e['document_hash']] += 1

# Find users who uploaded the same document multiple times
users_reuploading = {}
for user_id, docs in user_doc_uploads.items():
    reuploads = {doc: count for doc, count in docs.items() if count > 1}
    if reuploads:
        users_reuploading[user_id] = reuploads

print(f"Users who re-uploaded documents: {len(users_reuploading)} / {len(user_doc_uploads)} ({100*len(users_reuploading)/len(user_doc_uploads):.1f}%)")
print(f"Total re-upload instances: {sum(sum(d.values())-len(d) for d in users_reuploading.values())}")
print()

# Show examples
print("Examples of re-upload patterns:")
for user_id, docs in list(users_reuploading.items())[:5]:
    for doc_hash, count in docs.items():
        doc_name = next((e['document_name'] for e in events if e['document_hash'] == doc_hash), 'Unknown')
        print(f"  {user_id}: uploaded '{doc_name}' {count} times")
print()

print("=" * 80)
print("KEY INSIGHT #2: HALLUCINATION / TRUST PROBLEM")
print("=" * 80)

# Analyze responses without source citations
responses = [e for e in events if e['event_type'] == 'response_received']
responses_no_sources = [r for r in responses if not r['sources_cited'] or int(r['sources_cited']) == 0]

print(f"Responses WITHOUT source citations: {len(responses_no_sources)} / {len(responses)} ({100*len(responses_no_sources)/len(responses):.1f}%)")
print()

# Correlate with negative feedback
feedback_events = [e for e in events if e['event_type'] == 'feedback_given']
thumbs_down = [e for e in feedback_events if e['feedback'] == 'thumbs_down']

print(f"Negative feedback (thumbs down): {len(thumbs_down)} / {len(feedback_events)} ({100*len(thumbs_down)/len(feedback_events):.1f}%)")
print()

# Check if conversations with thumbs_down had responses without sources
convs_with_thumbs_down = set(e['conversation_id'] for e in thumbs_down)
responses_in_bad_convs = [r for r in responses if r['conversation_id'] in convs_with_thumbs_down]
bad_responses_no_sources = [r for r in responses_in_bad_convs if not r['sources_cited'] or int(r['sources_cited']) == 0]

print(f"In conversations with thumbs_down:")
print(f"  Total responses: {len(responses_in_bad_convs)}")
print(f"  Responses without sources: {len(bad_responses_no_sources)} ({100*len(bad_responses_no_sources)/len(responses_in_bad_convs) if responses_in_bad_convs else 0:.1f}%)")
print()

print("=" * 80)
print("KEY INSIGHT #3: MULTI-DOCUMENT COMPARISON NEED")
print("=" * 80)

# Already calculated: only 3.3% of conversations have multiple documents
# But let's see if users are creating multiple conversations for the same documents

# Track which users uploaded the same document to different conversations
user_doc_convs = defaultdict(lambda: defaultdict(set))
for e in events:
    if e['event_type'] == 'document_uploaded' and e['document_hash'] and e['conversation_id']:
        user_doc_convs[e['user_id']][e['document_hash']].add(e['conversation_id'])

# Find users who uploaded same doc to multiple conversations
users_splitting_docs = {}
for user_id, docs in user_doc_convs.items():
    split_docs = {doc: convs for doc, convs in docs.items() if len(convs) > 1}
    if split_docs:
        users_splitting_docs[user_id] = split_docs

print(f"Users who uploaded same document to DIFFERENT conversations: {len(users_splitting_docs)}")
print(f"This suggests they wanted to ask different questions about the same doc")
print()

total_splits = sum(len(convs)-1 for docs in users_splitting_docs.values() for convs in docs.values())
print(f"Total instances of 'document splitting': {total_splits}")
print()

print("=" * 80)
print("KEY INSIGHT #4: USAGE WITHOUT DOCUMENTS")
print("=" * 80)

# Conversations without any documents
convs_with_docs = set(e['conversation_id'] for e in events if e['event_type'] == 'document_uploaded')
all_convs = set(e['conversation_id'] for e in events if e['conversation_id'])
convs_without_docs = all_convs - convs_with_docs

print(f"Conversations WITHOUT documents: {len(convs_without_docs)} / {len(all_convs)} ({100*len(convs_without_docs)/len(all_convs):.1f}%)")
print()

# Prompts in these conversations
prompts_no_docs = [e for e in events if e['event_type'] == 'prompt_submitted' and e['conversation_id'] in convs_without_docs]
print(f"Prompts in doc-less conversations: {len(prompts_no_docs)}")
print(f"Average prompts per doc-less conversation: {len(prompts_no_docs) / len(convs_without_docs):.1f}")
print()

print("=" * 80)
print("KEY INSIGHT #5: SOURCE CITATION QUALITY")
print("=" * 80)

# Distribution of source citations
source_counts = Counter(int(r['sources_cited']) for r in responses if r['sources_cited'])
print("Distribution of sources cited:")
for count in sorted(source_counts.keys()):
    print(f"  {count} sources: {source_counts[count]} responses ({100*source_counts[count]/len(responses):.1f}%)")
print()

# Correlation between sources and feedback
responses_with_feedback = []
for r in responses:
    # Find if there was feedback in the same conversation after this response
    conv_id = r['conversation_id']
    feedback = [f for f in feedback_events if f['conversation_id'] == conv_id]
    if feedback:
        responses_with_feedback.append((r, feedback[0]['feedback']))

if responses_with_feedback:
    good_with_sources = sum(1 for r, f in responses_with_feedback if f == 'thumbs_up' and r['sources_cited'] and int(r['sources_cited']) > 0)
    good_total = sum(1 for r, f in responses_with_feedback if f == 'thumbs_up')
    bad_with_sources = sum(1 for r, f in responses_with_feedback if f == 'thumbs_down' and r['sources_cited'] and int(r['sources_cited']) > 0)
    bad_total = sum(1 for r, f in responses_with_feedback if f == 'thumbs_down')
    
    print(f"Thumbs up responses with sources: {good_with_sources}/{good_total} ({100*good_with_sources/good_total if good_total else 0:.1f}%)")
    print(f"Thumbs down responses with sources: {bad_with_sources}/{bad_total} ({100*bad_with_sources/bad_total if bad_total else 0:.1f}%)")

