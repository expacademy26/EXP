import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, BookOpen, GraduationCap, Briefcase, TrendingUp, Users, FileCheck, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface PartnerProfile {
  id: string;
  userId: string;
  partnerType: "industry_partner" | "institution_partner" | "academic_institution";
  organizationName: string;
  verificationStatus: string;
}

interface SubscriptionInfo {
  tier: string;
  subscription: any;
  plan: any;
}

export default function PartnerDashboard() {
  const { data: profile, isLoading: profileLoading } = useQuery<PartnerProfile | null>({
    queryKey: ["/api/partners/my-profile"],
  });

  const { data: subscription, isLoading: subscriptionLoading } = useQuery<SubscriptionInfo>({
    queryKey: ["/api/subscriptions/my-subscription"],
  });

  if (profileLoading || subscriptionLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading partner dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Become a Partner</CardTitle>
              <CardDescription>
                Join the EXP Education Ecosystem as a partner and unlock powerful features
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="hover-elevate cursor-pointer">
                  <CardHeader>
                    <Building2 className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-lg">Industry Partner</CardTitle>
                    <CardDescription>
                      Upload project-based courses, hands-on labs, and industry simulations
                    </CardDescription>
                  </CardHeader>
                </Card>
                <Card className="hover-elevate cursor-pointer">
                  <CardHeader>
                    <Briefcase className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-lg">Institution Partner</CardTitle>
                    <CardDescription>
                      Access COE Hubs and post job opportunities for verified candidates
                    </CardDescription>
                  </CardHeader>
                </Card>
                <Card className="hover-elevate cursor-pointer">
                  <CardHeader>
                    <GraduationCap className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-lg">Academic Institution</CardTitle>
                    <CardDescription>
                      Create micro-degree programs combining institution + EXP COE training
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>
              <div className="flex justify-center">
                <Link href="/partners/onboarding">
                  <Button size="lg" data-testid="button-become-partner">
                    Get Started as a Partner <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const partnerType = profile.partnerType;
  const tier = subscription?.tier || "free";

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-partner-dashboard-title">Partner Dashboard</h1>
            <p className="text-muted-foreground">{profile.organizationName}</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={tier === "free" ? "secondary" : "default"} data-testid="badge-subscription-tier">
              {tier.charAt(0).toUpperCase() + tier.slice(1)} Plan
            </Badge>
            {tier === "free" && (
              <Link href="/partners/upgrade">
                <Button variant="outline" size="sm" data-testid="button-upgrade-plan">
                  Upgrade Plan
                </Button>
              </Link>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Partner Type</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold capitalize" data-testid="text-partner-type">
                {partnerType.replace(/_/g, " ")}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Verification Status</CardTitle>
              <FileCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Badge 
                variant={profile.verificationStatus === "verified" ? "default" : "secondary"}
                data-testid="badge-verification-status"
              >
                {profile.verificationStatus}
              </Badge>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-students">0</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">Engagement</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-engagement">0%</div>
            </CardContent>
          </Card>
        </div>

        {partnerType === "industry_partner" && <IndustryPartnerTabs tier={tier} />}
        {partnerType === "institution_partner" && <InstitutionPartnerTabs tier={tier} />}
        {partnerType === "academic_institution" && <AcademicInstitutionTabs tier={tier} />}
      </div>
    </div>
  );
}

interface PartnerCourse {
  id: string;
  title: string;
  description: string;
  courseType: string;
  approvalStatus: string;
  enrollmentCount: number;
}

interface CoeHubApplication {
  id: string;
  stream: string;
  applicationStatus: string;
  createdAt: string;
}

interface CoeHubMembership {
  id: string;
  startDate: string;
}

interface MicroDegreeProgram {
  id: string;
  title: string;
  description: string;
  stream: string;
  approvalStatus: string;
  currentEnrollment: number;
}

function IndustryPartnerTabs({ tier }: { tier: string }) {
  const { data: courses, isLoading } = useQuery<PartnerCourse[]>({
    queryKey: ["/api/partners/courses"],
  });

  const canUploadCourses = tier === "pro" || tier === "premium" || tier === "enterprise";

  return (
    <Tabs defaultValue="courses" className="space-y-4">
      <TabsList>
        <TabsTrigger value="courses" data-testid="tab-courses">My Courses</TabsTrigger>
        <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
      </TabsList>
      <TabsContent value="courses" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Project-Based Courses</h2>
          {canUploadCourses ? (
            <Link href="/partners/courses/create">
              <Button data-testid="button-create-course">
                <BookOpen className="mr-2 h-4 w-4" /> Upload New Course
              </Button>
            </Link>
          ) : (
            <Button variant="outline" disabled data-testid="button-upgrade-to-upload">
              Upgrade to Pro to Upload Courses
            </Button>
          )}
        </div>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : (courses?.length ?? 0) > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {courses?.map((course: PartnerCourse) => (
              <Card key={course.id} data-testid={`card-course-${course.id}`}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg line-clamp-1">{course.title}</CardTitle>
                    <Badge variant={course.approvalStatus === "approved" ? "default" : "secondary"}>
                      {course.approvalStatus}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{course.courseType}</span>
                    <span>{course.enrollmentCount || 0} enrolled</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No courses yet</h3>
              <p className="text-muted-foreground mb-4">
                {canUploadCourses 
                  ? "Upload your first project-based course to start training learners"
                  : "Upgrade to Pro to start uploading courses"
                }
              </p>
            </CardContent>
          </Card>
        )}
      </TabsContent>
      <TabsContent value="analytics">
        <Card>
          <CardContent className="py-12 text-center">
            <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Analytics Coming Soon</h3>
            <p className="text-muted-foreground">
              Track course performance, student engagement, and completion rates
            </p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function InstitutionPartnerTabs({ tier }: { tier: string }) {
  const { data: applications } = useQuery<CoeHubApplication[]>({
    queryKey: ["/api/coe-hubs/my-applications"],
  });

  const { data: memberships } = useQuery<CoeHubMembership[]>({
    queryKey: ["/api/coe-hubs/my-memberships"],
  });

  const canAccessCoeHub = tier === "pro" || tier === "premium" || tier === "enterprise";
  const canPostJobs = tier === "pro" || tier === "premium" || tier === "enterprise";

  return (
    <Tabs defaultValue="coe-hubs" className="space-y-4">
      <TabsList>
        <TabsTrigger value="coe-hubs" data-testid="tab-coe-hubs">COE Hubs</TabsTrigger>
        <TabsTrigger value="jobs" data-testid="tab-jobs">Job Postings</TabsTrigger>
      </TabsList>
      <TabsContent value="coe-hubs" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">COE Hub Enrollment</h2>
          {canAccessCoeHub ? (
            <Link href="/partners/coe-hubs/apply">
              <Button data-testid="button-apply-coe-hub">
                Apply to COE Hub
              </Button>
            </Link>
          ) : (
            <Button variant="outline" disabled data-testid="button-upgrade-for-coe">
              Upgrade to Pro for COE Hub Access
            </Button>
          )}
        </div>

        {(memberships?.length ?? 0) > 0 && (
          <div className="space-y-2">
            <h3 className="font-medium">Active Memberships</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {memberships?.map((membership: CoeHubMembership) => (
                <Card key={membership.id} data-testid={`card-membership-${membership.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-lg">COE Hub Membership</CardTitle>
                      <Badge>Active</Badge>
                    </div>
                    <CardDescription>
                      Started: {new Date(membership.startDate).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        )}

        {(applications?.length ?? 0) > 0 && (
          <div className="space-y-2">
            <h3 className="font-medium">Pending Applications</h3>
            <div className="grid gap-4 md:grid-cols-2">
              {applications?.map((app: CoeHubApplication) => (
                <Card key={app.id} data-testid={`card-application-${app.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-lg">{app.stream} COE</CardTitle>
                      <Badge variant="secondary">{app.applicationStatus}</Badge>
                    </div>
                    <CardDescription>
                      Applied: {new Date(app.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        )}

        {!memberships?.length && !applications?.length && (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No COE Hub memberships</h3>
              <p className="text-muted-foreground">
                {canAccessCoeHub 
                  ? "Apply to a COE Hub to access talent pools and training facilities"
                  : "Upgrade to Pro to access COE Hubs"
                }
              </p>
            </CardContent>
          </Card>
        )}
      </TabsContent>
      <TabsContent value="jobs" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Job & Internship Postings</h2>
          {canPostJobs ? (
            <Link href="/partners/jobs/create">
              <Button data-testid="button-post-job">
                <Briefcase className="mr-2 h-4 w-4" /> Post New Job
              </Button>
            </Link>
          ) : (
            <Button variant="outline" disabled data-testid="button-upgrade-for-jobs">
              Upgrade to Pro to Post Jobs
            </Button>
          )}
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No job postings yet</h3>
            <p className="text-muted-foreground">
              {canPostJobs 
                ? "Post your first job or internship opportunity"
                : "Upgrade to Pro to start posting jobs"
              }
            </p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function AcademicInstitutionTabs({ tier }: { tier: string }) {
  const { data: programs } = useQuery<MicroDegreeProgram[]>({
    queryKey: ["/api/partners/micro-degrees"],
  });

  const canCreateMicroDegree = tier === "premium" || tier === "enterprise";

  return (
    <Tabs defaultValue="micro-degrees" className="space-y-4">
      <TabsList>
        <TabsTrigger value="micro-degrees" data-testid="tab-micro-degrees">Micro-Degree Programs</TabsTrigger>
        <TabsTrigger value="partnerships" data-testid="tab-partnerships">Partnerships</TabsTrigger>
      </TabsList>
      <TabsContent value="micro-degrees" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Micro-Degree Programs</h2>
          {canCreateMicroDegree ? (
            <Link href="/partners/micro-degrees/create">
              <Button data-testid="button-create-micro-degree">
                <GraduationCap className="mr-2 h-4 w-4" /> Create Program
              </Button>
            </Link>
          ) : (
            <Button variant="outline" disabled data-testid="button-upgrade-for-micro">
              Upgrade to Premium to Create Micro-Degrees
            </Button>
          )}
        </div>

        {(programs?.length ?? 0) > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {programs?.map((program: MicroDegreeProgram) => (
              <Card key={program.id} data-testid={`card-program-${program.id}`}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg line-clamp-1">{program.title}</CardTitle>
                    <Badge variant={program.approvalStatus === "approved" ? "default" : "secondary"}>
                      {program.approvalStatus}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">{program.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{program.stream}</span>
                    <span>{program.currentEnrollment || 0} enrolled</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No micro-degree programs</h3>
              <p className="text-muted-foreground mb-4">
                {canCreateMicroDegree 
                  ? "Create your first micro-degree program: 6 months institution + 6 months EXP COE"
                  : "Upgrade to Premium to create micro-degree programs"
                }
              </p>
              <div className="text-sm text-muted-foreground">
                <p>Micro-degrees combine:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>6 months of your institution curriculum</li>
                  <li>6 months of EXP Center of Excellence training</li>
                  <li>Blockchain-verified certification</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}
      </TabsContent>
      <TabsContent value="partnerships">
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Partnership Management</h3>
            <p className="text-muted-foreground">
              View and manage your partnership agreements with EXP Academy
            </p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
