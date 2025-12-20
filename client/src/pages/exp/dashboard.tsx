// EXP Dashboard with portfolio and achievements overview
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { User, Award, Trophy, Share2, TrendingUp, Star, Briefcase, MapPin, Building2, ChevronRight } from "lucide-react";
import { EXPLayout } from "@/components/exp-layout";
import expIcon from "@/assets/icons/exp.svg";
import type { Job } from "@shared/schema";

const jobTypeLabels: Record<string, string> = {
  internship: "Internship",
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  coe_role: "COE Role",
};

export default function EXPDashboard() {
  const { user } = useAuth();
  
  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });
  
  const featuredJobs = jobs.slice(0, 3);

  return (
    <EXPLayout>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 border">
          <div className="flex items-center gap-4 mb-2">
            <img src={expIcon} alt="EXP" className="w-12 h-12" />
            <h2 className="text-3xl font-bold">
              Your Experiential Portfolio
            </h2>
          </div>
          <p className="text-muted-foreground text-lg">
            Showcase your achievements, skills, and blockchain-verified certificates
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <Award className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Certificates</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Trophy className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Achievements</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Star className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Skills Verified</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Profile Views</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* View Portfolio */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Your Portfolio
              </CardTitle>
              <CardDescription>
                Manage and showcase your professional profile
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/exp/portfolio">
                <Button className="w-full justify-start" data-testid="button-action-portfolio">
                  <User className="w-4 h-4 mr-2" />
                  View Portfolio
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Update your skills, projects, and work experience
              </p>
            </CardContent>
          </Card>

          {/* Certificates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Your Certificates
              </CardTitle>
              <CardDescription>
                Blockchain-verified NFT certificates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/exp/certificates">
                <Button variant="outline" className="w-full justify-start" data-testid="button-action-certificates">
                  <Award className="w-4 h-4 mr-2" />
                  View Certificates
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Access and share your verified credentials
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Featured Jobs */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                Job Opportunities
              </CardTitle>
              <CardDescription>Find internships and jobs matching your skills</CardDescription>
            </div>
            <Link href="/exp/jobs">
              <Button variant="outline" size="sm" data-testid="button-view-all-jobs">
                View All
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {jobsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="p-4 border rounded-lg animate-pulse">
                    <div className="h-5 w-48 bg-muted rounded mb-2" />
                    <div className="h-4 w-32 bg-muted rounded" />
                  </div>
                ))}
              </div>
            ) : featuredJobs.length === 0 ? (
              <div className="text-center py-8">
                <Briefcase className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No jobs available yet</p>
                <p className="text-sm text-muted-foreground mt-1">Check back soon for new opportunities!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {featuredJobs.map(job => (
                  <Link key={job.id} href={`/exp/jobs/${job.id}`}>
                    <div 
                      className="p-4 border rounded-lg hover-elevate flex items-center gap-4"
                      data-testid={`card-featured-job-${job.id}`}
                    >
                      <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center shrink-0">
                        {job.companyLogo ? (
                          <img src={job.companyLogo} alt={job.companyName || ""} className="w-8 h-8 object-contain" />
                        ) : (
                          <Building2 className="w-6 h-6 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{job.title}</h4>
                        <p className="text-sm text-muted-foreground truncate">{job.companyName}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {jobTypeLabels[job.jobType] || job.jobType}
                          </Badge>
                          {job.location && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {job.location}
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Portfolio Completion */}
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Profile</CardTitle>
            <CardDescription>Stand out by adding more details to your portfolio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground"></div>
                  <span className="text-sm">Add a professional photo</span>
                </div>
                <Button variant="ghost" size="sm">Add</Button>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground"></div>
                  <span className="text-sm">List your skills and expertise</span>
                </div>
                <Button variant="ghost" size="sm">Add</Button>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground"></div>
                  <span className="text-sm">Upload project work samples</span>
                </div>
                <Button variant="ghost" size="sm">Add</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Share Portfolio */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="w-5 h-5" />
              Share Your Achievements
            </CardTitle>
            <CardDescription>Let the world see your accomplishments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg text-center">
                <div className="font-medium mb-2">Public Profile Link</div>
                <p className="text-xs text-muted-foreground mb-3">
                  Share your portfolio URL
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  <Share2 className="w-3 h-3 mr-2" />
                  Copy Link
                </Button>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <div className="font-medium mb-2">Download as PDF</div>
                <p className="text-xs text-muted-foreground mb-3">
                  Export your portfolio
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Download
                </Button>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <div className="font-medium mb-2">Share on Social</div>
                <p className="text-xs text-muted-foreground mb-3">
                  Post to LinkedIn, Twitter
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Share
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </EXPLayout>
  );
}
