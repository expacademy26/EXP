import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { 
  Shield, 
  Monitor, 
  Building2, 
  Users, 
  BookOpen, 
  ArrowLeft,
  Briefcase,
  Target,
  Clock,
  Award,
  Play,
  CheckCircle,
  ChevronRight,
  GraduationCap
} from "lucide-react";
import { LXPLayout } from "@/components/lxp-layout";
import type { CenterOfExcellence, Course } from "@shared/schema";

const coeIcons: Record<string, typeof Shield> = {
  cyber_coe: Shield,
  it_coe: Monitor,
  finance_coe: Building2,
  hr_coe: Users,
  marketing_coe: Target,
};

const coeColors: Record<string, string> = {
  cyber_coe: "from-cyan-500 to-blue-600",
  it_coe: "from-violet-500 to-purple-600",
  finance_coe: "from-emerald-500 to-green-600",
  hr_coe: "from-orange-500 to-red-600",
  marketing_coe: "from-pink-500 to-rose-600",
};

export default function COEDetail() {
  const { id } = useParams<{ id: string }>();
  
  const { data: coe, isLoading: coeLoading } = useQuery<CenterOfExcellence>({
    queryKey: ["/api/coe", id],
    enabled: !!id,
  });
  
  const { data: courses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/coe", id, "courses"],
    enabled: !!id,
  });
  
  if (coeLoading) {
    return (
      <LXPLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-48 bg-muted rounded-lg" />
          <div className="h-8 w-64 bg-muted rounded" />
          <div className="h-4 w-full max-w-xl bg-muted rounded" />
        </div>
      </LXPLayout>
    );
  }
  
  if (!coe) {
    return (
      <LXPLayout>
        <Card className="p-12 text-center">
          <Building2 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Center of Excellence Not Found</h2>
          <p className="text-muted-foreground mb-4">This COE may not exist or has been deactivated.</p>
          <Link href="/lxp/coe">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to COE Hub
            </Button>
          </Link>
        </Card>
      </LXPLayout>
    );
  }
  
  const Icon = coeIcons[coe.stream] || Building2;
  const gradient = coeColors[coe.stream] || "from-gray-500 to-gray-600";
  const jobRoles = coe.jobRoles ? JSON.parse(coe.jobRoles) : [];
  
  return (
    <LXPLayout>
      <div className="space-y-6">
        <Link href="/lxp/coe">
          <Button variant="ghost" size="sm" className="mb-2" data-testid="button-back-coe">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to COE Hub
          </Button>
        </Link>
        
        <div className={`relative overflow-hidden rounded-xl bg-gradient-to-r ${gradient} p-8 text-white`}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="flex items-start gap-6 flex-wrap md:flex-nowrap">
              <div className="p-4 bg-white/20 backdrop-blur-sm rounded-xl">
                <Icon className="w-12 h-12" />
              </div>
              <div className="flex-1">
                <Badge variant="secondary" className="mb-2 bg-white/20 text-white border-0">
                  Platinum EXP
                </Badge>
                <h1 className="text-3xl font-bold mb-2">{coe.name}</h1>
                <p className="text-white/80 text-lg max-w-2xl">{coe.description}</p>
                
                <div className="flex gap-6 mt-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span>{coe.totalLearners || 0} Active Learners</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    <span>{courses.length} Courses</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-5 h-5" />
                    <span>{jobRoles.length} Job Roles</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {coe.companyName && (
          <Card className="border-2 border-dashed">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <Building2 className="w-4 h-4" />
                SIMULATED COMPANY ENVIRONMENT
              </div>
              <CardTitle className="text-2xl">{coe.companyName}</CardTitle>
              {coe.companyDescription && (
                <CardDescription className="text-base">
                  {coe.companyDescription}
                </CardDescription>
              )}
            </CardHeader>
          </Card>
        )}

        <Tabs defaultValue="roles" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="roles" data-testid="tab-roles">
              <Briefcase className="w-4 h-4 mr-2" />
              Job Roles
            </TabsTrigger>
            <TabsTrigger value="courses" data-testid="tab-courses">
              <BookOpen className="w-4 h-4 mr-2" />
              Courses
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="roles" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Available Job Roles</h2>
              <Badge variant="outline">{jobRoles.length} roles</Badge>
            </div>
            
            {jobRoles.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Briefcase className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">Job roles are being configured for this COE.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {jobRoles.map((role: any, idx: number) => (
                  <Card key={idx} className="hover-elevate" data-testid={`card-role-${idx}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 bg-gradient-to-br ${gradient} rounded-lg text-white shrink-0`}>
                          <Briefcase className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg mb-1">{role.title}</h3>
                          {role.department && (
                            <Badge variant="secondary" className="mb-2 text-xs">
                              {role.department}
                            </Badge>
                          )}
                          {role.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {role.description}
                            </p>
                          )}
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="courses" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">COE Courses</h2>
              <Badge variant="outline">{courses.length} courses</Badge>
            </div>
            
            {coursesLoading ? (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-6 w-48 bg-muted rounded mb-2" />
                      <div className="h-4 w-full bg-muted rounded" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : courses.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground mb-4">
                    No courses are available for this COE yet.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Educators and industry partners can add Platinum EXP courses for this COE.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {courses.map(course => (
                  <Link key={course.id} href={`/lxp/course/${course.id}`}>
                    <Card className="hover-elevate h-full" data-testid={`card-course-${course.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg text-white shrink-0">
                            <GraduationCap className="w-6 h-6" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white mb-2">
                              Platinum EXP
                            </Badge>
                            <h3 className="font-semibold mb-1 line-clamp-1">{course.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {course.description}
                            </p>
                            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                              {course.duration && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {course.duration} months
                                </span>
                              )}
                              {course.certificationTier && (
                                <span className="flex items-center gap-1">
                                  <Award className="w-3 h-3" />
                                  {course.certificationTier} cert
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <Card className="bg-muted/30">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex-1">
                <h3 className="font-semibold mb-1">Ready to start your journey?</h3>
                <p className="text-sm text-muted-foreground">
                  Select a job role or course to begin your immersive learning experience.
                </p>
              </div>
              {coe.stream === "cyber_coe" ? (
                <Link href="/lxp/cox/cybertech/chat">
                  <Button size="lg" data-testid="button-start-experience">
                    <Play className="w-4 h-4 mr-2" />
                    Start Experience
                  </Button>
                </Link>
              ) : (
                <Button size="lg" data-testid="button-start-experience">
                  <Play className="w-4 h-4 mr-2" />
                  Start Experience
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </LXPLayout>
  );
}
