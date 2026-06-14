# Voice Memo To Working Spec Product Brief

## Product Shape

Voice Memo To Working Spec is a small applied AI proof artifact. It turns rough voice memo transcripts into a product brief, acceptance criteria, implementation plan, risks, assumptions, and a repo scaffold.

The v0 is intentionally deterministic and local. That makes the system easy to inspect, easy to run in a hiring conversation, and safe from external paid API dependencies.

## Why This Is FDE-Shaped

Forward deployed work starts with messy human context.

This project shows the loop:

1. Capture an ambiguous spoken note.
2. Extract the user, problem, constraints, and desired outcome.
3. Translate that context into buildable acceptance criteria.
4. Create an implementation plan and scaffold.
5. Preserve assumptions and risks so the system does not overclaim.

## Role Signal

- Forward Deployed Engineer: messy customer context to scoped implementation.
- Applied AI Engineer: deterministic extraction now, model-ready interface later.
- AI Product Engineer: product judgment encoded into useful output sections.
- Solutions Engineer: discovery notes become demo plans and technical handoffs.

## User

The primary user is a customer-facing builder after a call, workshop, or late-night voice memo. They have useful signal, but not yet a workable spec.

## V0 Requirements

- Browser app that runs locally.
- No paid external APIs.
- Sample messy memos.
- Deterministic parser reused by the app and CLI.
- Markdown and JSON export.
- Smoke check for reviewers.
- GitHub-ready README with screenshot.

## Extension Points

- LLM-backed extraction.
- Audio transcription.
- GitHub issue creation.
- Linear or Jira ticket creation.
- CRM or support-system adapters.
- Team review mode for clarifying questions.

## Positioning Line

I turn messy workflow signal into working software shape.
