// Course Detail Page - Full course information with enrollment
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link, useParams, useLocation } from "wouter";
import { ChevronLeft, Rocket, Trophy, Timer, UserRoundCheck, Sparkles, GraduationCap, CheckCircle2, Zap, Star, Send } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ShareToTXP } from "@/components/share-to-txp";
import type { Course, Mission, Enrollment } from "@shared/schema";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: ["/api/courses", id],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${id}`);
      if (!response.ok) throw new Error("Course not found");
      return response.json();
    },
  });

  const { data: missions = [], isLoading: missionsLoading } = useQuery<Mission[]>({
    queryKey: ["/api/courses", id, "missions"],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${id}/missions`);
      if (!response.ok) throw new Error("Failed to fetch missions");
      return response.json();
    },
  });

  const { data: enrollments = [] } = useQuery<Enrollment[]>({
    queryKey: ["/api/enrollments"],
  });

  const isEnrolled = enrollments.some(e => e.courseId === id);

  const enrollMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/enrollments", { courseId: id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/enrollments"] });
      toast({
        title: "Enrolled!",
        description: "You have successfully enrolled in this course",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Enrollment failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (courseLoading || missionsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading course details...</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Course not found</p>
          <Link href="/lxp/courses">
            <Button>Back to Courses</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/lxp/courses">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ChevronLeft className="w-5 h-5 transition-transform hover:scale-110" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">Course Details</h1>
              <p className="text-sm text-muted-foreground">Complete course information</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Course Header Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1">
                <div className="flex flex-wrap gap-2 mb-3">
                  <Badge variant="outline">{course.taskTier?.toUpperCase()}</Badge>
                  {course.stream && <Badge variant="secondary">{course.stream}</Badge>}
                  {course.isMicroDegree && (
                    <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                      <GraduationCap className="w-3 h-3 mr-1" />
                      Micro Degree
                    </Badge>
                  )}
                  {course.hasVRContent && (
                    <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                      <Sparkles className="w-3 h-3 mr-1" />
                      VR Content
                    </Badge>
                  )}
                  {course.certificationTier && (
                    <Badge variant="outline" className="border-yellow-500 text-yellow-700 dark:text-yellow-400">
                      <Trophy className="w-3 h-3 mr-1 animate-pulse" />
                      {course.certificationTier} Certification
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-3xl mb-2">{course.title}</CardTitle>
                <CardDescription className="text-base">{course.description}</CardDescription>
              </div>
              <div className="flex flex-col gap-2 items-end">
                {!isEnrolled ? (
                  <Button
                    size="lg"
                    onClick={() => enrollMutation.mutate()}
                    disabled={enrollMutation.isPending}
                    data-testid="button-enroll"
                  >
                    {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="h-fit">
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Enrolled
                    </Badge>
                    <ShareToTXP
                      type="enrollment"
                      title={course.title}
                      description={`Excited to start learning ${course.stream || "new skills"}!`}
                      hashtags={[course.stream || "learning", "EXP", "newjourney"]}
                      variant="outline"
                      size="sm"
                    />
                  </div>
                )}
                {/* Share course button (always visible) */}
                <ShareToTXP
                  type="course_catalog"
                  title={course.title}
                  description={course.description || "Check out this learning opportunity!"}
                  hashtags={[course.stream || "learning", "EXP", "education"]}
                  variant="outline"
                  size="sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4" />
                <span>{missions.length} Missions</span>
              </div>
              {course.isMicroDegree && course.duration && (
                <div className="flex items-center gap-2">
                  <Timer className="w-4 h-4" />
                  <span>{course.duration} months</span>
                </div>
              )}
              {course.fee ? (
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-lg text-foreground">
                    {course.currency === "INR" ? "₹" : "AED"} {course.fee}
                  </span>
                </div>
              ) : (
                <Badge variant="secondary">Free</Badge>
              )}
            </div>

            {course.isMicroDegree && course.includesIndustrialTraining && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-md border border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-2">
                  <UserRoundCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900 dark:text-blue-100">Includes Industrial Training</p>
                    {course.industryPartner && (
                      <p className="text-sm text-blue-700 dark:text-blue-300">Partner: {course.industryPartner}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardHeader>
        </Card>

        {/* Missions List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Course Missions</h2>
            {isEnrolled && (
              <Link href="/lxp/my-courses">
                <Button variant="outline" data-testid="button-my-courses">
                  View My Progress
                </Button>
              </Link>
            )}
          </div>

          {missions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Rocket className="w-16 h-16 mx-auto text-muted-foreground mb-4 animate-bounce" />
                <p className="text-muted-foreground">No missions yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {missions.map((mission, index) => (
                <Card key={mission.id} className="hover-elevate" data-testid={`card-mission-${mission.id}`}>
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="font-bold text-primary">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <CardTitle className="text-xl">{mission.title}</CardTitle>
                          {mission.complexity && (
                            <Badge 
                              variant="outline"
                              className={
                                mission.complexity === "bronze" ? "border-orange-600 text-orange-700 dark:text-orange-400" :
                                mission.complexity === "silver" ? "border-gray-400 text-gray-700 dark:text-gray-300" :
                                mission.complexity === "gold" ? "border-yellow-500 text-yellow-700 dark:text-yellow-400" :
                                mission.complexity === "platinum" ? "border-blue-500 text-blue-700 dark:text-blue-400" :
                                ""
                              }
                              data-testid={`badge-complexity-${mission.id}`}
                            >
                              {mission.complexity.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                        <CardDescription>{mission.description}</CardDescription>
                        {mission.skills && (() => {
                          try {
                            const skills = typeof mission.skills === 'string' ? JSON.parse(mission.skills) : mission.skills;
                            return Array.isArray(skills) && skills.length > 0 && (
                              <div className="flex flex-wrap gap-2 mt-3">
                                {skills.map((skill: string, idx: number) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            );
                          } catch {
                            return null;
                          }
                        })()}
                        {mission.xpReward && mission.xpReward > 0 && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            <Trophy className="w-4 h-4 inline mr-1 animate-pulse" />
                            {mission.xpReward} XP
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
