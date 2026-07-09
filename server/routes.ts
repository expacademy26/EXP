// API routes for all platform endpoints
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./auth";
import { checkCompliance } from "./compliance";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { ObjectPermission } from "./objectAcl";
import { 
  insertCourseSchema, 
  insertMissionSchema, 
  insertSubmissionSchema, 
  insertRoadmapSchema,
  insertPostSchema,
  insertQuestionSchema,
  insertAnswerSchema,
  insertUserSchema,
  insertMentorshipPackageSchema,
  insertMentorAssignmentSchema,
  insertUserEducationSchema,
  insertExternalCertificationSchema,
  ROLE_FEATURES,
  PERMISSION_ROLES,
} from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { z } from "zod";

// Returns true if All Access Mode is enabled.
// DB value takes priority when explicitly set (so admins can toggle off even if env=true).
// Env var ALL_ACCESS_MODE is only used as a bootstrap default when no DB value exists.
async function isAllAccessMode(): Promise<boolean> {
  const dbAllAccess = await storage.getPlatformConfig("allAccessMode");
  if (dbAllAccess !== null) {
    return dbAllAccess === "true";
  }
  return process.env.ALL_ACCESS_MODE === "true";
}

// Central feature-access check: respects ALL_ACCESS_MODE (env OR DB) before hitting the DB
async function checkFeatureAccess(userId: string, feature: string): Promise<boolean> {
  if (await isAllAccessMode()) return true;
  return storage.checkSubscriptionFeature(userId, feature);
}

// Central role-feature check: respects ALL_ACCESS_MODE (env OR DB) before hitting the DB
async function checkRoleFeatureAccess(role: string | null | undefined, feature: string): Promise<boolean> {
  if (await isAllAccessMode()) return true;
  if (!role) return false;
  return storage.checkRoleFeature(role, feature);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // ======================
  // AUTHENTICATION ROUTES
  // ======================
  app.get("/api/me", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.put("/api/user/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate profile update - create a schema for profile updates
      const profileUpdateSchema = insertUserSchema.partial().extend({
        profileCompleted: z.boolean().optional(),
      });
      
      const validationResult = profileUpdateSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const updatedUser = await storage.updateUserProfile(userId, {
        ...validationResult.data,
        profileCompleted: true,
      });
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Update user profile (Settings page)
  app.patch("/api/user/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const profileUpdateSchema = z.object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        bio: z.string().optional(),
        location: z.enum(["UAE", "India"]).optional(),
        preferredCurrency: z.enum(["AED", "INR"]).optional(),
        institution: z.string().optional(),
        company: z.string().optional(),
      });
      
      const validationResult = profileUpdateSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const updatedUser = await storage.updateUserProfile(userId, validationResult.data);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Update user preferences (Notifications and Privacy)
  app.patch("/api/user/preferences", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const preferencesSchema = z.object({
        emailNotifications: z.boolean().optional(),
        courseUpdates: z.boolean().optional(),
        socialNotifications: z.boolean().optional(),
        weeklyDigest: z.boolean().optional(),
        profileVisibility: z.enum(["public", "connections", "private"]).optional(),
        showActivity: z.boolean().optional(),
      });
      
      const validationResult = preferencesSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const updatedUser = await storage.updateUserProfile(userId, validationResult.data);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating preferences:", error);
      res.status(500).json({ message: "Failed to update preferences" });
    }
  });

  // User dashboard stats
  app.get("/api/user/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // User recent activity
  app.get("/api/user/activity", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const activity = await storage.getRecentActivity(userId, limit);
      res.json(activity);
    } catch (error) {
      console.error("Error fetching user activity:", error);
      res.status(500).json({ message: "Failed to fetch user activity" });
    }
  });

  // User permissions for their role
  app.get("/api/user/permissions", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user?.role) {
        return res.status(400).json({ message: "User role not set" });
      }
      // exp_admin has unrestricted access to all features
      if (user.role === "exp_admin") {
        const result = ROLE_FEATURES.map((feature) => ({ feature, enabled: true }));
        return res.json({ role: user.role, permissions: result });
      }
      // Use checkRoleFeature for each feature — respects DEFAULT_ROLE_PERMISSIONS
      // fallback exactly as enforcement code does, so display matches reality
      const permissions = await Promise.all(
        ROLE_FEATURES.map(async (feature) => ({
          feature,
          enabled: await storage.checkRoleFeature(user.role!, feature),
        }))
      );
      res.json({ role: user.role, permissions });
    } catch (error) {
      console.error("Error fetching user permissions:", error);
      res.status(500).json({ message: "Failed to fetch permissions" });
    }
  });

  // ==================
  // COURSE ROUTES (LXP)
  // ==================
  app.get("/api/courses", async (req, res) => {
    try {
      const { stream, taskTier, creatorId } = req.query;
      const courses = await storage.getCourses({
        stream: stream as string,
        taskTier: taskTier as string,
        creatorId: creatorId as string,
      });
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/courses/:id", async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.post("/api/courses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user to check role authorization
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Check DB-backed role permission for course creation (ALL_ACCESS_MODE bypasses)
      const canCreateCourse = await checkRoleFeatureAccess(user.role, "courseCreation");
      if (!canCreateCourse) {
        return res.status(403).json({ message: "You do not have permission to create courses" });
      }
      
      // Validate course data (excluding creatorId which we add from the session)
      const courseDataSchema = insertCourseSchema.omit({ creatorId: true });
      const validationResult = courseDataSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const course = await storage.createCourse({
        ...validationResult.data,
        creatorId: userId,
      });
      res.json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  app.patch("/api/courses/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const courseId = req.params.id;
      
      // Get the existing course
      const existingCourse = await storage.getCourse(courseId);
      if (!existingCourse) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      // Get user to check authorization
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Only course creator or admin can edit
      const isCreator = existingCourse.creatorId === userId;
      const isAdmin = user.role === "exp_admin";
      
      if (!isCreator && !isAdmin) {
        return res.status(403).json({ message: "You do not have permission to edit this course" });
      }
      
      // Validate course data (excluding creatorId and id which shouldn't be updated)
      const courseDataSchema = insertCourseSchema.omit({ creatorId: true });
      const validationResult = courseDataSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const updatedCourse = await storage.updateCourse(courseId, validationResult.data);
      res.json(updatedCourse);
    } catch (error) {
      console.error("Error updating course:", error);
      res.status(500).json({ message: "Failed to update course" });
    }
  });

  // ==================
  // MISSION ROUTES
  // ==================
  app.get("/api/courses/:courseId/missions", async (req, res) => {
    try {
      const missions = await storage.getMissionsByCourse(req.params.courseId);
      res.json(missions);
    } catch (error) {
      console.error("Error fetching missions:", error);
      res.status(500).json({ message: "Failed to fetch missions" });
    }
  });

  app.post("/api/missions", isAuthenticated, async (req, res) => {
    try {
      const validationResult = insertMissionSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const mission = await storage.createMission(validationResult.data);
      res.json(mission);
    } catch (error) {
      console.error("Error creating mission:", error);
      res.status(500).json({ message: "Failed to create mission" });
    }
  });

  // ==================
  // SUBMISSION ROUTES
  // ==================
  app.get("/api/submissions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const submissions = await storage.getSubmissionsByLearner(userId);
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching submissions:", error);
      res.status(500).json({ message: "Failed to fetch submissions" });
    }
  });

  app.post("/api/submissions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validationResult = insertSubmissionSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const submission = await storage.createSubmission({
        ...validationResult.data,
        learnerId: userId,
      });
      res.json(submission);
    } catch (error) {
      console.error("Error creating submission:", error);
      res.status(500).json({ message: "Failed to create submission" });
    }
  });

  app.put("/api/submissions/:id", isAuthenticated, async (req, res) => {
    try {
      const submissionUpdateSchema = insertSubmissionSchema.partial();
      const validationResult = submissionUpdateSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const submission = await storage.updateSubmission(req.params.id, validationResult.data);
      res.json(submission);
    } catch (error) {
      console.error("Error updating submission:", error);
      res.status(500).json({ message: "Failed to update submission" });
    }
  });

  // ==================
  // ROADMAP ROUTES
  // ==================
  app.get("/api/roadmaps", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roadmaps = await storage.getRoadmapsByLearner(userId);
      res.json(roadmaps);
    } catch (error) {
      console.error("Error fetching roadmaps:", error);
      res.status(500).json({ message: "Failed to fetch roadmaps" });
    }
  });

  app.post("/api/roadmaps", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validationResult = insertRoadmapSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const roadmap = await storage.createRoadmap({
        ...validationResult.data,
        learnerId: userId,
      });
      res.json(roadmap);
    } catch (error) {
      console.error("Error creating roadmap:", error);
      res.status(500).json({ message: "Failed to create roadmap" });
    }
  });

  // ==================
  // ENROLLMENT ROUTES
  // ==================
  app.get("/api/enrollments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollments = await storage.getEnrollmentsByLearner(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  app.post("/api/enrollments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const enrollmentSchema = z.object({
        courseId: z.string().min(1, "Course ID is required"),
      });
      
      const validationResult = enrollmentSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const enrollment = await storage.createEnrollment(validationResult.data.courseId, userId);
      res.json(enrollment);
    } catch (error) {
      console.error("Error creating enrollment:", error);
      res.status(500).json({ message: "Failed to create enrollment" });
    }
  });

  // ==================
  // CERTIFICATION ROUTES
  // ==================
  app.get("/api/certifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const certifications = await storage.getCertificationsByLearner(userId);
      res.json(certifications);
    } catch (error) {
      console.error("Error fetching certifications:", error);
      res.status(500).json({ message: "Failed to fetch certifications" });
    }
  });

  // Verify certificate by token ID (public endpoint for employers)
  app.get("/api/certifications/verify/:tokenId", async (req: any, res) => {
    try {
      const { tokenId } = req.params;
      const certification = await storage.getCertificationByTokenId(tokenId);
      
      if (!certification) {
        return res.json({ valid: false, message: "Certificate not found" });
      }
      
      // Fetch course details
      const course = await storage.getCourse(certification.courseId);
      
      res.json({
        valid: true,
        certificate: {
          ...certification,
          course: course ? { title: course.title, stream: course.stream } : null,
        },
      });
    } catch (error) {
      console.error("Error verifying certificate:", error);
      res.status(500).json({ valid: false, message: "Verification failed" });
    }
  });

  // ======================
  // MENTORSHIP ROUTES (LXP)
  // ======================
  app.get("/api/mentorship-packages", async (req, res) => {
    try {
      const { mentorId, packageType, isFree, stream } = req.query;
      const packages = await storage.getMentorshipPackages({
        mentorId: mentorId as string,
        packageType: packageType as string,
        isFree: isFree === 'true' ? true : isFree === 'false' ? false : undefined,
        stream: stream as string,
      });
      res.json(packages);
    } catch (error) {
      console.error("Error fetching mentorship packages:", error);
      res.status(500).json({ message: "Failed to fetch mentorship packages" });
    }
  });

  app.get("/api/mentorship-packages/:id", async (req, res) => {
    try {
      const pkg = await storage.getMentorshipPackage(req.params.id);
      if (!pkg) {
        return res.status(404).json({ message: "Mentorship package not found" });
      }
      res.json(pkg);
    } catch (error) {
      console.error("Error fetching mentorship package:", error);
      res.status(500).json({ message: "Failed to fetch mentorship package" });
    }
  });

  app.post("/api/mentorship-packages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validationResult = insertMentorshipPackageSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const pkg = await storage.createMentorshipPackage({
        ...validationResult.data,
        mentorId: userId,
      });
      res.json(pkg);
    } catch (error) {
      console.error("Error creating mentorship package:", error);
      res.status(500).json({ message: "Failed to create mentorship package" });
    }
  });

  app.put("/api/mentorship-packages/:id", isAuthenticated, async (req, res) => {
    try {
      const updateSchema = insertMentorshipPackageSchema.partial();
      const validationResult = updateSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const pkg = await storage.updateMentorshipPackage(req.params.id, validationResult.data);
      res.json(pkg);
    } catch (error) {
      console.error("Error updating mentorship package:", error);
      res.status(500).json({ message: "Failed to update mentorship package" });
    }
  });

  app.delete("/api/mentorship-packages/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteMentorshipPackage(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting mentorship package:", error);
      res.status(500).json({ message: "Failed to delete mentorship package" });
    }
  });

  // Mentor assignment routes
  app.get("/api/mentor-assignments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { mentorId, learnerId } = req.query;
      
      // If mentorId or learnerId is specified, use that; otherwise use current user
      let assignments;
      if (mentorId) {
        assignments = await storage.getMentorAssignmentsByMentor(mentorId as string);
      } else if (learnerId) {
        assignments = await storage.getMentorAssignmentsByLearner(learnerId as string);
      } else {
        // Default: get assignments where user is either mentor or learner
        const asMentor = await storage.getMentorAssignmentsByMentor(userId);
        const asLearner = await storage.getMentorAssignmentsByLearner(userId);
        assignments = [...asMentor, ...asLearner];
      }
      
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching mentor assignments:", error);
      res.status(500).json({ message: "Failed to fetch mentor assignments" });
    }
  });

  app.post("/api/mentor-assignments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // DB-backed role permission for mentor booking (ALL_ACCESS_MODE and exp_admin bypass via helper)
      const mentorUser = await storage.getUser(userId);
      const canBook = await checkRoleFeatureAccess(mentorUser?.role, "mentorBooking");
      if (!canBook) {
        return res.status(403).json({ message: "Your role does not have permission to book mentor sessions" });
      }
      const validationResult = insertMentorAssignmentSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const assignment = await storage.createMentorAssignment({
        ...validationResult.data,
        learnerId: userId,
      });
      res.json(assignment);
    } catch (error) {
      console.error("Error creating mentor assignment:", error);
      res.status(500).json({ message: "Failed to create mentor assignment" });
    }
  });

  app.put("/api/mentor-assignments/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get existing assignment to check authorization
      const existing = await storage.getMentorAssignment(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: "Mentor assignment not found" });
      }
      
      // Get user to check role
      const user = await storage.getUser(userId);
      const isAdmin = user?.role === "exp_admin";
      const isLearner = existing.learnerId === userId;
      const isMentor = existing.mentorId === userId;
      
      // Only allow learner, mentor, or admin to update
      if (!isAdmin && !isLearner && !isMentor) {
        return res.status(403).json({ message: "Not authorized to update this mentor assignment" });
      }
      
      const updateSchema = insertMentorAssignmentSchema.partial();
      const validationResult = updateSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      // Prevent users from changing learner/mentor IDs (only admin can)
      const updates = { ...validationResult.data };
      if (!isAdmin) {
        delete updates.learnerId;
        delete updates.mentorId;
      }
      
      const assignment = await storage.updateMentorAssignment(req.params.id, updates);
      res.json(assignment);
    } catch (error) {
      console.error("Error updating mentor assignment:", error);
      res.status(500).json({ message: "Failed to update mentor assignment" });
    }
  });

  // ==================
  // POST ROUTES (TXP)
  // ==================

  // SEMPI permission matrix helper
  // Each role can freely post to their own SEMPI group.
  // Cross-role targeting requires verification (verifiedFree) or Premium + verification (premium).
  function getSempiPermissions(role: string | null | undefined) {
    switch (role) {
      case "learner":
        // S=own role (free) | E,I=cross-role verified | M,P,everyone=premium+verified
        return { free: ["students"], verifiedFree: ["educators", "institution"], premium: ["mentors", "partners", "everyone"] };
      case "educator":
        // E=own role (free) | S,I,M=cross-role verified | P,everyone=premium+verified
        return { free: ["educators"], verifiedFree: ["students", "institution", "mentors"], premium: ["partners", "everyone"] };
      case "industry_professional":
        // M=own role (free) | E=adjacent verified | S,P,everyone=premium+verified
        return { free: ["mentors"], verifiedFree: ["educators"], premium: ["students", "partners", "everyone"] };
      case "academic_institution":
        // I=own role (free) | E=adjacent verified | S,P,everyone=premium+verified
        return { free: ["institution"], verifiedFree: ["educators"], premium: ["students", "partners", "everyone"] };
      case "industry_partner":
        // P=own role (free) | M=adjacent verified | S,I,everyone=premium+verified
        return { free: ["partners"], verifiedFree: ["mentors"], premium: ["students", "institution", "everyone"] };
      default:
        // Unknown or system roles: deny all cross-role audiences; only allow "everyone" free
        return { free: ["everyone"], verifiedFree: [], premium: [] };
    }
  }

  app.get("/api/posts", async (req: any, res) => {
    try {
      const { authorId } = req.query;
      const userId = req.user?.claims?.sub;
      
      // Get viewer info for audience filtering
      let viewerRole: string | null = null;
      let viewerVerified = false;
      if (userId) {
        const viewer = await storage.getUser(userId);
        viewerRole = viewer?.role ?? null;
        viewerVerified = viewer?.isVerified ?? false;
      }

      // Map viewer role to targetAudience values they can see
      const roleToAudience: Record<string, string> = {
        learner: "students",
        educator: "educators",
        industry_professional: "mentors",
        academic_institution: "institution",
        industry_partner: "partners",
        exp_admin: "everyone",
      };
      const viewerAudience = viewerRole ? roleToAudience[viewerRole] : null;
      
      let posts = await storage.getPosts({
        authorId: authorId as string,
        viewerId: userId,
        viewerAudience,
        viewerVerified,
      });
      
      // Fetch media and add like status for each post
      posts = await Promise.all(posts.map(async (post) => {
        const media = await storage.getPostMedia(post.id);
        const liked = userId ? await storage.hasUserLikedPost(userId, post.id) : false;
        return { ...post, media, userHasLiked: liked };
      }));
      
      res.json(posts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.post("/api/posts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validationResult = insertPostSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }

      // SEMPI audience permission check
      const targetAudience = (validationResult.data as any).targetAudience || "everyone";
      const poster = await storage.getUser(userId);
      const perms = getSempiPermissions(poster?.role);
      const isPremium = poster?.isPremium ?? false;
      const isVerified = poster?.isVerified ?? false;

      // DB-backed role permissions for SEMPI targeting (ALL_ACCESS_MODE and exp_admin bypass via helper)
      const canPremiumTarget = await checkRoleFeatureAccess(poster?.role, "sempiPremiumTargeting");
      const canVerifiedTarget = await checkRoleFeatureAccess(poster?.role, "sempiVerifiedTargeting");

      if (perms.premium.includes(targetAudience)) {
        if (!isPremium && !canPremiumTarget) {
          return res.status(403).json({ message: "Upgrade to Premium to post to this audience.", gate: "premium" });
        }
        if (!isVerified && !canVerifiedTarget) {
          return res.status(403).json({ message: "Verify your account to post to this audience.", gate: "verify" });
        }
      } else if (perms.verifiedFree.includes(targetAudience)) {
        if (!isVerified && !canVerifiedTarget) {
          return res.status(403).json({ message: "Verify your account to post to this audience.", gate: "verify" });
        }
      }
      // perms.free — no extra check required

      // Auto-set verifiedOnly for industry/academia → everyone (Premium)
      const autoVerifiedOnly =
        (poster?.role === "industry_partner" || poster?.role === "academic_institution") &&
        targetAudience === "everyone";

      // Student Post Compliance (Task #4)
      // Only learner-role users are subject to AI compliance checks,
      // unless their role has aiComplianceBypass enabled in DB (or ALL_ACCESS_MODE is on).
      const hasComplianceBypass = await checkRoleFeatureAccess(poster?.role, "aiComplianceBypass");
      if (poster?.role === "learner" && !hasComplianceBypass) {
        const postText = validationResult.data.content || "";
        if (postText.length > 0) {
          const compliance = await checkCompliance(postText);
          if (!compliance.pass) {
            const reasonMessages: Record<string, string> = {
              profanity: "Your post contains language that isn't appropriate for this platform. Please review and repost.",
              sexual_content: "Your post contains sexual content that isn't allowed on this platform.",
              hate_speech: "Your post contains language that promotes hate or discrimination.",
              harassment: "Your post contains content that could be considered bullying or harassment.",
              violence: "Your post contains content related to violence or threats.",
              spam: "Your post appears to be unrelated to education or academic topics.",
            };
            const friendlyMessage =
              (compliance.reason && reasonMessages[compliance.reason]) ||
              "Your post contains content that isn't appropriate for this platform. Please review and repost.";
            return res.status(422).json({
              message: friendlyMessage,
              reason: compliance.reason || "policy_violation",
            });
          }
        }
      }

      const mediaArray = req.body.media || [];
      
      const post = await storage.createPost({
        ...validationResult.data,
        authorId: userId,
        hashtags: validationResult.data.hashtags ? JSON.stringify(validationResult.data.hashtags) : undefined,
        mediaCount: mediaArray.length,
        targetAudience,
        verifiedOnly: autoVerifiedOnly,
      } as any);
      
      // Save media attachments if provided
      if (mediaArray.length > 0) {
        for (let i = 0; i < mediaArray.length; i++) {
          const media = mediaArray[i];
          await storage.addPostMedia({
            postId: post.id,
            type: media.type,
            url: media.url,
            thumbnailUrl: media.thumbnailUrl,
            width: media.width,
            height: media.height,
            duration: media.duration,
            order: i,
          });
        }
      }
      
      // Return post with media
      const postMedia = await storage.getPostMedia(post.id);
      res.json({ ...post, media: postMedia });
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  // Like routes
  app.post("/api/posts/:postId/like", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      await storage.createLike(userId, postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error liking post:", error);
      res.status(500).json({ message: "Failed to like post" });
    }
  });

  app.delete("/api/posts/:postId/like", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      await storage.deleteLike(userId, postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unliking post:", error);
      res.status(500).json({ message: "Failed to unlike post" });
    }
  });

  app.get("/api/posts/:postId/liked", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      const liked = await storage.hasUserLikedPost(userId, postId);
      res.json({ liked });
    } catch (error) {
      console.error("Error checking like status:", error);
      res.status(500).json({ message: "Failed to check like status" });
    }
  });

  // Reply routes
  app.get("/api/posts/:postId/replies", async (req, res) => {
    try {
      const { postId } = req.params;
      const replies = await storage.getRepliesByPost(postId);
      res.json(replies);
    } catch (error) {
      console.error("Error fetching replies:", error);
      res.status(500).json({ message: "Failed to fetch replies" });
    }
  });

  app.post("/api/posts/:postId/replies", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      
      const replySchema = z.object({
        content: z.string().min(1),
        parentReplyId: z.string().optional().nullable(),
      });
      
      const validationResult = replySchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const reply = await storage.createReply({
        postId,
        authorId: userId,
        content: validationResult.data.content,
        parentReplyId: validationResult.data.parentReplyId,
      });
      res.json(reply);
    } catch (error) {
      console.error("Error creating reply:", error);
      res.status(500).json({ message: "Failed to create reply" });
    }
  });

  // Follow routes
  app.post("/api/users/:userId/follow", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const { userId } = req.params;
      
      if (followerId === userId) {
        return res.status(400).json({ message: "Cannot follow yourself" });
      }
      
      await storage.createFollow(followerId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error following user:", error);
      res.status(500).json({ message: "Failed to follow user" });
    }
  });

  app.delete("/api/users/:userId/follow", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const { userId } = req.params;
      await storage.deleteFollow(followerId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unfollowing user:", error);
      res.status(500).json({ message: "Failed to unfollow user" });
    }
  });

  app.get("/api/users/:userId/following-status", isAuthenticated, async (req: any, res) => {
    try {
      const followerId = req.user.claims.sub;
      const { userId } = req.params;
      const isFollowing = await storage.isFollowing(followerId, userId);
      res.json({ isFollowing });
    } catch (error) {
      console.error("Error checking follow status:", error);
      res.status(500).json({ message: "Failed to check follow status" });
    }
  });

  app.get("/api/users/:userId/followers", async (req, res) => {
    try {
      const followers = await storage.getFollowers(req.params.userId);
      res.json(followers);
    } catch (error) {
      console.error("Error fetching followers:", error);
      res.status(500).json({ message: "Failed to fetch followers" });
    }
  });

  app.get("/api/users/:userId/following", async (req, res) => {
    try {
      const following = await storage.getFollowing(req.params.userId);
      res.json(following);
    } catch (error) {
      console.error("Error fetching following:", error);
      res.status(500).json({ message: "Failed to fetch following" });
    }
  });

  // ==================
  // TXP 2.0 - COMMUNITY ROUTES
  // ==================
  
  // Get all communities
  app.get("/api/communities", async (req, res) => {
    try {
      const { type, universityId, creatorId } = req.query;
      const communities = await storage.getCommunities({
        type: type as string,
        universityId: universityId as string,
        creatorId: creatorId as string,
      });
      res.json(communities);
    } catch (error) {
      console.error("Error fetching communities:", error);
      res.status(500).json({ message: "Failed to fetch communities" });
    }
  });

  // Get user's communities
  app.get("/api/users/:userId/communities", async (req, res) => {
    try {
      const communities = await storage.getUserCommunities(req.params.userId);
      res.json(communities);
    } catch (error) {
      console.error("Error fetching user communities:", error);
      res.status(500).json({ message: "Failed to fetch user communities" });
    }
  });

  // Get current user's communities
  app.get("/api/communities/my", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const communities = await storage.getUserCommunities(userId);
      res.json(communities);
    } catch (error) {
      console.error("Error fetching my communities:", error);
      res.status(500).json({ message: "Failed to fetch communities" });
    }
  });

  // Get community by ID
  app.get("/api/communities/:id", async (req, res) => {
    try {
      const community = await storage.getCommunity(req.params.id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      res.json(community);
    } catch (error) {
      console.error("Error fetching community:", error);
      res.status(500).json({ message: "Failed to fetch community" });
    }
  });

  // Get community by slug
  app.get("/api/communities/slug/:slug", async (req, res) => {
    try {
      const community = await storage.getCommunityBySlug(req.params.slug);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      res.json(community);
    } catch (error) {
      console.error("Error fetching community:", error);
      res.status(500).json({ message: "Failed to fetch community" });
    }
  });

  // Create a community
  app.post("/api/communities", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const communitySchema = z.object({
        name: z.string().min(2).max(100),
        description: z.string().optional(),
        slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
        type: z.enum(["university", "school", "department", "year_group", "interest", "course"]),
        visibility: z.enum(["public", "private", "university_only"]).optional().default("public"),
        universityId: z.string().optional(),
        schoolName: z.string().optional(),
        hashtags: z.array(z.string()).optional(),
        avatarUrl: z.string().optional(),
        coverImageUrl: z.string().optional(),
      });
      
      const validationResult = communitySchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      // Check if slug is already taken
      const existing = await storage.getCommunityBySlug(validationResult.data.slug);
      if (existing) {
        return res.status(400).json({ message: "Community with this slug already exists" });
      }
      
      const community = await storage.createCommunity({
        ...validationResult.data,
        createdById: userId,
        hashtags: validationResult.data.hashtags ? JSON.stringify(validationResult.data.hashtags) : undefined,
      } as any);
      
      // Automatically join creator as owner
      await storage.joinCommunity(community.id, userId, "owner");
      
      res.json(community);
    } catch (error) {
      console.error("Error creating community:", error);
      res.status(500).json({ message: "Failed to create community" });
    }
  });

  // Update community
  app.patch("/api/communities/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // Check if user is owner or admin
      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      
      if (community.createdById !== userId) {
        return res.status(403).json({ message: "Only the community owner can update it" });
      }
      
      const updateSchema = z.object({
        name: z.string().min(2).max(100).optional(),
        description: z.string().optional(),
        visibility: z.enum(["public", "private", "university_only"]).optional(),
        avatarUrl: z.string().optional(),
        coverImageUrl: z.string().optional(),
      });
      
      const validationResult = updateSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const updated = await storage.updateCommunity(id, validationResult.data);
      res.json(updated);
    } catch (error) {
      console.error("Error updating community:", error);
      res.status(500).json({ message: "Failed to update community" });
    }
  });

  // Delete community
  app.delete("/api/communities/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      
      if (community.createdById !== userId) {
        return res.status(403).json({ message: "Only the community owner can delete it" });
      }
      
      await storage.deleteCommunity(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting community:", error);
      res.status(500).json({ message: "Failed to delete community" });
    }
  });

  // Join community
  app.post("/api/communities/:id/join", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      
      // Check if already a member
      const isMember = await storage.isCommunityMember(id, userId);
      if (isMember) {
        return res.status(400).json({ message: "Already a member of this community" });
      }
      
      // Check visibility for joining
      if (community.visibility === "invite_only") {
        return res.status(403).json({ message: "This community is invite-only" });
      }
      
      const member = await storage.joinCommunity(id, userId, "member");
      res.json(member);
    } catch (error) {
      console.error("Error joining community:", error);
      res.status(500).json({ message: "Failed to join community" });
    }
  });

  // Leave community
  app.delete("/api/communities/:id/leave", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const community = await storage.getCommunity(id);
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      
      if (community.createdById === userId) {
        return res.status(400).json({ message: "Community owner cannot leave. Transfer ownership or delete the community." });
      }
      
      await storage.leaveCommunity(id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error leaving community:", error);
      res.status(500).json({ message: "Failed to leave community" });
    }
  });

  // Get community members
  app.get("/api/communities/:id/members", async (req, res) => {
    try {
      const members = await storage.getCommunityMembers(req.params.id);
      res.json(members);
    } catch (error) {
      console.error("Error fetching community members:", error);
      res.status(500).json({ message: "Failed to fetch community members" });
    }
  });

  // Check membership status
  app.get("/api/communities/:id/membership", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const isMember = await storage.isCommunityMember(req.params.id, userId);
      res.json({ isMember });
    } catch (error) {
      console.error("Error checking membership:", error);
      res.status(500).json({ message: "Failed to check membership status" });
    }
  });

  // ==================
  // TXP 2.0 - POST BOOKMARKS
  // ==================
  
  app.post("/api/posts/:postId/bookmark", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      await storage.bookmarkPost(userId, postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error bookmarking post:", error);
      res.status(500).json({ message: "Failed to bookmark post" });
    }
  });

  app.delete("/api/posts/:postId/bookmark", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      await storage.unbookmarkPost(userId, postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing bookmark:", error);
      res.status(500).json({ message: "Failed to remove bookmark" });
    }
  });

  app.get("/api/users/:userId/bookmarked-posts", isAuthenticated, async (req: any, res) => {
    try {
      const posts = await storage.getUserBookmarkedPosts(req.params.userId);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching bookmarked posts:", error);
      res.status(500).json({ message: "Failed to fetch bookmarked posts" });
    }
  });

  // ==================
  // TXP 2.0 - REPOSTS
  // ==================
  
  app.post("/api/posts/:postId/repost", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      const { quote } = req.body;
      await storage.createRepost(userId, postId, quote);
      res.json({ success: true });
    } catch (error) {
      console.error("Error reposting:", error);
      res.status(500).json({ message: "Failed to repost" });
    }
  });

  app.delete("/api/posts/:postId/repost", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.params;
      await storage.deleteRepost(userId, postId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing repost:", error);
      res.status(500).json({ message: "Failed to remove repost" });
    }
  });

  // ==================
  // QUESTION ROUTES (KXP)
  // ==================
  app.get("/api/questions", async (req, res) => {
    try {
      const { stream } = req.query;
      const questions = await storage.getQuestions({
        stream: stream as string,
      });
      res.json(questions);
    } catch (error) {
      console.error("Error fetching questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.post("/api/questions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validationResult = insertQuestionSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const question = await storage.createQuestion({
        ...validationResult.data,
        authorId: userId,
        tags: validationResult.data.tags ? JSON.stringify(validationResult.data.tags) : undefined,
      });
      res.json(question);
    } catch (error) {
      console.error("Error creating question:", error);
      res.status(500).json({ message: "Failed to create question" });
    }
  });

  app.get("/api/questions/:id/answers", async (req, res) => {
    try {
      const answers = await storage.getAnswersByQuestion(req.params.id);
      res.json(answers);
    } catch (error) {
      console.error("Error fetching answers:", error);
      res.status(500).json({ message: "Failed to fetch answers" });
    }
  });

  app.post("/api/answers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validationResult = insertAnswerSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      const answer = await storage.createAnswer({
        ...validationResult.data,
        authorId: userId,
      });
      res.json(answer);
    } catch (error) {
      console.error("Error creating answer:", error);
      res.status(500).json({ message: "Failed to create answer" });
    }
  });

  // ==================
  // SEARCH ROUTES
  // ==================
  app.get("/api/search", async (req, res) => {
    try {
      const { q, type } = req.query;
      
      if (!q || typeof q !== "string") {
        return res.status(400).json({ message: "Search query is required" });
      }
      
      const query = q.trim();
      
      // Search based on type or all
      if (type === "users") {
        const users = await storage.searchUsers(query);
        return res.json({ users, posts: [], communities: [] });
      } else if (type === "posts") {
        const posts = await storage.searchPosts(query);
        return res.json({ users: [], posts, communities: [] });
      } else if (type === "communities") {
        const communities = await storage.searchCommunities(query);
        return res.json({ users: [], posts: [], communities });
      } else {
        // Search all
        const [users, posts, communities] = await Promise.all([
          storage.searchUsers(query),
          storage.searchPosts(query),
          storage.searchCommunities(query),
        ]);
        return res.json({ users, posts, communities });
      }
    } catch (error) {
      console.error("Error searching:", error);
      res.status(500).json({ message: "Failed to search" });
    }
  });

  // ==================
  // NOTIFICATION ROUTES
  // ==================
  app.get("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getNotificationsByUser(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.put("/api/notifications/:id/read", isAuthenticated, async (req, res) => {
    try {
      await storage.markNotificationAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  app.put("/api/notifications/read-all", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.markAllNotificationsAsRead(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ message: "Failed to mark notifications as read" });
    }
  });

  app.get("/api/notifications/unread-count", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error getting unread count:", error);
      res.status(500).json({ message: "Failed to get unread count" });
    }
  });

  // ==================
  // AI TUTOR ROUTES
  // ==================
  app.post("/api/ai-tutor/chat", isAuthenticated, async (req, res) => {
    try {
      const chatSchema = z.object({
        message: z.string().min(1, "Message is required").max(2000, "Message too long"),
      });
      
      const validationResult = chatSchema.safeParse(req.body);
      if (!validationResult.success) {
        const error = fromZodError(validationResult.error);
        return res.status(400).json({ message: error.message });
      }
      
      const { message } = validationResult.data;
      
      // Call OpenAI API
      const openAIResponse = await fetch(`${process.env.AI_INTEGRATIONS_OPENAI_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.AI_INTEGRATIONS_OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4",
          messages: [
            {
              role: "system",
              content: "You are an expert career counselor and educational advisor. Help students with career planning, course selection, skill development, and learning strategies. Be encouraging, practical, and provide actionable advice.",
            },
            {
              role: "user",
              content: message,
            },
          ],
          max_tokens: 500,
        }),
      });

      const data = await openAIResponse.json();
      const response = data.choices?.[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
      
      res.json({ response });
    } catch (error) {
      console.error("Error with AI tutor:", error);
      res.status(500).json({ message: "Failed to get AI response" });
    }
  });

  // ==================
  // ADMIN ROUTES
  // ==================

  // Seed role permissions on first run
  storage.seedRolePermissionsIfEmpty().catch(console.error);

  // Admin: Toggle All Access Mode (persisted to DB)
  app.patch("/api/admin/config", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      const { key, value } = req.body;
      if (!key || typeof value === "undefined") {
        return res.status(400).json({ message: "key and value are required" });
      }
      const allowed = ["allAccessMode"];
      if (!allowed.includes(key)) {
        return res.status(400).json({ message: "Unknown config key" });
      }
      const booleanKeys = ["allAccessMode"];
      if (booleanKeys.includes(key) && value !== "true" && value !== "false") {
        return res.status(400).json({ message: `Value for '${key}' must be 'true' or 'false'` });
      }
      const adminEmail = user.email ?? undefined;
      await storage.setPlatformConfig(String(key), String(value), user.id, adminEmail);
      res.json({ key, value: String(value) });
    } catch (error) {
      console.error("Error updating admin config:", error);
      res.status(500).json({ message: "Failed to update config" });
    }
  });

  app.get("/api/admin/stats", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      // Hard exp_admin check: ALL_ACCESS_MODE must never bypass admin-only data routes
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Admin: Get all users with subscription info
  app.get("/api/admin/subscriptions", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      const allUsers = await storage.getAllUsers();
      const plans = await storage.getSubscriptionPlans();
      const result = await Promise.all(allUsers.map(async (u) => {
        const sub = await storage.getUserSubscription(u.id);
        const plan = sub ? plans.find(p => p.id === sub.planId) : null;
        return {
          id: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          role: u.role,
          subscription: sub || null,
          plan: plan || null,
          tier: plan?.tier || "free",
        };
      }));
      res.json(result);
    } catch (error) {
      console.error("Error fetching admin subscriptions:", error);
      res.status(500).json({ message: "Failed to fetch subscriptions" });
    }
  });

  // Admin: Change a user's subscription plan
  app.patch("/api/admin/subscriptions/:userId", isAuthenticated, async (req: any, res) => {
    try {
      const admin = await storage.getUser(req.user.claims.sub);
      if (admin?.role !== "exp_admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      const { planId } = req.body;
      if (!planId) {
        return res.status(400).json({ message: "planId is required" });
      }
      const oldSub = await storage.getUserSubscription(req.params.userId);
      await storage.setUserSubscriptionPlanWithAudit(
        req.params.userId,
        planId,
        oldSub?.planId ?? null,
        admin.id,
        admin.email ?? undefined,
      );
      res.json({ success: true });
    } catch (error) {
      console.error("Error changing user subscription:", error);
      res.status(500).json({ message: "Failed to change subscription" });
    }
  });

  // Admin: Get all role permissions
  app.get("/api/admin/role-permissions", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      const perms = await storage.getRolePermissions();
      res.json(perms);
    } catch (error) {
      console.error("Error fetching role permissions:", error);
      res.status(500).json({ message: "Failed to fetch role permissions" });
    }
  });

  // Admin: Update a single role permission
  app.patch("/api/admin/role-permissions", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      // Validate role and feature values against known enums to enforce data integrity
      const bodySchema = z.object({
        role: z.enum(PERMISSION_ROLES),
        feature: z.enum(ROLE_FEATURES),
        enabled: z.boolean(),
      });
      const parsed = bodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: fromZodError(parsed.error).message });
      }
      const { role, feature, enabled } = parsed.data;
      const oldEnabled = await storage.checkRoleFeature(role, feature);
      const updated = await storage.upsertRolePermissionWithAudit(
        role,
        feature,
        enabled,
        oldEnabled,
        user.id,
        user.email ?? undefined,
      );
      res.json(updated);
    } catch (error) {
      console.error("Error updating role permission:", error);
      res.status(500).json({ message: "Failed to update role permission" });
    }
  });

  // Admin: Get audit logs
  app.get("/api/admin/audit-logs", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Forbidden" });
      }
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 200);
      const offset = Math.max(0, parseInt(req.query.offset as string) || 0);
      const logs = await storage.getAuditLogs(limit, offset);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  // ==================
  // OBJECT STORAGE ROUTES
  // ==================
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
        requestedPermission: ObjectPermission.READ,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    const uploadURL = await objectStorageService.getObjectEntityUploadURL();
    res.json({ uploadURL });
  });

  app.put("/api/objects/set-acl", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { objectUrl, visibility } = req.body;
      
      const objectStorageService = new ObjectStorageService();
      const objectPath = await objectStorageService.trySetObjectEntityAclPolicy(objectUrl, {
        owner: userId,
        visibility: visibility || "public",
      });

      res.json({ objectPath });
    } catch (error) {
      console.error("Error setting object ACL:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ======================
  // COE (CENTER OF EXCELLENCE) ROUTES
  // ======================
  
  // Get all active COEs
  app.get("/api/coe", async (req, res) => {
    try {
      const coes = await storage.getCOEs();
      res.json(coes);
    } catch (error) {
      console.error("Error fetching COEs:", error);
      res.status(500).json({ message: "Failed to fetch Centers of Excellence" });
    }
  });
  
  // Get single COE by ID
  app.get("/api/coe/:id", async (req, res) => {
    try {
      const coe = await storage.getCOE(req.params.id);
      if (!coe) {
        return res.status(404).json({ message: "Center of Excellence not found" });
      }
      res.json(coe);
    } catch (error) {
      console.error("Error fetching COE:", error);
      res.status(500).json({ message: "Failed to fetch Center of Excellence" });
    }
  });
  
  // Get COE by stream (e.g., cyber_coe, it_coe)
  app.get("/api/coe/stream/:stream", async (req, res) => {
    try {
      const coe = await storage.getCOEByStream(req.params.stream);
      if (!coe) {
        return res.status(404).json({ message: "Center of Excellence not found for this stream" });
      }
      res.json(coe);
    } catch (error) {
      console.error("Error fetching COE by stream:", error);
      res.status(500).json({ message: "Failed to fetch Center of Excellence" });
    }
  });
  
  // Get courses for a specific COE
  app.get("/api/coe/:id/courses", async (req, res) => {
    try {
      const courses = await storage.getCOECourses(req.params.id);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching COE courses:", error);
      res.status(500).json({ message: "Failed to fetch COE courses" });
    }
  });

  // ======================
  // COURSE APPROVAL ROUTES
  // ======================
  
  // Get pending courses (admin/moderator only)
  app.get("/api/courses/pending", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "exp_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const pendingCourses = await storage.getPendingCourses();
      res.json(pendingCourses);
    } catch (error) {
      console.error("Error fetching pending courses:", error);
      res.status(500).json({ message: "Failed to fetch pending courses" });
    }
  });
  
  // Approve a course (admin only)
  app.post("/api/courses/:id/approve", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "exp_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const course = await storage.approveCourse(req.params.id, user.id);
      res.json(course);
    } catch (error) {
      console.error("Error approving course:", error);
      res.status(500).json({ message: "Failed to approve course" });
    }
  });
  
  // Reject a course (admin only)
  app.post("/api/courses/:id/reject", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== "exp_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const { reason } = req.body;
      if (!reason) {
        return res.status(400).json({ message: "Rejection reason is required" });
      }
      
      const course = await storage.rejectCourse(req.params.id, reason);
      res.json(course);
    } catch (error) {
      console.error("Error rejecting course:", error);
      res.status(500).json({ message: "Failed to reject course" });
    }
  });

  // ======================
  // ====================================================
  // EXP EMPLOYER TALENT DISCOVERY & RICH PORTFOLIO (Task #12)
  // ====================================================

  // Public portfolio for any user (learner or otherwise)
  app.get("/api/users/:id/public-profile", async (req, res) => {
    try {
      const portfolio = await storage.getPublicPortfolio(req.params.id);
      if (!portfolio) {
        return res.status(404).json({ message: "Profile not found or private" });
      }
      res.json(portfolio);
    } catch (err) {
      console.error("public-profile error:", err);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  // Update current user's portfolio profile fields
  app.patch("/api/users/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const allowed = [
        "headline", "careerGoals", "techStack",
        "twitterUrl", "linkedinUrl", "githubProfileUrl", "websiteUrl", "devtoUrl",
        "candidateType", "availability", "bio",
      ];
      const updates: Record<string, any> = {};
      for (const key of allowed) {
        if (key in req.body) updates[key] = req.body[key];
      }
      const updated = await storage.updateUserProfile(userId, updates as any);
      res.json(updated);
    } catch (err) {
      console.error("profile patch error:", err);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Get projects for any user
  app.get("/api/users/:id/projects", async (req, res) => {
    try {
      const projects = await storage.getUserProjects(req.params.id);
      res.json(projects);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  // Create a project for current user
  app.post("/api/users/projects", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { technologies, ...rest } = req.body;
      const project = await storage.addUserProject({
        ...rest,
        userId,
        technologies: technologies ? JSON.stringify(technologies) : undefined,
      });
      res.status(201).json(project);
    } catch (err) {
      console.error("create project error:", err);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  // Update a project
  app.patch("/api/users/projects/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { technologies, ...rest } = req.body;
      const project = await storage.updateUserProject(req.params.id, userId, {
        ...rest,
        technologies: technologies !== undefined ? JSON.stringify(technologies) : undefined,
      });
      res.json(project);
    } catch (err) {
      console.error("update project error:", err);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  // Delete a project
  app.delete("/api/users/projects/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteUserProject(req.params.id, userId);
      res.json({ message: "Deleted" });
    } catch (err) {
      res.status(500).json({ message: "Failed to delete project" });
    }
  });

  // External certifications
  app.get("/api/users/:id/external-certs", async (req, res) => {
    try {
      const certs = await storage.getExternalCertifications(req.params.id);
      res.json(certs);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch certifications" });
    }
  });

  app.post("/api/users/external-certs", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { name, issuer, issueDate, credentialUrl } = req.body;
      if (!name || !issuer) {
        return res.status(400).json({ message: "Name and issuer are required" });
      }
      const cert = await storage.addExternalCertification(userId, { name, issuer, issueDate, credentialUrl });
      res.status(201).json(cert);
    } catch (err) {
      res.status(500).json({ message: "Failed to add certification" });
    }
  });

  app.put("/api/users/external-certs/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertExternalCertificationSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: fromZodError(result.error).toString() });
      }
      const { name, issuer, issueDate, credentialUrl } = result.data;
      const updateData: { name?: string; issuer?: string; issueDate?: string; credentialUrl?: string } = {};
      if (name !== undefined) updateData.name = name;
      if (issuer !== undefined) updateData.issuer = issuer;
      if (issueDate !== undefined) updateData.issueDate = issueDate;
      if (credentialUrl !== undefined) updateData.credentialUrl = credentialUrl;
      const cert = await storage.updateExternalCertification(req.params.id, userId, updateData);
      res.json(cert);
    } catch (err: any) {
      const status = err?.status === 404 ? 404 : 500;
      res.status(status).json({ message: err?.message ?? "Failed to update certification" });
    }
  });

  app.delete("/api/users/external-certs/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteExternalCertification(req.params.id, userId);
      res.json({ message: "Deleted" });
    } catch (err) {
      res.status(500).json({ message: "Failed to delete certification" });
    }
  });

  // Education credentials routes
  app.get("/api/users/:id/education", isAuthenticated, async (req: any, res) => {
    try {
      const edu = await storage.getUserEducation(req.params.id);
      res.json(edu);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch education" });
    }
  });

  app.post("/api/users/education", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertUserEducationSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: fromZodError(result.error).message });
      }
      const edu = await storage.addUserEducation(userId, result.data);
      res.status(201).json(edu);
    } catch (err) {
      res.status(500).json({ message: "Failed to add education" });
    }
  });

  app.put("/api/users/education/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = insertUserEducationSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: fromZodError(result.error).message });
      }
      const edu = await storage.updateUserEducation(req.params.id, userId, result.data);
      res.json(edu);
    } catch (err: any) {
      const status = err?.status === 404 ? 404 : 500;
      res.status(status).json({ message: err?.message ?? "Failed to update education" });
    }
  });

  app.delete("/api/users/education/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.deleteUserEducation(req.params.id, userId);
      res.json({ message: "Deleted" });
    } catch (err: any) {
      const status = err?.status === 404 ? 404 : 500;
      res.status(status).json({ message: err?.message ?? "Failed to delete education" });
    }
  });

  // Talent discovery for employers
  app.get("/api/exp/talent", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const viewer = await storage.getUser(userId);
      // DB-backed role permission for talent discovery (ALL_ACCESS_MODE and exp_admin bypass via helper)
      const canDiscoverTalent = await checkRoleFeatureAccess(viewer?.role, "talentDiscovery");
      if (!viewer || !canDiscoverTalent) {
        return res.status(403).json({ message: "Only employers and partners can access the talent directory" });
      }
      const { candidateType, skills, location, availability, certTier, page, limit } = req.query;
      const skillsArr = skills
        ? (Array.isArray(skills) ? skills : (skills as string).split(",")).map((s: string) => s.trim()).filter(Boolean)
        : undefined;
      const pageNum = Math.max(1, parseInt(page as string) || 1);
      const pageSize = Math.min(50, Math.max(1, parseInt(limit as string) || 20));
      const allProfiles = await storage.getTalentProfiles({
        candidateType: candidateType as string,
        skills: skillsArr,
        location: location as string,
        availability: availability as string,
        certTier: certTier as string,
      });
      const total = allProfiles.length;
      const profiles = allProfiles.slice((pageNum - 1) * pageSize, pageNum * pageSize);
      res.json({ data: profiles, total, page: pageNum, limit: pageSize, totalPages: Math.ceil(total / pageSize) });
    } catch (err) {
      console.error("talent search error:", err);
      res.status(500).json({ message: "Failed to fetch talent profiles" });
    }
  });

  // Send connection request to a learner (employer/partner only)
  app.post("/api/exp/connect/:learnerId", isAuthenticated, async (req: any, res) => {
    try {
      const employerId = req.user.claims.sub;
      const sender = await storage.getUser(employerId);
      // DB-backed role permission for talent discovery (ALL_ACCESS_MODE and exp_admin bypass via helper)
      const canConnect = await checkRoleFeatureAccess(sender?.role, "talentDiscovery");
      if (!sender || !canConnect) {
        return res.status(403).json({ message: "Only employers and partners can send connection requests" });
      }
      const { learnerId } = req.params;
      const { message } = req.body;
      if (employerId === learnerId) {
        return res.status(400).json({ message: "Cannot connect with yourself" });
      }
      const connection = await storage.sendTalentConnectionRequest(employerId, learnerId, message);
      res.status(201).json(connection);
    } catch (err) {
      res.status(500).json({ message: "Failed to send connection request" });
    }
  });

  // Get connection status between current user and a learner
  app.get("/api/exp/connect/:learnerId/status", isAuthenticated, async (req: any, res) => {
    try {
      const employerId = req.user.claims.sub;
      const connection = await storage.getTalentConnectionStatus(employerId, req.params.learnerId);
      res.json(connection || null);
    } catch (err) {
      res.status(500).json({ message: "Failed to get connection status" });
    }
  });

  // EXP ACADEMY - JOBS ROUTES
  // ======================
  
  // Get all jobs (defaults to active if not specified)
  app.get("/api/jobs", async (req, res) => {
    try {
      const { status } = req.query;
      const jobs = await storage.getJobs(status as string | undefined);
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });
  
  // Get single job by ID
  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      // Increment views
      await storage.incrementJobViews(req.params.id);
      res.json(job);
    } catch (error) {
      console.error("Error fetching job:", error);
      res.status(500).json({ message: "Failed to fetch job" });
    }
  });
  
  // Create a job posting (employers only)
  app.post("/api/jobs", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || (user.role !== "industry_professional" && user.role !== "industry_partner" && user.role !== "exp_admin")) {
        return res.status(403).json({ message: "Only employers can post jobs" });
      }
      
      const jobData = {
        ...req.body,
        postedById: user.id,
        skillsRequired: req.body.skillsRequired ? JSON.stringify(req.body.skillsRequired) : null,
      };
      
      const job = await storage.createJob(jobData);
      res.status(201).json(job);
    } catch (error) {
      console.error("Error creating job:", error);
      res.status(500).json({ message: "Failed to create job" });
    }
  });
  
  // Update job status
  app.patch("/api/jobs/:id/status", isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      const job = await storage.getJob(req.params.id);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (job.postedById !== user?.id && user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Not authorized" });
      }
      
      const updatedJob = await storage.updateJobStatus(req.params.id, req.body.status);
      res.json(updatedJob);
    } catch (error) {
      console.error("Error updating job status:", error);
      res.status(500).json({ message: "Failed to update job status" });
    }
  });
  
  // Get saved jobs for current user
  app.get("/api/jobs/saved", isAuthenticated, async (req: any, res) => {
    try {
      const savedJobs = await storage.getSavedJobs(req.user.claims.sub);
      res.json(savedJobs);
    } catch (error) {
      console.error("Error fetching saved jobs:", error);
      res.status(500).json({ message: "Failed to fetch saved jobs" });
    }
  });
  
  // Save a job
  app.post("/api/jobs/:id/save", isAuthenticated, async (req: any, res) => {
    try {
      const saved = await storage.saveJob(req.user.claims.sub, req.params.id);
      res.status(201).json(saved);
    } catch (error) {
      console.error("Error saving job:", error);
      res.status(500).json({ message: "Failed to save job" });
    }
  });
  
  // Unsave a job
  app.delete("/api/jobs/:id/save", isAuthenticated, async (req: any, res) => {
    try {
      await storage.unsaveJob(req.user.claims.sub, req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unsaving job:", error);
      res.status(500).json({ message: "Failed to unsave job" });
    }
  });
  
  // Get my job applications
  app.get("/api/jobs/my-applications", isAuthenticated, async (req: any, res) => {
    try {
      const applications = await storage.getMyApplications(req.user.claims.sub);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });
  
  // Apply to a job
  app.post("/api/jobs/:id/apply", isAuthenticated, async (req: any, res) => {
    try {
      const application = await storage.applyToJob({
        ...req.body,
        jobId: req.params.id,
        applicantId: req.user.claims.sub,
      });
      res.status(201).json(application);
    } catch (error) {
      console.error("Error applying to job:", error);
      res.status(500).json({ message: "Failed to apply to job" });
    }
  });
  
  // ======================
  // PORTFOLIO ROUTES
  // ======================
  
  // Get user skills
  app.get("/api/portfolio/skills", isAuthenticated, async (req: any, res) => {
    try {
      const skills = await storage.getUserSkills(req.user.claims.sub);
      res.json(skills);
    } catch (error) {
      console.error("Error fetching skills:", error);
      res.status(500).json({ message: "Failed to fetch skills" });
    }
  });
  
  // Add a skill
  app.post("/api/portfolio/skills", isAuthenticated, async (req: any, res) => {
    try {
      const skill = await storage.addUserSkill({
        ...req.body,
        userId: req.user.claims.sub,
      });
      res.status(201).json(skill);
    } catch (error) {
      console.error("Error adding skill:", error);
      res.status(500).json({ message: "Failed to add skill" });
    }
  });
  
  // Get user projects
  app.get("/api/portfolio/projects", isAuthenticated, async (req: any, res) => {
    try {
      const projects = await storage.getUserProjects(req.user.claims.sub);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });
  
  // Add a project
  app.post("/api/portfolio/projects", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.addUserProject({
        ...req.body,
        userId: req.user.claims.sub,
        technologies: req.body.technologies ? JSON.stringify(req.body.technologies) : null,
      });
      res.status(201).json(project);
    } catch (error) {
      console.error("Error adding project:", error);
      res.status(500).json({ message: "Failed to add project" });
    }
  });
  
  // Get COE experiences for current user
  app.get("/api/portfolio/coe-experiences", isAuthenticated, async (req: any, res) => {
    try {
      const experiences = await storage.getUserCOEExperiences(req.user.claims.sub);
      res.json(experiences);
    } catch (error) {
      console.error("Error fetching COE experiences:", error);
      res.status(500).json({ message: "Failed to fetch COE experiences" });
    }
  });
  
  // Get public portfolio for a user
  app.get("/api/portfolio/:userId", async (req, res) => {
    try {
      const portfolio = await storage.getPublicPortfolio(req.params.userId);
      if (!portfolio) {
        return res.status(404).json({ message: "Portfolio not found" });
      }
      res.json(portfolio);
    } catch (error) {
      console.error("Error fetching portfolio:", error);
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  // ======================
  // KXP ROUTES - KNOWLEDGE EXCHANGE PLATFORM
  // ======================

  // Get papers with search and filters
  app.get("/api/kxp/papers", async (req, res) => {
    try {
      const { search, year, domain, sortBy, limit } = req.query;
      const papers = await storage.getKxpPapers({
        search: search as string,
        year: year as string,
        domain: domain as string,
        sortBy: sortBy as string,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      res.json(papers);
    } catch (error) {
      console.error("Error fetching papers:", error);
      res.status(500).json({ message: "Failed to fetch papers" });
    }
  });

  // Get domain tags
  app.get("/api/kxp/domains", async (req, res) => {
    try {
      const domains = await storage.getKxpDomainTags();
      res.json(domains);
    } catch (error) {
      console.error("Error fetching domains:", error);
      res.status(500).json({ message: "Failed to fetch domains" });
    }
  });

  // Get saved papers for current user
  app.get("/api/kxp/saved-papers", isAuthenticated, async (req: any, res) => {
    try {
      const savedPapers = await storage.getKxpSavedPapers(req.user.claims.sub);
      res.json(savedPapers);
    } catch (error) {
      console.error("Error fetching saved papers:", error);
      res.status(500).json({ message: "Failed to fetch saved papers" });
    }
  });

  // Save a paper
  app.post("/api/kxp/papers/:paperId/save", isAuthenticated, async (req: any, res) => {
    try {
      const saved = await storage.saveKxpPaper(req.user.claims.sub, req.params.paperId);
      res.status(201).json(saved);
    } catch (error) {
      console.error("Error saving paper:", error);
      res.status(500).json({ message: "Failed to save paper" });
    }
  });

  // Unsave a paper
  app.delete("/api/kxp/papers/:paperId/save", isAuthenticated, async (req: any, res) => {
    try {
      await storage.unsaveKxpPaper(req.user.claims.sub, req.params.paperId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unsaving paper:", error);
      res.status(500).json({ message: "Failed to unsave paper" });
    }
  });

  // Get user collections
  app.get("/api/kxp/collections", isAuthenticated, async (req: any, res) => {
    try {
      const collections = await storage.getKxpCollections(req.user.claims.sub);
      res.json(collections);
    } catch (error) {
      console.error("Error fetching collections:", error);
      res.status(500).json({ message: "Failed to fetch collections" });
    }
  });

  // Create a collection
  app.post("/api/kxp/collections", isAuthenticated, async (req: any, res) => {
    try {
      const collection = await storage.createKxpCollection({
        ...req.body,
        userId: req.user.claims.sub,
      });
      res.status(201).json(collection);
    } catch (error) {
      console.error("Error creating collection:", error);
      res.status(500).json({ message: "Failed to create collection" });
    }
  });

  // Get user notes
  app.get("/api/kxp/notes", isAuthenticated, async (req: any, res) => {
    try {
      const notes = await storage.getKxpNotes(req.user.claims.sub);
      res.json(notes);
    } catch (error) {
      console.error("Error fetching notes:", error);
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  // Get chat sessions
  app.get("/api/kxp/chat-sessions", isAuthenticated, async (req: any, res) => {
    try {
      const sessions = await storage.getKxpChatSessions(req.user.claims.sub);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching chat sessions:", error);
      res.status(500).json({ message: "Failed to fetch chat sessions" });
    }
  });

  // Create chat session
  app.post("/api/kxp/chat-sessions", isAuthenticated, async (req: any, res) => {
    try {
      const session = await storage.createKxpChatSession({
        ...req.body,
        userId: req.user.claims.sub,
      });
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating chat session:", error);
      res.status(500).json({ message: "Failed to create chat session" });
    }
  });

  // Get chat messages
  app.get("/api/kxp/chat-sessions/:sessionId/messages", isAuthenticated, async (req: any, res) => {
    try {
      const messages = await storage.getKxpChatMessages(req.params.sessionId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  // Send chat message
  app.post("/api/kxp/chat-sessions/:sessionId/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userMessage = await storage.addKxpChatMessage({
        sessionId: req.params.sessionId,
        role: "user",
        content: req.body.content,
      });
      
      // TODO: Generate AI response using OpenAI
      // For now, return a placeholder response
      const aiMessage = await storage.addKxpChatMessage({
        sessionId: req.params.sessionId,
        role: "assistant",
        content: "I'm your research copilot. This feature will be enhanced with AI-powered responses grounded in your library.",
      });
      
      res.status(201).json({ userMessage, aiMessage });
    } catch (error) {
      console.error("Error sending chat message:", error);
      res.status(500).json({ message: "Failed to send chat message" });
    }
  });

  // Get mentors
  app.get("/api/kxp/mentors", async (req, res) => {
    try {
      const { search, expertise, availability, featured, limit } = req.query;
      const mentors = await storage.getKxpMentors({
        search: search as string,
        expertise: expertise as string,
        availability: availability as string,
        featured: featured === "true",
        limit: limit ? parseInt(limit as string) : undefined,
      });
      res.json(mentors);
    } catch (error) {
      console.error("Error fetching mentors:", error);
      res.status(500).json({ message: "Failed to fetch mentors" });
    }
  });

  // Get webinars
  app.get("/api/kxp/webinars", async (req, res) => {
    try {
      const { search, status, limit } = req.query;
      const webinars = await storage.getKxpWebinars({
        search: search as string,
        status: status as string,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      res.json(webinars);
    } catch (error) {
      console.error("Error fetching webinars:", error);
      res.status(500).json({ message: "Failed to fetch webinars" });
    }
  });

  // Register for webinar
  app.post("/api/kxp/webinars/:webinarId/register", isAuthenticated, async (req: any, res) => {
    try {
      const registration = await storage.registerForKxpWebinar(req.user.claims.sub, req.params.webinarId);
      res.status(201).json(registration);
    } catch (error) {
      console.error("Error registering for webinar:", error);
      res.status(500).json({ message: "Failed to register for webinar" });
    }
  });

  // Create webinar
  app.post("/api/kxp/webinars", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) return res.status(401).json({ message: "Unauthorized" });

      const allowedRoles = ["educator", "industry_professional", "academic_institution", "exp_admin"];
      if (!allowedRoles.includes(user.role || "")) {
        return res.status(403).json({ message: "Only educators, mentors, and partners can host webinars" });
      }

      const webinar = await storage.createKxpWebinar(userId, req.body);
      res.status(201).json(webinar);
    } catch (error) {
      console.error("Error creating webinar:", error);
      res.status(500).json({ message: "Failed to create webinar" });
    }
  });

  // Update webinar status (go live / end / cancel)
  app.patch("/api/kxp/webinars/:id/status", isAuthenticated, async (req: any, res) => {
    try {
      const { status } = req.body;
      if (!["scheduled", "live", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const webinar = await storage.updateKxpWebinarStatus(req.params.id, status);
      res.json(webinar);
    } catch (error) {
      console.error("Error updating webinar status:", error);
      res.status(500).json({ message: "Failed to update webinar status" });
    }
  });

  // Add recording URL to a completed webinar
  app.post("/api/kxp/webinars/:id/recording", isAuthenticated, async (req: any, res) => {
    try {
      const { recordingUrl } = req.body;
      if (!recordingUrl) return res.status(400).json({ message: "recordingUrl is required" });
      const webinar = await storage.addKxpWebinarRecording(req.params.id, recordingUrl);
      res.json(webinar);
    } catch (error) {
      console.error("Error adding recording:", error);
      res.status(500).json({ message: "Failed to add recording" });
    }
  });

  // ======================
  // LXP SHORTS ROUTES
  // ======================

  // List shorts
  app.get("/api/lxp/shorts", async (req, res) => {
    try {
      const { skill, accessType, creatorId, search } = req.query;
      const shorts = await storage.getLxpShorts({
        skill: skill as string,
        accessType: accessType as string,
        creatorId: creatorId as string,
        search: search as string,
      });
      res.json(shorts);
    } catch (error) {
      console.error("Error fetching shorts:", error);
      res.status(500).json({ message: "Failed to fetch shorts" });
    }
  });

  // Get single short
  app.get("/api/lxp/shorts/:id", async (req, res) => {
    try {
      const short = await storage.getLxpShortById(req.params.id);
      if (!short) return res.status(404).json({ message: "Short not found" });
      res.json(short);
    } catch (error) {
      console.error("Error fetching short:", error);
      res.status(500).json({ message: "Failed to fetch short" });
    }
  });

  // Create short (mentors + partners only)
  app.post("/api/lxp/shorts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) return res.status(401).json({ message: "Unauthorized" });

      const allowedRoles = ["educator", "industry_professional", "academic_institution", "exp_admin"];
      if (!allowedRoles.includes(user.role || "")) {
        return res.status(403).json({ message: "Only educators and industry professionals can upload Shorts" });
      }

      // If a live practical is enabled, create a webinar for it first
      let practicalWebinarId: string | undefined;
      if (req.body.practicalsEnabled && req.body.practicalData) {
        const webinar = await storage.createKxpWebinar(userId, {
          ...req.body.practicalData,
          visibility: "public",
        });
        practicalWebinarId = webinar.id;
      }

      const short = await storage.createLxpShort(userId, {
        ...req.body,
        practicalWebinarId,
      });
      res.status(201).json(short);
    } catch (error) {
      console.error("Error creating short:", error);
      res.status(500).json({ message: "Failed to create short" });
    }
  });

  // Register for a short's live practical
  app.post("/api/lxp/shorts/:id/register-practical", isAuthenticated, async (req: any, res) => {
    try {
      const reg = await storage.registerForLxpShortPractical(req.user.claims.sub, req.params.id);
      res.status(201).json(reg);
    } catch (error) {
      console.error("Error registering for practical:", error);
      res.status(500).json({ message: "Failed to register" });
    }
  });

  // Get projects
  app.get("/api/kxp/projects", isAuthenticated, async (req: any, res) => {
    try {
      const { search, filter } = req.query;
      const projects = await storage.getKxpProjects(req.user.claims.sub, {
        search: search as string,
        filter: filter as string,
      });
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  // Create project
  app.post("/api/kxp/projects", isAuthenticated, async (req: any, res) => {
    try {
      const project = await storage.createKxpProject({
        ...req.body,
        ownerId: req.user.claims.sub,
        tags: req.body.tags ? JSON.stringify(req.body.tags) : null,
      });
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ message: "Failed to create project" });
    }
  });

  // ======================
  // SUBSCRIPTION ROUTES
  // ======================

  // Get subscription config (ALL_ACCESS_MODE flag)
  // DB value takes priority when explicitly set; env var is the fallback default.
  app.get("/api/subscriptions/config", async (req, res) => {
    try {
      const allAccessMode = await isAllAccessMode();
      res.json({ allAccessMode });
    } catch (error) {
      console.error("Error fetching subscription config:", error);
      res.json({ allAccessMode: process.env.ALL_ACCESS_MODE === "true" });
    }
  });

  // Get all subscription plans
  app.get("/api/subscriptions/plans", async (req, res) => {
    try {
      const plans = await storage.getSubscriptionPlans();
      res.json(plans);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ message: "Failed to fetch subscription plans" });
    }
  });

  // Get current user's subscription
  app.get("/api/subscriptions/my-subscription", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const subscription = await storage.getUserSubscription(userId);
      if (!subscription) {
        return res.json({ tier: "free", subscription: null });
      }
      const plan = await storage.getSubscriptionPlan(subscription.planId);
      res.json({ tier: plan?.tier || "free", subscription, plan });
    } catch (error) {
      console.error("Error fetching user subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  // Create or upgrade subscription
  app.post("/api/subscriptions/subscribe", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { planId, paymentMethod } = req.body;
      
      // Check if user already has an active subscription
      const existingSubscription = await storage.getUserSubscription(userId);
      if (existingSubscription) {
        // Update existing subscription
        const updated = await storage.updateUserSubscription(existingSubscription.id, {
          planId,
          paymentMethod,
          status: "active",
          startDate: new Date(),
        });
        return res.json(updated);
      }
      
      // Create new subscription
      const subscription = await storage.createUserSubscription({
        userId,
        planId,
        paymentMethod,
        status: "active",
        startDate: new Date(),
        autoRenew: true,
      });
      res.status(201).json(subscription);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Failed to create subscription" });
    }
  });

  // Cancel subscription
  app.post("/api/subscriptions/cancel", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const subscription = await storage.getUserSubscription(userId);
      if (!subscription) {
        return res.status(404).json({ message: "No active subscription found" });
      }
      await storage.cancelUserSubscription(subscription.id);
      res.json({ message: "Subscription cancelled successfully" });
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      res.status(500).json({ message: "Failed to cancel subscription" });
    }
  });

  // Check subscription feature access
  app.get("/api/subscriptions/check-feature/:feature", isAuthenticated, async (req: any, res) => {
    try {
      if (await isAllAccessMode()) {
        return res.json({ hasAccess: true });
      }
      const hasAccess = await storage.checkSubscriptionFeature(req.user.claims.sub, req.params.feature);
      res.json({ hasAccess });
    } catch (error) {
      console.error("Error checking feature access:", error);
      res.status(500).json({ message: "Failed to check feature access" });
    }
  });

  // ======================
  // PARTNER PROFILE ROUTES
  // ======================

  // Get current user's partner profile
  app.get("/api/partners/my-profile", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching partner profile:", error);
      res.status(500).json({ message: "Failed to fetch partner profile" });
    }
  });

  // Create partner profile
  app.post("/api/partners/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if partner profile already exists
      const existingProfile = await storage.getPartnerProfile(userId);
      if (existingProfile) {
        return res.status(400).json({ message: "Partner profile already exists" });
      }
      
      const profile = await storage.createPartnerProfile({
        ...req.body,
        userId,
        verificationStatus: "pending",
      });
      res.status(201).json(profile);
    } catch (error) {
      console.error("Error creating partner profile:", error);
      res.status(500).json({ message: "Failed to create partner profile" });
    }
  });

  // Update partner profile (only own profile)
  app.patch("/api/partners/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getPartnerProfile(userId);
      if (!profile) {
        return res.status(404).json({ message: "Partner profile not found" });
      }
      // Ownership check - only update own profile
      if (profile.userId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this profile" });
      }
      // Don't allow updating verification status through this endpoint
      const { verificationStatus, ...safeData } = req.body;
      const updated = await storage.updatePartnerProfile(profile.id, safeData);
      res.json(updated);
    } catch (error) {
      console.error("Error updating partner profile:", error);
      res.status(500).json({ message: "Failed to update partner profile" });
    }
  });

  // Get all partner profiles (admin only)
  app.get("/api/admin/partners", isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is an admin
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const { type, verificationStatus } = req.query;
      const profiles = await storage.getPartnerProfiles({
        type: type as string,
        verificationStatus: verificationStatus as string,
      });
      res.json(profiles);
    } catch (error) {
      console.error("Error fetching partner profiles:", error);
      res.status(500).json({ message: "Failed to fetch partner profiles" });
    }
  });

  // ======================
  // INDUSTRY PARTNER COURSE ROUTES
  // ======================

  // Get my industry partner courses
  app.get("/api/partners/courses", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      if (!profile || profile.partnerType !== "industry_partner") {
        return res.status(403).json({ message: "Only industry partners can access this" });
      }
      const courses = await storage.getIndustryPartnerCourses(profile.id);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching partner courses:", error);
      res.status(500).json({ message: "Failed to fetch partner courses" });
    }
  });

  // Create industry partner course
  app.post("/api/partners/courses", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      const allAccess = await isAllAccessMode();
      // ALL_ACCESS_MODE bypasses partnerType restriction for testing
      if (!allAccess && (!profile || profile.partnerType !== "industry_partner")) {
        return res.status(403).json({ message: "Only industry partners can create courses" });
      }
      
      // DB-backed role permission for course upload (ALL_ACCESS_MODE and exp_admin bypass via helper)
      const partnerUser = await storage.getUser(req.user.claims.sub);
      const canUpload = await checkRoleFeatureAccess(partnerUser?.role, "courseUpload");
      if (!canUpload) {
        return res.status(403).json({ message: "Your role does not have permission to upload courses" });
      }
      
      // Check subscription for course creation (ALL_ACCESS_MODE bypasses)
      const hasAccess = await checkFeatureAccess(req.user.claims.sub, "courseUpload");
      if (!hasAccess) {
        return res.status(403).json({ message: "Pro or Premium subscription required to upload courses" });
      }
      
      // In ALL_ACCESS_MODE without a partner profile, return mock success to avoid FK constraint errors
      if (allAccess && !profile) {
        return res.status(201).json({ id: "all-access-mock", message: "All-access mode: course upload bypassed", ...req.body });
      }
      const course = await storage.createIndustryPartnerCourse({
        ...req.body,
        partnerId: profile!.id,
        approvalStatus: "pending",
      });
      res.status(201).json(course);
    } catch (error) {
      console.error("Error creating partner course:", error);
      res.status(500).json({ message: "Failed to create partner course" });
    }
  });

  // Get pending partner courses (admin only)
  app.get("/api/admin/partner-courses/pending", isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is an admin
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const courses = await storage.getPendingIndustryPartnerCourses();
      res.json(courses);
    } catch (error) {
      console.error("Error fetching pending courses:", error);
      res.status(500).json({ message: "Failed to fetch pending courses" });
    }
  });

  // Approve/reject partner course (admin only)
  app.patch("/api/admin/partner-courses/:id/review", isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is an admin
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const { approvalStatus, rejectionReason } = req.body;
      const course = await storage.updateIndustryPartnerCourse(req.params.id, {
        approvalStatus,
        rejectionReason,
        reviewedBy: req.user.claims.sub,
        reviewedAt: new Date(),
      });
      res.json(course);
    } catch (error) {
      console.error("Error reviewing course:", error);
      res.status(500).json({ message: "Failed to review course" });
    }
  });

  // ======================
  // COE HUB ROUTES
  // ======================

  // Get all COE Hubs
  app.get("/api/coe-hubs", async (req, res) => {
    try {
      const { location, isActive } = req.query;
      const hubs = await storage.getCoeHubs({
        location: location as string,
        isActive: isActive === "true",
      });
      res.json(hubs);
    } catch (error) {
      console.error("Error fetching COE Hubs:", error);
      res.status(500).json({ message: "Failed to fetch COE Hubs" });
    }
  });

  // Get single COE Hub
  app.get("/api/coe-hubs/:id", async (req, res) => {
    try {
      const hub = await storage.getCoeHub(req.params.id);
      if (!hub) {
        return res.status(404).json({ message: "COE Hub not found" });
      }
      res.json(hub);
    } catch (error) {
      console.error("Error fetching COE Hub:", error);
      res.status(500).json({ message: "Failed to fetch COE Hub" });
    }
  });

  // Apply to COE Hub (institution partners)
  app.post("/api/coe-hubs/apply", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      const allAccess = await isAllAccessMode();
      // ALL_ACCESS_MODE bypasses partnerType restriction for testing
      if (!allAccess && (!profile || profile.partnerType !== "institution_partner")) {
        return res.status(403).json({ message: "Only institution partners can apply to COE Hubs" });
      }
      
      // DB-backed role permission for COE Hub access (ALL_ACCESS_MODE and exp_admin bypass via helper)
      const coeUser = await storage.getUser(req.user.claims.sub);
      const canAccessCoe = await checkRoleFeatureAccess(coeUser?.role, "coeHubAccess");
      if (!canAccessCoe) {
        return res.status(403).json({ message: "Your role does not have permission to access COE Hubs" });
      }
      
      // Check subscription for COE Hub access (ALL_ACCESS_MODE bypasses)
      const hasAccess = await checkFeatureAccess(req.user.claims.sub, "coeHubAccess");
      if (!hasAccess) {
        return res.status(403).json({ message: "Pro or Premium subscription required for COE Hub access" });
      }
      
      // In ALL_ACCESS_MODE without a partner profile, return mock success to avoid FK constraint errors
      if (allAccess && !profile) {
        return res.status(201).json({ id: "all-access-mock", message: "All-access mode: COE hub application bypassed", ...req.body });
      }
      const application = await storage.createCoeHubApplication({
        ...req.body,
        applicantId: profile!.id,
        applicationStatus: "submitted",
      });
      res.status(201).json(application);
    } catch (error) {
      console.error("Error applying to COE Hub:", error);
      res.status(500).json({ message: "Failed to apply to COE Hub" });
    }
  });

  // Get my COE Hub applications
  app.get("/api/coe-hubs/my-applications", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      if (!profile) {
        return res.json([]);
      }
      const applications = await storage.getCoeHubApplications(undefined, profile.id);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching COE Hub applications:", error);
      res.status(500).json({ message: "Failed to fetch COE Hub applications" });
    }
  });

  // Review COE Hub application (admin only)
  app.patch("/api/admin/coe-hub-applications/:id/review", isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is an admin
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const { applicationStatus, rejectionReason } = req.body;
      const application = await storage.updateCoeHubApplication(req.params.id, {
        applicationStatus,
        rejectionReason,
        reviewedBy: req.user.claims.sub,
        reviewedAt: new Date(),
      });
      
      // If approved, create membership
      if (applicationStatus === "approved" && application.hubId) {
        await storage.createCoeHubMembership({
          hubId: application.hubId,
          partnerId: application.applicantId,
          membershipStatus: "active",
          startDate: new Date(),
          applicationId: application.id,
        });
      }
      
      res.json(application);
    } catch (error) {
      console.error("Error reviewing COE Hub application:", error);
      res.status(500).json({ message: "Failed to review application" });
    }
  });

  // Get my COE Hub memberships
  app.get("/api/coe-hubs/my-memberships", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      if (!profile) {
        return res.json([]);
      }
      const memberships = await storage.getCoeHubMemberships(undefined, profile.id);
      res.json(memberships);
    } catch (error) {
      console.error("Error fetching COE Hub memberships:", error);
      res.status(500).json({ message: "Failed to fetch COE Hub memberships" });
    }
  });

  // ======================
  // MICRO-DEGREE PROGRAM ROUTES
  // ======================

  // Get all micro-degree programs (public)
  app.get("/api/micro-degrees", async (req, res) => {
    try {
      const { approvalStatus } = req.query;
      const programs = await storage.getMicroDegreePrograms({
        approvalStatus: approvalStatus as string || "approved",
      });
      res.json(programs);
    } catch (error) {
      console.error("Error fetching micro-degree programs:", error);
      res.status(500).json({ message: "Failed to fetch micro-degree programs" });
    }
  });

  // Get single micro-degree program
  app.get("/api/micro-degrees/:id", async (req, res) => {
    try {
      const program = await storage.getMicroDegreeProgram(req.params.id);
      if (!program) {
        return res.status(404).json({ message: "Micro-degree program not found" });
      }
      res.json(program);
    } catch (error) {
      console.error("Error fetching micro-degree program:", error);
      res.status(500).json({ message: "Failed to fetch micro-degree program" });
    }
  });

  // Get my micro-degree programs (academic institutions)
  app.get("/api/partners/micro-degrees", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      if (!profile || profile.partnerType !== "academic_institution") {
        return res.status(403).json({ message: "Only academic institutions can access this" });
      }
      const programs = await storage.getMicroDegreePrograms({ institutionId: profile.id });
      res.json(programs);
    } catch (error) {
      console.error("Error fetching partner micro-degrees:", error);
      res.status(500).json({ message: "Failed to fetch micro-degree programs" });
    }
  });

  // Create micro-degree program
  app.post("/api/partners/micro-degrees", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      const allAccess = await isAllAccessMode();
      // ALL_ACCESS_MODE bypasses partnerType restriction for testing
      if (!allAccess && (!profile || profile.partnerType !== "academic_institution")) {
        return res.status(403).json({ message: "Only academic institutions can create micro-degree programs" });
      }
      
      // DB-backed role permission for micro-degree access (ALL_ACCESS_MODE and exp_admin bypass via helper)
      const mdUser = await storage.getUser(req.user.claims.sub);
      const canCreateMd = await checkRoleFeatureAccess(mdUser?.role, "microDegreeAccess");
      if (!canCreateMd) {
        return res.status(403).json({ message: "Your role does not have permission to create micro-degree programs" });
      }
      
      // Check subscription for micro-degree creation (ALL_ACCESS_MODE bypasses)
      const hasAccess = await checkFeatureAccess(req.user.claims.sub, "microDegreeAccess");
      if (!hasAccess) {
        return res.status(403).json({ message: "Premium subscription required to create micro-degree programs" });
      }
      
      // In ALL_ACCESS_MODE without a partner profile, return mock success to avoid FK constraint errors
      if (allAccess && !profile) {
        return res.status(201).json({ id: "all-access-mock", message: "All-access mode: micro-degree creation bypassed", ...req.body });
      }
      const program = await storage.createMicroDegreeProgram({
        ...req.body,
        institutionId: profile!.id,
        approvalStatus: "draft",
      });
      res.status(201).json(program);
    } catch (error) {
      console.error("Error creating micro-degree program:", error);
      res.status(500).json({ message: "Failed to create micro-degree program" });
    }
  });

  // Update micro-degree program (only own programs)
  app.patch("/api/partners/micro-degrees/:id", isAuthenticated, async (req: any, res) => {
    try {
      const profile = await storage.getPartnerProfile(req.user.claims.sub);
      if (!profile || profile.partnerType !== "academic_institution") {
        return res.status(403).json({ message: "Only academic institutions can update micro-degree programs" });
      }
      // Verify ownership
      const existingProgram = await storage.getMicroDegreeProgram(req.params.id);
      if (!existingProgram || existingProgram.institutionId !== profile.id) {
        return res.status(403).json({ message: "Not authorized to update this program" });
      }
      // Don't allow updating approval status through this endpoint
      const { approvalStatus, approvedBy, approvedAt, ...safeData } = req.body;
      const program = await storage.updateMicroDegreeProgram(req.params.id, safeData);
      res.json(program);
    } catch (error) {
      console.error("Error updating micro-degree program:", error);
      res.status(500).json({ message: "Failed to update micro-degree program" });
    }
  });

  // Review micro-degree program (admin only)
  app.patch("/api/admin/micro-degrees/:id/review", isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is an admin
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== "exp_admin") {
        return res.status(403).json({ message: "Admin access required" });
      }
      const { approvalStatus, rejectionReason } = req.body;
      const program = await storage.updateMicroDegreeProgram(req.params.id, {
        approvalStatus,
        rejectionReason,
        approvedBy: approvalStatus === "approved" ? req.user.claims.sub : null,
        approvedAt: approvalStatus === "approved" ? new Date() : null,
      });
      res.json(program);
    } catch (error) {
      console.error("Error reviewing micro-degree program:", error);
      res.status(500).json({ message: "Failed to review micro-degree program" });
    }
  });

  // Enroll in micro-degree program
  app.post("/api/micro-degrees/:id/enroll", isAuthenticated, async (req: any, res) => {
    try {
      const enrollment = await storage.createMicroDegreeEnrollment({
        programId: req.params.id,
        studentId: req.user.claims.sub,
        enrollmentStatus: "enrolled",
        enrollmentDate: new Date(),
      });
      res.status(201).json(enrollment);
    } catch (error) {
      console.error("Error enrolling in micro-degree:", error);
      res.status(500).json({ message: "Failed to enroll in micro-degree program" });
    }
  });

  // Get my micro-degree enrollments
  app.get("/api/micro-degrees/my-enrollments", isAuthenticated, async (req: any, res) => {
    try {
      const enrollments = await storage.getMicroDegreeEnrollments(undefined, req.user.claims.sub);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  // ======================
  // SEMPI + THREAD EXCHANGE ROUTES
  // ======================

  // Get SEMPI data for a post
  app.get("/api/posts/:id/sempi", async (req, res) => {
    try {
      const sempi = await storage.getSempiForPost(req.params.id);
      res.json(sempi);
    } catch (error) {
      console.error("Error fetching SEMPI for post:", error);
      res.status(500).json({ message: "Failed to fetch SEMPI data" });
    }
  });

  // Get SEMPI data for a thread
  app.get("/api/threads/:id/sempi", async (req, res) => {
    try {
      const sempi = await storage.getSempiForThread(req.params.id);
      res.json(sempi);
    } catch (error) {
      console.error("Error fetching SEMPI for thread:", error);
      res.status(500).json({ message: "Failed to fetch SEMPI data" });
    }
  });

  // List threads (with optional search/tag filter)
  app.get("/api/threads", async (req, res) => {
    try {
      const { search, tag } = req.query as { search?: string; tag?: string };
      const threadList = await storage.getThreads({ search, tag });

      // Enrich with author info and sempi
      const enriched = await Promise.all(
        threadList.map(async (thread) => {
          const author = await storage.getUser(thread.authorId);
          const sempi = await storage.getSempiForThread(thread.id);
          return {
            ...thread,
            author: author ? {
              id: author.id,
              firstName: author.firstName,
              lastName: author.lastName,
              profileImageUrl: author.profileImageUrl,
              role: author.role,
            } : null,
            sempi,
          };
        })
      );

      res.json(enriched);
    } catch (error) {
      console.error("Error fetching threads:", error);
      res.status(500).json({ message: "Failed to fetch threads" });
    }
  });

  // Get single thread with replies
  app.get("/api/threads/:id", async (req, res) => {
    try {
      const thread = await storage.getThread(req.params.id);
      if (!thread) {
        return res.status(404).json({ message: "Thread not found" });
      }
      const author = await storage.getUser(thread.authorId);
      const rawReplies = await storage.getThreadReplies(req.params.id);
      const sempi = await storage.getSempiForThread(req.params.id);

      const enrichedReplies = await Promise.all(
        rawReplies.map(async (reply) => {
          const replyAuthor = await storage.getUser(reply.authorId);
          return {
            ...reply,
            author: replyAuthor ? {
              id: replyAuthor.id,
              firstName: replyAuthor.firstName,
              lastName: replyAuthor.lastName,
              profileImageUrl: replyAuthor.profileImageUrl,
              role: replyAuthor.role,
            } : null,
          };
        })
      );

      res.json({
        ...thread,
        author: author ? {
          id: author.id,
          firstName: author.firstName,
          lastName: author.lastName,
          profileImageUrl: author.profileImageUrl,
          role: author.role,
        } : null,
        replies: enrichedReplies,
        sempi,
      });
    } catch (error) {
      console.error("Error fetching thread:", error);
      res.status(500).json({ message: "Failed to fetch thread" });
    }
  });

  // Create a thread
  app.post("/api/threads", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { title, content, tags, communityId } = req.body;
      if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({ message: "Title and content are required" });
      }
      const thread = await storage.createThread({
        authorId: userId,
        title: title.trim(),
        content: content.trim(),
        tags: Array.isArray(tags) ? tags : [],
        communityId: communityId || null,
      });
      const author = await storage.getUser(userId);
      res.status(201).json({
        ...thread,
        author: author ? {
          id: author.id,
          firstName: author.firstName,
          lastName: author.lastName,
          profileImageUrl: author.profileImageUrl,
          role: author.role,
        } : null,
        sempi: { S: 0, E: 0, M: 0, P: 0, I: 0 },
      });
    } catch (error) {
      console.error("Error creating thread:", error);
      res.status(500).json({ message: "Failed to create thread" });
    }
  });

  // Add a reply to a thread
  app.post("/api/threads/:id/replies", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { content } = req.body;
      if (!content?.trim()) {
        return res.status(400).json({ message: "Reply content is required" });
      }
      const thread = await storage.getThread(req.params.id);
      if (!thread) {
        return res.status(404).json({ message: "Thread not found" });
      }
      const reply = await storage.createThreadReply({
        threadId: req.params.id,
        authorId: userId,
        content: content.trim(),
      });
      const author = await storage.getUser(userId);
      res.status(201).json({
        ...reply,
        author: author ? {
          id: author.id,
          firstName: author.firstName,
          lastName: author.lastName,
          profileImageUrl: author.profileImageUrl,
          role: author.role,
        } : null,
      });
    } catch (error) {
      console.error("Error creating thread reply:", error);
      res.status(500).json({ message: "Failed to create reply" });
    }
  });

  // ======================
  // PEER SUGGESTIONS (Study Partners)
  // ======================

  app.get("/api/txp/peer-suggestions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const suggestions = await storage.getPeerSuggestions(userId, 5);
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching peer suggestions:", error);
      res.status(500).json({ message: "Failed to fetch peer suggestions" });
    }
  });

  // ======================
  // RELATED THREADS (Conversation Intelligence)
  // ======================

  app.get("/api/threads/:id/related", async (req, res) => {
    try {
      const related = await storage.getRelatedThreads(req.params.id, 3);
      res.json(related);
    } catch (error) {
      console.error("Error fetching related threads:", error);
      res.status(500).json({ message: "Failed to fetch related threads" });
    }
  });

  // ======================
  // STUDY CIRCLES ROUTES
  // ======================

  // List all circles + user's circles
  app.get("/api/circles", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const [myCircles, allCircles] = await Promise.all([
        storage.getUserCircles(userId),
        storage.getStudyCircles(userId),
      ]);
      res.json({ myCircles, allCircles });
    } catch (error) {
      console.error("Error fetching circles:", error);
      res.status(500).json({ message: "Failed to fetch circles" });
    }
  });

  // Create a circle
  app.post("/api/circles", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { name, description, courseId, courseName, visibility } = req.body;
      if (!name?.trim()) return res.status(400).json({ message: "Circle name is required" });

      const circle = await storage.createStudyCircle({
        name: name.trim(),
        description: description?.trim(),
        courseId: courseId || null,
        courseName: courseName?.trim() || null,
        creatorId: userId,
        visibility: visibility || "open",
      });
      res.status(201).json(circle);
    } catch (error) {
      console.error("Error creating circle:", error);
      res.status(500).json({ message: "Failed to create circle" });
    }
  });

  // Get single circle with members
  app.get("/api/circles/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const circle = await storage.getStudyCircle(req.params.id);
      if (!circle) return res.status(404).json({ message: "Circle not found" });

      const [members, isMember] = await Promise.all([
        storage.getCircleMembers(req.params.id),
        storage.isCircleMember(req.params.id, userId),
      ]);

      res.json({ ...circle, members, isMember });
    } catch (error) {
      console.error("Error fetching circle:", error);
      res.status(500).json({ message: "Failed to fetch circle" });
    }
  });

  // Join a circle
  app.post("/api/circles/:id/join", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = await storage.joinStudyCircle(req.params.id, userId);
      if (!result.success) return res.status(400).json({ message: result.message });
      res.json({ success: true });
    } catch (error) {
      console.error("Error joining circle:", error);
      res.status(500).json({ message: "Failed to join circle" });
    }
  });

  // Leave a circle
  app.delete("/api/circles/:id/leave", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.leaveStudyCircle(req.params.id, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error leaving circle:", error);
      res.status(500).json({ message: "Failed to leave circle" });
    }
  });

  // Get circle posts
  app.get("/api/circles/:id/posts", isAuthenticated, async (req: any, res) => {
    try {
      const posts = await storage.getCirclePosts(req.params.id);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching circle posts:", error);
      res.status(500).json({ message: "Failed to fetch circle posts" });
    }
  });

  // Post to circle
  app.post("/api/circles/:id/posts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { content } = req.body;
      if (!content?.trim()) return res.status(400).json({ message: "Content is required" });

      const isMember = await storage.isCircleMember(req.params.id, userId);
      if (!isMember) return res.status(403).json({ message: "You must be a member to post" });

      const post = await storage.createCirclePost({
        circleId: req.params.id,
        authorId: userId,
        content: content.trim(),
      });
      const author = await storage.getUser(userId);
      res.status(201).json({
        ...post,
        author: author ? { id: author.id, firstName: author.firstName, lastName: author.lastName, profileImageUrl: author.profileImageUrl, role: author.role } : null,
      });
    } catch (error) {
      console.error("Error creating circle post:", error);
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  // Get LXP courses user is enrolled in (for circle creation dropdown)
  app.get("/api/lxp/my-enrolled-courses", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const userEnrollments = await storage.getEnrollmentsByLearner(userId);
      const courseData = await Promise.all(
        userEnrollments.map(e => storage.getCourse(e.courseId))
      );
      res.json(courseData.filter(Boolean).map(c => ({ id: c!.id, title: c!.title })));
    } catch (error) {
      console.error("Error fetching enrolled courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  // ======================
  // COX (CYBERTECH ENTERPRISE) ROUTES
  // ======================

  // Hardcoded agent metadata for the CyberTech Enterprise virtual company
  const COX_AGENTS = [
    { slug: "priya", name: "Priya Sharma", title: "HR Manager", icon: "👩‍💼", color: "pink" },
    { slug: "sophia", name: "Sophia Nakamura", title: "CEO", icon: "👑", color: "gold" },
    { slug: "marcus", name: "Marcus Reid", title: "CISO", icon: "🛡️", color: "blue" },
    { slug: "daniel", name: "Daniel Okafor", title: "Security Manager", icon: "⚙️", color: "gray" },
    { slug: "zara", name: "Zara Khan", title: "SOC Lead", icon: "📡", color: "cyan" },
    { slug: "kevin", name: "Kevin Torres", title: "SOC Analyst L2", icon: "🔎", color: "green" },
    { slug: "aisha", name: "Aisha Patel", title: "SOC Analyst L1", icon: "🔍", color: "green" },
    { slug: "ghost", name: "Ghost", title: "Penetration Tester", icon: "👻", color: "red" },
    { slug: "echo", name: "Echo", title: "Threat Intel Analyst", icon: "📡", color: "purple" },
    { slug: "blaze", name: "Blaze", title: "Incident Responder", icon: "🔥", color: "orange" },
    { slug: "nyx", name: "Nyx", title: "Cloud Security Engineer", icon: "☁️", color: "blue" },
    { slug: "iris", name: "Iris", title: "GRC Analyst", icon: "📜", color: "teal" },
  ];

  // GET /api/cox/agents - Returns all 12 agents with metadata
  app.get("/api/cox/agents", isAuthenticated, async (req: any, res) => {
    res.json(COX_AGENTS);
  });

  // POST /api/cox/chat - Proxy SSE streaming chat to the CyberTech VM
  app.post("/api/cox/chat", isAuthenticated, async (req: any, res) => {
    try {
      const { agent, message } = req.body;
      if (!agent || !message) {
        return res.status(400).json({ message: "agent and message are required" });
      }

      // Set SSE headers
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders();

      // AI VM reached via its Tailscale IP (both VMs are on the same tailnet)
      const aiVmBase = process.env.AI_VM_URL || "http://100.66.17.64:8000";
      const vmUrl = `${aiVmBase}/chat/stream`;

      const upstream = await fetch(vmUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent, message }),
      });

      if (!upstream.ok) {
        res.write(`data: ${JSON.stringify({ content: "Sorry, the AI backend is temporarily unavailable. Please try again later.", agent: "System" })}\n\n`);
        res.write("data: [DONE]\n\n");
        res.end();
        return;
      }

      if (!upstream.body) {
        res.write("data: [DONE]\n\n");
        res.end();
        return;
      }

      // Stream the upstream SSE response directly to the client
      const reader = (upstream.body as any).getReader();
      const decoder = new TextDecoder();

      const pump = async () => {
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              res.end();
              break;
            }
            const chunk = decoder.decode(value, { stream: true });
            res.write(chunk);
          }
        } catch (streamError) {
          console.error("COX chat stream error:", streamError);
          res.end();
        }
      };

      // If the client disconnects, abort the upstream read
      req.on("close", () => {
        try { reader.cancel(); } catch {}
      });

      await pump();
    } catch (error) {
      console.error("Error in COX chat proxy:", error);
      // If headers already sent, just end; otherwise send error
      if (!res.headersSent) {
        res.status(500).json({ message: "Failed to connect to CyberTech AI backend" });
      } else {
        res.end();
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
