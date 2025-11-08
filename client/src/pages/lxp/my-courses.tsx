// My Courses - View enrolled courses and submit missions
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Link } from "wouter";
import { ChevronLeft, Rocket, Trophy, CheckCircle2, Timer, Send, GraduationCap, UserRoundCheck, Zap, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Enrollment, Course, Mission, Submission } from "@shared/schema";

interface EnrollmentWithCourse extends Enrollment {
  course?: Course;
}

export default function MyCourses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [submissionContent, setSubmissionContent] = useState("");

  const { data: enrollments = [], isLoading: enrollmentsLoading } = useQuery<EnrollmentWithCourse[]>({
    queryKey: ["/api/enrollments"],
    queryFn: async () => {
      const enrollmentsResponse = await fetch("/api/enrollments");
      if (!enrollmentsResponse.ok) throw new Error("Failed to fetch enrollments");
      const enrollmentsData: Enrollment[] = await enrollmentsResponse.json();
      
      // Fetch course details for each enrollment
      const enrollmentsWithCourses = await Promise.all(
        enrollmentsData.map(async (enrollment) => {
          try {
            const courseResponse = await fetch(`/api/courses/${enrollment.courseId}`);
            if (courseResponse.ok) {
              const course = await courseResponse.json();
              return { ...enrollment, course };
            }
          } catch (error) {
            console.error("Error fetching course:", error);
          }
          return enrollment;
        })
      );
      
      return enrollmentsWithCourses;
    },
  });

  const { data: submissions = [] } = useQuery<Submission[]>({
    queryKey: ["/api/submissions"],
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { missionId: string; content: string }) => {
      await apiRequest("POST", "/api/submissions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/submissions"] });
      setSelectedMission(null);
      setSubmissionContent("");
      toast({
        title: "Submission sent!",
        description: "Your work has been submitted for assessment",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!selectedMission || !submissionContent.trim()) return;
    submitMutation.mutate({
      missionId: selectedMission.id,
      content: submissionContent,
    });
  };

  if (enrollmentsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading your courses...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ChevronLeft className="w-5 h-5 transition-transform hover:scale-110" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">LXP - My Courses</h1>
              <p className="text-sm text-muted-foreground">Continue your learning journey</p>
            </div>
            <ThemeToggle />
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 flex-wrap">
            <Link href="/lxp/courses">
              <Button variant="outline" data-testid="button-nav-courses">
                <Rocket className="w-4 h-4 mr-2" />
                Course Catalog
              </Button>
            </Link>
            <Link href="/lxp/my-courses">
              <Button variant="default" data-testid="button-nav-my-courses">
                <GraduationCap className="w-4 h-4 mr-2" />
                My Courses
              </Button>
            </Link>
            <Link href="/lxp/roadmap">
              <Button variant="outline" data-testid="button-nav-roadmap">
                <Trophy className="w-4 h-4 mr-2" />
                Career Roadmap
              </Button>
            </Link>
            <Link href="/lxp/mentorship">
              <Button variant="outline" data-testid="button-nav-mentorship">
                <UserRoundCheck className="w-4 h-4 mr-2" />
                Mentorship
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {enrollments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Rocket className="w-16 h-16 mx-auto text-muted-foreground mb-4 animate-bounce" />
              <p className="text-muted-foreground mb-4">You're not enrolled in any courses yet</p>
              <Link href="/lxp/courses">
                <Button data-testid="button-browse-courses">Browse Courses</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {enrollments.map((enrollment) => (
              <EnrolledCourseCard
                key={enrollment.id}
                enrollment={enrollment}
                submissions={submissions}
                onMissionClick={(mission) => setSelectedMission(mission)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Submission Dialog */}
      <Dialog open={selectedMission !== null} onOpenChange={(open) => !open && setSelectedMission(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedMission?.title}</DialogTitle>
            <DialogDescription>Submit your work for assessment</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Describe your work, provide links to artifacts, or paste your solution..."
              value={submissionContent}
              onChange={(e) => setSubmissionContent(e.target.value)}
              className="min-h-32"
              data-testid="textarea-submission-content"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setSelectedMission(null)}
                data-testid="button-cancel-submission"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!submissionContent.trim() || submitMutation.isPending}
                data-testid="button-submit-mission"
              >
                <Send className="w-4 h-4 mr-2" />
                {submitMutation.isPending ? "Submitting..." : "Submit"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Component for each enrolled course
function EnrolledCourseCard({
  enrollment,
  submissions,
  onMissionClick,
}: {
  enrollment: EnrollmentWithCourse;
  submissions: Submission[];
  onMissionClick: (mission: Mission) => void;
}) {
  const [missionsOpen, setMissionsOpen] = useState(false);

  const { data: missions = [] } = useQuery<Mission[]>({
    queryKey: ["/api/courses", enrollment.courseId, "missions"],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${enrollment.courseId}/missions`);
      if (!response.ok) throw new Error("Failed to fetch missions");
      return response.json();
    },
    enabled: missionsOpen || true, // Always fetch to show progress
  });

  const completedMissions = submissions.filter(s =>
    missions.some(m => m.id === s.missionId) && s.status !== "draft"
  ).length;

  if (!enrollment.course) return null;

  return (
    <Card data-testid={`card-enrolled-course-${enrollment.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">{enrollment.course.taskTier?.toUpperCase()}</Badge>
              {enrollment.course.stream && <Badge variant="secondary">{enrollment.course.stream}</Badge>}
            </div>
            <CardTitle className="text-2xl mb-2">{enrollment.course.title}</CardTitle>
            <CardDescription>{enrollment.course.description}</CardDescription>
            <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
              <span>{missions.length} missions</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                {completedMissions}/{missions.length} completed
              </span>
            </div>
          </div>
          <Link href={`/lxp/course/${enrollment.courseId}`}>
            <Button variant="outline" data-testid="button-view-course-details">
              View Details
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => setMissionsOpen(!missionsOpen)}
          data-testid="button-toggle-missions"
        >
          <Rocket className="w-4 h-4 mr-2" />
          {missionsOpen ? "Hide" : "Show"} Missions ({missions.length})
        </Button>

        {missionsOpen && (
          <div className="mt-4 space-y-3">
            {missions.map((mission, index) => {
              const submission = submissions.find(s => s.missionId === mission.id);
              const isCompleted = submission && submission.status !== "draft";

              return (
                <div
                  key={mission.id}
                  className="flex items-start gap-3 p-3 rounded-md border hover-elevate"
                  data-testid={`mission-${mission.id}`}
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{mission.title}</h4>
                    <p className="text-sm text-muted-foreground">{mission.description}</p>
                    {mission.xpReward && mission.xpReward > 0 && (
                      <div className="mt-2 text-xs text-muted-foreground">
                        <Trophy className="w-3 h-3 inline mr-1 animate-pulse" />
                        {mission.xpReward} XP
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    {isCompleted ? (
                      <Badge variant="default">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {submission.status === "assessed" ? "Graded" : "Submitted"}
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => onMissionClick(mission)}
                        data-testid={`button-submit-mission-${mission.id}`}
                      >
                        Submit
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
