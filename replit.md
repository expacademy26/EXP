# EXP Education Ecosystem Platform

## Overview

EXP (Experience the Experience) is a comprehensive educational platform designed to bridge the gap between academic learning and real-world industry experience. The platform consists of four integrated sub-platforms:

- **LXP** (Learning Experience Platform): Course management, career roadmaps, certifications, and mentorship marketplace
- **TXP** (Tweet Exchange Platform): Social networking and peer discussions
- **KXP** (Knowledge Exchange Platform): Q&A and community knowledge sharing
- **EXP** (Experiential Portfolio): Skills showcase and achievement tracking

The platform serves multiple user roles including learners, educators, industry professionals, academic institutions, and industry partners, with role-based access control and personalized experiences.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript using Vite as the build tool

**UI Component System**: 
- Shadcn/ui component library (New York style variant) with Radix UI primitives
- Tailwind CSS for styling with custom design system
- CSS variables for theming with light/dark mode support
- Custom color palette featuring deep blues, crimson reds, and semantic colors

**Dark Mode**:
- ThemeProvider context component manages theme state across the application
- localStorage persistence with automatic system preference detection
- ThemeToggle component with sun/moon icons in all page headers
- Seamless theme switching with CSS class toggling on document root
- Theme persists across navigation and page reloads
- All pages include ThemeToggle: Landing, Dashboard, Complete Profile, LXP, TXP, KXP, EXP, Admin, Settings

**User Settings**:
- Comprehensive settings page at `/settings` with tabbed interface
- Profile tab: Update personal information (name, bio, location, currency, institution/company)
- Notifications tab: Control email notifications (course updates, social interactions, weekly digest)
- Privacy tab: Manage profile visibility (public/connections/private) and activity sharing
- Account tab: View account information and delete account option
- All settings persist to database and invalidate user cache for real-time updates across the app

**State Management**:
- TanStack Query (React Query) for server state and data fetching
- React Hook Form with Zod validation for form management
- Custom hooks for authentication, theme management, and responsive behavior

**Routing**: Wouter for client-side routing with protected routes based on authentication and profile completion status

**Design Philosophy**: 
- Professional credibility with Gen-Z appeal
- Action-oriented interfaces encouraging engagement
- Accessible and inclusive design patterns
- Consistent cross-platform experience

### Backend Architecture

**Runtime**: Node.js with Express.js server

**API Design**: RESTful API structure with route registration pattern
- Authentication routes (`/api/auth/*`)
- User management routes (`/api/user/*`)
  - PUT `/api/user/profile` - Complete profile during onboarding
  - PATCH `/api/user/profile` - Update profile information (Settings page)
  - PATCH `/api/user/preferences` - Update notification and privacy preferences
  - GET `/api/user/stats` - Fetch user statistics for dashboard
  - GET `/api/user/activity` - Fetch recent activity
- Platform-specific routes for LXP, TXP, KXP, and EXP
  - POST `/api/courses` - Create new course (requires educator/industry_professional/exp_admin role)
  - GET `/api/courses` - Fetch all courses
  - GET `/api/courses/:id` - Fetch single course details
  - PATCH `/api/courses/:id` - Update existing course (requires authentication, creator or admin only)
- Admin routes for platform analytics

**Data Access Layer**: Storage abstraction pattern with interface-based design for database operations
- Comprehensive CRUD operations for all entities
- Complex querying support for relationships and analytics
- Separation of concerns between routes and data access

**File Upload Handling**: 
- Uppy file upload library on frontend
- Google Cloud Storage integration for object storage
- Custom ACL (Access Control List) system for file permissions

**Authentication Flow**:
- Profile completion wizard for role-based onboarding
- Protected routes requiring authentication
- Conditional rendering based on profile completion status

### Data Storage

**Database**: PostgreSQL with Neon serverless driver
- WebSocket-based connection pooling for serverless environments
- Drizzle ORM for type-safe database operations
- Schema-first approach with Zod validation

**Database Schema Design**:
- Role-based user system with enums (learner, educator, industry_professional, academic_institution, industry_partner, exp_admin)
- Sub-type classifications for granular user categorization
- Comprehensive tables for courses, missions, submissions, certifications, roadmaps
- **Mentorship System**: mentorship_packages and mentor_assignments tables for connecting learners with mentors
- **Task Complexity Levels**: Bronze/Silver/Gold/Platinum enum for mission difficulty tracking
- **User Preferences**: emailNotifications, courseUpdates, socialNotifications, weeklyDigest (boolean fields)
- **Privacy Settings**: profileVisibility (public/connections/private), showActivity (boolean)
- Social features: posts, replies, questions, answers, discussions
- Engagement tracking: enrollments, bookmarks, likes, follows
- Notification system for platform events
- Session storage for authentication (required by Replit Auth)

**Key Relationships**:
- Users → Enrollments → Courses (many-to-many)
- Courses → Missions (one-to-many)
- Missions → Submissions (one-to-many)
- Users → Certifications (many-to-many via courses)
- Users → Roadmaps (one-to-many)
- Users → Mentorship Packages (one-to-many, as mentor)
- Users → Mentor Assignments (many-to-many via packages, as learner or mentor)
- Social graph through follows table

### External Dependencies

**Authentication**: 
- Replit Auth with OpenID Connect integration
- Passport.js strategy for authentication flow
- Session management using connect-pg-simple with PostgreSQL
- Required environment variables: `REPLIT_DOMAINS`, `ISSUER_URL`, `SESSION_SECRET`, `REPL_ID`

**Object Storage**: 
- Google Cloud Storage (@google-cloud/storage)
- Replit Sidecar endpoint for credential management
- External account authentication flow
- Custom ACL policy system stored as object metadata

**Database**:
- Neon Serverless PostgreSQL (@neondatabase/serverless)
- Connection via DATABASE_URL environment variable
- Drizzle ORM with migration support
- Required: Database must be provisioned before deployment

**File Upload**:
- Uppy core with AWS S3 plugin (despite using Google Cloud Storage)
- Dashboard modal for user-friendly upload experience
- Direct upload to cloud storage with pre-signed URLs

**Font Loading**: Google Fonts CDN
- Inter font family (weights: 400, 500, 600, 700, 800)
- JetBrains Mono for code/data display (weight: 400)

**Development Tools**:
- Replit-specific plugins for development environment
- Runtime error overlay for debugging
- Cartographer and dev banner for Replit integration (development only)

**Form Validation**:
- Zod for schema validation
- @hookform/resolvers for React Hook Form integration
- zod-validation-error for user-friendly error messages

## Recent Changes

### LXP Unified Layout System (November 2025)

**Common Layout Architecture**:
- Created `LXPLayout` component (`client/src/components/lxp-layout.tsx`) for consistent navigation across all LXP pages
- Common header with back-to-main-dashboard button, platform title, create course button, notifications, settings, and theme toggle
- Unified navigation tabs: Dashboard, Course Catalog, My Courses, Career Roadmap, Mentorship
- All LXP pages now render within this common layout

**LXP Dashboard** (`/lxp`):
- Role-based landing page with different views for learners vs. educators
- **Learner View**: Continue Learning, Recommended Courses, Career Journey cards
- **Educator View**: My Courses list, Quick Actions for course creation and management
- Quick stats: Courses (created/available), Students/Enrollments, Certifications, Progress tracking
- Direct navigation to all LXP subsections

**Layout Pattern**:
- Consistent with EXP Dashboard header structure
- Back button (`Home` icon) returns to main dashboard (`/dashboard`)
- Navigation state management: Active tab highlighted based on current route
- All child pages (courses, my-courses, roadmap, mentorship) use `LXPLayout` wrapper
- Container pattern: `container mx-auto px-4 py-8` for consistent spacing

**Updated Pages**:
- `/lxp` → LXP Dashboard with role-based content
- `/lxp/courses` → Course Catalog (updated to use LXPLayout)
- Other LXP pages retain individual headers temporarily (will be migrated)

### Course Creation Feature (November 2025)

**Location**: `/lxp/create-course`

**Authorization Pattern**:
- Frontend: Role-based redirect using useAuth hook (educators, industry_professional, exp_admin only)
- Backend: Server-side role validation before course creation
- Unauthorized access: sessionStorage flag triggers toast notification on redirect target page
- Loading state: Spinner displayed while authentication status resolves

**Form Validation**:
- Client-side schema validation using Zod with React Hook Form
- Conditional field requirements via Zod refinements:
  - VR Content enabled → vrPlatform and vrContentUrl required
  - Micro Degree enabled → duration required
  - Industrial Training enabled → industryPartner required
- Backend validation mirrors frontend with insertCourseSchema.omit({ creatorId })
- creatorId automatically injected from authenticated session (req.user.claims.sub)

**sessionStorage Toast Pattern**:
- Used for cross-page notifications that survive navigation
- Pattern: Set flag in sessionStorage before navigate(), check on target page mount
- Example: Access denied redirects set "courseAccessDenied" flag, courses page shows toast and clears flag
- Prevents toast from being destroyed during synchronous wouter navigation

### Course Editing Feature (November 2025)

**Location**: `/lxp/edit-course/:id`

**Authorization Pattern**:
- Frontend: Only course creator or exp_admin can access edit page
- Backend: Server-side ownership validation (creator match or admin role) before updates
- Edit button visibility: Conditional rendering on course cards (canEditCourse check)
- Unauthorized access: sessionStorage flag triggers toast notification on redirect

**Implementation Details**:
- PATCH `/api/courses/:id` endpoint with dual authorization (creator OR admin)
- Form pre-population via useQuery fetching existing course data
- Reuses same validation schema as course creation (conditional refinements)
- Cache invalidation after successful update (both list and detail queries)
- Edit button positioned absolutely on course cards (top-right corner with z-10)

**User Flow**:
1. User views course catalog at `/lxp/courses`
2. Edit button appears on courses where user is creator or admin
3. Click edit → Navigate to `/lxp/edit-course/:id`
4. Form pre-fills with existing course data
5. User updates fields → Submit → PATCH request
6. Server validates ownership → Updates course in database
7. Client invalidates cache → Redirects to catalog with success toast

**Data Validation**:
- Same Zod refinements as creation: VR fields, duration, industry partner
- Server validates using insertCourseSchema.omit({ creatorId })
- Empty optional fields removed before submission
- Client-side and server-side validation alignment

### TXP (Tweet Exchange Platform) Features (November 2025)

**Location**: `/txp/feed`

**Core Features**:
- Social feed with post creation, likes, and replies
- Three-tab feed filtering: All Posts, Following, My Posts
- Trending hashtags sidebar showing top 10 most-used hashtags
- Reply threading with toggle to show/hide replies
- Follow/unfollow functionality with real-time feed updates

**Schema Pattern - Circular Reference Fix**:
- Replies table uses `foreignKey()` pattern in third argument of `pgTable` to avoid TypeScript circular reference errors
- Pattern: `foreignKey({ columns: [replies.parentReplyId], foreignColumns: [replies.id] })`
- Required when table has self-referential foreign keys

**Feed Filtering Implementation**:
- **All Posts tab**: Shows all posts from all users (default view)
- **Following tab**: Client-side filter using `/api/users/:id/following` API
  - Fetches list of users the current user follows
  - Filters posts array to only show posts from followed users
  - Empty state when not following anyone
- **My Posts tab**: Shows posts created by current user only

**Reply System**:
- RepliesSection component with toggle to show/hide thread
- Nested threading support (parentReplyId for reply-to-reply)
- Cache invalidation pattern after posting reply:
  - Invalidates `/api/posts` for global feed refresh
  - Invalidates `/api/posts/:postId/replies` for immediate thread update
  - Prevents stale reply display without page reload

**Follow/Unfollow System**:
- Storage methods: `createFollow`, `deleteFollow`, `isFollowing`, `getFollowers`, `getFollowing`
- API routes:
  - POST `/api/users/:userId/follow` - Follow a user (prevents self-follow)
  - DELETE `/api/users/:userId/follow` - Unfollow a user
  - GET `/api/users/:userId/following-status` - Check if current user follows target user
  - GET `/api/users/:userId/followers` - Get list of followers with user data
  - GET `/api/users/:userId/following` - Get list of following with user data
- Authentication required for all mutating operations
- Follow relationship stored in `follows` table with followerId and followingId

**Trending Hashtags**:
- Sidebar component shows top 10 hashtags by usage count
- Calculates from all posts' hashtags arrays
- Responsive layout (hidden on mobile, visible on desktop)
- Click hashtag to filter posts (future enhancement)

**UI Patterns**:
- Tabs component from shadcn for feed filtering
- Avatar component with fallback initials for user profiles
- Heart icon toggles between outline and filled for like state
- MessageCircle icon with reply count badge
- Hover elevate interactions on post cards and buttons

**Data Flow**:
1. User creates post → POST /api/posts → Invalidates posts query → Feed refreshes
2. User likes post → POST /api/posts/:id/like → Updates like count → UI updates optimistically
3. User follows someone → POST /api/users/:userId/follow → Following list updates → Feed filters
4. User posts reply → POST /api/posts/:postId/replies → Invalidates posts + replies queries → Thread shows new reply

**Performance Considerations**:
- Client-side filtering acceptable for current scope
- Consider server-side filtering if feed volume grows significantly
- Following list query uses `enabled: !!user?.id` to prevent unnecessary requests