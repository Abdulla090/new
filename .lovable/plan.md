
# پلاتفۆرمی پرسیار و وەڵام - Kurdish Q&A Social Media

## Overview
A Kurdish (Sorani) Q&A social platform with green/dark green design, email/password auth, question posting, answering, commenting, categories, search, and user profiles. All UI text in Kurdish Sorani. Database schema and auth files prepared for future Supabase connection.

## Design System
- **Primary**: Dark green (`hsl(150, 50%, 15%)`) with light green foreground
- **Accent**: Green (`hsl(145, 60%, 40%)`)
- **Background**: Very light green-tinted white
- **Dark mode**: Deep green-black tones
- **Font direction**: RTL layout throughout
- **Border radius**: Rounded, modern feel

## Pages & Features

### 1. Auth Pages (Login / Signup)
- Email & password login/signup forms in Kurdish
- Forgot password flow
- Auth context with Supabase client setup (ready to connect later)

### 2. Home / Feed Page (سەرەتا)
- List of recent questions with category tags, author info, answer count
- Search bar at top to filter questions
- Category filter sidebar/tabs
- Floating "پرسیارێک بکە" (Ask a Question) button

### 3. Ask Question Page
- Title, body (textarea), and category selector
- Submit button posts to database

### 4. Question Detail Page
- Full question with author info and timestamp
- List of answers with upvote/downvote buttons
- Comment thread on each answer
- Answer input form at bottom

### 5. Categories Page (بەشەکان)
- Grid of categories (e.g., تەکنەلۆژیا، زانست، وەرزش، کۆمەڵایەتی)
- Click to filter questions by category

### 6. User Profile Page (پرۆفایل)
- Avatar, display name, bio
- Tabs: questions asked, answers given
- Edit profile functionality

### 7. Navigation
- RTL sidebar or top navbar with Kurdish labels
- Links: سەرەتا، بەشەکان، پرۆفایل، دەرچوون

## Database Schema (Supabase-ready SQL migrations)
- **profiles**: id, username, display_name, avatar_url, bio
- **categories**: id, name, slug, description
- **questions**: id, title, body, author_id, category_id, created_at
- **answers**: id, body, question_id, author_id, votes, created_at
- **comments**: id, body, answer_id, author_id, created_at
- **votes**: id, user_id, answer_id, vote_type

## Auth & Database Files
- Supabase client configuration file (placeholder URL/key)
- Auth context provider with login/signup/logout
- Database types file matching the schema
- RLS policy SQL files ready for future setup

## Tech
- React + TypeScript + Tailwind
- Supabase JS client (configured but not connected)
- React Router for pages
- React Context for auth state
- All mock data for demo until Supabase is connected
