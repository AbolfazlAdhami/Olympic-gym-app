# Research task: Training methods and bodybuilding program design

**Owner:** Mani  
**Status:** Ready for research  
**Product context:** M2 AI-assisted training program; nutrition is a later, separate M5 scope.

## Objective

Prepare an evidence-based, coach-level reference for the training methods and program structures the product may support. The output must help the team define deterministic program rules and evaluation cases for the AI-assisted program draft. This is research and product specification, not implementation and not a request to generate medical advice.

## Scope

Research and compare the relevant methods and program structures, including:

- Training splits and weekly frequency options (for example full body, upper/lower, and push/pull/legs), with appropriate user and schedule fit.
- Set, rep, rest, effort/RIR or RPE, exercise order, and weekly volume approaches for beginner and intermediate resistance training.
- Progressive overload and progression approaches, deload or adjustment triggers, and how to handle missed sessions or low adherence.
- Exercise selection and substitutions under equipment, preference, time, and user-reported movement limitation constraints.
- Practical distinctions between goals such as hypertrophy, strength, and general fitness, including what should remain configurable rather than treated as universal.
- Risks, evidence limitations, and situations where the app should avoid recommendations and direct the user to a qualified professional.

Do not make nutrition plans part of this deliverable. If a source discusses nutrition as context, label it as out of scope. Do not invent a single universally optimal program or present uncertain physiology as fact.

## Deliverables

Create a Persian-first research note with:

1. A short glossary of the training methods and variables.
2. A comparison table: method/template, suitable user/schedule, trade-offs, evidence confidence, and product implications.
3. Proposed conservative starting ranges and explicit decision rules for the initial beginner/intermediate scope. Clearly distinguish evidence-backed findings from practical coaching conventions and open decisions.
4. Rules that can be expressed deterministically by the program engine, plus areas where personalization or user review is needed.
5. At least 15 evaluation scenarios for generated drafts, including valid cases and edge/adversarial cases (equipment mismatch, schedule constraints, reported pain, excessive workload, duplicate/redundant selection, and missed training days).
6. Source list with direct links, publication/organization, date, and a brief note on relevance and limitations. Prefer systematic reviews, position stands, and primary research; do not rely on unsourced social posts or marketing pages.
7. A concise list of product decisions the team must make before implementation.

## Acceptance criteria

- Every material recommendation has a source or is explicitly marked as a provisional coaching convention.
- Numeric ranges include units, population/context, and caveats; they are not presented as precise guarantees.
- Recommendations remain compatible with the existing catalog IDs and the documented deterministic program engine.
- The note calls out safety boundaries and does not diagnose or prescribe injury treatment.
- The deliverable is actionable for converting into schemas, domain rules, and tests, without choosing an AI provider or adding code.

## Repository references

- `ROADMAP.md` — M2 program generation and acceptance gate.
- `docs/PROGRAM_ENGINE.md` — engine stages, progression, volume, and safety principles.
- `docs/AI_ARCHITECTURE.md` — structured generation, validation, evaluation, and provider boundaries.
- `docs/SECURITY.md` — health-data and AI safety constraints.
