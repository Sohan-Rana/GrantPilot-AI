# GrantPilot AI

**From Opportunity to Submission, Intelligently.**

GrantPilot AI helps startups, NGOs, universities, researchers and businesses turn grant, RFP and tender documents into checked, submission-ready proposals.

**Live demo:** ADD_LIVE_URL
**Feature claims and test steps:** ADD_LIVE_URL/features

## Features

- Analyze PDF, DOCX, TXT or pasted RFP text with Gemini
- Extract requirements with mandatory flags, risk levels and source quotes
- Evidence check that searches the document for each quote
- Eligibility assessment against an organization profile
- Proposal drafting with section-by-section editing
- Coverage matrix with "Fix gap" suggestions
- Readiness score (0-100) and Go / No-Go card
- Opportunity management and deadline tracking
- Team tasks and comments (local demo, not real-time)
- Export to PDF (print view), TXT and CSV

## Readiness Score

| Component | Points |
|---|---|
| Mandatory requirements completed | 40 |
| Required attachments ready | 20 |
| Proposal sections filled | 25 |
| Eligibility | 15 |

If any mandatory item is missing, the score is capped at 69.

## Tech Stack

React, TypeScript, Vite, Tailwind CSS, Node.js, Gemini API

## Run Locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`
3. Start the app: `npm run dev`

## Data and Privacy

- Data is stored only in your browser (localStorage).
- Uploaded documents are sent to Google Gemini for processing. Do not upload confidential files.
- AI output needs human review. It is not an official eligibility or funding decision.
- Demo records are illustrative, not real funding calls.

## Built With

Google AI Studio

## Author

Sohan Rana ([@Sohan-Rana](https://github.com/Sohan-Rana))
