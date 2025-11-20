// LXP Dashboard with role-based views for learners and educators
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Rocket, 
  GraduationCap, 
  Trophy, 
  UserRoundCheck, 
  BookOpen, 
  Award, 
  Target, 
  TrendingUp,
  Users,
  Clock,
  CheckCircle,
  Zap
} from "lucide-react";
import { LXPLayout } from "@/components/lxp-layout";
import lxpIcon from "@/assets/icons/lxp.svg";
import type { Course } from "@shared/schema";

export default function LXPDashboard() {
  const { user } = useAuth();
  const isEducator = user?.role === "educator" || user?.role === "industry_professional" || user?.role === "exp_admin";

  const { data: courses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  // For educators: courses they created
  const createdCourses = courses.filter(c => c.creatorId === user?.id);
  
  // For learners: could add enrolled courses when enrollment system is built
  const recentCourses = courses.slice(0, 3);

  return (
    <LXPLayout>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 border">
          <div className="flex items-center gap-4 mb-2">
            <img src={lxpIcon} alt="LXP" className="w-12 h-12" />
            <h2 className="text-3xl font-bold">
              Welcome to Your Learning Journey!
            </h2>
          </div>
          <p className="text-muted-foreground text-lg">
            {isEducator 
              ? "Share your knowledge and empower the next generation of learners."
              : "Discover mission-first courses, build your career roadmap, and earn certifications."}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <Rocket className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">
                {isEducator ? createdCourses.length : courses.length}
              </div>
              <div className="text-sm text-muted-foreground">
                {isEducator ? "Courses Created" : "Courses Available"}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <GraduationCap className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">
                {isEducator ? "Total Students" : "Courses Enrolled"}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Award className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">
                {isEducator ? "Certifications Issued" : "Certifications Earned"}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0%</div>
              <div className="text-sm text-muted-foreground">
                {isEducator ? "Course Completion Rate" : "Progress This Week"}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Role-Based Content */}
        {isEducator ? (
          // Educator Dashboard
          <div className="grid md:grid-cols-2 gap-6">
            {/* My Courses */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  My Courses
                </CardTitle>
                <CardDescription>
                  Courses you've created and published
                </CardDescription>
              </CardHeader>
              <CardContent>
                {coursesLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading courses...</div>
                ) : createdCourses.length === 0 ? (
                  <div className="text-center py-8">
                    <Rocket className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground mb-4">
                      You haven't created any courses yet
                    </p>
                    <Link href="/lxp/create-course">
                      <Button data-testid="button-create-first-course">
                        Create Your First Course
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {createdCourses.slice(0, 3).map(course => (
                      <Link key={course.id} href={`/lxp/course/${course.id}`}>
                        <div className="p-3 border rounded-lg hover-elevate cursor-pointer" data-testid={`course-item-${course.id}`}>
                          <div className="font-medium">{course.title}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                            <Badge variant="outline">{course.stream}</Badge>
                            {course.isMicroDegree && (
                              <Badge variant="secondary">Micro Degree</Badge>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                    {createdCourses.length > 3 && (
                      <Link href="/lxp/courses">
                        <Button variant="outline" className="w-full">
                          View All Courses ({createdCourses.length})
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Quick Actions
                </CardTitle>
                <CardDescription>
                  Manage your teaching activities
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/lxp/create-course">
                  <Button className="w-full justify-start" data-testid="button-action-create-course">
                    <Rocket className="w-4 h-4 mr-2" />
                    Create New Course
                  </Button>
                </Link>
                <Link href="/lxp/courses">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-action-view-courses">
                    <BookOpen className="w-4 h-4 mr-2" />
                    View All Courses
                  </Button>
                </Link>
                <Link href="/lxp/mentorship">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-action-mentorship">
                    <UserRoundCheck className="w-4 h-4 mr-2" />
                    Mentorship Programs
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        ) : (
          // Learner Dashboard
          <div className="grid md:grid-cols-2 gap-6">
            {/* Continue Learning */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Continue Learning
                </CardTitle>
                <CardDescription>
                  Pick up where you left off
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground mb-4">
                    No courses in progress yet
                  </p>
                  <Link href="/lxp/courses">
                    <Button data-testid="button-browse-courses">
                      Browse Course Catalog
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Recommended Courses */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Recommended For You
                </CardTitle>
                <CardDescription>
                  Popular courses in your field
                </CardDescription>
              </CardHeader>
              <CardContent>
                {coursesLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading courses...</div>
                ) : recentCourses.length === 0 ? (
                  <div className="text-center py-8">
                    <Rocket className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">No courses available yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentCourses.map(course => (
                      <Link key={course.id} href={`/lxp/course/${course.id}`}>
                        <div className="p-3 border rounded-lg hover-elevate cursor-pointer" data-testid={`recommended-course-${course.id}`}>
                          <div className="font-medium">{course.title}</div>
                          <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                            <Badge variant="outline">{course.stream}</Badge>
                            {course.hasVRContent && (
                              <Badge variant="secondary">VR</Badge>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Career Growth */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Your Career Journey
                </CardTitle>
                <CardDescription>
                  Build skills and track your progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <Link href="/lxp/roadmap">
                    <Card className="hover-elevate cursor-pointer">
                      <CardContent className="p-6 text-center">
                        <Trophy className="w-10 h-10 mx-auto text-primary mb-2" />
                        <div className="font-medium">Career Roadmap</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          Plan your learning path
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                  <Link href="/lxp/mentorship">
                    <Card className="hover-elevate cursor-pointer">
                      <CardContent className="p-6 text-center">
                        <UserRoundCheck className="w-10 h-10 mx-auto text-primary mb-2" />
                        <div className="font-medium">Find a Mentor</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          Get expert guidance
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                  <Link href="/exp/certificates">
                    <Card className="hover-elevate cursor-pointer">
                      <CardContent className="p-6 text-center">
                        <Award className="w-10 h-10 mx-auto text-primary mb-2" />
                        <div className="font-medium">Certifications</div>
                        <div className="text-sm text-muted-foreground mt-1">
                          View your achievements
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </LXPLayout>
  );
}
