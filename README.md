# CAFEN Frontend (Prototype)

A responsive frontend-only React + Vite prototype for the China–ASEAN Female Entrepreneurs Network.

## Run locally
1. Install Node.js (18+ recommended).
2. Open this folder in a terminal.
3. Run `npm install`
4. Run `npm run dev`
5. Open the local URL shown by Vite.

## Included screens
- Home / brand story
- Learning Academy with search
- Learning Path detail and lesson interaction
- Member dashboard
- About CAFEN
- Community
- Membership
- Certificate preview
- Certificate verification interface

## Important: frontend demo only
This prototype intentionally does NOT include a backend, authentication, database, payment processing, official certificate issuance, unique certificate number generation, or live QR verification.

The lesson completion state is held in React state only. It is not a trusted learning record and may reset on refresh. The certificate shown is a clearly labelled visual preview, not a valid credential.

## Suggested backend integration points
- Replace demo profile and progress with authenticated API data.
- Load learning paths, lessons, content and assessment rules from your API.
- Submit lesson completion and assessment results to the backend.
- Request certificate issuance from a backend endpoint only after server-side eligibility checks.
- Generate unique certificate numbers in the database with a UNIQUE constraint / transaction.
- Generate QR codes that resolve to a public verification endpoint.
- Connect membership entitlements and payment status to your backend/payment provider.

## Brand and content notes
- The supplied CAFEN logo is included at `public/cafen-logo.jpeg`.
- The copy and learning paths are proposed draft content. Confirm official organisational claims, partners, accreditation, course titles, signatories and membership terms before launch.
