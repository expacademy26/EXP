# EXP Education Ecosystem Platform

## Overview

EXP (Experience the Experience) is a comprehensive educational platform designed to bridge the gap between academic learning and real-world industry experience. It integrates four sub-platforms: LXP (Learning Experience Platform), TXP (Thread Exchange Platform), KXP (Knowledge Exchange Platform), and EXP (Experiential Portfolio). The platform supports multiple user roles (learners, educators, industry professionals, academic institutions, industry partners) with role-based access control and personalized experiences, aiming to connect education with real-world application.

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
- **TXP Thread Exchange Platform (Glassmorphism Redesign)**:
  - Dark glassmorphism design matching landing page (#0a0a12 background)
  - Navigation: Feed, Explore, Trending, My University, Communities, Bookmarks
  - **Thread + Quick Update Architecture**:
    - Threads are topic containers with titles (isThread=true, threadTitle)
    - Quick Updates are micro-posts inside threads (isThread=false, parentThreadId)
    - Start Thread modal: Title, type selection, topic tags, evidence toggles (allowReferences, allowRecordings), visibility scope (public, institution_only, mentor_only, community)
    - Quick Update composer: Thread selector dropdown, short-form input
    - API endpoints: GET/POST /api/txp/threads, GET /api/txp/my-threads, POST /api/txp/quick-update
  - Thread types: Question (blue), Insight (green), Research Note (purple), Project Update (amber), Announcement (red)
  - Status badges: LIVE (red), VERIFIED (green), OFFER (amber)
  - SEMPI Exchange Bar showing cross-role engagement (Student-Educator-Mentor-Partner-Institution)
  - ThreadCard displays "THREAD" label and title for thread posts
  - Filter sidebar: Role, Evidence, Topic, Institution filters
  - Classic TXP available at /txp/classic
- **KXP Knowledge Exchange Platform**: Research paper discovery and collaboration platform with:
  - **Paper Explore** (/kxp/explore): Search and filter papers by domain, year, with sorting by relevance, citations, views, recency
  - **My Library** (/kxp/library): Saved papers, collections, and notes management
  - **AI Copilot** (/kxp/copilot): Chat interface for research assistance and paper summarization
  - **Mentors Directory** (/kxp/mentors): Find and connect with research mentors
  - **Webinars Hub** (/kxp/webinars): Upcoming, live, and recorded academic webinars
  - **Projects Workspace** (/kxp/projects): Collaborative research projects with shared collections and tasks
  - Database tables: 20+ tables including kxpPapers, kxpDomainTags, kxpSavedPapers, kxpCollections, kxpNotes, kxpChatSessions, kxpMentorProfiles, kxpWebinars, kxpProjects, and more
- **User Settings**: A comprehensive settings page allows users to manage profile information, notification preferences, privacy settings, and account details.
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