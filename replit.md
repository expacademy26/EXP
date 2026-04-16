# EXP Education Ecosystem Platform

## Overview

EXP (Experience the Experience) is a comprehensive educational platform designed to bridge the gap between academic learning and real-world industry experience. It integrates four sub-platforms: LXP (Learning Experience Platform), TXP (Tweet Exchange Platform), KXP (Knowledge Exchange Platform), and EXP (Experiential Portfolio). The platform supports multiple user roles (learners, educators, industry professionals, academic institutions, industry partners) with role-based access control and personalized experiences, aiming to connect education with real-world application.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend

The frontend is built with React and TypeScript using Vite. It utilizes Shadcn/ui (New York style) with Radix UI primitives and Tailwind CSS for styling, featuring a custom design system with CSS variables for theming (light/dark mode). State management is handled by TanStack Query for server state and React Hook Form with Zod for form validation. Wouter is used for client-side routing, including protected routes. The design emphasizes professional credibility, action-oriented interfaces, accessibility, and a consistent cross-platform experience.

### Backend

The backend uses Node.js with Express.js, providing a RESTful API. It follows a route registration pattern for authentication, user management, and platform-specific functionalities (LXP, TXP, KXP, EXP). A storage abstraction layer with an interface-based design manages database operations. File uploads integrate Uppy on the frontend with Google Cloud Storage for object storage, including a custom ACL system. Authentication involves Replit Auth, Passport.js, and a profile completion wizard for role-based onboarding.

### Data Storage

PostgreSQL with Neon serverless driver and Drizzle ORM is used for data storage, employing a schema-first approach with Zod validation. The database schema supports a role-based user system, comprehensive tables for courses, missions, certifications, mentorship, and social features like posts, replies, and engagement tracking. Key relationships define interactions between users, courses, missions, mentorships, and social graphs.

### Key Features

- **LXP Unified Layout**: Consistent navigation and role-based dashboards for learners and educators.
- **Course Management**: Features for creating and editing courses with role-based authorization, client and server-side validation using Zod, and robust form handling.
- **Three-Tier Experiential Learning**: Silver EXP (hands-on courses), Gold EXP (project-based labs), and Platinum EXP (Centers of Excellence - simulated company environments).
- **Centers of Excellence (COE)**: Immersive job-role simulations including Cyber_COE and IT_COE, with course listings, job roles, and simulated company environments.
- **TXP Social Features**: A social feed with post creation, likes, replies, and a follow/unfollow system. It includes feed filtering (All Posts, Following, My Posts) and a trending hashtags sidebar. Replies support threading, and a circular reference fix is implemented in the schema for self-referential relationships.
- **SEMPI Bar (Role Exchange Signal)**: Every TXP post and thread shows a SEMPI bar — 5 colored indicators showing which roles have engaged: S=Students (blue), E=Educators (purple), M=Mentors (green), P=Partners (orange), I=Institutions (teal). Each letter lights up with a count when that role has liked/replied/reposted. Acts as a trust + quality signal. API: GET /api/posts/:id/sempi and GET /api/threads/:id/sempi. Component: client/src/components/sempi-bar.tsx.
- **TXP Thread Exchange** (/txp/threads): Structured long-form academic discussions with SEMPI role tracking. Users can create threads (title + content + tags), browse thread list, view thread detail with prominent Role Exchange Signal panel, and add replies. All roles shown in SEMPI bar update as users engage. Database tables: threads, thread_replies.
- **TXP Peer Discovery Panel (Study Partners)**: The TXP right sidebar now shows "Study Partners" instead of generic "Who to Follow". Matches users based on overlapping post hashtags and thread tags — not role-based suggestions. Shows shared topic count, role badge, and Follow button. API: GET /api/txp/peer-suggestions.
- **TXP Conversation Intelligence (Related Threads)**: Thread detail page shows "X related threads active right now" — a panel of up to 3 threads with the most overlapping tags. Shown after thread content, shows title, tags, reply count, and shared topic count. API: GET /api/threads/:id/related.
- **TXP Study Circles** (/txp/circles and /txp/circles/:id): Private mini focus groups of up to 10 members, optionally linked to LXP courses. Features: listing page (My Circles + Discover), circle detail with role composition SEMPI bar, member list, private circle mini-feed, create circle dialog (name, linked course, visibility), join/leave, auto-suggest dismissible banner on TXP feed when enrolled course has an open circle. Nav item "Circles" added between Communities and Threads. Database tables: study_circles, study_circle_members, study_circle_posts.
- **SEMPI Role-Based Post Audience Targeting** (Task #3): When composing a post, users can target specific SEMPI role groups. Each role has a permission matrix (free/verified/premium tiers) controlling which audiences they can target. The composer shows a colored audience picker: S=Students (blue), E=Educators (purple), M=Mentors (green), P=Partners (amber), I=Institutions (teal). Gated options show "Pro" or "Verify" badges. Post cards display an audience chip when not targeting everyone. Industry Partners and Academic Institutions posting to "everyone" auto-set verifiedOnly=true (only verified users see it). The feed filters posts based on viewer's SEMPI role. New DB columns: targetAudience (enum: everyone/students/educators/mentors/partners/institution), verifiedOnly (boolean), isVerified (boolean on users table). API permission enforcement at POST /api/posts.
- **Student Post Compliance & Moderation** (Task #4): AI-powered content compliance for learner-role posts. Architecture: `server/compliance.ts` exposes `checkCompliance(content)` → `{ pass, reason }` using OpenAI GPT-4o-mini. In `POST /api/posts`, if poster.role==="learner", compliance is checked before DB insert — failing posts return HTTP 422 with a friendly `{ message, reason }` and are never saved. Frontend (feed.tsx): real-time local word-list warning appears beneath the textarea as the learner types (amber, non-blocking). When the server returns 422, an inline red error is shown beneath the composer and the draft text is preserved. Non-student roles are not checked. Fails open on API errors.
- **KXP Knowledge Exchange Platform**: Research paper discovery and collaboration platform with:
  - **Paper Explore** (/kxp/explore): Search and filter papers by domain, year, with sorting by relevance, citations, views, recency
  - **My Library** (/kxp/library): Saved papers, collections, and notes management
  - **AI Copilot** (/kxp/copilot): Chat interface for research assistance and paper summarization
  - **Mentors Directory** (/kxp/mentors): Find and connect with research mentors
  - **Webinars Hub** (/kxp/webinars): Upcoming, live, and recorded academic webinars
  - **Projects Workspace** (/kxp/projects): Collaborative research projects with shared collections and tasks
  - Database tables: 20+ tables including kxpPapers, kxpDomainTags, kxpSavedPapers, kxpCollections, kxpNotes, kxpChatSessions, kxpMentorProfiles, kxpWebinars, kxpProjects, and more
- **User Settings**: A comprehensive settings page allows users to manage profile information, notification preferences, privacy settings, and account details.
- **EXP Employer Talent Discovery & Rich Portfolio** (Task #12): Full rich portfolio + employer talent search system. Schema: users table extended with `headline`, `careerGoals`, `techStack` (JSON), `twitterUrl`, `linkedinUrl`, `githubProfileUrl`, `websiteUrl`, `devtoUrl`, `candidateType`, `availability`. New tables: `external_certifications` (id, userId, name, issuer, issueDate, credentialUrl), `talent_connection_requests` (employer→learner connection). Portfolio page (`/exp/portfolio`) reworked with left/right panel layout: left shows avatar, headline, bio, social links, tech stack, stats; right shows Projects grid with add/delete (POST /api/users/projects), external certifications with add/delete, platform certifications, and career goals. Portfolio edit dialog allows learners to manage all fields. Public route `/exp/portfolio/:userId` works as public employer view. New Employer Talent Discovery page at `/exp/employer/talent` with skills search, filters (candidate type, location, availability), and candidate card grid. "Connect" CTA on public profiles sends connection requests. Key APIs: GET /api/users/:id/public-profile, PATCH /api/users/profile, POST|PATCH|DELETE /api/users/projects/:id, POST|DELETE /api/users/external-certs/:id, GET /api/exp/talent, POST /api/exp/connect/:learnerId.
- **Subscription & Partner Management**: 
  - Four subscription tiers: Free (0 AED), Pro (299 AED/month), Premium (599 AED/month), Enterprise (1999 AED/month)
  - Partner types: Industry Partner (project-based courses), Institution Partner (COE Hub enrollment + job posting), Academic Institution (micro-degree programs)
  - Feature flags: courseUpload, coeHubAccess, jobPostingAllowed, microDegreeAllowed
  - Admin review workflows for partner courses, COE Hub applications, and micro-degree programs
  - Partner dashboard with role-specific tabs at /partners
  - Subscription upgrade page at /partners/upgrade
- **Landing Page (Glassmorphism Redesign)**:
  - Premium dark gradient background (#0a0a12) with animated glass orbs
  - Sticky glass navbar with logo, platform anchors, Get Started/Sign In buttons
  - Hero section with split layout and floating preview cards
  - Social proof stats strip: 10K+ Learners, 500+ Mentors, 2K+ Courses, 5K+ Certifications
  - Interactive Learning Loop visualization (LXP→TXP→KXP→EXP circular journey)
  - Four platform cards with glass styling and explore links
  - Featured Experiences Netflix-style horizontal scroll section
  - Mission/Vision glass cards with premium styling
  - Clean footer with navigation and copyright
  - CSS utilities: .glass, .glass-dark, .glass-card, .glow-blue, .glow-red, .text-gradient-brand

## External Dependencies

- **Authentication**: Replit Auth, OpenID Connect, Passport.js, connect-pg-simple for session management.
- **Object Storage**: Google Cloud Storage (@google-cloud/storage) via Replit Sidecar for file uploads, integrated with Uppy.
- **Database**: Neon Serverless PostgreSQL (@neondatabase/serverless) accessed via Drizzle ORM.
- **Font Loading**: Google Fonts CDN (Inter, JetBrains Mono).
- **Form Validation**: Zod with @hookform/resolvers and zod-validation-error.
- **Development Tools**: Replit-specific plugins, runtime error overlay, Cartographer, and dev banner.