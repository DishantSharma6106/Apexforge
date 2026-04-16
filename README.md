# ApexForge

`ApexForge` is a separate standalone MVP for an elite JEE Advanced Mathematics + Competitive Programming performance platform.

It is intentionally built as:

- fast to run locally
- visually intense
- adaptive rather than linear
- focused on pressure, evaluation, and signal

## MVP included

- Adaptive challenge selection based on rating, topic weakness, and mode
- Integer answer, single-correct MCQ, and multiple-correct MCQ evaluation
- Dynamic timer pressure
- Curated high-quality question core in `questionBank.js`
- Layered help system
- Topic weakness tracking
- Error classification
- Cognitive pattern summaries
- Local leaderboard stored in browser storage

## Modes

- `Solo Training`
- `Blitz Mode`
- `Exam Mode`
- `Grind Mode`

## Run

Open [`index.html`](./index.html) directly in a browser, or serve the folder locally.

Simple local server:

```bash
cd /home/the_shant/cpp/cpp/ApexForge
python3 -m http.server 8080
```

Then open:

```text
http://localhost:8080
```

## Vision Notes

This MVP is the frontend and engine slice of a much larger system:

- richer problem bank
- real coding judge
- deeper analytics
- contests
- full adaptive rating service

The current build is meant to prove the core feel:

“I might fail this, but if I crack it, I level up.”

## Content structure

- `questionBank.js` holds the curated premium problems with source, quality, and training-focus metadata.
- `app.js` still contains generator-backed drills, but the selector now strongly prioritizes the curated core.
