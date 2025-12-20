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
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  
  // Role-based fields
  role: userRoleEnum("role"),
  learnerType: learnerTypeEnum("learner_type"),
  educatorType: educatorTypeEnum("educator_type"),
  industryProfType: industryProfTypeEnum("industry_professional_type"),
  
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
  
  // Notification preferences
  emailNotifications: boolean("email_notifications").default(true),
  courseUpdates: boolean("course_updates").default(true),
  socialNotifications: boolean("social_notifications").default(true),
  weeklyDigest: boolean("weekly_digest").default(false),
  
  // Privacy settings
  profileVisibility: varchar("profile_visibility").default("public"), // public, connections, private
  showActivity: boolean("show_activity").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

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
