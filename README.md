# BFHL API

REST API for Chitkara Qualifier 1.

## Setup

bash
npm install
cp .env.example .env
# add your GEMINI_API_KEY and OFFICIAL_EMAIL in .env
npm start


## Endpoints

- POST /bfhl — accepts one of: fibonacci, prime, lcm, hcf, AI
- GET /health — health check

## Deploy

Push to GitHub → import in Vercel → add env vars → deploy.