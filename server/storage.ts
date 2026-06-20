// Database storage layer with comprehensive CRUD operations
import {
  users,
  courses,
  missions,
  submissions,
  certifications,
  roadmaps,
  enrollments,
  bookmarks,
  posts,
  replies,
  questions,
  answers,
  discussions,
  notifications,
  news,
  follows,
  likes,
  mentorshipPackages,
  mentorAssignments,
  communities,
  communityMembers,
  postMedia,
  postBookmarks,
  reposts,
  centersOfExcellence,
  jobs,
  jobApplications,
  savedJobs,
  learnerSkills,
  coeExperiences,
  portfolioProjects,
  kxpPapers,
  kxpDomainTags,
  kxpSavedPapers,
  kxpCollections,
  kxpCollectionPapers,
  kxpNotes,
  kxpChatSessions,
  kxpChatMessages,
  kxpMentorProfiles,
  kxpWebinars,
  kxpWebinarAttendees,
  kxpProjects,
  kxpProjectMembers,
  subscriptionPlans,
  userSubscriptions,
  partnerProfiles,
  industryPartnerCourses,
  coeHubs,
  coeHubApplications,
  coeHubMemberships,
  microDegreePrograms,
  microDegreeEnrollments,
  threads,
  threadReplies,
  studyCircles,
  studyCircleMembers,
  studyCirclePosts,
  rolePermissions,
  DEFAULT_ROLE_PERMISSIONS,
  type StudyCircle,
  type StudyCircleMember,
  type StudyCirclePost,
  type User,
  type UpsertUser,
  type Course,
  type Mission,
  type Submission,
  type Certification,
  type Roadmap,
  type Enrollment,
  type Post,
  type Question,
  type Answer,
  type Discussion,
  type Notification,
  type News,
  type MentorshipPackage,
  type MentorAssignment,
  type Community,
  type CommunityMember,
  type PostMedia,
  type CenterOfExcellence,
  type Job,
  type JobApplication,
  type SavedJob,
  type LearnerSkill,
  type COEExperience,
  type PortfolioProject,
  type KxpPaper,
  type KxpDomainTag,
  type KxpSavedPaper,
  type KxpCollection,
  type KxpNote,
  type KxpChatSession,
  type KxpChatMessage,
  type KxpMentorProfile,
  type KxpWebinar,
  type KxpProject,
  type InsertCourse,
  type InsertMission,
  type InsertSubmission,
  type InsertRoadmap,
  type InsertPost,
  type InsertQuestion,
  type InsertAnswer,
  type InsertMentorshipPackage,
  type InsertMentorAssignment,
  type InsertCommunity,
  type InsertCommunityMember,
  type InsertPostMedia,
  type InsertCOE,
  type SubscriptionPlan,
  type UserSubscription,
  type PartnerProfile,
  type IndustryPartnerCourse,
  type CoeHub,
  type CoeHubApplication,
  type CoeHubMembership,
  type MicroDegreeProgram,
  type MicroDegreeEnrollment,
  type Thread,
  type InsertThread,
  type ThreadReply,
  type InsertThreadReply,
  type SempiData,
  externalCertifications,
  talentConnectionRequests,
  userEducation,
  lxpShorts,
  lxpShortRegistrations,
  type ExternalCertification,
  type InsertExternalCertification,
  type TalentConnectionRequest,
  type UserEducation,
  type InsertUserEducation,
  type LxpShort,
  type RolePermission,
  adminAuditLogs,
  type AdminAuditLog,
  platformConfig,
  type PlatformConfig,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, like, sql, isNull, ilike, inArray, SQL } from "drizzle-orm";

export interface IStorage {
  // User operations (IMPORTANT: Mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(id: string, data: Partial<User>): Promise<User>;
  
  // Course operations
  createCourse(course: InsertCourse): Promise<Course>;
  getCourse(id: string): Promise<Course | undefined>;
  getCourses(filters?: { stream?: string; taskTier?: string; creatorId?: string }): Promise<Course[]>;
  updateCourse(id: string, data: Partial<Course>): Promise<Course>;
  deleteCourse(id: string): Promise<void>;
  
  // Mission operations
  createMission(mission: InsertMission): Promise<Mission>;
  getMission(id: string): Promise<Mission | undefined>;
  getMissionsByCourse(courseId: string): Promise<Mission[]>;
  updateMission(id: string, data: Partial<Mission>): Promise<Mission>;
  
  // Submission operations
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  getSubmission(id: string): Promise<Submission | undefined>;
  getSubmissionsByLearner(learnerId: string): Promise<Submission[]>;
  getSubmissionsByMission(missionId: string): Promise<Submission[]>;
  updateSubmission(id: string, data: Partial<Submission>): Promise<Submission>;
  
  // Certification operations
  createCertification(data: { courseId: string; learnerId: string; tier: string; certificateUrl?: string }): Promise<Certification>;
  getCertificationsByLearner(learnerId: string): Promise<Certification[]>;
  getCertificationByTokenId(tokenId: string): Promise<Certification | undefined>;
  
  // Roadmap operations
  createRoadmap(roadmap: InsertRoadmap): Promise<Roadmap>;
  getRoadmap(id: string): Promise<Roadmap | undefined>;
  getRoadmapsByLearner(learnerId: string): Promise<Roadmap[]>;
  updateRoadmap(id: string, data: Partial<Roadmap>): Promise<Roadmap>;
  
  // Enrollment operations
  createEnrollment(courseId: string, learnerId: string): Promise<Enrollment>;
  getEnrollmentsByLearner(learnerId: string): Promise<Enrollment[]>;
  updateEnrollment(id: string, data: Partial<Enrollment>): Promise<Enrollment>;
  
  // Bookmark operations
  createBookmark(userId: string, courseId: string): Promise<void>;
  deleteBookmark(userId: string, courseId: string): Promise<void>;
  getBookmarksByUser(userId: string): Promise<string[]>;
  
  // Post operations (TXP)
  createPost(post: InsertPost): Promise<Post>;
  getPost(id: string): Promise<Post | undefined>;
  getPosts(filters?: { authorId?: string; viewerId?: string; viewerAudience?: string | null; viewerVerified?: boolean }): Promise<Post[]>;
  updatePost(id: string, data: Partial<Post>): Promise<Post>;
  deletePost(id: string): Promise<void>;
  
  // Like operations
  createLike(userId: string, postId: string): Promise<void>;
  deleteLike(userId: string, postId: string): Promise<void>;
  getLikesByPost(postId: string): Promise<string[]>; // Returns array of userIds who liked
  hasUserLikedPost(userId: string, postId: string): Promise<boolean>;
  
  // Reply operations
  createReply(reply: { postId: string; authorId: string; content: string; parentReplyId?: string | null }): Promise<any>;
  getRepliesByPost(postId: string): Promise<any[]>;
  deleteReply(id: string): Promise<void>;
  
  // Question operations (KXP)
  createQuestion(question: InsertQuestion): Promise<Question>;
  getQuestion(id: string): Promise<Question | undefined>;
  getQuestions(filters?: { stream?: string }): Promise<Question[]>;
  updateQuestion(id: string, data: Partial<Question>): Promise<Question>;
  
  // Answer operations
  createAnswer(answer: InsertAnswer): Promise<Answer>;
  getAnswersByQuestion(questionId: string): Promise<Answer[]>;
  updateAnswer(id: string, data: Partial<Answer>): Promise<Answer>;
  
  // Notification operations
  createNotification(data: { userId: string; type: string; title: string; message?: string; link?: string }): Promise<Notification>;
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  
  // News operations
  getNews(filters?: { category?: string }): Promise<News[]>;
  
  // Search operations
  searchUsers(query: string): Promise<User[]>;
  searchPosts(query: string): Promise<Post[]>;
  searchCommunities(query: string): Promise<Community[]>;
  
  // Analytics for admin
  getStats(): Promise<{
    totalUsers: number;
    totalCourses: number;
    totalEnrollments: number;
    totalCertifications: number;
    usersByRole: { role: string; count: number }[];
  }>;
  
  // User stats for dashboard
  getUserStats(userId: string): Promise<{
    coursesEnrolled: number;
    certifications: number;
    posts: number;
    contributions: number;
  }>;
  
  // Recent activity for dashboard
  getRecentActivity(userId: string, limit?: number): Promise<Array<{
    type: 'enrollment' | 'certification' | 'post' | 'question' | 'answer';
    title: string;
    timestamp: Date;
    link?: string;
  }>>;
  
  // Mentorship package operations
  createMentorshipPackage(packageData: InsertMentorshipPackage): Promise<MentorshipPackage>;
  getMentorshipPackage(id: string): Promise<MentorshipPackage | undefined>;
  getMentorshipPackages(filters?: { mentorId?: string; packageType?: string; isFree?: boolean; stream?: string }): Promise<MentorshipPackage[]>;
  updateMentorshipPackage(id: string, data: Partial<MentorshipPackage>): Promise<MentorshipPackage>;
  deleteMentorshipPackage(id: string): Promise<void>;
  
  // Mentor assignment operations
  createMentorAssignment(assignmentData: InsertMentorAssignment): Promise<MentorAssignment>;
  getMentorAssignment(id: string): Promise<MentorAssignment | undefined>;
  getMentorAssignmentsByLearner(learnerId: string): Promise<MentorAssignment[]>;
  getMentorAssignmentsByMentor(mentorId: string): Promise<MentorAssignment[]>;
  updateMentorAssignment(id: string, data: Partial<MentorAssignment>): Promise<MentorAssignment>;
  
  // TXP 2.0 - Community operations
  createCommunity(data: InsertCommunity): Promise<Community>;
  getCommunity(id: string): Promise<Community | undefined>;
  getCommunityBySlug(slug: string): Promise<Community | undefined>;
  getCommunities(filters?: { type?: string; universityId?: string; creatorId?: string }): Promise<Community[]>;
  updateCommunity(id: string, data: Partial<Community>): Promise<Community>;
  deleteCommunity(id: string): Promise<void>;
  
  // Community membership operations
  joinCommunity(communityId: string, userId: string, role?: string): Promise<CommunityMember>;
  leaveCommunity(communityId: string, userId: string): Promise<void>;
  getCommunityMembers(communityId: string): Promise<CommunityMember[]>;
  getUserCommunities(userId: string): Promise<Community[]>;
  isCommunityMember(communityId: string, userId: string): Promise<boolean>;
  updateMemberRole(communityId: string, userId: string, role: string): Promise<CommunityMember>;
  
  // Post media operations
  addPostMedia(data: InsertPostMedia): Promise<PostMedia>;
  getPostMedia(postId: string): Promise<PostMedia[]>;
  deletePostMedia(id: string): Promise<void>;
  
  // Post bookmark operations
  bookmarkPost(userId: string, postId: string): Promise<void>;
  unbookmarkPost(userId: string, postId: string): Promise<void>;
  getUserBookmarkedPosts(userId: string): Promise<Post[]>;
  hasUserBookmarkedPost(userId: string, postId: string): Promise<boolean>;
  
  // Repost operations
  createRepost(userId: string, postId: string, quote?: string): Promise<void>;
  deleteRepost(userId: string, postId: string): Promise<void>;
  hasUserReposted(userId: string, postId: string): Promise<boolean>;
  
  // COE (Center of Excellence) operations
  getCOEs(): Promise<CenterOfExcellence[]>;
  getCOE(id: string): Promise<CenterOfExcellence | undefined>;
  getCOEByStream(stream: string): Promise<CenterOfExcellence | undefined>;
  getCOECourses(coeId: string): Promise<Course[]>;
  
  // Course approval operations
  getPendingCourses(): Promise<Course[]>;
  approveCourse(courseId: string, approvedBy: string): Promise<Course>;
  rejectCourse(courseId: string, rejectionReason: string): Promise<Course>;
  
  // EXP Academy - Job operations
  getJobs(status?: string): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  createJob(data: any): Promise<Job>;
  updateJobStatus(id: string, status: string): Promise<Job>;
  incrementJobViews(id: string): Promise<void>;
  getSavedJobs(userId: string): Promise<SavedJob[]>;
  saveJob(userId: string, jobId: string): Promise<SavedJob>;
  unsaveJob(userId: string, jobId: string): Promise<void>;
  getMyApplications(userId: string): Promise<JobApplication[]>;
  applyToJob(data: any): Promise<JobApplication>;
  
  // Portfolio operations
  getUserSkills(userId: string): Promise<LearnerSkill[]>;
  addUserSkill(data: any): Promise<LearnerSkill>;
  getUserProjects(userId: string): Promise<PortfolioProject[]>;
  addUserProject(data: any): Promise<PortfolioProject>;
  updateUserProject(id: string, userId: string, data: Partial<PortfolioProject>): Promise<PortfolioProject>;
  deleteUserProject(id: string, userId: string): Promise<void>;
  getUserCOEExperiences(userId: string): Promise<COEExperience[]>;
  getPublicPortfolio(userId: string): Promise<any>;

  // External certifications (Task #12)
  getExternalCertifications(userId: string): Promise<ExternalCertification[]>;
  addExternalCertification(userId: string, data: InsertExternalCertification): Promise<ExternalCertification>;
  updateExternalCertification(id: string, userId: string, data: Partial<InsertExternalCertification>): Promise<ExternalCertification>;
  deleteExternalCertification(id: string, userId: string): Promise<void>;

  // User education credentials
  getUserEducation(userId: string): Promise<UserEducation[]>;
  addUserEducation(userId: string, data: InsertUserEducation): Promise<UserEducation>;
  updateUserEducation(id: string, userId: string, data: Partial<InsertUserEducation>): Promise<UserEducation>;
  deleteUserEducation(id: string, userId: string): Promise<void>;

  // Talent discovery (Task #12)
  getTalentProfiles(filters?: {
    candidateType?: string;
    skills?: string[];
    location?: string;
    availability?: string;
  }): Promise<User[]>;
  sendTalentConnectionRequest(employerId: string, learnerId: string, message?: string): Promise<TalentConnectionRequest>;
  getTalentConnectionStatus(employerId: string, learnerId: string): Promise<TalentConnectionRequest | undefined>;
  
  // Subscription operations
  getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
  getSubscriptionPlan(id: string): Promise<SubscriptionPlan | undefined>;
  getUserSubscription(userId: string): Promise<UserSubscription | undefined>;
  createUserSubscription(data: any): Promise<UserSubscription>;
  updateUserSubscription(id: string, data: Partial<UserSubscription>): Promise<UserSubscription>;
  cancelUserSubscription(id: string): Promise<void>;
  checkSubscriptionFeature(userId: string, feature: string): Promise<boolean>;
  
  // Partner profile operations
  getPartnerProfile(userId: string): Promise<PartnerProfile | undefined>;
  createPartnerProfile(data: any): Promise<PartnerProfile>;
  updatePartnerProfile(id: string, data: Partial<PartnerProfile>): Promise<PartnerProfile>;
  getPartnerProfiles(filters?: { type?: string; verificationStatus?: string }): Promise<PartnerProfile[]>;
  
  // Industry partner course operations
  getIndustryPartnerCourses(partnerId: string): Promise<IndustryPartnerCourse[]>;
  createIndustryPartnerCourse(data: any): Promise<IndustryPartnerCourse>;
  updateIndustryPartnerCourse(id: string, data: Partial<IndustryPartnerCourse>): Promise<IndustryPartnerCourse>;
  getIndustryPartnerCourse(id: string): Promise<IndustryPartnerCourse | undefined>;
  getPendingIndustryPartnerCourses(): Promise<IndustryPartnerCourse[]>;
  
  // COE Hub operations
  getCoeHubs(filters?: { location?: string; isActive?: boolean }): Promise<CoeHub[]>;
  getCoeHub(id: string): Promise<CoeHub | undefined>;
  createCoeHub(data: any): Promise<CoeHub>;
  
  // COE Hub application operations
  getCoeHubApplications(hubId?: string, applicantId?: string): Promise<CoeHubApplication[]>;
  createCoeHubApplication(data: any): Promise<CoeHubApplication>;
  updateCoeHubApplication(id: string, data: Partial<CoeHubApplication>): Promise<CoeHubApplication>;
  getCoeHubMemberships(hubId?: string, partnerId?: string): Promise<CoeHubMembership[]>;
  createCoeHubMembership(data: any): Promise<CoeHubMembership>;
  
  // Micro-degree operations
  getMicroDegreePrograms(filters?: { institutionId?: string; approvalStatus?: string }): Promise<MicroDegreeProgram[]>;
  getMicroDegreeProgram(id: string): Promise<MicroDegreeProgram | undefined>;
  createMicroDegreeProgram(data: any): Promise<MicroDegreeProgram>;
  updateMicroDegreeProgram(id: string, data: Partial<MicroDegreeProgram>): Promise<MicroDegreeProgram>;
  getMicroDegreeEnrollments(programId?: string, studentId?: string): Promise<MicroDegreeEnrollment[]>;
  createMicroDegreeEnrollment(data: any): Promise<MicroDegreeEnrollment>;

  // Thread Exchange operations (TXP SEMPI)
  getThreads(filters?: { search?: string; tag?: string }): Promise<Thread[]>;
  getThread(id: string): Promise<Thread | undefined>;
  createThread(data: InsertThread): Promise<Thread>;
  getThreadReplies(threadId: string): Promise<ThreadReply[]>;
  createThreadReply(data: InsertThreadReply): Promise<ThreadReply>;
  getSempiForPost(postId: string): Promise<SempiData>;
  getSempiForThread(threadId: string): Promise<SempiData>;

  // KXP Webinar management
  createKxpWebinar(hostId: string, data: any): Promise<KxpWebinar>;
  updateKxpWebinarStatus(id: string, status: string): Promise<KxpWebinar>;
  addKxpWebinarRecording(id: string, recordingUrl: string): Promise<KxpWebinar>;
  getKxpWebinarById(id: string): Promise<(KxpWebinar & { host?: User }) | undefined>;

  // LXP Shorts
  getLxpShorts(filters?: { skill?: string; accessType?: string; creatorId?: string; search?: string }): Promise<(LxpShort & { creator?: User })[]>;
  getLxpShortById(id: string): Promise<(LxpShort & { creator?: User; practicalWebinar?: KxpWebinar }) | undefined>;
  createLxpShort(creatorId: string, data: any): Promise<LxpShort>;
  registerForLxpShortPractical(userId: string, shortId: string): Promise<any>;

  // Admin operations (Task #19)
  getAllUsers(): Promise<User[]>;
  setUserSubscriptionPlan(userId: string, planId: string): Promise<void>;

  // Role permissions operations (Task #19)
  getRolePermissions(): Promise<RolePermission[]>;
  checkRoleFeature(role: string, feature: string): Promise<boolean>;
  upsertRolePermission(role: string, feature: string, enabled: boolean): Promise<RolePermission>;
  seedRolePermissionsIfEmpty(): Promise<void>;

  // Admin audit log operations (Task #25)
  createAuditLog(entry: { adminId: string; adminEmail?: string; action: string; targetUserId?: string; details: object }): Promise<void>;
  getAuditLogs(limit?: number, offset?: number): Promise<AdminAuditLog[]>;
  setUserSubscriptionPlanWithAudit(userId: string, planId: string, oldPlanId: string | null, adminId: string, adminEmail?: string): Promise<void>;
  upsertRolePermissionWithAudit(role: string, feature: string, enabled: boolean, oldEnabled: boolean, adminId: string, adminEmail?: string): Promise<RolePermission>;

  // Platform config operations
  getPlatformConfig(key: string): Promise<string | null>;
  setPlatformConfig(key: string, value: string, adminId: string, adminEmail?: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Course operations
  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async getCourses(filters?: { stream?: string; taskTier?: string; creatorId?: string }): Promise<Course[]> {
    const conditions = [];
    if (filters?.stream) {
      conditions.push(eq(courses.stream, filters.stream));
    }
    if (filters?.taskTier) {
      conditions.push(eq(courses.taskTier, filters.taskTier as any));
    }
    if (filters?.creatorId) {
      conditions.push(eq(courses.creatorId, filters.creatorId));
    }
    
    const query = conditions.length > 0 
      ? db.select().from(courses).where(and(...conditions))
      : db.select().from(courses);
    
    return await query.orderBy(desc(courses.createdAt));
  }

  async updateCourse(id: string, data: Partial<Course>): Promise<Course> {
    const [course] = await db
      .update(courses)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return course;
  }

  async deleteCourse(id: string): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }

  // Mission operations
  async createMission(mission: InsertMission): Promise<Mission> {
    const [newMission] = await db.insert(missions).values(mission).returning();
    return newMission;
  }

  async getMission(id: string): Promise<Mission | undefined> {
    const [mission] = await db.select().from(missions).where(eq(missions.id, id));
    return mission;
  }

  async getMissionsByCourse(courseId: string): Promise<Mission[]> {
    return await db.select().from(missions).where(eq(missions.courseId, courseId)).orderBy(missions.order);
  }

  async updateMission(id: string, data: Partial<Mission>): Promise<Mission> {
    const [mission] = await db
      .update(missions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(missions.id, id))
      .returning();
    return mission;
  }

  // Submission operations
  async createSubmission(submission: InsertSubmission): Promise<Submission> {
    const [newSubmission] = await db.insert(submissions).values(submission).returning();
    return newSubmission;
  }

  async getSubmission(id: string): Promise<Submission | undefined> {
    const [submission] = await db.select().from(submissions).where(eq(submissions.id, id));
    return submission;
  }

  async getSubmissionsByLearner(learnerId: string): Promise<Submission[]> {
    return await db.select().from(submissions).where(eq(submissions.learnerId, learnerId)).orderBy(desc(submissions.createdAt));
  }

  async getSubmissionsByMission(missionId: string): Promise<Submission[]> {
    return await db.select().from(submissions).where(eq(submissions.missionId, missionId)).orderBy(desc(submissions.createdAt));
  }

  async updateSubmission(id: string, data: Partial<Submission>): Promise<Submission> {
    const [submission] = await db
      .update(submissions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(submissions.id, id))
      .returning();
    return submission;
  }

  // Certification operations
  async createCertification(data: { courseId: string; learnerId: string; tier: string; certificateUrl?: string }): Promise<Certification> {
    const [cert] = await db.insert(certifications).values(data as any).returning();
    return cert;
  }

  async getCertificationsByLearner(learnerId: string): Promise<Certification[]> {
    return await db.select().from(certifications).where(eq(certifications.learnerId, learnerId)).orderBy(desc(certifications.issuedAt));
  }

  async getCertificationByTokenId(tokenId: string): Promise<Certification | undefined> {
    const [certification] = await db.select().from(certifications).where(eq(certifications.tokenId, tokenId));
    return certification;
  }

  // Roadmap operations
  async createRoadmap(roadmap: InsertRoadmap): Promise<Roadmap> {
    const [newRoadmap] = await db.insert(roadmaps).values(roadmap).returning();
    return newRoadmap;
  }

  async getRoadmap(id: string): Promise<Roadmap | undefined> {
    const [roadmap] = await db.select().from(roadmaps).where(eq(roadmaps.id, id));
    return roadmap;
  }

  async getRoadmapsByLearner(learnerId: string): Promise<Roadmap[]> {
    return await db.select().from(roadmaps).where(eq(roadmaps.learnerId, learnerId)).orderBy(desc(roadmaps.createdAt));
  }

  async updateRoadmap(id: string, data: Partial<Roadmap>): Promise<Roadmap> {
    const [roadmap] = await db
      .update(roadmaps)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(roadmaps.id, id))
      .returning();
    return roadmap;
  }

  // Enrollment operations
  async createEnrollment(courseId: string, learnerId: string): Promise<Enrollment> {
    const [enrollment] = await db.insert(enrollments).values({ courseId, learnerId }).returning();
    return enrollment;
  }

  async getEnrollmentsByLearner(learnerId: string): Promise<Enrollment[]> {
    return await db.select().from(enrollments).where(eq(enrollments.learnerId, learnerId)).orderBy(desc(enrollments.enrolledAt));
  }

  async updateEnrollment(id: string, data: Partial<Enrollment>): Promise<Enrollment> {
    const [enrollment] = await db.update(enrollments).set(data).where(eq(enrollments.id, id)).returning();
    return enrollment;
  }

  // Bookmark operations
  async createBookmark(userId: string, courseId: string): Promise<void> {
    await db.insert(bookmarks).values({ userId, courseId });
  }

  async deleteBookmark(userId: string, courseId: string): Promise<void> {
    await db.delete(bookmarks).where(and(eq(bookmarks.userId, userId), eq(bookmarks.courseId, courseId)));
  }

  async getBookmarksByUser(userId: string): Promise<string[]> {
    const results = await db.select({ courseId: bookmarks.courseId }).from(bookmarks).where(eq(bookmarks.userId, userId));
    return results.map(r => r.courseId);
  }

  // Post operations (TXP)
  async createPost(post: InsertPost): Promise<Post> {
    const [newPost] = await db.insert(posts).values(post).returning();
    return newPost;
  }

  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async getPosts(filters?: { authorId?: string; viewerId?: string; viewerAudience?: string | null; viewerVerified?: boolean }): Promise<any[]> {
    const query = db
      .select({
        id: posts.id,
        authorId: posts.authorId,
        content: posts.content,
        hashtags: posts.hashtags,
        isWebinarAnnouncement: posts.isWebinarAnnouncement,
        webinarLink: posts.webinarLink,
        relatedCourseId: posts.relatedCourseId,
        relatedRoadmapId: posts.relatedRoadmapId,
        likesCount: posts.likesCount,
        repliesCount: posts.repliesCount,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        visibility: posts.visibility,
        targetAudience: posts.targetAudience,
        verifiedOnly: posts.verifiedOnly,
        communityId: posts.communityId,
        isEducatorAnnouncement: posts.isEducatorAnnouncement,
        moderationStatus: posts.moderationStatus,
        moderationFlags: posts.moderationFlags,
        moderationScore: posts.moderationScore,
        author: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
          role: users.role,
          institution: users.institution,
          company: users.company,
          headline: users.headline,
          learnerType: users.learnerType,
          educatorType: users.educatorType,
          industryProfType: users.industryProfType,
          academicInstitutionType: users.academicInstitutionType,
          industryPartnerType: users.industryPartnerType,
        },
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id));

    const conditions: any[] = [];

    if (filters?.authorId) {
      conditions.push(eq(posts.authorId, filters.authorId));
    }

    // Always enforce audience filtering — even for unauthenticated viewers
    {
      const va = filters?.viewerAudience ?? null;
      const verifiedOk = filters?.viewerVerified ?? false;

      if (va) {
        // Authenticated viewer with a known SEMPI role:
        // Show posts where targetAudience is "everyone" OR matches the viewer's audience label
        // And, if verifiedOnly=true, only show to verified viewers
        conditions.push(
          and(
            or(
              eq(posts.targetAudience, "everyone"),
              eq(posts.targetAudience, va as any)
            ),
            verifiedOk
              ? undefined
              : or(eq(posts.verifiedOnly, false), isNull(posts.verifiedOnly))
          )
        );
      } else {
        // Unauthenticated or unknown role: only "everyone" non-verifiedOnly posts
        conditions.push(
          and(
            eq(posts.targetAudience, "everyone"),
            or(eq(posts.verifiedOnly, false), isNull(posts.verifiedOnly))
          )
        );
      }
    }

    const filtered = conditions.length
      ? query.where(and(...conditions.filter(Boolean)))
      : query;

    return await filtered.orderBy(desc(posts.createdAt));
  }

  async updatePost(id: string, data: Partial<Post>): Promise<Post> {
    const [post] = await db.update(posts).set({ ...data, updatedAt: new Date() }).where(eq(posts.id, id)).returning();
    return post;
  }

  async deletePost(id: string): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  // Like operations
  async createLike(userId: string, postId: string): Promise<void> {
    // Check if like already exists
    const [existing] = await db.select().from(likes).where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    if (!existing) {
      await db.insert(likes).values({ userId, postId });
      // Increment likesCount on the post only if new like was created
      await db.update(posts).set({ likesCount: sql`${posts.likesCount} + 1` }).where(eq(posts.id, postId));
    }
  }

  async deleteLike(userId: string, postId: string): Promise<void> {
    const result = await db.delete(likes).where(and(eq(likes.userId, userId), eq(likes.postId, postId))).returning();
    // Decrement likesCount only if a like was actually deleted
    if (result.length > 0) {
      await db.update(posts).set({ likesCount: sql`GREATEST(${posts.likesCount} - 1, 0)` }).where(eq(posts.id, postId));
    }
  }

  async getLikesByPost(postId: string): Promise<string[]> {
    const results = await db.select({ userId: likes.userId }).from(likes).where(eq(likes.postId, postId));
    return results.map(r => r.userId);
  }

  async hasUserLikedPost(userId: string, postId: string): Promise<boolean> {
    const [result] = await db.select().from(likes).where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    return !!result;
  }

  // Reply operations
  async createReply(reply: { postId: string; authorId: string; content: string; parentReplyId?: string | null }): Promise<any> {
    const [newReply] = await db.insert(replies).values(reply).returning();
    // Increment repliesCount on the post
    await db.update(posts).set({ repliesCount: sql`${posts.repliesCount} + 1` }).where(eq(posts.id, reply.postId));
    return newReply;
  }

  async getRepliesByPost(postId: string): Promise<any[]> {
    return await db
      .select({
        id: replies.id,
        postId: replies.postId,
        authorId: replies.authorId,
        content: replies.content,
        parentReplyId: replies.parentReplyId,
        createdAt: replies.createdAt,
        author: {
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(replies)
      .leftJoin(users, eq(replies.authorId, users.id))
      .where(eq(replies.postId, postId))
      .orderBy(replies.createdAt);
  }

  async deleteReply(id: string): Promise<void> {
    // Get the reply first to get the postId
    const [reply] = await db.select().from(replies).where(eq(replies.id, id));
    if (reply) {
      await db.delete(replies).where(eq(replies.id, id));
      // Decrement repliesCount on the post
      await db.update(posts).set({ repliesCount: sql`GREATEST(${posts.repliesCount} - 1, 0)` }).where(eq(posts.id, reply.postId));
    }
  }

  // Follow operations
  async createFollow(followerId: string, followingId: string): Promise<void> {
    // Check if follow already exists
    const [existing] = await db.select().from(follows).where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    if (!existing) {
      await db.insert(follows).values({ followerId, followingId });
    }
  }

  async deleteFollow(followerId: string, followingId: string): Promise<void> {
    await db.delete(follows).where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const [result] = await db.select().from(follows).where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
    return !!result;
  }

  async getFollowers(userId: string): Promise<any[]> {
    return await db
      .select({
        id: follows.id,
        followerId: follows.followerId,
        createdAt: follows.createdAt,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(follows)
      .leftJoin(users, eq(follows.followerId, users.id))
      .where(eq(follows.followingId, userId))
      .orderBy(desc(follows.createdAt));
  }

  async getFollowing(userId: string): Promise<any[]> {
    return await db
      .select({
        id: follows.id,
        followingId: follows.followingId,
        createdAt: follows.createdAt,
        user: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(follows)
      .leftJoin(users, eq(follows.followingId, users.id))
      .where(eq(follows.followerId, userId))
      .orderBy(desc(follows.createdAt));
  }

  // Question operations (KXP)
  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }

  async getQuestion(id: string): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async getQuestions(filters?: { stream?: string }): Promise<Question[]> {
    if (filters?.stream) {
      return await db.select().from(questions).where(eq(questions.stream, filters.stream)).orderBy(desc(questions.createdAt));
    }
    return await db.select().from(questions).orderBy(desc(questions.createdAt));
  }

  async updateQuestion(id: string, data: Partial<Question>): Promise<Question> {
    const [question] = await db.update(questions).set({ ...data, updatedAt: new Date() }).where(eq(questions.id, id)).returning();
    return question;
  }

  // Answer operations
  async createAnswer(answer: InsertAnswer): Promise<Answer> {
    const [newAnswer] = await db.insert(answers).values(answer).returning();
    return newAnswer;
  }

  async getAnswersByQuestion(questionId: string): Promise<Answer[]> {
    return await db.select().from(answers).where(eq(answers.questionId, questionId)).orderBy(desc(answers.upvotes));
  }

  async updateAnswer(id: string, data: Partial<Answer>): Promise<Answer> {
    const [answer] = await db.update(answers).set({ ...data, updatedAt: new Date() }).where(eq(answers.id, id)).returning();
    return answer;
  }

  // Notification operations
  async createNotification(data: { userId: string; type: string; title: string; message?: string; link?: string }): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(data).returning();
    return notification;
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(50);
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)::int` }).from(notifications).where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return result[0]?.count || 0;
  }

  // News operations
  async getNews(filters?: { category?: string }): Promise<News[]> {
    if (filters?.category) {
      return await db.select().from(news).where(eq(news.category, filters.category)).orderBy(desc(news.createdAt)).limit(20);
    }
    return await db.select().from(news).orderBy(desc(news.createdAt)).limit(20);
  }

  // Search operations
  async searchUsers(query: string): Promise<User[]> {
    const searchTerm = `%${query.toLowerCase()}%`;
    return await db.select().from(users).where(
      or(
        like(sql`lower(${users.firstName})`, searchTerm),
        like(sql`lower(${users.lastName})`, searchTerm),
        like(sql`lower(${users.email})`, searchTerm),
        like(sql`lower(${users.institution})`, searchTerm)
      )
    ).limit(20);
  }

  async searchPosts(query: string): Promise<Post[]> {
    const searchTerm = `%${query.toLowerCase()}%`;
    return await db.select().from(posts).where(
      or(
        like(sql`lower(${posts.content})`, searchTerm),
        like(sql`lower(COALESCE(${posts.hashtags}, ''))`, searchTerm)
      )
    ).orderBy(desc(posts.createdAt)).limit(30);
  }

  async searchCommunities(query: string): Promise<Community[]> {
    const searchTerm = `%${query.toLowerCase()}%`;
    return await db.select().from(communities).where(
      or(
        like(sql`lower(${communities.name})`, searchTerm),
        like(sql`lower(${communities.description})`, searchTerm),
        like(sql`lower(${communities.slug})`, searchTerm)
      )
    ).orderBy(desc(communities.membersCount)).limit(20);
  }

  // Analytics for admin
  async getStats(): Promise<{
    totalUsers: number;
    totalCourses: number;
    totalEnrollments: number;
    totalCertifications: number;
    usersByRole: { role: string; count: number }[];
  }> {
    const [totalUsersResult] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [totalCoursesResult] = await db.select({ count: sql<number>`count(*)` }).from(courses);
    const [totalEnrollmentsResult] = await db.select({ count: sql<number>`count(*)` }).from(enrollments);
    const [totalCertificationsResult] = await db.select({ count: sql<number>`count(*)` }).from(certifications);
    
    const usersByRole = await db.select({
      role: users.role,
      count: sql<number>`count(*)`
    }).from(users).groupBy(users.role);

    return {
      totalUsers: Number(totalUsersResult.count),
      totalCourses: Number(totalCoursesResult.count),
      totalEnrollments: Number(totalEnrollmentsResult.count),
      totalCertifications: Number(totalCertificationsResult.count),
      usersByRole: usersByRole.map(r => ({ role: r.role || 'unknown', count: Number(r.count) })),
    };
  }

  // User stats for dashboard
  async getUserStats(userId: string): Promise<{
    coursesEnrolled: number;
    certifications: number;
    posts: number;
    contributions: number;
  }> {
    const [enrollmentsResult] = await db.select({ count: sql<number>`count(*)` }).from(enrollments).where(eq(enrollments.learnerId, userId));
    const [certificationsResult] = await db.select({ count: sql<number>`count(*)` }).from(certifications).where(eq(certifications.learnerId, userId));
    const [postsResult] = await db.select({ count: sql<number>`count(*)` }).from(posts).where(eq(posts.authorId, userId));
    const [answersResult] = await db.select({ count: sql<number>`count(*)` }).from(answers).where(eq(answers.authorId, userId));
    const [repliesResult] = await db.select({ count: sql<number>`count(*)` }).from(replies).where(eq(replies.authorId, userId));
    
    return {
      coursesEnrolled: Number(enrollmentsResult.count),
      certifications: Number(certificationsResult.count),
      posts: Number(postsResult.count),
      contributions: Number(answersResult.count) + Number(repliesResult.count),
    };
  }

  // Recent activity for dashboard
  async getRecentActivity(userId: string, limit: number = 10): Promise<Array<{
    type: 'enrollment' | 'certification' | 'post' | 'question' | 'answer';
    title: string;
    timestamp: Date;
    link?: string;
  }>> {
    const activity: Array<{
      type: 'enrollment' | 'certification' | 'post' | 'question' | 'answer';
      title: string;
      timestamp: Date;
      link?: string;
    }> = [];

    // Get recent enrollments
    const recentEnrollments = await db
      .select({
        id: enrollments.id,
        courseId: enrollments.courseId,
        enrolledAt: enrollments.enrolledAt,
        courseTitle: courses.title,
      })
      .from(enrollments)
      .leftJoin(courses, eq(enrollments.courseId, courses.id))
      .where(eq(enrollments.learnerId, userId))
      .orderBy(desc(enrollments.enrolledAt))
      .limit(5);

    recentEnrollments.forEach(e => {
      if (e.enrolledAt) {
        activity.push({
          type: 'enrollment',
          title: `Enrolled in ${e.courseTitle || 'Unknown Course'}`,
          timestamp: e.enrolledAt,
          link: `/lxp/courses`,
        });
      }
    });

    // Get recent certifications
    const recentCertifications = await db
      .select({
        id: certifications.id,
        issuedAt: certifications.issuedAt,
        tier: certifications.tier,
        courseTitle: courses.title,
      })
      .from(certifications)
      .leftJoin(courses, eq(certifications.courseId, courses.id))
      .where(eq(certifications.learnerId, userId))
      .orderBy(desc(certifications.issuedAt))
      .limit(5);

    recentCertifications.forEach(c => {
      if (c.issuedAt) {
        activity.push({
          type: 'certification',
          title: `Earned ${c.tier} certification in ${c.courseTitle || 'Unknown Course'}`,
          timestamp: c.issuedAt,
          link: `/exp/portfolio`,
        });
      }
    });

    // Get recent posts
    const recentPosts = await db
      .select()
      .from(posts)
      .where(eq(posts.authorId, userId))
      .orderBy(desc(posts.createdAt))
      .limit(5);

    recentPosts.forEach(p => {
      if (p.createdAt) {
        const content = p.content.substring(0, 50) + (p.content.length > 50 ? '...' : '');
        activity.push({
          type: 'post',
          title: `Posted: ${content}`,
          timestamp: p.createdAt,
          link: `/txp`,
        });
      }
    });

    // Get recent questions
    const recentQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.authorId, userId))
      .orderBy(desc(questions.createdAt))
      .limit(5);

    recentQuestions.forEach(q => {
      if (q.createdAt) {
        activity.push({
          type: 'question',
          title: `Asked: ${q.title}`,
          timestamp: q.createdAt,
          link: `/kxp/questions`,
        });
      }
    });

    // Get recent answers
    const recentAnswers = await db
      .select({
        id: answers.id,
        createdAt: answers.createdAt,
        content: answers.content,
        questionId: answers.questionId,
        questionTitle: questions.title,
      })
      .from(answers)
      .leftJoin(questions, eq(answers.questionId, questions.id))
      .where(eq(answers.authorId, userId))
      .orderBy(desc(answers.createdAt))
      .limit(5);

    recentAnswers.forEach(a => {
      if (a.createdAt) {
        activity.push({
          type: 'answer',
          title: `Answered: ${a.questionTitle || 'Unknown Question'}`,
          timestamp: a.createdAt,
          link: `/kxp/questions`,
        });
      }
    });

    // Sort all activity by timestamp and return limited results
    return activity
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }
  
  // Mentorship package operations
  async createMentorshipPackage(packageData: InsertMentorshipPackage): Promise<MentorshipPackage> {
    const featuresStr = packageData.features ? JSON.stringify(packageData.features) : null;
    const expertiseStr = packageData.expertise ? JSON.stringify(packageData.expertise) : null;
    const streamsStr = packageData.streams ? JSON.stringify(packageData.streams) : null;
    
    const [pkg] = await db.insert(mentorshipPackages).values({
      ...packageData,
      features: featuresStr,
      expertise: expertiseStr,
      streams: streamsStr,
    }).returning();
    return pkg;
  }
  
  async getMentorshipPackage(id: string): Promise<MentorshipPackage | undefined> {
    const [pkg] = await db.select().from(mentorshipPackages).where(eq(mentorshipPackages.id, id));
    return pkg;
  }
  
  async getMentorshipPackages(filters?: { mentorId?: string; packageType?: string; isFree?: boolean; stream?: string }): Promise<MentorshipPackage[]> {
    let query = db.select().from(mentorshipPackages);
    
    const conditions = [];
    if (filters?.mentorId) {
      conditions.push(eq(mentorshipPackages.mentorId, filters.mentorId));
    }
    if (filters?.packageType) {
      conditions.push(eq(mentorshipPackages.packageType, filters.packageType as any));
    }
    if (filters?.isFree !== undefined) {
      conditions.push(eq(mentorshipPackages.isFree, filters.isFree));
    }
    if (filters?.stream) {
      conditions.push(like(mentorshipPackages.streams, `%${filters.stream}%`));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    return await query;
  }
  
  async updateMentorshipPackage(id: string, data: Partial<MentorshipPackage>): Promise<MentorshipPackage> {
    const [pkg] = await db
      .update(mentorshipPackages)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(mentorshipPackages.id, id))
      .returning();
    return pkg;
  }
  
  async deleteMentorshipPackage(id: string): Promise<void> {
    await db.delete(mentorshipPackages).where(eq(mentorshipPackages.id, id));
  }
  
  // Mentor assignment operations
  async createMentorAssignment(assignmentData: InsertMentorAssignment): Promise<MentorAssignment> {
    const [assignment] = await db.insert(mentorAssignments).values(assignmentData).returning();
    return assignment;
  }
  
  async getMentorAssignment(id: string): Promise<MentorAssignment | undefined> {
    const [assignment] = await db.select().from(mentorAssignments).where(eq(mentorAssignments.id, id));
    return assignment;
  }
  
  async getMentorAssignmentsByLearner(learnerId: string): Promise<MentorAssignment[]> {
    return await db.select().from(mentorAssignments).where(eq(mentorAssignments.learnerId, learnerId));
  }
  
  async getMentorAssignmentsByMentor(mentorId: string): Promise<MentorAssignment[]> {
    return await db.select().from(mentorAssignments).where(eq(mentorAssignments.mentorId, mentorId));
  }
  
  async updateMentorAssignment(id: string, data: Partial<MentorAssignment>): Promise<MentorAssignment> {
    const [assignment] = await db
      .update(mentorAssignments)
      .set(data)
      .where(eq(mentorAssignments.id, id))
      .returning();
    return assignment;
  }
  
  // TXP 2.0 - Community operations
  async createCommunity(data: InsertCommunity): Promise<Community> {
    const [community] = await db.insert(communities).values(data as any).returning();
    return community;
  }
  
  async getCommunity(id: string): Promise<Community | undefined> {
    const [community] = await db.select().from(communities).where(eq(communities.id, id));
    return community;
  }
  
  async getCommunityBySlug(slug: string): Promise<Community | undefined> {
    const [community] = await db.select().from(communities).where(eq(communities.slug, slug));
    return community;
  }
  
  async getCommunities(filters?: { type?: string; universityId?: string; creatorId?: string }): Promise<Community[]> {
    let query = db.select().from(communities).orderBy(desc(communities.createdAt)) as any;
    
    const conditions = [];
    if (filters?.type) {
      conditions.push(eq(communities.type, filters.type as any));
    }
    if (filters?.universityId) {
      conditions.push(eq(communities.universityId, filters.universityId));
    }
    if (filters?.creatorId) {
      conditions.push(eq(communities.creatorId, filters.creatorId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query;
  }
  
  async updateCommunity(id: string, data: Partial<Community>): Promise<Community> {
    const [community] = await db
      .update(communities)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(communities.id, id))
      .returning();
    return community;
  }
  
  async deleteCommunity(id: string): Promise<void> {
    await db.delete(communities).where(eq(communities.id, id));
  }
  
  // Community membership operations
  async joinCommunity(communityId: string, userId: string, role: string = 'member'): Promise<CommunityMember> {
    const [member] = await db.insert(communityMembers).values({
      communityId,
      userId,
      role: role as any,
    }).returning();
    
    // Update member count
    await db.update(communities)
      .set({ membersCount: sql`${communities.membersCount} + 1` })
      .where(eq(communities.id, communityId));
    
    return member;
  }
  
  async leaveCommunity(communityId: string, userId: string): Promise<void> {
    await db.delete(communityMembers)
      .where(and(
        eq(communityMembers.communityId, communityId),
        eq(communityMembers.userId, userId)
      ));
    
    // Update member count
    await db.update(communities)
      .set({ membersCount: sql`GREATEST(${communities.membersCount} - 1, 0)` })
      .where(eq(communities.id, communityId));
  }
  
  async getCommunityMembers(communityId: string): Promise<CommunityMember[]> {
    return await db.select()
      .from(communityMembers)
      .where(eq(communityMembers.communityId, communityId))
      .orderBy(desc(communityMembers.joinedAt));
  }
  
  async getUserCommunities(userId: string): Promise<Community[]> {
    const memberships = await db.select({ communityId: communityMembers.communityId })
      .from(communityMembers)
      .where(eq(communityMembers.userId, userId));
    
    if (memberships.length === 0) return [];
    
    const communityIds = memberships.map(m => m.communityId);
    return await db.select()
      .from(communities)
      .where(sql`${communities.id} IN (${sql.join(communityIds.map(id => sql`${id}`), sql`, `)})`);
  }
  
  async isCommunityMember(communityId: string, userId: string): Promise<boolean> {
    const [member] = await db.select()
      .from(communityMembers)
      .where(and(
        eq(communityMembers.communityId, communityId),
        eq(communityMembers.userId, userId)
      ));
    return !!member;
  }
  
  async updateMemberRole(communityId: string, userId: string, role: string): Promise<CommunityMember> {
    const [member] = await db.update(communityMembers)
      .set({ role: role as any })
      .where(and(
        eq(communityMembers.communityId, communityId),
        eq(communityMembers.userId, userId)
      ))
      .returning();
    return member;
  }
  
  // Post media operations
  async addPostMedia(data: InsertPostMedia): Promise<PostMedia> {
    const [media] = await db.insert(postMedia).values(data as any).returning();
    return media;
  }
  
  async getPostMedia(postId: string): Promise<PostMedia[]> {
    return await db.select()
      .from(postMedia)
      .where(eq(postMedia.postId, postId))
      .orderBy(postMedia.order);
  }
  
  async deletePostMedia(id: string): Promise<void> {
    await db.delete(postMedia).where(eq(postMedia.id, id));
  }
  
  // Post bookmark operations
  async bookmarkPost(userId: string, postId: string): Promise<void> {
    await db.insert(postBookmarks).values({ userId, postId });
  }
  
  async unbookmarkPost(userId: string, postId: string): Promise<void> {
    await db.delete(postBookmarks)
      .where(and(
        eq(postBookmarks.userId, userId),
        eq(postBookmarks.postId, postId)
      ));
  }
  
  async getUserBookmarkedPosts(userId: string): Promise<Post[]> {
    const bookmarkedPosts = await db.select({ postId: postBookmarks.postId })
      .from(postBookmarks)
      .where(eq(postBookmarks.userId, userId));
    
    if (bookmarkedPosts.length === 0) return [];
    
    const postIds = bookmarkedPosts.map(b => b.postId);
    return await db.select()
      .from(posts)
      .where(sql`${posts.id} IN (${sql.join(postIds.map(id => sql`${id}`), sql`, `)})`);
  }
  
  async hasUserBookmarkedPost(userId: string, postId: string): Promise<boolean> {
    const [bookmark] = await db.select()
      .from(postBookmarks)
      .where(and(
        eq(postBookmarks.userId, userId),
        eq(postBookmarks.postId, postId)
      ));
    return !!bookmark;
  }
  
  // Repost operations
  async createRepost(userId: string, postId: string, quote?: string): Promise<void> {
    await db.insert(reposts).values({
      userId,
      postId,
      quote,
    });
    
    // Update repost count on original post
    await db.update(posts)
      .set({ repostsCount: sql`${posts.repostsCount} + 1` })
      .where(eq(posts.id, postId));
  }
  
  async deleteRepost(userId: string, postId: string): Promise<void> {
    await db.delete(reposts)
      .where(and(
        eq(reposts.userId, userId),
        eq(reposts.postId, postId)
      ));
    
    // Update repost count
    await db.update(posts)
      .set({ repostsCount: sql`GREATEST(${posts.repostsCount} - 1, 0)` })
      .where(eq(posts.id, postId));
  }
  
  async hasUserReposted(userId: string, postId: string): Promise<boolean> {
    const [repost] = await db.select()
      .from(reposts)
      .where(and(
        eq(reposts.userId, userId),
        eq(reposts.postId, postId)
      ));
    return !!repost;
  }
  
  // COE (Center of Excellence) operations
  async getCOEs(): Promise<CenterOfExcellence[]> {
    return await db.select().from(centersOfExcellence).where(eq(centersOfExcellence.isActive, true));
  }
  
  async getCOE(id: string): Promise<CenterOfExcellence | undefined> {
    const [coe] = await db.select().from(centersOfExcellence).where(eq(centersOfExcellence.id, id));
    return coe;
  }
  
  async getCOEByStream(stream: string): Promise<CenterOfExcellence | undefined> {
    const [coe] = await db.select().from(centersOfExcellence).where(eq(centersOfExcellence.stream, stream as any));
    return coe;
  }
  
  async getCOECourses(coeId: string): Promise<Course[]> {
    return await db.select().from(courses)
      .where(and(
        eq(courses.coeId, coeId),
        eq(courses.approvalStatus, "approved")
      ))
      .orderBy(desc(courses.createdAt));
  }
  
  // Course approval operations
  async getPendingCourses(): Promise<Course[]> {
    return await db.select().from(courses)
      .where(eq(courses.approvalStatus, "pending"))
      .orderBy(desc(courses.createdAt));
  }
  
  async approveCourse(courseId: string, approvedBy: string): Promise<Course> {
    const [course] = await db.update(courses)
      .set({ 
        approvalStatus: "approved",
        approvedBy,
        approvedAt: new Date(),
      })
      .where(eq(courses.id, courseId))
      .returning();
    return course;
  }
  
  async rejectCourse(courseId: string, rejectionReason: string): Promise<Course> {
    const [course] = await db.update(courses)
      .set({ 
        approvalStatus: "rejected",
        rejectionReason,
      })
      .where(eq(courses.id, courseId))
      .returning();
    return course;
  }
  
  // EXP Academy - Job operations
  async getJobs(status?: string): Promise<Job[]> {
    if (status) {
      return await db.select().from(jobs)
        .where(eq(jobs.status, status as any))
        .orderBy(desc(jobs.createdAt));
    }
    // Return all jobs when no status filter specified
    return await db.select().from(jobs).orderBy(desc(jobs.createdAt));
  }
  
  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job;
  }
  
  async createJob(data: any): Promise<Job> {
    const [job] = await db.insert(jobs).values(data).returning();
    return job;
  }
  
  async updateJobStatus(id: string, status: string): Promise<Job> {
    const [job] = await db.update(jobs)
      .set({ status: status as any, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return job;
  }
  
  async incrementJobViews(id: string): Promise<void> {
    await db.update(jobs)
      .set({ viewsCount: sql`${jobs.viewsCount} + 1` })
      .where(eq(jobs.id, id));
  }
  
  async getSavedJobs(userId: string): Promise<SavedJob[]> {
    return await db.select().from(savedJobs)
      .where(eq(savedJobs.userId, userId))
      .orderBy(desc(savedJobs.savedAt));
  }
  
  async saveJob(userId: string, jobId: string): Promise<SavedJob> {
    const [saved] = await db.insert(savedJobs).values({ userId, jobId }).returning();
    return saved;
  }
  
  async unsaveJob(userId: string, jobId: string): Promise<void> {
    await db.delete(savedJobs).where(and(
      eq(savedJobs.userId, userId),
      eq(savedJobs.jobId, jobId)
    ));
  }
  
  async getMyApplications(userId: string): Promise<JobApplication[]> {
    return await db.select().from(jobApplications)
      .where(eq(jobApplications.applicantId, userId))
      .orderBy(desc(jobApplications.appliedAt));
  }
  
  async applyToJob(data: any): Promise<JobApplication> {
    const [application] = await db.insert(jobApplications).values(data).returning();
    // Increment applications count
    await db.update(jobs)
      .set({ applicationsCount: sql`${jobs.applicationsCount} + 1` })
      .where(eq(jobs.id, data.jobId));
    return application;
  }
  
  // Portfolio operations
  async getUserSkills(userId: string): Promise<LearnerSkill[]> {
    return await db.select().from(learnerSkills)
      .where(eq(learnerSkills.userId, userId))
      .orderBy(desc(learnerSkills.createdAt));
  }
  
  async addUserSkill(data: any): Promise<LearnerSkill> {
    const [skill] = await db.insert(learnerSkills).values(data).returning();
    return skill;
  }
  
  async getUserProjects(userId: string): Promise<PortfolioProject[]> {
    return await db.select().from(portfolioProjects)
      .where(eq(portfolioProjects.userId, userId))
      .orderBy(desc(portfolioProjects.createdAt));
  }
  
  async addUserProject(data: any): Promise<PortfolioProject> {
    const [project] = await db.insert(portfolioProjects).values(data).returning();
    return project;
  }

  async updateUserProject(id: string, userId: string, data: Partial<PortfolioProject>): Promise<PortfolioProject> {
    const [project] = await db.update(portfolioProjects)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(portfolioProjects.id, id), eq(portfolioProjects.userId, userId)))
      .returning();
    if (!project) throw new Error("Project not found");
    return project;
  }

  async deleteUserProject(id: string, userId: string): Promise<void> {
    await db.delete(portfolioProjects)
      .where(and(eq(portfolioProjects.id, id), eq(portfolioProjects.userId, userId)));
  }
  
  async getUserCOEExperiences(userId: string): Promise<COEExperience[]> {
    return await db.select().from(coeExperiences)
      .where(eq(coeExperiences.userId, userId))
      .orderBy(desc(coeExperiences.startDate));
  }
  
  async getPublicPortfolio(userId: string): Promise<any> {
    const user = await this.getUser(userId);
    if (!user || user.profileVisibility === "private") {
      return null;
    }
    
    const skills = await this.getUserSkills(userId);
    const projectsList = await this.getUserProjects(userId);
    const experiences = await this.getUserCOEExperiences(userId);
    const certificationsList = await this.getCertificationsByLearner(userId);
    const enrollmentsList = await this.getEnrollmentsByLearner(userId);
    const externalCerts = await this.getExternalCertifications(userId);
    const educationList = await this.getUserEducation(userId);
    
    return {
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        bio: user.bio,
        headline: user.headline,
        location: user.location,
        expertise: user.expertise,
        institution: user.institution,
        company: user.company,
        role: user.role,
        learnerType: user.learnerType,
        educatorType: user.educatorType,
        industryProfType: user.industryProfType,
        academicInstitutionType: user.academicInstitutionType,
        industryPartnerType: user.industryPartnerType,
        careerGoals: user.careerGoals,
        techStack: user.techStack,
        twitterUrl: user.twitterUrl,
        linkedinUrl: user.linkedinUrl,
        githubProfileUrl: user.githubProfileUrl,
        websiteUrl: user.websiteUrl,
        devtoUrl: user.devtoUrl,
        candidateType: user.candidateType,
        availability: user.availability,
      },
      skills,
      projects: projectsList.filter(p => p.isPublic),
      coeExperiences: experiences,
      certifications: certificationsList,
      externalCertifications: externalCerts,
      education: educationList,
      coursesCompleted: enrollmentsList.filter(e => e.completedAt).length,
    };
  }

  async getExternalCertifications(userId: string): Promise<ExternalCertification[]> {
    return await db.select().from(externalCertifications)
      .where(eq(externalCertifications.userId, userId))
      .orderBy(desc(externalCertifications.createdAt));
  }

  async addExternalCertification(userId: string, data: InsertExternalCertification): Promise<ExternalCertification> {
    const [cert] = await db.insert(externalCertifications).values({ ...data, userId }).returning();
    return cert;
  }

  async updateExternalCertification(id: string, userId: string, data: Partial<InsertExternalCertification>): Promise<ExternalCertification> {
    const [cert] = await db.update(externalCertifications)
      .set(data)
      .where(and(eq(externalCertifications.id, id), eq(externalCertifications.userId, userId)))
      .returning();
    if (!cert) throw Object.assign(new Error("Certification not found or access denied"), { status: 404 });
    return cert;
  }

  async deleteExternalCertification(id: string, userId: string): Promise<void> {
    await db.delete(externalCertifications)
      .where(and(eq(externalCertifications.id, id), eq(externalCertifications.userId, userId)));
  }

  async getUserEducation(userId: string): Promise<UserEducation[]> {
    return await db.select().from(userEducation)
      .where(eq(userEducation.userId, userId))
      .orderBy(desc(userEducation.startYear));
  }

  async addUserEducation(userId: string, data: InsertUserEducation): Promise<UserEducation> {
    const [edu] = await db.insert(userEducation).values({ ...data, userId }).returning();
    return edu;
  }

  async updateUserEducation(id: string, userId: string, data: Partial<InsertUserEducation>): Promise<UserEducation> {
    const [edu] = await db.update(userEducation)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(userEducation.id, id), eq(userEducation.userId, userId)))
      .returning();
    if (!edu) throw Object.assign(new Error("Education record not found or access denied"), { status: 404 });
    return edu;
  }

  async deleteUserEducation(id: string, userId: string): Promise<void> {
    const result = await db.delete(userEducation)
      .where(and(eq(userEducation.id, id), eq(userEducation.userId, userId)))
      .returning({ id: userEducation.id });
    if (result.length === 0) throw Object.assign(new Error("Education record not found or access denied"), { status: 404 });
  }

  async getTalentProfiles(filters?: {
    candidateType?: string;
    skills?: string[];
    location?: string;
    availability?: string;
    certTier?: string;
  }): Promise<User[]> {
    const conditions: SQL[] = [eq(users.role, "learner"), eq(users.profileCompleted, true)];
    
    if (filters?.candidateType) {
      conditions.push(eq(users.candidateType, filters.candidateType));
    }
    if (filters?.location) {
      conditions.push(eq(users.location, filters.location));
    }
    if (filters?.availability) {
      conditions.push(eq(users.availability, filters.availability));
    }
    const validCertTiers = ["silver", "gold", "platinum"] as const;
    type CertTier = typeof validCertTiers[number];
    if (filters?.certTier && (validCertTiers as readonly string[]).includes(filters.certTier)) {
      const tier = filters.certTier as CertTier;
      const certHolders = await db
        .selectDistinct({ learnerId: certifications.learnerId })
        .from(certifications)
        .where(eq(certifications.tier, tier));
      const holderIds = certHolders.map(c => c.learnerId);
      if (holderIds.length === 0) return [];
      conditions.push(inArray(users.id, holderIds));
    }

    let results = await db.select().from(users)
      .where(and(...conditions))
      .orderBy(desc(users.createdAt));

    // Apply skills filter (JSON search — cannot be done efficiently in SQL for JSON text column)
    if (filters?.skills && filters.skills.length > 0) {
      const skillsLower = filters.skills.map(s => s.toLowerCase());
      results = results.filter(u => {
        const ts = u.techStack;
        if (!ts) return false;
        try {
          const stack: string[] = JSON.parse(ts);
          return skillsLower.some(s => stack.some(t => t.toLowerCase().includes(s)));
        } catch { return false; }
      });
    }

    return results;
  }

  async sendTalentConnectionRequest(employerId: string, learnerId: string, message?: string): Promise<TalentConnectionRequest> {
    // Upsert — if already sent, return existing
    const existing = await this.getTalentConnectionStatus(employerId, learnerId);
    if (existing) return existing;
    const [req] = await db.insert(talentConnectionRequests)
      .values({ employerId, learnerId, message: message || null })
      .returning();
    return req;
  }

  async getTalentConnectionStatus(employerId: string, learnerId: string): Promise<TalentConnectionRequest | undefined> {
    const [req] = await db.select().from(talentConnectionRequests)
      .where(and(eq(talentConnectionRequests.employerId, employerId), eq(talentConnectionRequests.learnerId, learnerId)));
    return req;
  }

  // =====================
  // KXP - KNOWLEDGE EXCHANGE PLATFORM
  // =====================

  async getKxpPapers(filters?: { search?: string; year?: string; domain?: string; sortBy?: string; limit?: number }): Promise<KxpPaper[]> {
    // Base condition: only public papers
    const conditions: any[] = [eq(kxpPapers.visibility, "public")];
    
    if (filters?.year && filters.year !== "all") {
      conditions.push(eq(kxpPapers.year, parseInt(filters.year)));
    }
    
    if (filters?.search) {
      conditions.push(
        or(
          like(kxpPapers.title, `%${filters.search}%`),
          like(kxpPapers.abstract, `%${filters.search}%`),
          like(kxpPapers.keywords, `%${filters.search}%`)
        )!
      );
    }
    
    if (filters?.domain && filters.domain !== "all") {
      conditions.push(like(kxpPapers.domainTags, `%${filters.domain}%`));
    }
    
    let results = await db.select().from(kxpPapers)
      .where(and(...conditions))
      .orderBy(
        filters?.sortBy === "citations" ? desc(kxpPapers.citationCount) :
        filters?.sortBy === "views" ? desc(kxpPapers.viewsCount) :
        filters?.sortBy === "recent" ? desc(kxpPapers.year) :
        desc(kxpPapers.savesCount)
      )
      .limit(filters?.limit || 50);
    
    return results;
  }

  async getKxpDomainTags(): Promise<KxpDomainTag[]> {
    return await db.select().from(kxpDomainTags).orderBy(desc(kxpDomainTags.papersCount));
  }

  async getKxpSavedPapers(userId: string): Promise<(KxpSavedPaper & { paper?: KxpPaper })[]> {
    const saved = await db.select({
      id: kxpSavedPapers.id,
      userId: kxpSavedPapers.userId,
      paperId: kxpSavedPapers.paperId,
      savedAt: kxpSavedPapers.savedAt,
      paper: kxpPapers,
    })
    .from(kxpSavedPapers)
    .leftJoin(kxpPapers, eq(kxpSavedPapers.paperId, kxpPapers.id))
    .where(eq(kxpSavedPapers.userId, userId))
    .orderBy(desc(kxpSavedPapers.savedAt));
    
    return saved;
  }

  async saveKxpPaper(userId: string, paperId: string): Promise<KxpSavedPaper> {
    const [saved] = await db.insert(kxpSavedPapers).values({ userId, paperId }).returning();
    await db.update(kxpPapers)
      .set({ savesCount: sql`${kxpPapers.savesCount} + 1` })
      .where(eq(kxpPapers.id, paperId));
    return saved;
  }

  async unsaveKxpPaper(userId: string, paperId: string): Promise<void> {
    await db.delete(kxpSavedPapers).where(and(
      eq(kxpSavedPapers.userId, userId),
      eq(kxpSavedPapers.paperId, paperId)
    ));
    await db.update(kxpPapers)
      .set({ savesCount: sql`GREATEST(${kxpPapers.savesCount} - 1, 0)` })
      .where(eq(kxpPapers.id, paperId));
  }

  async getKxpCollections(userId: string): Promise<KxpCollection[]> {
    return await db.select().from(kxpCollections)
      .where(eq(kxpCollections.userId, userId))
      .orderBy(desc(kxpCollections.updatedAt));
  }

  async createKxpCollection(data: any): Promise<KxpCollection> {
    const [collection] = await db.insert(kxpCollections).values(data).returning();
    return collection;
  }

  async getKxpNotes(userId: string): Promise<KxpNote[]> {
    return await db.select().from(kxpNotes)
      .where(eq(kxpNotes.userId, userId))
      .orderBy(desc(kxpNotes.updatedAt));
  }

  async getKxpChatSessions(userId: string): Promise<KxpChatSession[]> {
    return await db.select().from(kxpChatSessions)
      .where(and(
        eq(kxpChatSessions.userId, userId),
        eq(kxpChatSessions.isArchived, false)
      ))
      .orderBy(desc(kxpChatSessions.updatedAt));
  }

  async createKxpChatSession(data: any): Promise<KxpChatSession> {
    const [session] = await db.insert(kxpChatSessions).values(data).returning();
    return session;
  }

  async getKxpChatMessages(sessionId: string): Promise<KxpChatMessage[]> {
    return await db.select().from(kxpChatMessages)
      .where(eq(kxpChatMessages.sessionId, sessionId))
      .orderBy(kxpChatMessages.createdAt);
  }

  async addKxpChatMessage(data: { sessionId: string; role: string; content: string; referencesUsed?: string }): Promise<KxpChatMessage> {
    const [message] = await db.insert(kxpChatMessages).values(data).returning();
    await db.update(kxpChatSessions)
      .set({ 
        messagesCount: sql`${kxpChatSessions.messagesCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(kxpChatSessions.id, data.sessionId));
    return message;
  }

  async getKxpMentors(filters?: { search?: string; expertise?: string; availability?: string; featured?: boolean; limit?: number }): Promise<(KxpMentorProfile & { user?: User })[]> {
    let conditions: any[] = [eq(kxpMentorProfiles.isAvailable, true)];
    
    if (filters?.featured) {
      conditions.push(eq(kxpMentorProfiles.isVerified, true));
    }
    
    if (filters?.search) {
      conditions.push(
        or(
          like(kxpMentorProfiles.headline, `%${filters.search}%`),
          like(kxpMentorProfiles.expertiseTags, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.expertise && filters.expertise !== "all") {
      conditions.push(like(kxpMentorProfiles.expertiseTags, `%${filters.expertise}%`));
    }
    
    const mentors = await db.select({
      id: kxpMentorProfiles.id,
      userId: kxpMentorProfiles.userId,
      headline: kxpMentorProfiles.headline,
      bio: kxpMentorProfiles.bio,
      expertiseTags: kxpMentorProfiles.expertiseTags,
      languages: kxpMentorProfiles.languages,
      timezone: kxpMentorProfiles.timezone,
      hourlyRate: kxpMentorProfiles.hourlyRate,
      currency: kxpMentorProfiles.currency,
      isVerified: kxpMentorProfiles.isVerified,
      isAvailable: kxpMentorProfiles.isAvailable,
      totalBookings: kxpMentorProfiles.totalBookings,
      avgRating: kxpMentorProfiles.avgRating,
      createdAt: kxpMentorProfiles.createdAt,
      updatedAt: kxpMentorProfiles.updatedAt,
      user: users,
    })
    .from(kxpMentorProfiles)
    .leftJoin(users, eq(kxpMentorProfiles.userId, users.id))
    .where(and(...conditions))
    .orderBy(desc(kxpMentorProfiles.avgRating))
    .limit(filters?.limit || 50);
    
    return mentors;
  }

  async getKxpWebinars(filters?: { search?: string; status?: string; limit?: number }): Promise<(KxpWebinar & { host?: User })[]> {
    let conditions: any[] = [];
    
    if (filters?.status === "upcoming") {
      conditions.push(eq(kxpWebinars.status, "scheduled"));
    } else if (filters?.status === "live") {
      conditions.push(eq(kxpWebinars.status, "live"));
    } else if (filters?.status === "past") {
      conditions.push(eq(kxpWebinars.status, "completed"));
    }
    
    if (filters?.search) {
      conditions.push(like(kxpWebinars.title, `%${filters.search}%`));
    }
    
    const baseQuery = db.select({
      id: kxpWebinars.id,
      hostId: kxpWebinars.hostId,
      title: kxpWebinars.title,
      description: kxpWebinars.description,
      tags: kxpWebinars.tags,
      webinarType: kxpWebinars.webinarType,
      scheduledAt: kxpWebinars.scheduledAt,
      durationMinutes: kxpWebinars.durationMinutes,
      meetingLink: kxpWebinars.meetingLink,
      meetingProvider: kxpWebinars.meetingProvider,
      meetingId: kxpWebinars.meetingId,
      visibility: kxpWebinars.visibility,
      maxAttendees: kxpWebinars.maxAttendees,
      recordingAllowed: kxpWebinars.recordingAllowed,
      transcriptAllowed: kxpWebinars.transcriptAllowed,
      recordingUrl: kxpWebinars.recordingUrl,
      transcriptText: kxpWebinars.transcriptText,
      attendeesCount: kxpWebinars.attendeesCount,
      status: kxpWebinars.status,
      createdAt: kxpWebinars.createdAt,
      updatedAt: kxpWebinars.updatedAt,
      host: users,
    })
    .from(kxpWebinars)
    .leftJoin(users, eq(kxpWebinars.hostId, users.id));
    
    const query = conditions.length > 0 
      ? baseQuery.where(and(...conditions))
      : baseQuery;
    
    return await query
      .orderBy(desc(kxpWebinars.scheduledAt))
      .limit(filters?.limit || 50);
  }

  async registerForKxpWebinar(userId: string, webinarId: string): Promise<any> {
    const [registration] = await db.insert(kxpWebinarAttendees)
      .values({ userId, webinarId })
      .returning();
    await db.update(kxpWebinars)
      .set({ attendeesCount: sql`${kxpWebinars.attendeesCount} + 1` })
      .where(eq(kxpWebinars.id, webinarId));
    return registration;
  }

  async getKxpProjects(userId: string, filters?: { search?: string; filter?: string }): Promise<KxpProject[]> {
    if (filters?.filter === "my") {
      return await db.select().from(kxpProjects)
        .where(eq(kxpProjects.ownerId, userId))
        .orderBy(desc(kxpProjects.updatedAt));
    } else if (filters?.filter === "member") {
      const memberOf = await db.select({ projectId: kxpProjectMembers.projectId })
        .from(kxpProjectMembers)
        .where(eq(kxpProjectMembers.userId, userId));
      
      if (memberOf.length === 0) return [];
      
      return await db.select().from(kxpProjects)
        .where(or(...memberOf.map(m => eq(kxpProjects.id, m.projectId))))
        .orderBy(desc(kxpProjects.updatedAt));
    } else {
      // Discover - public projects
      return await db.select().from(kxpProjects)
        .where(eq(kxpProjects.visibility, "public"))
        .orderBy(desc(kxpProjects.updatedAt))
        .limit(50);
    }
  }

  async createKxpProject(data: any): Promise<KxpProject> {
    const [project] = await db.insert(kxpProjects).values(data).returning();
    // Add owner as member
    await db.insert(kxpProjectMembers).values({
      projectId: project.id,
      userId: data.ownerId,
      role: "owner",
    });
    return project;
  }

  // Subscription operations
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true)).orderBy(subscriptionPlans.priceMonthly);
  }

  async getSubscriptionPlan(id: string): Promise<SubscriptionPlan | undefined> {
    const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id));
    return plan;
  }

  async getUserSubscription(userId: string): Promise<UserSubscription | undefined> {
    const [subscription] = await db.select()
      .from(userSubscriptions)
      .where(and(
        eq(userSubscriptions.userId, userId),
        eq(userSubscriptions.status, "active")
      ));
    return subscription;
  }

  async createUserSubscription(data: any): Promise<UserSubscription> {
    const [subscription] = await db.insert(userSubscriptions).values(data).returning();
    return subscription;
  }

  async updateUserSubscription(id: string, data: Partial<UserSubscription>): Promise<UserSubscription> {
    const [subscription] = await db.update(userSubscriptions)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(userSubscriptions.id, id))
      .returning();
    return subscription;
  }

  async cancelUserSubscription(id: string): Promise<void> {
    await db.update(userSubscriptions)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(userSubscriptions.id, id));
  }

  async checkSubscriptionFeature(userId: string, feature: string): Promise<boolean> {
    const subscription = await this.getUserSubscription(userId);
    if (!subscription) return false;
    
    const plan = await this.getSubscriptionPlan(subscription.planId);
    if (!plan) return false;
    
    const featureFlags = plan.featureFlags as Record<string, boolean> | null;
    return featureFlags?.[feature] ?? false;
  }

  // Partner profile operations
  async getPartnerProfile(userId: string): Promise<PartnerProfile | undefined> {
    const [profile] = await db.select().from(partnerProfiles).where(eq(partnerProfiles.userId, userId));
    return profile;
  }

  async createPartnerProfile(data: any): Promise<PartnerProfile> {
    const [profile] = await db.insert(partnerProfiles).values(data).returning();
    return profile;
  }

  async updatePartnerProfile(id: string, data: Partial<PartnerProfile>): Promise<PartnerProfile> {
    const [profile] = await db.update(partnerProfiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(partnerProfiles.id, id))
      .returning();
    return profile;
  }

  async getPartnerProfiles(filters?: { type?: string; verificationStatus?: string }): Promise<PartnerProfile[]> {
    const conditions = [];
    if (filters?.type) {
      conditions.push(eq(partnerProfiles.partnerType, filters.type as any));
    }
    if (filters?.verificationStatus) {
      conditions.push(eq(partnerProfiles.verificationStatus, filters.verificationStatus as any));
    }
    
    const query = conditions.length > 0
      ? db.select().from(partnerProfiles).where(and(...conditions))
      : db.select().from(partnerProfiles);
    
    return await query.orderBy(desc(partnerProfiles.createdAt));
  }

  // Industry partner course operations
  async getIndustryPartnerCourses(partnerId: string): Promise<IndustryPartnerCourse[]> {
    return await db.select().from(industryPartnerCourses)
      .where(eq(industryPartnerCourses.partnerId, partnerId))
      .orderBy(desc(industryPartnerCourses.createdAt));
  }

  async createIndustryPartnerCourse(data: any): Promise<IndustryPartnerCourse> {
    const [course] = await db.insert(industryPartnerCourses).values(data).returning();
    return course;
  }

  async updateIndustryPartnerCourse(id: string, data: Partial<IndustryPartnerCourse>): Promise<IndustryPartnerCourse> {
    const [course] = await db.update(industryPartnerCourses)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(industryPartnerCourses.id, id))
      .returning();
    return course;
  }

  async getIndustryPartnerCourse(id: string): Promise<IndustryPartnerCourse | undefined> {
    const [course] = await db.select().from(industryPartnerCourses).where(eq(industryPartnerCourses.id, id));
    return course;
  }

  async getPendingIndustryPartnerCourses(): Promise<IndustryPartnerCourse[]> {
    return await db.select().from(industryPartnerCourses)
      .where(eq(industryPartnerCourses.approvalStatus, "pending"))
      .orderBy(desc(industryPartnerCourses.createdAt));
  }

  // COE Hub operations
  async getCoeHubs(filters?: { location?: string; isActive?: boolean }): Promise<CoeHub[]> {
    const conditions = [];
    if (filters?.location) {
      conditions.push(eq(coeHubs.location, filters.location as any));
    }
    if (filters?.isActive !== undefined) {
      conditions.push(eq(coeHubs.isActive, filters.isActive));
    }
    
    const query = conditions.length > 0
      ? db.select().from(coeHubs).where(and(...conditions))
      : db.select().from(coeHubs);
    
    return await query.orderBy(desc(coeHubs.createdAt));
  }

  async getCoeHub(id: string): Promise<CoeHub | undefined> {
    const [hub] = await db.select().from(coeHubs).where(eq(coeHubs.id, id));
    return hub;
  }

  async createCoeHub(data: any): Promise<CoeHub> {
    const [hub] = await db.insert(coeHubs).values(data).returning();
    return hub;
  }

  // COE Hub application operations
  async getCoeHubApplications(hubId?: string, applicantId?: string): Promise<CoeHubApplication[]> {
    const conditions = [];
    if (hubId) {
      conditions.push(eq(coeHubApplications.hubId, hubId));
    }
    if (applicantId) {
      conditions.push(eq(coeHubApplications.applicantId, applicantId));
    }
    
    const query = conditions.length > 0
      ? db.select().from(coeHubApplications).where(and(...conditions))
      : db.select().from(coeHubApplications);
    
    return await query.orderBy(desc(coeHubApplications.createdAt));
  }

  async createCoeHubApplication(data: any): Promise<CoeHubApplication> {
    const [application] = await db.insert(coeHubApplications).values(data).returning();
    return application;
  }

  async updateCoeHubApplication(id: string, data: Partial<CoeHubApplication>): Promise<CoeHubApplication> {
    const [application] = await db.update(coeHubApplications)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(coeHubApplications.id, id))
      .returning();
    return application;
  }

  async getCoeHubMemberships(hubId?: string, partnerId?: string): Promise<CoeHubMembership[]> {
    const conditions = [];
    if (hubId) {
      conditions.push(eq(coeHubMemberships.hubId, hubId));
    }
    if (partnerId) {
      conditions.push(eq(coeHubMemberships.partnerId, partnerId));
    }
    
    const query = conditions.length > 0
      ? db.select().from(coeHubMemberships).where(and(...conditions))
      : db.select().from(coeHubMemberships);
    
    return await query.orderBy(desc(coeHubMemberships.createdAt));
  }

  async createCoeHubMembership(data: any): Promise<CoeHubMembership> {
    const [membership] = await db.insert(coeHubMemberships).values(data).returning();
    return membership;
  }

  // Micro-degree operations
  async getMicroDegreePrograms(filters?: { institutionId?: string; approvalStatus?: string }): Promise<MicroDegreeProgram[]> {
    const conditions = [];
    if (filters?.institutionId) {
      conditions.push(eq(microDegreePrograms.institutionId, filters.institutionId));
    }
    if (filters?.approvalStatus) {
      conditions.push(eq(microDegreePrograms.approvalStatus, filters.approvalStatus as any));
    }
    
    const query = conditions.length > 0
      ? db.select().from(microDegreePrograms).where(and(...conditions))
      : db.select().from(microDegreePrograms);
    
    return await query.orderBy(desc(microDegreePrograms.createdAt));
  }

  async getMicroDegreeProgram(id: string): Promise<MicroDegreeProgram | undefined> {
    const [program] = await db.select().from(microDegreePrograms).where(eq(microDegreePrograms.id, id));
    return program;
  }

  async createMicroDegreeProgram(data: any): Promise<MicroDegreeProgram> {
    const [program] = await db.insert(microDegreePrograms).values(data).returning();
    return program;
  }

  async updateMicroDegreeProgram(id: string, data: Partial<MicroDegreeProgram>): Promise<MicroDegreeProgram> {
    const [program] = await db.update(microDegreePrograms)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(microDegreePrograms.id, id))
      .returning();
    return program;
  }

  async getMicroDegreeEnrollments(programId?: string, studentId?: string): Promise<MicroDegreeEnrollment[]> {
    const conditions = [];
    if (programId) {
      conditions.push(eq(microDegreeEnrollments.programId, programId));
    }
    if (studentId) {
      conditions.push(eq(microDegreeEnrollments.studentId, studentId));
    }
    
    const query = conditions.length > 0
      ? db.select().from(microDegreeEnrollments).where(and(...conditions))
      : db.select().from(microDegreeEnrollments);
    
    return await query.orderBy(desc(microDegreeEnrollments.createdAt));
  }

  async createMicroDegreeEnrollment(data: any): Promise<MicroDegreeEnrollment> {
    const [enrollment] = await db.insert(microDegreeEnrollments).values(data).returning();
    return enrollment;
  }

  // Thread Exchange operations
  async getThreads(filters?: { search?: string; tag?: string }): Promise<Thread[]> {
    let query = db.select().from(threads);
    const conditions = [];
    if (filters?.search) {
      conditions.push(
        or(
          like(threads.title, `%${filters.search}%`),
          like(threads.content, `%${filters.search}%`)
        )
      );
    }
    if (conditions.length > 0) {
      return await db.select().from(threads).where(and(...conditions)).orderBy(desc(threads.createdAt));
    }
    return await db.select().from(threads).orderBy(desc(threads.createdAt));
  }

  async getThread(id: string): Promise<Thread | undefined> {
    const [thread] = await db.select().from(threads).where(eq(threads.id, id));
    return thread;
  }

  async createThread(data: InsertThread): Promise<Thread> {
    const [thread] = await db.insert(threads).values(data as any).returning();
    return thread;
  }

  async getThreadReplies(threadId: string): Promise<ThreadReply[]> {
    return await db.select().from(threadReplies)
      .where(eq(threadReplies.threadId, threadId))
      .orderBy(threadReplies.createdAt);
  }

  async createThreadReply(data: InsertThreadReply): Promise<ThreadReply> {
    const [reply] = await db.insert(threadReplies).values(data as any).returning();
    // Increment reply count on thread
    await db.update(threads)
      .set({ replyCount: sql`${threads.replyCount} + 1`, updatedAt: new Date() })
      .where(eq(threads.id, data.threadId));
    return reply;
  }

  async getSempiForPost(postId: string): Promise<SempiData> {
    const sempi: SempiData = { S: 0, E: 0, M: 0, P: 0, I: 0 };
    
    // Get all users who engaged: liked, replied, or reposted
    const likers = await db.select({ userId: likes.userId }).from(likes).where(eq(likes.postId, postId));
    const repliers = await db.select({ userId: replies.authorId }).from(replies).where(eq(replies.postId, postId));
    const reposters = await db.select({ userId: reposts.userId }).from(reposts).where(eq(reposts.originalPostId, postId));

    const engagedUserIds = Array.from(new Set([
      ...likers.map(l => l.userId),
      ...repliers.map(r => r.userId),
      ...reposters.map(r => r.userId),
    ]));

    if (engagedUserIds.length === 0) return sempi;

    const engagedUsers = await db.select({ id: users.id, role: users.role })
      .from(users)
      .where(or(...engagedUserIds.map(id => eq(users.id, id))));

    for (const u of engagedUsers) {
      if (!u.role) continue;
      if (u.role === "learner") sempi.S++;
      else if (u.role === "educator") sempi.E++;
      else if (u.role === "industry_professional") sempi.M++;
      else if (u.role === "industry_partner") sempi.P++;
      else if (u.role === "academic_institution") sempi.I++;
    }

    return sempi;
  }

  async getSempiForThread(threadId: string): Promise<SempiData> {
    const sempi: SempiData = { S: 0, E: 0, M: 0, P: 0, I: 0 };

    const repliers = await db.select({ userId: threadReplies.authorId })
      .from(threadReplies)
      .where(eq(threadReplies.threadId, threadId));

    // Also get thread author
    const thread = await this.getThread(threadId);
    const authorIds = Array.from(new Set([
      ...repliers.map(r => r.userId),
      ...(thread ? [thread.authorId] : []),
    ]));

    if (authorIds.length === 0) return sempi;

    const engagedUsers = await db.select({ id: users.id, role: users.role })
      .from(users)
      .where(or(...authorIds.map(id => eq(users.id, id))));

    for (const u of engagedUsers) {
      if (!u.role) continue;
      if (u.role === "learner") sempi.S++;
      else if (u.role === "educator") sempi.E++;
      else if (u.role === "industry_professional") sempi.M++;
      else if (u.role === "industry_partner") sempi.P++;
      else if (u.role === "academic_institution") sempi.I++;
    }

    return sempi;
  }

  // ======================
  // PEER SUGGESTIONS (Study Partners)
  // ======================

  async getPeerSuggestions(userId: string, limit = 5): Promise<Array<{
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    role?: string | null;
    sharedTopicCount: number;
  }>> {
    // Get current user's engaged tags from posts + threads
    const userPosts = await db.select({ hashtags: posts.hashtags })
      .from(posts)
      .where(eq(posts.authorId, userId));

    const userThreads = await db.select({ tags: threads.tags })
      .from(threads)
      .where(eq(threads.authorId, userId));

    // Build set of topics this user is interested in
    const myTopics = new Set<string>();
    for (const p of userPosts) {
      if (p.hashtags) {
        try {
          const tags = typeof p.hashtags === 'string' ? JSON.parse(p.hashtags) : p.hashtags;
          if (Array.isArray(tags)) tags.forEach((t: string) => myTopics.add(t.toLowerCase()));
        } catch {}
      }
    }
    for (const t of userThreads) {
      if (t.tags) {
        try {
          const tags = typeof t.tags === 'string' ? JSON.parse(t.tags) : t.tags;
          if (Array.isArray(tags)) tags.forEach((t: string) => myTopics.add(t.toLowerCase()));
        } catch {}
      }
    }

    if (myTopics.size === 0) {
      // Fallback: return users by role diversity if no topic data
      const fallback = await db.select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        role: users.role,
      })
        .from(users)
        .where(sql`${users.id} != ${userId}`)
        .limit(limit);
      return fallback.map(u => ({ ...u, sharedTopicCount: 0 }));
    }

    // Find other users who have posted/threaded with overlapping tags
    const otherPosts = await db.select({ authorId: posts.authorId, hashtags: posts.hashtags })
      .from(posts)
      .where(sql`${posts.authorId} != ${userId}`);

    const otherThreads = await db.select({ authorId: threads.authorId, tags: threads.tags })
      .from(threads)
      .where(sql`${threads.authorId} != ${userId}`);

    const scoreMap = new Map<string, number>();

    const processItem = (authorId: string, rawTags: unknown) => {
      if (!rawTags) return;
      try {
        const tags = typeof rawTags === 'string' ? JSON.parse(rawTags) : rawTags;
        if (!Array.isArray(tags)) return;
        const overlap = tags.filter((t: string) => myTopics.has(t.toLowerCase())).length;
        if (overlap > 0) {
          scoreMap.set(authorId, (scoreMap.get(authorId) || 0) + overlap);
        }
      } catch {}
    };

    for (const p of otherPosts) processItem(p.authorId, p.hashtags);
    for (const t of otherThreads) processItem(t.authorId, t.tags);

    // Sort by score and take top N
    const topUserIds = Array.from(scoreMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id]) => id);

    if (topUserIds.length === 0) return [];

    const topUsers = await db.select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      profileImageUrl: users.profileImageUrl,
      role: users.role,
    })
      .from(users)
      .where(or(...topUserIds.map(id => eq(users.id, id))));

    return topUsers.map(u => ({
      ...u,
      sharedTopicCount: scoreMap.get(u.id) || 0,
    })).sort((a, b) => b.sharedTopicCount - a.sharedTopicCount);
  }

  // ======================
  // RELATED THREADS (Conversation Intelligence)
  // ======================

  async getRelatedThreads(threadId: string, limit = 3): Promise<Array<{
    id: string;
    title: string;
    tags: string[] | null;
    replyCount: number | null;
    createdAt: Date | null;
    sharedTagCount: number;
  }>> {
    const currentThread = await this.getThread(threadId);
    if (!currentThread?.tags) return [];

    let myTags: string[];
    try {
      myTags = typeof currentThread.tags === 'string'
        ? JSON.parse(currentThread.tags)
        : (currentThread.tags as string[]);
      if (!Array.isArray(myTags)) return [];
    } catch {
      return [];
    }

    const myTagSet = new Set(myTags.map(t => t.toLowerCase()));

    // Get all other threads
    const allThreads = await db.select({
      id: threads.id,
      title: threads.title,
      tags: threads.tags,
      replyCount: threads.replyCount,
      createdAt: threads.createdAt,
    })
      .from(threads)
      .where(sql`${threads.id} != ${threadId}`)
      .limit(100);

    const scored = allThreads
      .map(t => {
        let tags: string[] = [];
        try {
          tags = typeof t.tags === 'string' ? JSON.parse(t.tags) : (t.tags || []) as string[];
          if (!Array.isArray(tags)) tags = [];
        } catch { tags = []; }

        const sharedTagCount = tags.filter(tag => myTagSet.has(tag.toLowerCase())).length;
        return { ...t, tags, sharedTagCount };
      })
      .filter(t => t.sharedTagCount > 0)
      .sort((a, b) => b.sharedTagCount - a.sharedTagCount)
      .slice(0, limit);

    return scored;
  }

  // ======================
  // STUDY CIRCLES CRUD
  // ======================

  async getStudyCircles(userId?: string): Promise<StudyCircle[]> {
    return db.select().from(studyCircles).orderBy(sql`${studyCircles.createdAt} desc`);
  }

  async getUserCircles(userId: string): Promise<StudyCircle[]> {
    const memberships = await db.select({ circleId: studyCircleMembers.circleId })
      .from(studyCircleMembers)
      .where(eq(studyCircleMembers.userId, userId));

    if (memberships.length === 0) return [];

    return db.select().from(studyCircles)
      .where(or(...memberships.map(m => eq(studyCircles.id, m.circleId))))
      .orderBy(sql`${studyCircles.createdAt} desc`);
  }

  async getStudyCircle(circleId: string): Promise<StudyCircle | null> {
    const [circle] = await db.select().from(studyCircles).where(eq(studyCircles.id, circleId));
    return circle || null;
  }

  async createStudyCircle(data: {
    name: string;
    description?: string;
    courseId?: string | null;
    courseName?: string | null;
    creatorId: string;
    visibility?: string;
  }): Promise<StudyCircle> {
    const [circle] = await db.insert(studyCircles).values({
      name: data.name,
      description: data.description,
      courseId: data.courseId || null,
      courseName: data.courseName || null,
      creatorId: data.creatorId,
      visibility: (data.visibility as "open" | "invite_only") || "open",
      maxMembers: 10,
      memberCount: 1,
    }).returning();

    // Auto-add creator as owner
    await db.insert(studyCircleMembers).values({
      circleId: circle.id,
      userId: data.creatorId,
      role: "owner",
    });

    return circle;
  }

  async getCircleMembers(circleId: string): Promise<Array<StudyCircleMember & { user: { id: string; firstName?: string | null; lastName?: string | null; profileImageUrl?: string | null; role?: string | null } | null }>> {
    const members = await db.select().from(studyCircleMembers)
      .where(eq(studyCircleMembers.circleId, circleId));

    return Promise.all(members.map(async (m) => {
      const user = await this.getUser(m.userId);
      return {
        ...m,
        user: user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, profileImageUrl: user.profileImageUrl, role: user.role } : null,
      };
    }));
  }

  async isCircleMember(circleId: string, userId: string): Promise<boolean> {
    const [m] = await db.select().from(studyCircleMembers)
      .where(and(eq(studyCircleMembers.circleId, circleId), eq(studyCircleMembers.userId, userId)));
    return !!m;
  }

  async joinStudyCircle(circleId: string, userId: string): Promise<{ success: boolean; message?: string }> {
    const circle = await this.getStudyCircle(circleId);
    if (!circle) return { success: false, message: "Circle not found" };
    if ((circle.memberCount || 0) >= (circle.maxMembers || 10)) {
      return { success: false, message: "Circle is full" };
    }
    const already = await this.isCircleMember(circleId, userId);
    if (already) return { success: false, message: "Already a member" };

    await db.insert(studyCircleMembers).values({ circleId, userId, role: "member" });
    await db.update(studyCircles)
      .set({ memberCount: (circle.memberCount || 0) + 1 })
      .where(eq(studyCircles.id, circleId));

    return { success: true };
  }

  async leaveStudyCircle(circleId: string, userId: string): Promise<void> {
    await db.delete(studyCircleMembers)
      .where(and(eq(studyCircleMembers.circleId, circleId), eq(studyCircleMembers.userId, userId)));

    const circle = await this.getStudyCircle(circleId);
    if (circle) {
      await db.update(studyCircles)
        .set({ memberCount: Math.max(0, (circle.memberCount || 1) - 1) })
        .where(eq(studyCircles.id, circleId));
    }
  }

  async getCirclePosts(circleId: string): Promise<Array<StudyCirclePost & { author: { id: string; firstName?: string | null; lastName?: string | null; profileImageUrl?: string | null; role?: string | null } | null }>> {
    const circlePosts = await db.select().from(studyCirclePosts)
      .where(eq(studyCirclePosts.circleId, circleId))
      .orderBy(sql`${studyCirclePosts.createdAt} desc`);

    return Promise.all(circlePosts.map(async (p) => {
      const author = await this.getUser(p.authorId);
      return {
        ...p,
        author: author ? { id: author.id, firstName: author.firstName, lastName: author.lastName, profileImageUrl: author.profileImageUrl, role: author.role } : null,
      };
    }));
  }

  async createCirclePost(data: { circleId: string; authorId: string; content: string }): Promise<StudyCirclePost> {
    const [post] = await db.insert(studyCirclePosts).values(data).returning();
    return post;
  }

  async getOpenCirclesForCourse(courseId: string, userId: string): Promise<StudyCircle[]> {
    const circles = await db.select().from(studyCircles)
      .where(and(
        eq(studyCircles.courseId, courseId),
        eq(studyCircles.visibility, "open"),
      ));

    const result: StudyCircle[] = [];
    for (const c of circles) {
      const isMember = await this.isCircleMember(c.id, userId);
      if (!isMember && (c.memberCount || 0) < (c.maxMembers || 10)) {
        result.push(c);
      }
    }
    return result;
  }

  // ======================
  // KXP WEBINAR MANAGEMENT
  // ======================

  async createKxpWebinar(hostId: string, data: any): Promise<KxpWebinar> {
    const [webinar] = await db.insert(kxpWebinars).values({
      ...data,
      hostId,
      tags: data.tags ? JSON.stringify(data.tags) : null,
      status: "scheduled",
    }).returning();
    return webinar;
  }

  async getKxpWebinarById(id: string): Promise<(KxpWebinar & { host?: User }) | undefined> {
    const [result] = await db.select({
      id: kxpWebinars.id,
      hostId: kxpWebinars.hostId,
      title: kxpWebinars.title,
      description: kxpWebinars.description,
      tags: kxpWebinars.tags,
      webinarType: kxpWebinars.webinarType,
      scheduledAt: kxpWebinars.scheduledAt,
      durationMinutes: kxpWebinars.durationMinutes,
      meetingLink: kxpWebinars.meetingLink,
      meetingProvider: kxpWebinars.meetingProvider,
      meetingId: kxpWebinars.meetingId,
      visibility: kxpWebinars.visibility,
      maxAttendees: kxpWebinars.maxAttendees,
      isPaid: kxpWebinars.isPaid,
      price: kxpWebinars.price,
      recordingAllowed: kxpWebinars.recordingAllowed,
      transcriptAllowed: kxpWebinars.transcriptAllowed,
      recordingUrl: kxpWebinars.recordingUrl,
      transcriptText: kxpWebinars.transcriptText,
      attendeesCount: kxpWebinars.attendeesCount,
      status: kxpWebinars.status,
      createdAt: kxpWebinars.createdAt,
      updatedAt: kxpWebinars.updatedAt,
      host: users,
    }).from(kxpWebinars)
      .leftJoin(users, eq(kxpWebinars.hostId, users.id))
      .where(eq(kxpWebinars.id, id));
    return result as any;
  }

  async updateKxpWebinarStatus(id: string, status: string): Promise<KxpWebinar> {
    const [webinar] = await db.update(kxpWebinars)
      .set({ status, updatedAt: new Date() })
      .where(eq(kxpWebinars.id, id))
      .returning();
    return webinar;
  }

  async addKxpWebinarRecording(id: string, recordingUrl: string): Promise<KxpWebinar> {
    const [webinar] = await db.update(kxpWebinars)
      .set({ recordingUrl, status: "completed", updatedAt: new Date() })
      .where(eq(kxpWebinars.id, id))
      .returning();
    return webinar;
  }

  // ======================
  // LXP SHORTS
  // ======================

  async getLxpShorts(filters?: { skill?: string; accessType?: string; creatorId?: string; search?: string }): Promise<(LxpShort & { creator?: User })[]> {
    const conditions: any[] = [eq(lxpShorts.status, "published")];
    if (filters?.skill) conditions.push(eq(lxpShorts.skill, filters.skill));
    if (filters?.accessType) conditions.push(eq(lxpShorts.accessType, filters.accessType));
    if (filters?.creatorId) conditions.push(eq(lxpShorts.creatorId, filters.creatorId));
    if (filters?.search) conditions.push(like(lxpShorts.title, `%${filters.search}%`));

    return await db.select({
      id: lxpShorts.id,
      creatorId: lxpShorts.creatorId,
      title: lxpShorts.title,
      description: lxpShorts.description,
      videoUrl: lxpShorts.videoUrl,
      thumbnailUrl: lxpShorts.thumbnailUrl,
      durationSeconds: lxpShorts.durationSeconds,
      skill: lxpShorts.skill,
      tags: lxpShorts.tags,
      accessType: lxpShorts.accessType,
      price: lxpShorts.price,
      status: lxpShorts.status,
      viewCount: lxpShorts.viewCount,
      practicalsEnabled: lxpShorts.practicalsEnabled,
      practicalWebinarId: lxpShorts.practicalWebinarId,
      createdAt: lxpShorts.createdAt,
      updatedAt: lxpShorts.updatedAt,
      creator: users,
    }).from(lxpShorts)
      .leftJoin(users, eq(lxpShorts.creatorId, users.id))
      .where(and(...conditions))
      .orderBy(desc(lxpShorts.createdAt))
      .limit(50) as any;
  }

  async getLxpShortById(id: string): Promise<(LxpShort & { creator?: User; practicalWebinar?: KxpWebinar }) | undefined> {
    const [result] = await db.select({
      id: lxpShorts.id,
      creatorId: lxpShorts.creatorId,
      title: lxpShorts.title,
      description: lxpShorts.description,
      videoUrl: lxpShorts.videoUrl,
      thumbnailUrl: lxpShorts.thumbnailUrl,
      durationSeconds: lxpShorts.durationSeconds,
      skill: lxpShorts.skill,
      tags: lxpShorts.tags,
      accessType: lxpShorts.accessType,
      price: lxpShorts.price,
      status: lxpShorts.status,
      viewCount: lxpShorts.viewCount,
      practicalsEnabled: lxpShorts.practicalsEnabled,
      practicalWebinarId: lxpShorts.practicalWebinarId,
      createdAt: lxpShorts.createdAt,
      updatedAt: lxpShorts.updatedAt,
      creator: users,
    }).from(lxpShorts)
      .leftJoin(users, eq(lxpShorts.creatorId, users.id))
      .where(eq(lxpShorts.id, id));

    if (!result) return undefined;

    let practicalWebinar: KxpWebinar | undefined;
    if ((result as any).practicalWebinarId) {
      const webinarResult = await this.getKxpWebinarById((result as any).practicalWebinarId);
      practicalWebinar = webinarResult as KxpWebinar | undefined;
    }
    return { ...result, practicalWebinar } as any;
  }

  async createLxpShort(creatorId: string, data: any): Promise<LxpShort> {
    const [short] = await db.insert(lxpShorts).values({
      ...data,
      creatorId,
      tags: data.tags ? JSON.stringify(data.tags) : null,
      status: "published",
    }).returning();
    return short;
  }

  async registerForLxpShortPractical(userId: string, shortId: string): Promise<any> {
    const [reg] = await db.insert(lxpShortRegistrations)
      .values({ userId, shortId })
      .returning();
    return reg;
  }

  // Admin operations (Task #19)
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async setUserSubscriptionPlan(userId: string, planId: string): Promise<void> {
    const existingSub = await this.getUserSubscription(userId);
    if (existingSub) {
      await db.update(userSubscriptions)
        .set({ planId, status: "active", startDate: new Date(), updatedAt: new Date() })
        .where(eq(userSubscriptions.id, existingSub.id));
    } else {
      await db.insert(userSubscriptions).values({
        userId,
        planId,
        status: "active",
        startDate: new Date(),
        autoRenew: true,
      });
    }
  }

  private _rolePermissionsCache: RolePermission[] | null = null;

  async getRolePermissions(): Promise<RolePermission[]> {
    if (this._rolePermissionsCache) return this._rolePermissionsCache;
    const perms = await db.select().from(rolePermissions);
    this._rolePermissionsCache = perms;
    return perms;
  }

  async checkRoleFeature(role: string, feature: string): Promise<boolean> {
    const perms = await this.getRolePermissions();
    const match = perms.find(p => p.role === role && p.feature === feature);
    if (match !== undefined) return match.enabled;
    const defaultMatch = DEFAULT_ROLE_PERMISSIONS.find(p => p.role === role && p.feature === feature);
    return defaultMatch?.enabled ?? false;
  }

  async upsertRolePermission(role: string, feature: string, enabled: boolean): Promise<RolePermission> {
    const [existing] = await db.select().from(rolePermissions)
      .where(and(eq(rolePermissions.role, role), eq(rolePermissions.feature, feature)));

    let result: RolePermission;
    if (existing) {
      const [updated] = await db.update(rolePermissions)
        .set({ enabled, updatedAt: new Date() })
        .where(eq(rolePermissions.id, existing.id))
        .returning();
      result = updated;
    } else {
      const [inserted] = await db.insert(rolePermissions)
        .values({ role, feature, enabled })
        .returning();
      result = inserted;
    }
    this._rolePermissionsCache = null;
    return result;
  }

  async seedRolePermissionsIfEmpty(): Promise<void> {
    const existing = await db.select().from(rolePermissions).limit(1);
    if (existing.length > 0) return;
    for (const perm of DEFAULT_ROLE_PERMISSIONS) {
      await db.insert(rolePermissions).values({
        role: perm.role,
        feature: perm.feature,
        enabled: perm.enabled,
      });
    }
    this._rolePermissionsCache = null;
  }

  async createAuditLog(entry: { adminId: string; adminEmail?: string; action: string; targetUserId?: string; details: object }): Promise<void> {
    await db.insert(adminAuditLogs).values({
      adminId: entry.adminId,
      adminEmail: entry.adminEmail ?? null,
      action: entry.action,
      targetUserId: entry.targetUserId ?? null,
      details: JSON.stringify(entry.details),
    });
  }

  async getAuditLogs(limit = 50, offset = 0): Promise<AdminAuditLog[]> {
    return await db.select()
      .from(adminAuditLogs)
      .orderBy(desc(adminAuditLogs.createdAt))
      .limit(limit)
      .offset(Math.max(0, offset));
  }

  async setUserSubscriptionPlanWithAudit(userId: string, planId: string, oldPlanId: string | null, adminId: string, adminEmail?: string): Promise<void> {
    await db.transaction(async (tx) => {
      const existingSub = await tx.select().from(userSubscriptions).where(eq(userSubscriptions.userId, userId)).then(rows => rows[0]);
      if (existingSub) {
        await tx.update(userSubscriptions)
          .set({ planId, status: "active", startDate: new Date(), updatedAt: new Date() })
          .where(eq(userSubscriptions.id, existingSub.id));
      } else {
        await tx.insert(userSubscriptions).values({
          userId,
          planId,
          status: "active",
          startDate: new Date(),
          autoRenew: true,
        });
      }
      await tx.insert(adminAuditLogs).values({
        adminId,
        adminEmail: adminEmail ?? null,
        action: "subscription_change",
        targetUserId: userId,
        details: JSON.stringify({ oldPlanId, newPlanId: planId }),
      });
    });
  }

  async upsertRolePermissionWithAudit(role: string, feature: string, enabled: boolean, oldEnabled: boolean, adminId: string, adminEmail?: string): Promise<RolePermission> {
    let result: RolePermission;
    await db.transaction(async (tx) => {
      const [existing] = await tx.select().from(rolePermissions)
        .where(and(eq(rolePermissions.role, role), eq(rolePermissions.feature, feature)));
      if (existing) {
        const [updated] = await tx.update(rolePermissions)
          .set({ enabled, updatedAt: new Date() })
          .where(eq(rolePermissions.id, existing.id))
          .returning();
        result = updated;
      } else {
        const [inserted] = await tx.insert(rolePermissions)
          .values({ role, feature, enabled })
          .returning();
        result = inserted;
      }
      await tx.insert(adminAuditLogs).values({
        adminId,
        adminEmail: adminEmail ?? null,
        action: "role_permission_change",
        details: JSON.stringify({ role, feature, oldEnabled, newEnabled: enabled }),
      });
    });
    this._rolePermissionsCache = null;
    return result!;
  }

  async getPlatformConfig(key: string): Promise<string | null> {
    const [row] = await db.select().from(platformConfig).where(eq(platformConfig.key, key));
    return row?.value ?? null;
  }

  async setPlatformConfig(key: string, value: string, adminId: string, adminEmail?: string): Promise<void> {
    await db.insert(platformConfig)
      .values({ key, value, updatedAt: new Date() })
      .onConflictDoUpdate({ target: platformConfig.key, set: { value, updatedAt: new Date() } });
    await db.insert(adminAuditLogs).values({
      adminId,
      adminEmail: adminEmail ?? null,
      action: "platform_config_change",
      details: JSON.stringify({ key, newValue: value }),
    });
  }
}

export const storage = new DatabaseStorage();
