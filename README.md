# Skin Diary

**Track your skin. See real progress.**

Skin Diary is a web-based AI-powered platform for tracking daily skin progress over time and building consistency in skincare routines. It’s an MVP-first, clean, premium Next.js application designed to answer the single prompt: "Track your skin. See real progress."

## 1. Project Structure

```text
skin-diary/
├── public/                 // Static assets
├── src/
│   ├── app/                // Next.js App Router
│   │   ├── auth/           // Authentication pages
│   │   │   ├── actions.ts  // Supabase auth actions
│   │   │   └── page.tsx    // Login / Signup UI
│   │   ├── dashboard/      // Protected dashboard area
│   │   │   ├── DashboardClient.tsx // Client logic & upload UI
│   │   │   └── page.tsx    // Server-side data fetching
│   │   ├── globals.css     // Tailwind tokens & styling
│   │   ├── layout.tsx      // Root layout (Inter font)
│   │   └── page.tsx        // Landing page
│   ├── components/         // Shared components
│   │   └── Header.tsx      // Dashboard Header
│   ├── lib/                // Utilities
│   │   └── supabase/       // Supabase configuration
│   │       ├── client.ts   // Browser client
│   │       └── server.ts   // Server client
│   └── middleware.ts       // Supabase SSR Auth Middleware
├── tailwind.config.ts      // Tailwind Configuration
├── .env.local              // Local environment variables
└── README.md               // You are here
```

## 2. Setup Instructions

### Environment Variables

Rename `.env.example` to `.env.local` or simply create a `.env.local` file at the root of the project:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Supabase Setup

1. **Create a new project** in your [Supabase Dashboard](https://supabase.com).
2. **Authentication**:
   - Go to Authentication -> Providers.
   - Ensure **Email** is enabled (you can disable email confirmations for testing).
3. **Database**:
   - Run the following SQL in the SQL Editor to create the main table:
```sql
CREATE TABLE public.entries (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  image_url text not null,
  date date not null,
  ai_feedback text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on Row Level Security (RLS)
ALTER TABLE public.entries ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own entries
CREATE POLICY "Users can view their own entries" 
ON public.entries FOR SELECT 
USING (auth.uid() = user_id);

-- Allow users to insert their own entries
CREATE POLICY "Users can insert their own entries" 
ON public.entries FOR INSERT 
WITH CHECK (auth.uid() = user_id);
```
4. **Storage**:
   - Create a new public bucket named `skin-images`.
   - Setup Storage Policies to allow authenticated users to *insert* objects, but also allow everyone to *select* objects to let images render perfectly.

```sql
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'skin-images');

CREATE POLICY "Public can view images"
ON storage.objects FOR SELECT
USING (bucket_id = 'skin-images');
```

### Running Locally

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 3. Deployment Guide (GitHub & Vercel)

This project is fully optimized for GitHub and Vercel.

1. **Push to GitHub**:
   - Run `git init`, `git add .`, `git commit -m "Initial commit"`
   - Create a new repository on GitHub and push the code.
2. **Deploy on Vercel**:
   - Go to [Vercel](https://vercel.com/) and create a new project.
   - Import your GitHub repository.
   - Under **Environment Variables**, add:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Click **Deploy**. Vercel will automatically detect the Next.js setup, build, and deploy the application.

Built with simplicity, clean design, and speed.
