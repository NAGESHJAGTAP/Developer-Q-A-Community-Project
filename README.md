# DevExchange

DevExchange is a full-stack developer Q&A platform built with Next.js 14, TypeScript, MongoDB, JWT authentication, Cloudinary uploads, OpenAI moderation, Zustand, Tailwind CSS, and Recharts.

## Features

- JWT auth with role-based access (`user`, `admin`)
- Login rate limiting and combined post/reply throttling
- Post feed with sorting, filtering, pagination, and MongoDB text search
- Post detail pages with replies and optional screenshots
- Server-side AI moderation with abuse logging and auto-blocking on the 3rd offense
- In-app notifications for replies and moderation events
- Admin dashboard with stats, trends, top tags, and flagged content
- Responsive UI with dark mode, toast feedback, and motion-friendly styling

## Stack

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- MongoDB + Mongoose
- JWT authentication
- OpenAI API with heuristic fallback
- Cloudinary image uploads
- Zustand
- Recharts

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment values from `.env.example` into `.env.local`.

3. Update at least these variables:

```env
MONGODB_URI=mongodb://localhost:27017/
JWT_SECRET=your-long-secret
OPENAI_API_KEY=your-openai-key
OPENAI_MODEL=gpt-4o-mini
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_FOLDER=developer-qa
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. Run the app:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Admin access

Create a user normally, then promote it to admin directly in MongoDB by setting:

```json
{ "role": "admin" }
```

## Notes

- AI moderation is server-side only.
- If OpenAI is unavailable, the app falls back to a small heuristic moderation layer so content submission still behaves predictably.
- Cloudinary upload buttons require Cloudinary credentials to be configured.
