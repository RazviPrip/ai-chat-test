#!/usr/bin/env python3
"""Analyze usage_events.csv to identify product insights."""

import csv
from collections import defaultdict, Counter
from datetime import datetime

# Read the CSV
events = []
with open('data/usage_events.csv', 'r') as f:
    reader = csv.DictReader(f)
    for row in reader:
        events.append(row)

print(f"Total events: {len(events)}")
print(f"Date range: {events[0]['timestamp'][:10]} to {events[-1]['timestamp'][:10]}")
print()

# Event type breakdown
event_types = Counter(e['event_type'] for e in events)
print("Event Types:")
for event_type, count in event_types.most_common():
    print(f"  {event_type}: {count}")
print()

# User and session stats
unique_users = len(set(e['user_id'] for e in events if e['user_id']))
unique_sessions = len(set(e['session_id'] for e in events if e['session_id']))
unique_conversations = len(set(e['conversation_id'] for e in events if e['conversation_id']))
print(f"Unique users: {unique_users}")
print(f"Unique sessions: {unique_sessions}")
print(f"Unique conversations: {unique_conversations}")
print(f"Avg conversations per user: {unique_conversations / unique_users:.1f}")
print(f"Avg sessions per user: {unique_sessions / unique_users:.1f}")
print()

# Document analysis
documents_uploaded = [e for e in events if e['event_type'] == 'document_uploaded']
unique_documents = len(set(e['document_hash'] for e in documents_uploaded if e['document_hash']))
print(f"Total document uploads: {len(documents_uploaded)}")
print(f"Unique documents: {unique_documents}")
print(f"Document re-uploads: {len(documents_uploaded) - unique_documents}")
print()

# Most uploaded documents
doc_uploads = Counter(e['document_name'] for e in documents_uploaded if e['document_name'])
print("Top 10 most uploaded documents:")
for doc, count in doc_uploads.most_common(10):
    print(f"  {count}x: {doc}")
print()

# Conversations with multiple documents
conv_docs = defaultdict(set)
for e in documents_uploaded:
    if e['conversation_id'] and e['document_hash']:
        conv_docs[e['conversation_id']].add(e['document_hash'])

multi_doc_convs = {k: v for k, v in conv_docs.items() if len(v) > 1}
print(f"Conversations with multiple documents: {len(multi_doc_convs)} / {len(conv_docs)} ({100*len(multi_doc_convs)/len(conv_docs):.1f}%)")
if multi_doc_convs:
    print(f"Max documents in one conversation: {max(len(v) for v in multi_doc_convs.values())}")
print()

# Prompts without documents
prompts = [e for e in events if e['event_type'] == 'prompt_submitted']
responses = [e for e in events if e['event_type'] == 'response_received']

# Track which conversations have documents
convs_with_docs = set(e['conversation_id'] for e in documents_uploaded if e['conversation_id'])
prompts_without_docs = [p for p in prompts if p['conversation_id'] not in convs_with_docs]

print(f"Total prompts: {len(prompts)}")
print(f"Prompts in conversations WITHOUT documents: {len(prompts_without_docs)} ({100*len(prompts_without_docs)/len(prompts):.1f}%)")
print()

# Sources cited analysis
responses_with_sources = [r for r in responses if r['sources_cited'] and int(r['sources_cited']) > 0]
print(f"Responses with sources cited: {len(responses_with_sources)} / {len(responses)} ({100*len(responses_with_sources)/len(responses):.1f}%)")
if responses_with_sources:
    avg_sources = sum(int(r['sources_cited']) for r in responses_with_sources) / len(responses_with_sources)
    print(f"Average sources when cited: {avg_sources:.1f}")
print()

# Feedback analysis
feedback_events = [e for e in events if e['event_type'] == 'feedback_given']
feedback_counts = Counter(e['feedback'] for e in feedback_events)
print(f"Total feedback given: {len(feedback_events)}")
for feedback_type, count in feedback_counts.most_common():
    print(f"  {feedback_type}: {count} ({100*count/len(feedback_events):.1f}%)")
print()

# Session duration analysis
sessions = defaultdict(list)
for e in events:
    if e['session_id'] and e['timestamp']:
        sessions[e['session_id']].append(datetime.fromisoformat(e['timestamp'].replace('Z', '+00:00')))

session_durations = []
for session_id, timestamps in sessions.items():
    if len(timestamps) >= 2:
        duration = (max(timestamps) - min(timestamps)).total_seconds() / 60
        session_durations.append(duration)

if session_durations:
    print(f"Average session duration: {sum(session_durations) / len(session_durations):.1f} minutes")
    print(f"Median session duration: {sorted(session_durations)[len(session_durations)//2]:.1f} minutes")
print()

# User engagement patterns
user_prompts = defaultdict(int)
user_sessions = defaultdict(set)
for e in events:
    if e['event_type'] == 'prompt_submitted':
        user_prompts[e['user_id']] += 1
    if e['session_id']:
        user_sessions[e['user_id']].add(e['session_id'])

print(f"Average prompts per user: {sum(user_prompts.values()) / len(user_prompts):.1f}")
print(f"Most active user: {max(user_prompts.values())} prompts")
print(f"Least active user: {min(user_prompts.values())} prompts")

