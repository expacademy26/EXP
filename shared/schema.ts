// Complete database schema for EXP Education Ecosystem Platform
// Integrations: Replit Auth, PostgreSQL Database, Object Storage
import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
  pgEnum,
  foreignKey,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (IMPORTANT: Mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// Enums for role-based access control
export const userRoleEnum = pgEnum("user_role", [
  "learner",
  "educator",
  "industry_professional",
  "academic_institution",
  "industry_partner",
  "exp_admin",
]);

export const learnerTypeEnum = pgEnum("learner_type", [
  "school_student",
  "college_student",
  "fresh_graduate",
  "career_switcher",
]);

export const educatorTypeEnum = pgEnum("educator_type", [
  "school_teacher",
  "college_professor",
  "lecturer",
  "researcher",
  "alumni_educator",
]);

export const industryProfTypeEnum = pgEnum("industry_professional_type", [
  "industry_expert",
  "working_professional",
  "freelancer_consultant",
  "mentor",
]);

// Sub-roles for academic_institution role
export const academicInstitutionTypeEnum = pgEnum("academic_institution_type", [
  "university_admin",
  "department_head",
  "faculty_lead",
  "research_lead",
  "accreditation_officer",
  "industry_liaison",
]);

// Sub-roles for industry_partner role
export const industryPartnerTypeEnum = pgEnum("industry_partner_type", [
  "hr_recruiter",
  "talent_manager",
  "learning_development",
  "csr_lead",
  "operations_manager",
  "project_sponsor",
]);

// Degree types for education credentials
export const degreeTypeEnum = pgEnum("degree_type", [
  "high_school",
  "diploma",
  "associate",
  "bachelor",
  "master",
  "mba",
  "phd",
  "md",
  "professional_cert",
  "bootcamp",
  "other",
]);

export const locationEnum = pgEnum("location", ["UAE", "India"]);
export const currencyEnum = pgEnum("currency", ["AED", "INR"]);

export const submissionStatusEnum = pgEnum("submission_status", [
  "draft",
  "submitted",
  "assessed",
]);

export const certificationTierEnum = pgEnum("certification_tier", [
  "silver",
  "gold",
  "platinum",
]);

export const taskTierEnum = pgEnum("task_tier", ["silver_exp", "gold_exp", "platinum_exp"]);

export const contentApprovalStatusEnum = pgEnum("content_approval_status", [
  "pending",
  "approved", 
  "rejected",
]);

export const coeStreamEnum = pgEnum("coe_stream", [
  "cyber_coe",
  "it_coe",
  "finance_coe",
  "hr_coe",
  "marketing_coe",
]);

export const blockchainNetworkEnum = pgEnum("blockchain_network", [
  "polygon",
  "ethereum",
  "binance_smart_chain",
]);

export const certificateStatusEnum = pgEnum("certificate_status", [
  "pending",
  "minting",
  "minted",
  "failed",
]);

export const taskComplexityEnum = pgEnum("task_complexity", [
  "bronze",
  "silver",
  "gold",
  "platinum",
]);

export const packageTypeEnum = pgEnum("package_type", [
  "mentorship",
  "consultant_support",
  "progress_validation",
]);

// TXP 2.0 Enums
export const communityTypeEnum = pgEnum("community_type", [
  "university",
  "school",
  "department",
  "year_group",
  "interest",
  "course",
]);

export const communityVisibilityEnum = pgEnum("community_visibility", [
  "public",
  "private",
  "university_only",
]);

export const communityMemberRoleEnum = pgEnum("community_member_role", [
  "owner",
  "admin",
  "moderator",
  "member",
]);

export const postVisibilityEnum = pgEnum("post_visibility", [
  "public",
  "followers",
  "community",
  "university",
]);

export const postAudienceEnum = pgEnum("post_audience", [
  "everyone",
  "students",
  "educators",
  "mentors",
  "partners",
  "institution",
]);

export const mediaTypeEnum = pgEnum("media_type", [
  "image",
  "video",
  "gif",
]);

export const notificationTypeEnum = pgEnum("notification_type", [
  "like",
  "reply",
  "mention",
  "follow",
  "community_invite",
  "community_post",
  "course_update",
  "achievement",
  "educator_announcement",
]);

// Users table (IMPORTANT: Mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  // Better Auth core fields (added in the migration off Replit Auth)
  name: varchar("name"),
  emailVerified: boolean("email_verified").default(false),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  
  // Role-based fields
  role: userRoleEnum("role"),
  learnerType: learnerTypeEnum("learner_type"),
  educatorType: educatorTypeEnum("educator_type"),
  industryProfType: industryProfTypeEnum("industry_professional_type"),
  academicInstitutionType: academicInstitutionTypeEnum("academic_institution_type"),
  industryPartnerType: industryPartnerTypeEnum("industry_partner_type"),
  
  // Profile completion
  profileCompleted: boolean("profile_completed").default(false),
  
  // Location and preferences
  location: locationEnum("location"),
  preferredCurrency: currencyEnum("preferred_currency"),
  
  // Bio and details
  bio: text("bio"),
  institution: varchar("institution"),
  company: varchar("company"),
  expertise: text("expertise"), // JSON array of expertise areas
  yearsOfExperience: integer("years_of_experience"),
  
  // For premium features (TXP)
  isPremium: boolean("is_premium").default(false),
  premiumExpiresAt: timestamp("premium_expires_at"),
  
  // Account verification (TXP SEMPI audience gating)
  isVerified: boolean("is_verified").default(false),
  
  // Notification preferences
  emailNotifications: boolean("email_notifications").default(true),
  courseUpdates: boolean("course_updates").default(true),
  socialNotifications: boolean("social_notifications").default(true),
  weeklyDigest: boolean("weekly_digest").default(false),
  
  // Privacy settings
  profileVisibility: varchar("profile_visibility").default("public"), // public, connections, private
  showActivity: boolean("show_activity").default(true),

  // EXP Rich Portfolio fields (Task #12)
  headline: varchar("headline", { length: 200 }), // e.g. "Software Engineering Student | React"
  careerGoals: text("career_goals"),
  techStack: text("tech_stack"), // JSON array of tech/skill strings
  // Social links
  twitterUrl: varchar("twitter_url"),
  linkedinUrl: varchar("linkedin_url"),
  githubProfileUrl: varchar("github_profile_url"),
  websiteUrl: varchar("website_url"),
  devtoUrl: varchar("devto_url"),
  // Talent discovery
  candidateType: varchar("candidate_type"), // intern | fresher | career_switcher | open_to_work
  availability: varchar("availability"), // available | open | not_looking
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ==========================================
// Better Auth tables (sessions, OAuth/password accounts, verification tokens)
// The legacy "sessions" table above belongs to Replit Auth and is unused now;
// it is kept until the migration is verified, then can be dropped.
// ==========================================

export const authSessions = pgTable(
  "auth_sessions",
  {
    id: varchar("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: varchar("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
    ipAddress: varchar("ip_address"),
    userAgent: text("user_agent"),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (table) => [index("IDX_auth_sessions_user_id").on(table.userId)]
);

export const accounts = pgTable(
  "accounts",
  {
    id: varchar("id").primaryKey(),
    accountId: varchar("account_id").notNull(), // provider-side user id ("credential" rows reuse the user id)
    providerId: varchar("provider_id").notNull(), // "credential" | "google"
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"), // bcrypt-style hash for email+password accounts
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("IDX_accounts_user_id").on(table.userId)]
);

export const verifications = pgTable(
  "verifications",
  {
    id: varchar("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("IDX_verifications_identifier").on(table.identifier)]
);

// Centers of Excellence (COE) - Platinum tier simulated company environments
export const centersOfExcellence = pgTable("centers_of_excellence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 200 }).notNull(),
  stream: coeStreamEnum("stream").notNull(),
  description: text("description"),
  
  // COE branding
  iconUrl: varchar("icon_url"),
  bannerUrl: varchar("banner_url"),
  color: varchar("color"), // Primary color for COE theme
  
  // Simulated company info
  companyName: varchar("company_name"), // e.g., "SecureTech Inc." for Cyber_COE
  companyDescription: text("company_description"),
  
  // Job roles available in this COE
  jobRoles: text("job_roles"), // JSON array of role objects
  
  // Stats
  totalLearners: integer("total_learners").default(0),
  totalCourses: integer("total_courses").default(0),
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Courses table
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  creatorId: varchar("creator_id").notNull().references(() => users.id),
  
  // Course metadata
  stream: varchar("stream"), // IT, Finance, Science, Doctor, etc.
  taskTier: taskTierEnum("task_tier").notNull(),
  fee: integer("fee").default(0),
  currency: currencyEnum("currency").default("AED"),
  
  // EXP Tier descriptions
  // silver_exp = Hands-on courses with practical exercises
  // gold_exp = Project-based labs & real-world use cases
  // platinum_exp = COE immersive job-role simulations
  
  // COE reference (only for platinum_exp tier)
  coeId: varchar("coe_id").references(() => centersOfExcellence.id),
  
  // Content approval workflow
  approvalStatus: contentApprovalStatusEnum("approval_status").default("pending"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  rejectionReason: text("rejection_reason"),
  
  // Course type flags
  isMicroDegree: boolean("is_micro_degree").default(false),
  isImmersive: boolean("is_immersive").default(false), // VR/AR/Metaverse
  
  // Micro Degree specific fields
  duration: integer("duration"), // Duration in months
  includesIndustrialTraining: boolean("includes_industrial_training").default(false),
  industryPartner: varchar("industry_partner"), // Name of industry partner for training
  
  // VR/Immersive content fields
  hasVRContent: boolean("has_vr_content").default(false),
  vrPlatform: varchar("vr_platform"), // e.g., "Meta Quest", "Oculus", "WebVR"
  vrContentUrl: varchar("vr_content_url"),
  
  // Certification info
  certificationTier: certificationTierEnum("certification_tier"),
  
  thumbnailUrl: varchar("thumbnail_url"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Missions (tasks within courses)
export const missions = pgTable("missions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  brief: text("brief"), // Mission brief
  rubric: jsonb("rubric"), // Assessment rubric
  skills: text("skills"), // JSON array of skills
  complexity: taskComplexityEnum("complexity").default("bronze"), // Bronze/Silver/Gold/Platinum
  xpReward: integer("xp_reward").default(0),
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Mission submissions
export const submissions = pgTable("submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  missionId: varchar("mission_id").notNull().references(() => missions.id),
  learnerId: varchar("learner_id").notNull().references(() => users.id),
  status: submissionStatusEnum("status").default("draft"),
  
  // Submission content
  content: text("content"),
  artifactUrls: text("artifact_urls"), // JSON array of uploaded file URLs
  
  // Assessment
  assessorId: varchar("assessor_id").references(() => users.id),
  feedback: text("feedback"),
  score: integer("score"),
  assessedAt: timestamp("assessed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Certifications
export const certifications = pgTable("certifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  learnerId: varchar("learner_id").notNull().references(() => users.id),
  tier: certificationTierEnum("tier").notNull(),
  certificateUrl: varchar("certificate_url"),
  
  // Blockchain/NFT fields
  tokenId: varchar("token_id"), // Unique NFT token ID
  contractAddress: varchar("contract_address"), // Smart contract address
  ipfsHash: varchar("ipfs_hash"), // IPFS hash for certificate metadata
  blockchainNetwork: blockchainNetworkEnum("blockchain_network").default("polygon"),
  certificateStatus: certificateStatusEnum("certificate_status").default("pending"),
  mintedAt: timestamp("minted_at"), // When NFT was minted
  
  issuedAt: timestamp("issued_at").defaultNow(),
});

// Career roadmaps
export const roadmaps = pgTable("roadmaps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  learnerId: varchar("learner_id").notNull().references(() => users.id),
  title: varchar("title", { length: 500 }).notNull(),
  targetRole: varchar("target_role"),
  passion: text("passion"),
  strengths: text("strengths"),
  marketDemand: text("market_demand"),
  
  // Mentor consultation
  mentorId: varchar("mentor_id").references(() => users.id),
  hasMentorConsultation: boolean("has_mentor_consultation").default(false),
  
  // Roadmap content
  courses: text("courses"), // JSON array of course IDs
  milestones: jsonb("milestones"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Mentorship packages (offered by mentors/industry partners)
export const mentorshipPackages = pgTable("mentorship_packages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mentorId: varchar("mentor_id").notNull().references(() => users.id),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  packageType: packageTypeEnum("package_type").notNull(),
  
  // Pricing
  fee: integer("fee").default(0),
  currency: currencyEnum("currency").default("AED"),
  isFree: boolean("is_free").default(false),
  
  // Package features
  features: text("features"), // JSON array of features
  duration: integer("duration"), // Duration in months
  sessionsIncluded: integer("sessions_included"), // Number of sessions
  
  // Mentor expertise
  expertise: text("expertise"), // JSON array of expertise areas
  streams: text("streams"), // JSON array of applicable streams (IT, Finance, etc.)
  
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Mentor assignments (learners enrolled in mentorship)
export const mentorAssignments = pgTable("mentor_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  packageId: varchar("package_id").notNull().references(() => mentorshipPackages.id),
  learnerId: varchar("learner_id").notNull().references(() => users.id),
  mentorId: varchar("mentor_id").notNull().references(() => users.id),
  roadmapId: varchar("roadmap_id").references(() => roadmaps.id),
  
  // Assignment status
  status: varchar("status").default("active"), // active, completed, cancelled
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  
  // Progress tracking
  sessionsCompleted: integer("sessions_completed").default(0),
  nextSessionAt: timestamp("next_session_at"),
  notes: text("notes"), // Mentor notes
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Enrollments
export const enrollments = pgTable("enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  learnerId: varchar("learner_id").notNull().references(() => users.id),
  progress: integer("progress").default(0), // Percentage
  completedAt: timestamp("completed_at"),
  enrolledAt: timestamp("enrolled_at").defaultNow(),
});

// Bookmarks
export const bookmarks = pgTable("bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// TXP - Posts
export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  hashtags: text("hashtags"), // JSON array
  
  // Post metadata
  isWebinarAnnouncement: boolean("is_webinar_announcement").default(false),
  webinarLink: varchar("webinar_link"),
  
  // For course/roadmap announcements
  relatedCourseId: varchar("related_course_id").references(() => courses.id),
  relatedRoadmapId: varchar("related_roadmap_id").references(() => roadmaps.id),
  
  // TXP 2.0 - Community and visibility
  communityId: varchar("community_id"), // References communities.id (added without FK for flexibility)
  visibility: postVisibilityEnum("visibility").default("public"),
  
  // SEMPI Role-based audience targeting
  targetAudience: postAudienceEnum("target_audience").default("everyone"),
  verifiedOnly: boolean("verified_only").default(false),
  
  // For educator-only university posts
  isEducatorAnnouncement: boolean("is_educator_announcement").default(false),
  restrictedToUniversity: varchar("restricted_to_university"), // University name for restricted posts
  
  // Media count (actual media in postMedia table)
  mediaCount: integer("media_count").default(0),
  
  // Engagement stats
  likesCount: integer("likes_count").default(0),
  repliesCount: integer("replies_count").default(0),
  repostsCount: integer("reposts_count").default(0),
  bookmarksCount: integer("bookmarks_count").default(0),
  
  // For quote reposts
  isRepost: boolean("is_repost").default(false),
  originalPostId: varchar("original_post_id"),

  // Student Post Compliance & Moderation (Task #4)
  // "approved" = passed moderation; "flagged" = flagged for review; "pending" = awaiting moderation
  moderationStatus: varchar("moderation_status").default("approved"),
  moderationFlags: text("moderation_flags"), // JSON array of flag categories
  moderationScore: integer("moderation_score"), // 0-100, higher = more problematic
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Post replies
export const replies = pgTable("replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => posts.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  parentReplyId: varchar("parent_reply_id"), // For threading
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  foreignKey({
    columns: [table.parentReplyId],
    foreignColumns: [table.id],
  })
]);

// Follows (for TXP)
export const follows = pgTable("follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  followerId: varchar("follower_id").notNull().references(() => users.id),
  followingId: varchar("following_id").notNull().references(() => users.id),
  category: varchar("category"), // Stream, subject, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

// Likes
export const likes = pgTable("likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  postId: varchar("post_id").notNull().references(() => posts.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// TXP 2.0 - Communities
export const communities = pgTable("communities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  
  // Community type and settings
  type: communityTypeEnum("type").default("interest"),
  visibility: communityVisibilityEnum("visibility").default("public"),
  
  // For university/school communities
  universityName: varchar("university_name"),
  schoolName: varchar("school_name"),
  yearGroup: varchar("year_group"), // e.g., "2024", "2025"
  department: varchar("department"),
  
  // Branding
  avatarUrl: varchar("avatar_url"),
  bannerUrl: varchar("banner_url"),
  
  // Stats
  membersCount: integer("members_count").default(0),
  postsCount: integer("posts_count").default(0),
  
  // Official hashtag for this community
  hashtag: varchar("hashtag"),
  
  // Verification for official university communities
  isVerified: boolean("is_verified").default(false),
  
  createdById: varchar("created_by_id").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// TXP 2.0 - Community Membership
export const communityMembers = pgTable("community_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  communityId: varchar("community_id").notNull().references(() => communities.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: communityMemberRoleEnum("role").default("member"),
  
  // For pending invites/requests
  isPending: boolean("is_pending").default(false),
  
  // Notification preferences for this community
  notificationsEnabled: boolean("notifications_enabled").default(true),
  
  joinedAt: timestamp("joined_at").defaultNow(),
});

// TXP 2.0 - Post Media (images, videos)
export const postMedia = pgTable("post_media", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => posts.id),
  
  // Media info
  type: mediaTypeEnum("type").notNull(),
  url: varchar("url").notNull(),
  thumbnailUrl: varchar("thumbnail_url"),
  
  // Metadata
  width: integer("width"),
  height: integer("height"),
  duration: integer("duration"), // For videos, in seconds
  fileSize: integer("file_size"),
  mimeType: varchar("mime_type"),
  
  // Alt text for accessibility
  altText: varchar("alt_text"),
  
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// TXP 2.0 - Bookmarked Posts
export const postBookmarks = pgTable("post_bookmarks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  postId: varchar("post_id").notNull().references(() => posts.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// TXP 2.0 - Reposts (retweets)
export const reposts = pgTable("reposts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  originalPostId: varchar("original_post_id").notNull().references(() => posts.id),
  comment: text("comment"), // Optional quote when reposting
  createdAt: timestamp("created_at").defaultNow(),
});

// KXP - Questions
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content").notNull(),
  tags: text("tags"), // JSON array
  stream: varchar("stream"),
  viewsCount: integer("views_count").default(0),
  answersCount: integer("answers_count").default(0),
  isResolved: boolean("is_resolved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Answers
export const answers = pgTable("answers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  questionId: varchar("question_id").notNull().references(() => questions.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  isAccepted: boolean("is_accepted").default(false),
  upvotes: integer("upvotes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Forum discussions
export const discussions = pgTable("discussions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category"),
  tags: text("tags"), // JSON array
  repliesCount: integer("replies_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Discussion replies
export const discussionReplies = pgTable("discussion_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  discussionId: varchar("discussion_id").notNull().references(() => discussions.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // course_update, new_post, new_reply, certification, etc.
  title: varchar("title", { length: 500 }).notNull(),
  message: text("message"),
  link: varchar("link"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// News/Announcements
export const news = pgTable("news", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category"),
  targetRoles: text("target_roles"), // JSON array of roles
  imageUrl: varchar("image_url"),
  isTrending: boolean("is_trending").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  coursesCreated: many(courses),
  submissions: many(submissions),
  enrollments: many(enrollments),
  certifications: many(certifications),
  roadmaps: many(roadmaps),
  posts: many(posts),
  questions: many(questions),
  answers: many(answers),
  discussions: many(discussions),
  notifications: many(notifications),
  following: many(follows, { relationName: "following" }),
  followers: many(follows, { relationName: "followers" }),
  mentorshipPackagesOffered: many(mentorshipPackages),
  mentorAssignmentsAsMentor: many(mentorAssignments, { relationName: "mentor" }),
  mentorAssignmentsAsLearner: many(mentorAssignments, { relationName: "learner" }),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  creator: one(users, {
    fields: [courses.creatorId],
    references: [users.id],
  }),
  missions: many(missions),
  enrollments: many(enrollments),
  certifications: many(certifications),
}));

export const missionsRelations = relations(missions, ({ one, many }) => ({
  course: one(courses, {
    fields: [missions.courseId],
    references: [courses.id],
  }),
  submissions: many(submissions),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  mission: one(missions, {
    fields: [submissions.missionId],
    references: [missions.id],
  }),
  learner: one(users, {
    fields: [submissions.learnerId],
    references: [users.id],
  }),
  assessor: one(users, {
    fields: [submissions.assessorId],
    references: [users.id],
  }),
}));

export const postsRelations = relations(posts, ({ one, many }) => ({
  author: one(users, {
    fields: [posts.authorId],
    references: [users.id],
  }),
  replies: many(replies),
  likes: many(likes),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  author: one(users, {
    fields: [questions.authorId],
    references: [users.id],
  }),
  answers: many(answers),
}));

export const mentorshipPackagesRelations = relations(mentorshipPackages, ({ one, many }) => ({
  mentor: one(users, {
    fields: [mentorshipPackages.mentorId],
    references: [users.id],
  }),
  assignments: many(mentorAssignments),
}));

export const mentorAssignmentsRelations = relations(mentorAssignments, ({ one }) => ({
  package: one(mentorshipPackages, {
    fields: [mentorAssignments.packageId],
    references: [mentorshipPackages.id],
  }),
  learner: one(users, {
    fields: [mentorAssignments.learnerId],
    references: [users.id],
    relationName: "learner",
  }),
  mentor: one(users, {
    fields: [mentorAssignments.mentorId],
    references: [users.id],
    relationName: "mentor",
  }),
  roadmap: one(roadmaps, {
    fields: [mentorAssignments.roadmapId],
    references: [roadmaps.id],
  }),
}));

// ======================
// EXP ACADEMY - TALENT MARKETPLACE
// ======================

// Job posting type enum
export const jobTypeEnum = pgEnum("job_type", [
  "internship",
  "full_time",
  "part_time",
  "contract",
  "freelance",
  "coe_role", // COE simulation role
]);

// Job status enum
export const jobStatusEnum = pgEnum("job_status", [
  "draft",
  "active",
  "paused",
  "closed",
  "filled",
]);

// Application status enum
export const applicationStatusEnum = pgEnum("application_status", [
  "pending",
  "shortlisted",
  "interviewing",
  "offered",
  "accepted",
  "rejected",
  "withdrawn",
]);

// Partner application status enum
export const partnerApplicationStatusEnum = pgEnum("partner_application_status", [
  "pending",
  "under_review",
  "approved",
  "rejected",
]);

// Jobs/Internship postings table
export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  
  // Job details
  jobType: jobTypeEnum("job_type").notNull(),
  status: jobStatusEnum("status").default("draft"),
  
  // Location
  location: locationEnum("location"),
  city: varchar("city", { length: 100 }),
  isRemote: boolean("is_remote").default(false),
  
  // Requirements
  skillsRequired: text("skills_required"), // JSON array of skills
  experienceLevel: varchar("experience_level"), // entry, junior, mid, senior
  minExperience: integer("min_experience").default(0), // in months
  educationRequired: varchar("education_required"),
  
  // Compensation
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  currency: currencyEnum("currency"),
  stipend: integer("stipend"), // For internships
  
  // Duration (for internships/contracts)
  durationMonths: integer("duration_months"),
  startDate: timestamp("start_date"),
  applicationDeadline: timestamp("application_deadline"),
  
  // Posting details
  postedById: varchar("posted_by_id").references(() => users.id),
  companyName: varchar("company_name", { length: 200 }),
  companyLogo: varchar("company_logo"),
  companyDescription: text("company_description"),
  
  // COE specific
  coeId: varchar("coe_id").references(() => centersOfExcellence.id),
  
  // Stats
  viewsCount: integer("views_count").default(0),
  applicationsCount: integer("applications_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Job applications table
export const jobApplications = pgTable("job_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobId: varchar("job_id").references(() => jobs.id).notNull(),
  applicantId: varchar("applicant_id").references(() => users.id).notNull(),
  
  status: applicationStatusEnum("status").default("pending"),
  
  // Application content
  coverLetter: text("cover_letter"),
  resumeUrl: varchar("resume_url"),
  portfolioUrl: varchar("portfolio_url"),
  
  // Employer notes
  employerNotes: text("employer_notes"),
  interviewDate: timestamp("interview_date"),
  
  // Tracking
  appliedAt: timestamp("applied_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Learner skills table (for portfolio)
export const learnerSkills = pgTable("learner_skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  
  skillName: varchar("skill_name", { length: 100 }).notNull(),
  category: varchar("category", { length: 100 }), // technical, soft, domain
  proficiencyLevel: integer("proficiency_level").default(1), // 1-5
  
  // Verification
  isVerified: boolean("is_verified").default(false),
  verifiedBy: varchar("verified_by"), // course, certification, coe
  verificationId: varchar("verification_id"), // ID of course/cert that verified
  
  // Endorsements
  endorsementsCount: integer("endorsements_count").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// COE Experience tracking (learners at COE centers)
export const coeExperiences = pgTable("coe_experiences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  coeId: varchar("coe_id").references(() => centersOfExcellence.id).notNull(),
  
  // Role details
  jobRole: varchar("job_role", { length: 200 }).notNull(),
  department: varchar("department", { length: 100 }),
  
  // Duration
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  totalHours: integer("total_hours").default(0),
  
  // Performance
  performanceScore: integer("performance_score"), // 1-100
  supervisorFeedback: text("supervisor_feedback"),
  
  // Skills gained
  skillsAcquired: text("skills_acquired"), // JSON array
  projectsCompleted: text("projects_completed"), // JSON array
  
  // Certificate issued
  experienceCertificateId: varchar("experience_certificate_id"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Industry partner applications (to set up COEs)
export const partnerApplications = pgTable("partner_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicantId: varchar("applicant_id").references(() => users.id).notNull(),
  
  // Company details
  companyName: varchar("company_name", { length: 200 }).notNull(),
  companyWebsite: varchar("company_website"),
  companySize: varchar("company_size"), // startup, small, medium, large, enterprise
  industry: varchar("industry", { length: 100 }),
  
  // COE proposal
  proposedStream: coeStreamEnum("proposed_stream"),
  proposedLocation: locationEnum("proposed_location"),
  proposalDescription: text("proposal_description"),
  
  // Contact
  contactName: varchar("contact_name", { length: 200 }),
  contactEmail: varchar("contact_email"),
  contactPhone: varchar("contact_phone"),
  
  // Status
  status: partnerApplicationStatusEnum("status").default("pending"),
  reviewNotes: text("review_notes"),
  reviewedById: varchar("reviewed_by_id").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Portfolio projects (external projects/work)
export const portfolioProjects = pgTable("portfolio_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  
  // Project details
  projectType: varchar("project_type"), // personal, academic, professional, coe
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  
  // Links
  projectUrl: varchar("project_url"),
  githubUrl: varchar("github_url"),
  demoUrl: varchar("demo_url"),
  imageUrl: varchar("image_url"),
  
  // Skills/Tech used
  technologies: text("technologies"), // JSON array
  
  // Source
  sourceType: varchar("source_type"), // manual, lxp_course, coe_project
  sourceId: varchar("source_id"), // course ID, COE experience ID
  
  isPublic: boolean("is_public").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Saved jobs (bookmarks)
export const savedJobs = pgTable("saved_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  jobId: varchar("job_id").references(() => jobs.id).notNull(),
  savedAt: timestamp("saved_at").defaultNow(),
});

// Job Relations
export const jobsRelations = relations(jobs, ({ one, many }) => ({
  postedBy: one(users, {
    fields: [jobs.postedById],
    references: [users.id],
  }),
  coe: one(centersOfExcellence, {
    fields: [jobs.coeId],
    references: [centersOfExcellence.id],
  }),
  applications: many(jobApplications),
}));

export const jobApplicationsRelations = relations(jobApplications, ({ one }) => ({
  job: one(jobs, {
    fields: [jobApplications.jobId],
    references: [jobs.id],
  }),
  applicant: one(users, {
    fields: [jobApplications.applicantId],
    references: [users.id],
  }),
}));

export const coeExperiencesRelations = relations(coeExperiences, ({ one }) => ({
  user: one(users, {
    fields: [coeExperiences.userId],
    references: [users.id],
  }),
  coe: one(centersOfExcellence, {
    fields: [coeExperiences.coeId],
    references: [centersOfExcellence.id],
  }),
}));

// =====================
// KXP - KNOWLEDGE EXCHANGE PLATFORM
// =====================

// KXP Enums
export const kxpVisibilityEnum = pgEnum("kxp_visibility", ["public", "community", "private"]);
export const kxpBookingStatusEnum = pgEnum("kxp_booking_status", ["pending", "confirmed", "completed", "cancelled"]);
export const kxpWebinarTypeEnum = pgEnum("kxp_webinar_type", ["one_to_one", "group", "workshop", "lecture"]);
export const kxpReviewStatusEnum = pgEnum("kxp_review_status", ["draft", "in_review", "changes_requested", "approved", "rejected"]);
export const kxpDraftStatusEnum = pgEnum("kxp_draft_status", ["draft", "queued", "scheduled", "published", "failed"]);
export const kxpProjectRoleEnum = pgEnum("kxp_project_role", ["owner", "editor", "viewer"]);

// Research Papers
export const kxpPapers = pgTable("kxp_papers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 500 }).notNull(),
  abstract: text("abstract"),
  venue: varchar("venue"),
  year: integer("year"),
  doi: varchar("doi"),
  pdfUrl: varchar("pdf_url"),
  externalUrl: varchar("external_url"),
  methodology: varchar("methodology"),
  citationCount: integer("citation_count").default(0),
  isOpenAccess: boolean("is_open_access").default(false),
  keywords: text("keywords"), // JSON array
  domainTags: text("domain_tags"), // JSON array
  visibility: kxpVisibilityEnum("visibility").default("public"),
  addedById: varchar("added_by_id").references(() => users.id),
  viewsCount: integer("views_count").default(0),
  savesCount: integer("saves_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Paper Authors
export const kxpAuthors = pgTable("kxp_authors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  affiliation: varchar("affiliation"),
  orcid: varchar("orcid"),
  linkedUserId: varchar("linked_user_id").references(() => users.id),
  paperCount: integer("paper_count").default(0),
  citationCount: integer("citation_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const kxpPaperAuthors = pgTable("kxp_paper_authors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  paperId: varchar("paper_id").references(() => kxpPapers.id).notNull(),
  authorId: varchar("author_id").references(() => kxpAuthors.id).notNull(),
  authorOrder: integer("author_order").default(0),
});

// Domain Tags
export const kxpDomainTags = pgTable("kxp_domain_tags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  category: varchar("category"),
  description: text("description"),
  papersCount: integer("papers_count").default(0),
  color: varchar("color", { length: 20 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// User Library - Saved Papers
export const kxpSavedPapers = pgTable("kxp_saved_papers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  paperId: varchar("paper_id").references(() => kxpPapers.id).notNull(),
  savedAt: timestamp("saved_at").defaultNow(),
});

// Collections
export const kxpCollections = pgTable("kxp_collections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  visibility: kxpVisibilityEnum("visibility").default("private"),
  papersCount: integer("papers_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const kxpCollectionPapers = pgTable("kxp_collection_papers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  collectionId: varchar("collection_id").references(() => kxpCollections.id).notNull(),
  paperId: varchar("paper_id").references(() => kxpPapers.id).notNull(),
  addedAt: timestamp("added_at").defaultNow(),
});

// Notes and Annotations
export const kxpNotes = pgTable("kxp_notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  paperId: varchar("paper_id").references(() => kxpPapers.id),
  collectionId: varchar("collection_id").references(() => kxpCollections.id),
  title: varchar("title", { length: 255 }),
  content: text("content").notNull(),
  visibility: kxpVisibilityEnum("visibility").default("private"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const kxpAnnotations = pgTable("kxp_annotations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  paperId: varchar("paper_id").references(() => kxpPapers.id).notNull(),
  highlightText: text("highlight_text"),
  annotation: text("annotation"),
  pageNumber: integer("page_number"),
  position: text("position"), // JSON for coordinates
  color: varchar("color", { length: 20 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI Research Copilot - Chat Sessions
export const kxpChatSessions = pgTable("kxp_chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 255 }),
  contextType: varchar("context_type"), // paper, collection, project
  contextId: varchar("context_id"), // ID of paper/collection/project
  isArchived: boolean("is_archived").default(false),
  messagesCount: integer("messages_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const kxpChatMessages = pgTable("kxp_chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => kxpChatSessions.id).notNull(),
  role: varchar("role", { length: 20 }).notNull(), // user, assistant, system
  content: text("content").notNull(),
  referencesUsed: text("references_used"), // JSON array of paper/note IDs
  groundedOnly: boolean("grounded_only").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Mentor Profiles
export const kxpMentorProfiles = pgTable("kxp_mentor_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  headline: varchar("headline", { length: 255 }),
  bio: text("bio"),
  expertiseTags: text("expertise_tags"), // JSON array
  languages: text("languages"), // JSON array
  timezone: varchar("timezone"),
  hourlyRate: integer("hourly_rate"),
  currency: currencyEnum("currency").default("AED"),
  isVerified: boolean("is_verified").default(false),
  isAvailable: boolean("is_available").default(true),
  totalBookings: integer("total_bookings").default(0),
  avgRating: integer("avg_rating"), // 1-5 scale * 10 for precision
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Availability Slots
export const kxpAvailabilitySlots = pgTable("kxp_availability_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mentorId: varchar("mentor_id").references(() => kxpMentorProfiles.id).notNull(),
  dayOfWeek: integer("day_of_week"), // 0-6 (Sunday-Saturday)
  startTime: varchar("start_time", { length: 5 }), // HH:MM
  endTime: varchar("end_time", { length: 5 }),
  isRecurring: boolean("is_recurring").default(true),
  specificDate: timestamp("specific_date"), // For one-time slots
  isAvailable: boolean("is_available").default(true),
});

// Bookings
export const kxpBookings = pgTable("kxp_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mentorId: varchar("mentor_id").references(() => kxpMentorProfiles.id).notNull(),
  learnerId: varchar("learner_id").references(() => users.id).notNull(),
  sessionType: kxpWebinarTypeEnum("session_type").default("one_to_one"),
  title: varchar("title", { length: 255 }),
  description: text("description"),
  scheduledAt: timestamp("scheduled_at").notNull(),
  durationMinutes: integer("duration_minutes").default(60),
  meetingLink: varchar("meeting_link"),
  meetingProvider: varchar("meeting_provider"), // zoom, meet, teams
  status: kxpBookingStatusEnum("status").default("pending"),
  notes: text("notes"),
  learnerFeedback: text("learner_feedback"),
  rating: integer("rating"), // 1-5
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Webinars / Virtual Classes
export const kxpWebinars = pgTable("kxp_webinars", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hostId: varchar("host_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  tags: text("tags"), // JSON array
  webinarType: kxpWebinarTypeEnum("webinar_type").default("group"),
  scheduledAt: timestamp("scheduled_at"),
  durationMinutes: integer("duration_minutes").default(60),
  meetingLink: varchar("meeting_link"),
  meetingProvider: varchar("meeting_provider"), // zoom, gmeet, teams, other
  meetingId: varchar("meeting_id"),
  visibility: kxpVisibilityEnum("visibility").default("public"),
  maxAttendees: integer("max_attendees"),
  isPaid: boolean("is_paid").default(false),
  price: integer("price").default(0), // price in AED (not cents)
  recordingAllowed: boolean("recording_allowed").default(true),
  transcriptAllowed: boolean("transcript_allowed").default(true),
  recordingUrl: varchar("recording_url"),
  transcriptText: text("transcript_text"),
  attendeesCount: integer("attendees_count").default(0),
  status: varchar("status", { length: 20 }).default("scheduled"), // scheduled, live, completed, cancelled
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const kxpWebinarAttendees = pgTable("kxp_webinar_attendees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  webinarId: varchar("webinar_id").references(() => kxpWebinars.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  registeredAt: timestamp("registered_at").defaultNow(),
  attendedAt: timestamp("attended_at"),
  leftAt: timestamp("left_at"),
});

// Projects - Collaboration Workspace
export const kxpProjects = pgTable("kxp_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ownerId: varchar("owner_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  visibility: kxpVisibilityEnum("visibility").default("private"),
  tags: text("tags"), // JSON array
  membersCount: integer("members_count").default(1),
  tasksCount: integer("tasks_count").default(0),
  status: varchar("status", { length: 20 }).default("active"), // active, completed, archived
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const kxpProjectMembers = pgTable("kxp_project_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => kxpProjects.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  role: kxpProjectRoleEnum("role").default("viewer"),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const kxpProjectTasks = pgTable("kxp_project_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => kxpProjects.id).notNull(),
  assigneeId: varchar("assignee_id").references(() => users.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).default("todo"), // todo, in_progress, done
  priority: varchar("priority", { length: 20 }).default("medium"), // low, medium, high
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const kxpProjectDiscussions = pgTable("kxp_project_discussions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").references(() => kxpProjects.id).notNull(),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  parentId: varchar("parent_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Review Requests
export const kxpReviewRequests = pgTable("kxp_review_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requesterId: varchar("requester_id").references(() => users.id).notNull(),
  reviewerId: varchar("reviewer_id").references(() => users.id),
  resourceType: varchar("resource_type", { length: 50 }), // paper, project, draft
  resourceId: varchar("resource_id"),
  title: varchar("title", { length: 255 }),
  description: text("description"),
  status: kxpReviewStatusEnum("status").default("draft"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const kxpReviewComments = pgTable("kxp_review_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reviewRequestId: varchar("review_request_id").references(() => kxpReviewRequests.id).notNull(),
  authorId: varchar("author_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// TXP Publishing Bridge
export const kxpTxpDrafts = pgTable("kxp_txp_drafts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sourceType: varchar("source_type", { length: 50 }), // paper, collection, project, webinar
  sourceId: varchar("source_id"),
  title: varchar("title", { length: 255 }),
  content: text("content").notNull(), // Thread content
  hashtags: text("hashtags"), // JSON array
  mentions: text("mentions"), // JSON array
  status: kxpDraftStatusEnum("status").default("draft"),
  scheduledAt: timestamp("scheduled_at"),
  publishedAt: timestamp("published_at"),
  txpPostId: varchar("txp_post_id"), // Link to TXP post when published
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Audit Logs
export const kxpAuditLogs = pgTable("kxp_audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  action: varchar("action", { length: 100 }).notNull(),
  resourceType: varchar("resource_type", { length: 50 }),
  resourceId: varchar("resource_id"),
  details: text("details"), // JSON
  ipAddress: varchar("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Trend tracking
export const kxpTrendMetrics = pgTable("kxp_trend_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resourceType: varchar("resource_type", { length: 50 }).notNull(), // paper, topic, mentor
  resourceId: varchar("resource_id").notNull(),
  metricType: varchar("metric_type", { length: 50 }).notNull(), // saves, copilot_queries, views
  count: integer("count").default(0),
  period: varchar("period", { length: 10 }), // daily, weekly, monthly
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type Course = typeof courses.$inferSelect;
export type Mission = typeof missions.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
export type Certification = typeof certifications.$inferSelect;
export type Roadmap = typeof roadmaps.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Reply = typeof replies.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Answer = typeof answers.$inferSelect;
export type Discussion = typeof discussions.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type News = typeof news.$inferSelect;
export type MentorshipPackage = typeof mentorshipPackages.$inferSelect;
export type MentorAssignment = typeof mentorAssignments.$inferSelect;

// COE Types
export type CenterOfExcellence = typeof centersOfExcellence.$inferSelect;

// TXP 2.0 Types
export type Community = typeof communities.$inferSelect;
export type CommunityMember = typeof communityMembers.$inferSelect;
export type PostMedia = typeof postMedia.$inferSelect;
export type PostBookmark = typeof postBookmarks.$inferSelect;
export type Repost = typeof reposts.$inferSelect;

// EXP Academy Types
export type Job = typeof jobs.$inferSelect;
export type JobApplication = typeof jobApplications.$inferSelect;
export type LearnerSkill = typeof learnerSkills.$inferSelect;
export type COEExperience = typeof coeExperiences.$inferSelect;
export type PartnerApplication = typeof partnerApplications.$inferSelect;
export type PortfolioProject = typeof portfolioProjects.$inferSelect;
export type SavedJob = typeof savedJobs.$inferSelect;

// KXP Types
export type KxpPaper = typeof kxpPapers.$inferSelect;
export type KxpAuthor = typeof kxpAuthors.$inferSelect;
export type KxpDomainTag = typeof kxpDomainTags.$inferSelect;
export type KxpSavedPaper = typeof kxpSavedPapers.$inferSelect;
export type KxpCollection = typeof kxpCollections.$inferSelect;
export type KxpNote = typeof kxpNotes.$inferSelect;
export type KxpAnnotation = typeof kxpAnnotations.$inferSelect;
export type KxpChatSession = typeof kxpChatSessions.$inferSelect;
export type KxpChatMessage = typeof kxpChatMessages.$inferSelect;
export type KxpMentorProfile = typeof kxpMentorProfiles.$inferSelect;
export type KxpAvailabilitySlot = typeof kxpAvailabilitySlots.$inferSelect;
export type KxpBooking = typeof kxpBookings.$inferSelect;
export type KxpWebinar = typeof kxpWebinars.$inferSelect;
export type KxpProject = typeof kxpProjects.$inferSelect;
export type KxpProjectMember = typeof kxpProjectMembers.$inferSelect;
export type KxpProjectTask = typeof kxpProjectTasks.$inferSelect;
export type KxpReviewRequest = typeof kxpReviewRequests.$inferSelect;
export type KxpTxpDraft = typeof kxpTxpDrafts.$inferSelect;
export type KxpAuditLog = typeof kxpAuditLogs.$inferSelect;

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);

export const insertCourseSchema = createInsertSchema(courses).omit({ id: true, createdAt: true, updatedAt: true });
export const insertMissionSchema = createInsertSchema(missions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSubmissionSchema = createInsertSchema(submissions).omit({ id: true, createdAt: true, updatedAt: true });
export const insertRoadmapSchema = createInsertSchema(roadmaps).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPostSchema = createInsertSchema(posts).omit({ 
  id: true, 
  authorId: true, 
  createdAt: true, 
  updatedAt: true, 
  likesCount: true, 
  repliesCount: true,
  repostsCount: true,
  bookmarksCount: true,
  mediaCount: true,
}).extend({
  hashtags: z.array(z.string()).optional(),
  media: z.array(z.object({
    type: z.enum(["image", "video", "gif"]),
    url: z.string(),
    thumbnailUrl: z.string().optional(),
    altText: z.string().optional(),
  })).optional(),
});
export const insertQuestionSchema = createInsertSchema(questions).omit({ id: true, authorId: true, createdAt: true, updatedAt: true, viewsCount: true, answersCount: true, isResolved: true }).extend({
  tags: z.array(z.string()).optional(),
});
export const insertAnswerSchema = createInsertSchema(answers).omit({ id: true, authorId: true, createdAt: true, updatedAt: true, isAccepted: true, upvotes: true });
export const insertMentorshipPackageSchema = createInsertSchema(mentorshipPackages).omit({ id: true, createdAt: true, updatedAt: true }).extend({
  features: z.array(z.string()).optional(),
  expertise: z.array(z.string()).optional(),
  streams: z.array(z.string()).optional(),
});
export const insertMentorAssignmentSchema = createInsertSchema(mentorAssignments).omit({ id: true, createdAt: true, learnerId: true }).extend({
  learnerId: z.string().optional(), // Server adds from session
});

// COE Insert Schema
export const insertCOESchema = createInsertSchema(centersOfExcellence).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  totalLearners: true,
  totalCourses: true,
}).extend({
  jobRoles: z.array(z.object({
    title: z.string(),
    description: z.string().optional(),
    department: z.string().optional(),
  })).optional(),
});

// TXP 2.0 Insert Schemas
export const insertCommunitySchema = createInsertSchema(communities).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true, 
  createdById: true,
  membersCount: true,
  postsCount: true,
});

export const insertCommunityMemberSchema = createInsertSchema(communityMembers).omit({ 
  id: true, 
  joinedAt: true 
});

export const insertPostMediaSchema = createInsertSchema(postMedia).omit({ 
  id: true, 
  createdAt: true 
});

export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type InsertMission = z.infer<typeof insertMissionSchema>;
export type InsertSubmission = z.infer<typeof insertSubmissionSchema>;
export type InsertRoadmap = z.infer<typeof insertRoadmapSchema>;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type InsertAnswer = z.infer<typeof insertAnswerSchema>;
export type InsertMentorshipPackage = z.infer<typeof insertMentorshipPackageSchema>;
export type InsertMentorAssignment = z.infer<typeof insertMentorAssignmentSchema>;

// COE Insert Types
export type InsertCOE = z.infer<typeof insertCOESchema>;

// TXP 2.0 Insert Types
export type InsertCommunity = z.infer<typeof insertCommunitySchema>;
export type InsertCommunityMember = z.infer<typeof insertCommunityMemberSchema>;
export type InsertPostMedia = z.infer<typeof insertPostMediaSchema>;

// EXP Academy Insert Schemas
export const insertJobSchema = createInsertSchema(jobs).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  viewsCount: true,
  applicationsCount: true,
  postedById: true,
}).extend({
  skillsRequired: z.array(z.string()).optional(),
});

export const insertJobApplicationSchema = createInsertSchema(jobApplications).omit({ 
  id: true, 
  appliedAt: true, 
  updatedAt: true,
  applicantId: true,
});

export const insertLearnerSkillSchema = createInsertSchema(learnerSkills).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  userId: true,
  endorsementsCount: true,
});

export const insertCOEExperienceSchema = createInsertSchema(coeExperiences).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  userId: true,
}).extend({
  skillsAcquired: z.array(z.string()).optional(),
  projectsCompleted: z.array(z.string()).optional(),
});

export const insertPartnerApplicationSchema = createInsertSchema(partnerApplications).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  applicantId: true,
  status: true,
  reviewNotes: true,
  reviewedById: true,
  reviewedAt: true,
});

export const insertPortfolioProjectSchema = createInsertSchema(portfolioProjects).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  userId: true,
}).extend({
  technologies: z.array(z.string()).optional(),
});

// EXP Academy Insert Types
export type InsertJob = z.infer<typeof insertJobSchema>;
export type InsertJobApplication = z.infer<typeof insertJobApplicationSchema>;
export type InsertLearnerSkill = z.infer<typeof insertLearnerSkillSchema>;
export type InsertCOEExperience = z.infer<typeof insertCOEExperienceSchema>;
export type InsertPartnerApplication = z.infer<typeof insertPartnerApplicationSchema>;
export type InsertPortfolioProject = z.infer<typeof insertPortfolioProjectSchema>;

// KXP Insert Schemas
export const insertKxpPaperSchema = createInsertSchema(kxpPapers).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  viewsCount: true,
  savesCount: true,
}).extend({
  keywords: z.array(z.string()).optional(),
  domainTags: z.array(z.string()).optional(),
});

export const insertKxpCollectionSchema = createInsertSchema(kxpCollections).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  userId: true,
  papersCount: true,
});

export const insertKxpNoteSchema = createInsertSchema(kxpNotes).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  userId: true,
});

export const insertKxpChatSessionSchema = createInsertSchema(kxpChatSessions).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  userId: true,
  messagesCount: true,
});

export const insertKxpMentorProfileSchema = createInsertSchema(kxpMentorProfiles).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  userId: true,
  totalBookings: true,
  avgRating: true,
}).extend({
  expertiseTags: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
});

export const insertKxpBookingSchema = createInsertSchema(kxpBookings).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  learnerId: true,
});

export const insertKxpWebinarSchema = createInsertSchema(kxpWebinars).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  hostId: true,
  attendeesCount: true,
}).extend({
  tags: z.array(z.string()).optional(),
  isPaid: z.boolean().optional(),
  price: z.number().min(0).optional(),
});

export const insertKxpProjectSchema = createInsertSchema(kxpProjects).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  ownerId: true,
  membersCount: true,
  tasksCount: true,
}).extend({
  tags: z.array(z.string()).optional(),
});

export const insertKxpProjectTaskSchema = createInsertSchema(kxpProjectTasks).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  completedAt: true,
});

export const insertKxpTxpDraftSchema = createInsertSchema(kxpTxpDrafts).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true,
  userId: true,
  publishedAt: true,
  txpPostId: true,
}).extend({
  hashtags: z.array(z.string()).optional(),
  mentions: z.array(z.string()).optional(),
});

// KXP Insert Types
export type InsertKxpPaper = z.infer<typeof insertKxpPaperSchema>;
export type InsertKxpCollection = z.infer<typeof insertKxpCollectionSchema>;
export type InsertKxpNote = z.infer<typeof insertKxpNoteSchema>;
export type InsertKxpChatSession = z.infer<typeof insertKxpChatSessionSchema>;
export type InsertKxpMentorProfile = z.infer<typeof insertKxpMentorProfileSchema>;
export type InsertKxpBooking = z.infer<typeof insertKxpBookingSchema>;
export type InsertKxpWebinar = z.infer<typeof insertKxpWebinarSchema>;
export type InsertKxpProject = z.infer<typeof insertKxpProjectSchema>;
export type InsertKxpProjectTask = z.infer<typeof insertKxpProjectTaskSchema>;
export type InsertKxpTxpDraft = z.infer<typeof insertKxpTxpDraftSchema>;

// =====================================================
// SUBSCRIPTION & PARTNER MANAGEMENT TABLES
// =====================================================

// Subscription tier enum
export const subscriptionTierEnum = pgEnum("subscription_tier", [
  "free",
  "pro",
  "premium",
  "enterprise",
]);

// Subscription status enum
export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "active",
  "cancelled",
  "expired",
  "pending",
]);

// Partner type enum
export const partnerTypeEnum = pgEnum("partner_type", [
  "industry_partner",
  "institution_partner",
  "academic_institution",
]);

// Course delivery type enum (for industry partners)
export const courseDeliveryTypeEnum = pgEnum("course_delivery_type", [
  "project_based",
  "hands_on",
  "lab_access",
]);

// COE Hub stream enum (extends existing coeStreamEnum)
export const coeHubStreamEnum = pgEnum("coe_hub_stream", [
  "sdlc",
  "cybersecurity",
  "data_science",
  "cloud_computing",
  "ai_ml",
  "devops",
  "finance_tech",
  "hr_tech",
  "marketing_tech",
]);

// COE Hub application status enum
export const coeHubApplicationStatusEnum = pgEnum("coe_hub_application_status", [
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "requires_more_info",
]);

// Note: Job type enum already exists above - reusing existing jobTypeEnum

// Micro-degree approval status enum
export const microDegreeStatusEnum = pgEnum("micro_degree_status", [
  "draft",
  "pending_approval",
  "approved",
  "rejected",
  "active",
  "archived",
]);

// Subscription Plans table
export const subscriptionPlans = pgTable("subscription_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  tier: subscriptionTierEnum("tier").notNull(),
  description: text("description"),
  priceMonthly: integer("price_monthly").default(0),
  priceYearly: integer("price_yearly").default(0),
  currency: currencyEnum("currency").default("AED"),
  featureFlags: jsonb("feature_flags"), // JSON object of features enabled
  maxCourses: integer("max_courses"), // null = unlimited
  maxStudents: integer("max_students"), // null = unlimited
  coeHubAccess: boolean("coe_hub_access").default(false),
  jobPostingAllowed: boolean("job_posting_allowed").default(false),
  microDegreeAllowed: boolean("micro_degree_allowed").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Subscriptions table
export const userSubscriptions = pgTable("user_subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  planId: varchar("plan_id").notNull().references(() => subscriptionPlans.id),
  status: subscriptionStatusEnum("status").default("pending"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  autoRenew: boolean("auto_renew").default(true),
  paymentMethod: varchar("payment_method"),
  lastPaymentDate: timestamp("last_payment_date"),
  nextPaymentDate: timestamp("next_payment_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Partner Profiles table
export const partnerProfiles = pgTable("partner_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  partnerType: partnerTypeEnum("partner_type").notNull(),
  organizationName: varchar("organization_name", { length: 255 }).notNull(),
  organizationLogo: varchar("organization_logo"),
  organizationDescription: text("organization_description"),
  website: varchar("website"),
  registrationNumber: varchar("registration_number"),
  verificationStatus: contentApprovalStatusEnum("verification_status").default("pending"),
  verifiedAt: timestamp("verified_at"),
  verifiedBy: varchar("verified_by").references(() => users.id),
  qualifications: jsonb("qualifications"), // Certifications, accreditations, etc.
  allowedCourseTypes: jsonb("allowed_course_types"), // Array of course delivery types
  location: locationEnum("location"),
  address: text("address"),
  contactEmail: varchar("contact_email"),
  contactPhone: varchar("contact_phone"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Industry Partner Courses (project-based, hands-on, lab access only)
export const industryPartnerCourses = pgTable("industry_partner_courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id").notNull().references(() => partnerProfiles.id),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  deliveryType: courseDeliveryTypeEnum("delivery_type").notNull(),
  stream: varchar("stream"), // Technology domain
  duration: integer("duration"), // In hours
  prerequisites: text("prerequisites"),
  learningOutcomes: jsonb("learning_outcomes"), // Array of outcomes
  syllabus: jsonb("syllabus"), // Structured syllabus
  labRequirements: jsonb("lab_requirements"), // For lab_access courses
  projectDetails: jsonb("project_details"), // For project_based courses
  fee: integer("fee").default(0),
  currency: currencyEnum("currency").default("AED"),
  maxEnrollment: integer("max_enrollment"),
  currentEnrollment: integer("current_enrollment").default(0),
  approvalStatus: contentApprovalStatusEnum("approval_status").default("pending"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  rejectionReason: text("rejection_reason"),
  isActive: boolean("is_active").default(false),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// COE Hubs table
export const coeHubs = pgTable("coe_hubs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  stream: coeHubStreamEnum("stream").notNull(),
  description: text("description"),
  location: locationEnum("location"),
  address: text("address"),
  facilities: jsonb("facilities"), // Lab equipment, software, etc.
  capacity: integer("capacity"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// COE Hub Applications (for institution partners)
export const coeHubApplications = pgTable("coe_hub_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicantId: varchar("applicant_id").notNull().references(() => partnerProfiles.id),
  hubId: varchar("hub_id").references(() => coeHubs.id), // Optional: applying to specific hub
  stream: coeHubStreamEnum("stream").notNull(),
  applicationStatus: coeHubApplicationStatusEnum("application_status").default("submitted"),
  standardsChecklist: jsonb("standards_checklist"), // Compliance checks
  documentUrls: jsonb("document_urls"), // Uploaded verification documents
  labCapacity: integer("lab_capacity"),
  mentorCount: integer("mentor_count"),
  isoCompliance: boolean("iso_compliance").default(false),
  industryPartnerships: jsonb("industry_partnerships"), // Existing partnerships
  proposedOfferings: jsonb("proposed_offerings"), // What they plan to offer
  reviewNotes: text("review_notes"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// COE Hub Memberships (approved institutions)
export const coeHubMemberships = pgTable("coe_hub_memberships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hubId: varchar("hub_id").notNull().references(() => coeHubs.id),
  partnerId: varchar("partner_id").notNull().references(() => partnerProfiles.id),
  membershipStatus: subscriptionStatusEnum("membership_status").default("active"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  applicationId: varchar("application_id").references(() => coeHubApplications.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Note: Job Postings and Job Applications tables already exist above as "jobs" and "jobApplications"
// We'll add partnerId to existing jobs table via migration or extend functionality through existing table

// Micro-Degree Programs table (for academic institutions)
export const microDegreePrograms = pgTable("micro_degree_programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  institutionId: varchar("institution_id").notNull().references(() => partnerProfiles.id),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  stream: coeHubStreamEnum("stream").notNull(),
  
  // 6 months institution + 6 months EXP COE = 1 year
  institutionCurriculum: jsonb("institution_curriculum"), // First 6 months curriculum
  institutionDurationMonths: integer("institution_duration_months").default(6),
  expCoeCurriculum: jsonb("exp_coe_curriculum"), // Second 6 months with EXP
  expDurationMonths: integer("exp_duration_months").default(6),
  expCoeId: varchar("exp_coe_id").references(() => coeHubs.id), // Partner EXP COE
  
  totalCredits: integer("total_credits"),
  fee: integer("fee").default(0),
  currency: currencyEnum("currency").default("AED"),
  eligibilityCriteria: jsonb("eligibility_criteria"),
  learningOutcomes: jsonb("learning_outcomes"),
  certificationDetails: jsonb("certification_details"),
  
  // Partnership with EXP Academy
  partnershipAgreementUrl: varchar("partnership_agreement_url"),
  partnershipStartDate: timestamp("partnership_start_date"),
  partnershipEndDate: timestamp("partnership_end_date"),
  
  maxEnrollment: integer("max_enrollment"),
  currentEnrollment: integer("current_enrollment").default(0),
  approvalStatus: microDegreeStatusEnum("approval_status").default("draft"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  rejectionReason: text("rejection_reason"),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Micro-Degree Enrollments table
export const microDegreeEnrollments = pgTable("micro_degree_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  programId: varchar("program_id").notNull().references(() => microDegreePrograms.id),
  studentId: varchar("student_id").notNull().references(() => users.id),
  enrollmentDate: timestamp("enrollment_date").defaultNow(),
  institutionPhaseStatus: varchar("institution_phase_status").default("not_started"), // not_started, in_progress, completed
  institutionPhaseCompletedAt: timestamp("institution_phase_completed_at"),
  expPhaseStatus: varchar("exp_phase_status").default("not_started"),
  expPhaseCompletedAt: timestamp("exp_phase_completed_at"),
  overallStatus: varchar("overall_status").default("enrolled"), // enrolled, institution_phase, exp_phase, completed, withdrawn
  certificateId: varchar("certificate_id").references(() => certifications.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// =====================
// SEMPI THREAD EXCHANGE
// =====================

// Thread Exchange - structured long-form academic discussions in TXP
export const threads = pgTable("threads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: varchar("title", { length: 300 }).notNull(),
  content: text("content").notNull(),
  tags: text("tags").array().default(sql`'{}'::text[]`),
  communityId: varchar("community_id"),
  replyCount: integer("reply_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Thread Replies
export const threadReplies = pgTable("thread_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  threadId: varchar("thread_id").notNull().references(() => threads.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert Schemas for thread tables
export const insertThreadSchema = createInsertSchema(threads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  replyCount: true,
});

export const insertThreadReplySchema = createInsertSchema(threadReplies).omit({
  id: true,
  createdAt: true,
});

export type Thread = typeof threads.$inferSelect;
export type InsertThread = z.infer<typeof insertThreadSchema>;
export type ThreadReply = typeof threadReplies.$inferSelect;
export type InsertThreadReply = z.infer<typeof insertThreadReplySchema>;

export interface SempiData {
  S: number;
  E: number;
  M: number;
  P: number;
  I: number;
}

// Insert Schemas for new tables
export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPartnerProfileSchema = createInsertSchema(partnerProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  verifiedAt: true,
});

export const insertIndustryPartnerCourseSchema = createInsertSchema(industryPartnerCourses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  approvedAt: true,
  currentEnrollment: true,
});

export const insertCoeHubSchema = createInsertSchema(coeHubs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCoeHubApplicationSchema = createInsertSchema(coeHubApplications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  reviewedAt: true,
});

// Note: insertJobPostingSchema uses existing "jobs" table schema (insertJobSchema above)
// Note: insertJobApplicationSchema already defined above

export const insertMicroDegreeProgramSchema = createInsertSchema(microDegreePrograms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  approvedAt: true,
  currentEnrollment: true,
});

export const insertMicroDegreeEnrollmentSchema = createInsertSchema(microDegreeEnrollments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// ========================================
// STUDY CIRCLES (TXP Focus Groups)
// ========================================

export const circleVisibilityEnum = pgEnum("circle_visibility", [
  "open",        // Anyone enrolled in the linked course can join
  "invite_only", // Creator must invite members
]);

export const studyCircles = pgTable("study_circles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  courseId: varchar("course_id").references(() => courses.id),
  courseName: varchar("course_name", { length: 300 }), // Denormalized for quick display
  creatorId: varchar("creator_id").notNull().references(() => users.id),
  visibility: circleVisibilityEnum("visibility").default("open"),
  maxMembers: integer("max_members").default(10),
  memberCount: integer("member_count").default(1),
  createdAt: timestamp("created_at").defaultNow(),
});

export const studyCircleMembers = pgTable("study_circle_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  circleId: varchar("circle_id").notNull().references(() => studyCircles.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").default("member"), // "owner" | "member"
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const studyCirclePosts = pgTable("study_circle_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  circleId: varchar("circle_id").notNull().references(() => studyCircles.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStudyCircleSchema = createInsertSchema(studyCircles).omit({
  id: true,
  createdAt: true,
  memberCount: true,
});

export const insertStudyCirclePostSchema = createInsertSchema(studyCirclePosts).omit({
  id: true,
  createdAt: true,
});

export type StudyCircle = typeof studyCircles.$inferSelect;
export type InsertStudyCircle = z.infer<typeof insertStudyCircleSchema>;
export type StudyCircleMember = typeof studyCircleMembers.$inferSelect;
export type StudyCirclePost = typeof studyCirclePosts.$inferSelect;

// ===========================================================
// EXP Employer Talent Discovery & Rich Portfolio (Task #12)
// ===========================================================

export const externalCertifications = pgTable("external_certifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 300 }).notNull(),
  issuer: varchar("issuer", { length: 200 }).notNull(),
  issueDate: varchar("issue_date"), // YYYY-MM format
  credentialUrl: varchar("credential_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertExternalCertificationSchema = createInsertSchema(externalCertifications).omit({
  id: true,
  createdAt: true,
  userId: true,
});
export type ExternalCertification = typeof externalCertifications.$inferSelect;
export type InsertExternalCertification = z.infer<typeof insertExternalCertificationSchema>;

export const talentConnectionRequests = pgTable("talent_connection_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employerId: varchar("employer_id").references(() => users.id).notNull(),
  learnerId: varchar("learner_id").references(() => users.id).notNull(),
  message: text("message"),
  status: varchar("status").default("pending"), // pending | accepted | declined
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTalentConnectionSchema = createInsertSchema(talentConnectionRequests).omit({
  id: true,
  createdAt: true,
  employerId: true,
  status: true,
});
export type TalentConnectionRequest = typeof talentConnectionRequests.$inferSelect;
export type InsertTalentConnection = z.infer<typeof insertTalentConnectionSchema>;

// User Education table — degree, PhD, specialization, certifications
export const userEducation = pgTable("user_education", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  institution: varchar("institution", { length: 300 }).notNull(),
  degree: degreeTypeEnum("degree"),
  fieldOfStudy: varchar("field_of_study", { length: 200 }),
  startYear: integer("start_year"),
  endYear: integer("end_year"), // null = "Present"
  grade: varchar("grade", { length: 50 }),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserEducationSchema = createInsertSchema(userEducation).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
});
export type UserEducation = typeof userEducation.$inferSelect;
export type InsertUserEducation = z.infer<typeof insertUserEducationSchema>;

// ======================
// LXP SHORTS
// ======================
export const lxpShorts = pgTable("lxp_shorts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  videoUrl: varchar("video_url"), // embed URL (YouTube, Vimeo, direct)
  thumbnailUrl: varchar("thumbnail_url"),
  durationSeconds: integer("duration_seconds").default(0),
  skill: varchar("skill", { length: 255 }), // primary skill label
  tags: text("tags"), // JSON array of tags
  accessType: varchar("access_type", { length: 20 }).default("free"), // free | paid
  price: integer("price").default(0), // price in AED
  status: varchar("status", { length: 20 }).default("published"), // draft | published
  viewCount: integer("view_count").default(0),
  // Live Practical (optional — linked webinar)
  practicalsEnabled: boolean("practicals_enabled").default(false),
  practicalWebinarId: varchar("practical_webinar_id").references(() => kxpWebinars.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const lxpShortRegistrations = pgTable("lxp_short_registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  shortId: varchar("short_id").references(() => lxpShorts.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  registeredAt: timestamp("registered_at").defaultNow(),
});

export const insertLxpShortSchema = createInsertSchema(lxpShorts).omit({
  id: true,
  creatorId: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  tags: z.array(z.string()).optional(),
});

export type LxpShort = typeof lxpShorts.$inferSelect;
export type InsertLxpShort = z.infer<typeof insertLxpShortSchema>;

// ========================================
// ROLE PERMISSIONS TABLE (Task #19)
// ========================================

export const ROLE_FEATURES = [
  "courseCreation",
  "courseUpload",
  "coeHubAccess",
  "microDegreeAccess",
  "talentDiscovery",
  "sempiVerifiedTargeting",
  "sempiPremiumTargeting",
  "aiComplianceBypass",
  "mentorBooking",
  "adminDashboard",
] as const;

export type RoleFeature = typeof ROLE_FEATURES[number];

export const PERMISSION_ROLES = [
  "learner",
  "educator",
  "industry_professional",
  "academic_institution",
  "industry_partner",
] as const;

export type PermissionRole = typeof PERMISSION_ROLES[number];

export const rolePermissions = pgTable(
  "role_permissions",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    role: varchar("role", { length: 50 }).notNull(),
    feature: varchar("feature", { length: 100 }).notNull(),
    enabled: boolean("enabled").default(false).notNull(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => ({
    // DB-level uniqueness: one row per (role, feature) pair
    roleFeatureUnique: unique("role_permissions_role_feature_unique").on(table.role, table.feature),
  })
);

export type RolePermission = typeof rolePermissions.$inferSelect;

export const insertRolePermissionSchema = createInsertSchema(rolePermissions).omit({
  id: true,
  updatedAt: true,
});

export type InsertRolePermission = z.infer<typeof insertRolePermissionSchema>;

// Platform Config — stores dynamic server-side settings (e.g. All Access Mode)
export const platformConfig = pgTable("platform_config", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type PlatformConfig = typeof platformConfig.$inferSelect;

// Admin Audit Log — records every permission or plan change made via the admin dashboard
export const adminAuditLogs = pgTable("admin_audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adminId: text("admin_id").notNull(),
  adminEmail: text("admin_email"),
  action: text("action").notNull(), // "subscription_change" | "role_permission_change"
  targetUserId: text("target_user_id"),
  details: text("details").notNull(), // JSON string with oldValue/newValue
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AdminAuditLog = typeof adminAuditLogs.$inferSelect;

export const insertAdminAuditLogSchema = createInsertSchema(adminAuditLogs).omit({
  id: true,
  createdAt: true,
});

export type InsertAdminAuditLog = z.infer<typeof insertAdminAuditLogSchema>;

// Default seeded permissions matching existing hardcoded logic
export const DEFAULT_ROLE_PERMISSIONS: Array<{ role: PermissionRole; feature: RoleFeature; enabled: boolean }> = [
  // courseCreation
  { role: "learner", feature: "courseCreation", enabled: false },
  { role: "educator", feature: "courseCreation", enabled: true },
  { role: "industry_professional", feature: "courseCreation", enabled: true },
  { role: "academic_institution", feature: "courseCreation", enabled: false },
  { role: "industry_partner", feature: "courseCreation", enabled: false },
  // courseUpload — industry_partner only (route gated to that partnerType)
  { role: "learner", feature: "courseUpload", enabled: false },
  { role: "educator", feature: "courseUpload", enabled: false },
  { role: "industry_professional", feature: "courseUpload", enabled: false },
  { role: "academic_institution", feature: "courseUpload", enabled: false },
  { role: "industry_partner", feature: "courseUpload", enabled: true },
  // coeHubAccess
  { role: "learner", feature: "coeHubAccess", enabled: false },
  { role: "educator", feature: "coeHubAccess", enabled: false },
  { role: "industry_professional", feature: "coeHubAccess", enabled: false },
  { role: "academic_institution", feature: "coeHubAccess", enabled: true },
  { role: "industry_partner", feature: "coeHubAccess", enabled: true },
  // microDegreeAccess
  { role: "learner", feature: "microDegreeAccess", enabled: false },
  { role: "educator", feature: "microDegreeAccess", enabled: false },
  { role: "industry_professional", feature: "microDegreeAccess", enabled: false },
  { role: "academic_institution", feature: "microDegreeAccess", enabled: true },
  { role: "industry_partner", feature: "microDegreeAccess", enabled: false },
  // talentDiscovery
  { role: "learner", feature: "talentDiscovery", enabled: false },
  { role: "educator", feature: "talentDiscovery", enabled: false },
  { role: "industry_professional", feature: "talentDiscovery", enabled: true },
  { role: "academic_institution", feature: "talentDiscovery", enabled: false },
  { role: "industry_partner", feature: "talentDiscovery", enabled: true },
  // sempiVerifiedTargeting — original code checked isVerified only (no role gate); all false
  // preserves prior behavior: non-verified users blocked regardless of role
  { role: "learner", feature: "sempiVerifiedTargeting", enabled: false },
  { role: "educator", feature: "sempiVerifiedTargeting", enabled: false },
  { role: "industry_professional", feature: "sempiVerifiedTargeting", enabled: false },
  { role: "academic_institution", feature: "sempiVerifiedTargeting", enabled: false },
  { role: "industry_partner", feature: "sempiVerifiedTargeting", enabled: false },
  // sempiPremiumTargeting — original code checked isPremium only (no role gate); all false
  // preserves prior behavior: non-premium users blocked regardless of role
  { role: "learner", feature: "sempiPremiumTargeting", enabled: false },
  { role: "educator", feature: "sempiPremiumTargeting", enabled: false },
  { role: "industry_professional", feature: "sempiPremiumTargeting", enabled: false },
  { role: "academic_institution", feature: "sempiPremiumTargeting", enabled: false },
  { role: "industry_partner", feature: "sempiPremiumTargeting", enabled: false },
  // aiComplianceBypass
  { role: "learner", feature: "aiComplianceBypass", enabled: false },
  { role: "educator", feature: "aiComplianceBypass", enabled: false },
  { role: "industry_professional", feature: "aiComplianceBypass", enabled: false },
  { role: "academic_institution", feature: "aiComplianceBypass", enabled: false },
  { role: "industry_partner", feature: "aiComplianceBypass", enabled: false },
  // mentorBooking — all true (original route had no role gate)
  { role: "learner", feature: "mentorBooking", enabled: true },
  { role: "educator", feature: "mentorBooking", enabled: true },
  { role: "industry_professional", feature: "mentorBooking", enabled: true },
  { role: "academic_institution", feature: "mentorBooking", enabled: true },
  { role: "industry_partner", feature: "mentorBooking", enabled: true },
  // adminDashboard — all false (exp_admin bypass applies)
  { role: "learner", feature: "adminDashboard", enabled: false },
  { role: "educator", feature: "adminDashboard", enabled: false },
  { role: "industry_professional", feature: "adminDashboard", enabled: false },
  { role: "academic_institution", feature: "adminDashboard", enabled: false },
  { role: "industry_partner", feature: "adminDashboard", enabled: false },
];

// Type exports for new tables
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type UserSubscription = typeof userSubscriptions.$inferSelect;
export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;
export type PartnerProfile = typeof partnerProfiles.$inferSelect;
export type InsertPartnerProfile = z.infer<typeof insertPartnerProfileSchema>;
export type IndustryPartnerCourse = typeof industryPartnerCourses.$inferSelect;
export type InsertIndustryPartnerCourse = z.infer<typeof insertIndustryPartnerCourseSchema>;
export type CoeHub = typeof coeHubs.$inferSelect;
export type InsertCoeHub = z.infer<typeof insertCoeHubSchema>;
export type CoeHubApplication = typeof coeHubApplications.$inferSelect;
export type InsertCoeHubApplication = z.infer<typeof insertCoeHubApplicationSchema>;
export type CoeHubMembership = typeof coeHubMemberships.$inferSelect;
// Note: Job and JobApplication types already defined above
export type MicroDegreeProgram = typeof microDegreePrograms.$inferSelect;
export type InsertMicroDegreeProgram = z.infer<typeof insertMicroDegreeProgramSchema>;
export type MicroDegreeEnrollment = typeof microDegreeEnrollments.$inferSelect;
export type InsertMicroDegreeEnrollment = z.infer<typeof insertMicroDegreeEnrollmentSchema>;
