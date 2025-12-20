// EXP Jobs Board - Browse and apply for internships and jobs
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  DollarSign, 
  Building2, 
  Search, 
  Bookmark,
  BookmarkCheck,
  Filter,
  TrendingUp,
  Users,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { EXPLayout } from "@/components/exp-layout";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Job, SavedJob } from "@shared/schema";

const jobTypeLabels: Record<string, string> = {
  internship: "Internship",
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  freelance: "Freelance",
  coe_role: "COE Role",
};

const jobTypeColors: Record<string, string> = {
  internship: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  full_time: "bg-green-500/10 text-green-600 dark:text-green-400",
  part_time: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  contract: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  freelance: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  coe_role: "bg-primary/10 text-primary",
};

export default function EXPJobs() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  
  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs", { status: "active" }],
  });
  
  const { data: savedJobs = [] } = useQuery<SavedJob[]>({
    queryKey: ["/api/jobs/saved"],
  });
  
  const { data: myApplications = [] } = useQuery<any[]>({
    queryKey: ["/api/jobs/my-applications"],
  });
  
  const savedJobIds = new Set(savedJobs.map(s => s.jobId));
  const appliedJobIds = new Set(myApplications.map(a => a.jobId));
  
  const saveJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest("POST", `/api/jobs/${jobId}/save`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/saved"] });
      toast({ title: "Job saved!" });
    },
  });
  
  const unsaveJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest("DELETE", `/api/jobs/${jobId}/save`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/saved"] });
      toast({ title: "Job removed from saved" });
    },
  });
  
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = !searchQuery || 
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesLocation = locationFilter === "all" || job.location === locationFilter;
    const matchesType = typeFilter === "all" || job.jobType === typeFilter;
    
    return matchesSearch && matchesLocation && matchesType;
  });
  
  const handleSaveToggle = (jobId: string, isSaved: boolean) => {
    if (isSaved) {
      unsaveJobMutation.mutate(jobId);
    } else {
      saveJobMutation.mutate(jobId);
    }
  };
  
  return (
    <EXPLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold">Jobs & Internships</h1>
            <p className="text-muted-foreground mt-1">
              Find opportunities that match your skills and experience
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/exp/jobs/saved">
              <Button variant="outline" data-testid="button-saved-jobs">
                <Bookmark className="w-4 h-4 mr-2" />
                Saved ({savedJobs.length})
              </Button>
            </Link>
            <Link href="/exp/jobs/applications">
              <Button variant="outline" data-testid="button-my-applications">
                <Briefcase className="w-4 h-4 mr-2" />
                Applications ({myApplications.length})
              </Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4 flex-wrap">
              <div className="flex-1 min-w-[200px] relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs, companies, skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-jobs"
                />
              </div>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="w-40" data-testid="select-location">
                  <MapPin className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  <SelectItem value="UAE">UAE</SelectItem>
                  <SelectItem value="India">India</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                  <SelectItem value="full_time">Full-time</SelectItem>
                  <SelectItem value="part_time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="coe_role">COE Role</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all-jobs">
              All Jobs ({jobs.length})
            </TabsTrigger>
            <TabsTrigger value="internships" data-testid="tab-internships">
              Internships
            </TabsTrigger>
            <TabsTrigger value="coe" data-testid="tab-coe-roles">
              COE Roles
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-6 w-48 bg-muted rounded mb-2" />
                      <div className="h-4 w-32 bg-muted rounded mb-4" />
                      <div className="h-4 w-full bg-muted rounded" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredJobs.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Briefcase className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No jobs found</h3>
                  <p className="text-muted-foreground">
                    {searchQuery ? "Try adjusting your search or filters" : "Check back soon for new opportunities!"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map(job => {
                  const isSaved = savedJobIds.has(job.id);
                  const hasApplied = appliedJobIds.has(job.id);
                  const skills = job.skillsRequired ? JSON.parse(job.skillsRequired) : [];
                  
                  return (
                    <Card key={job.id} className="hover-elevate" data-testid={`card-job-${job.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center shrink-0">
                            {job.companyLogo ? (
                              <img src={job.companyLogo} alt={job.companyName || ""} className="w-10 h-10 object-contain" />
                            ) : (
                              <Building2 className="w-7 h-7 text-muted-foreground" />
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <h3 className="font-semibold text-lg">{job.title}</h3>
                                <p className="text-muted-foreground">{job.companyName}</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleSaveToggle(job.id, isSaved)}
                                  data-testid={`button-save-job-${job.id}`}
                                >
                                  {isSaved ? (
                                    <BookmarkCheck className="w-5 h-5 text-primary" />
                                  ) : (
                                    <Bookmark className="w-5 h-5" />
                                  )}
                                </Button>
                              </div>
                            </div>
                            
                            <div className="flex flex-wrap gap-2 mt-3">
                              <Badge className={jobTypeColors[job.jobType] || "bg-muted"}>
                                {jobTypeLabels[job.jobType] || job.jobType}
                              </Badge>
                              {job.location && (
                                <Badge variant="outline">
                                  <MapPin className="w-3 h-3 mr-1" />
                                  {job.location}{job.city ? `, ${job.city}` : ""}
                                </Badge>
                              )}
                              {job.isRemote && (
                                <Badge variant="outline">Remote</Badge>
                              )}
                              {job.durationMonths && (
                                <Badge variant="outline">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {job.durationMonths} months
                                </Badge>
                              )}
                            </div>
                            
                            <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                              {job.description}
                            </p>
                            
                            {skills.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-3">
                                {skills.slice(0, 5).map((skill: string, idx: number) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                                {skills.length > 5 && (
                                  <Badge variant="secondary" className="text-xs">
                                    +{skills.length - 5}
                                  </Badge>
                                )}
                              </div>
                            )}
                            
                            <div className="flex items-center justify-between mt-4 pt-4 border-t">
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                {(job.salaryMin || job.stipend) && (
                                  <span className="flex items-center gap-1">
                                    <DollarSign className="w-4 h-4" />
                                    {job.stipend ? `${job.stipend} ${job.currency}/month` : 
                                     `${job.salaryMin}${job.salaryMax ? `-${job.salaryMax}` : ""} ${job.currency}`}
                                  </span>
                                )}
                                <span className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  {job.applicationsCount} applicants
                                </span>
                              </div>
                              
                              <Link href={`/exp/jobs/${job.id}`}>
                                <Button 
                                  disabled={hasApplied}
                                  data-testid={`button-apply-job-${job.id}`}
                                >
                                  {hasApplied ? "Applied" : "View & Apply"}
                                  <ChevronRight className="w-4 h-4 ml-1" />
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="internships" className="space-y-4">
            {filteredJobs.filter(j => j.jobType === "internship").length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">No internships available at the moment</p>
                </CardContent>
              </Card>
            ) : (
              filteredJobs.filter(j => j.jobType === "internship").map(job => (
                <Card key={job.id} className="hover-elevate" data-testid={`card-internship-${job.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{job.title}</h3>
                        <p className="text-sm text-muted-foreground">{job.companyName}</p>
                      </div>
                      <Link href={`/exp/jobs/${job.id}`}>
                        <Button size="sm">View</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
          
          <TabsContent value="coe" className="space-y-4">
            {filteredJobs.filter(j => j.jobType === "coe_role").length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground mb-2">No COE roles available</p>
                  <p className="text-sm text-muted-foreground">
                    COE roles let you work in simulated company environments at EXP Academy centers.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filteredJobs.filter(j => j.jobType === "coe_role").map(job => (
                <Card key={job.id} className="hover-elevate border-primary/20" data-testid={`card-coe-role-${job.id}`}>
                  <CardContent className="p-6">
                    <Badge className="bg-primary/10 text-primary mb-3">COE Experience</Badge>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{job.title}</h3>
                        <p className="text-sm text-muted-foreground">{job.companyName}</p>
                      </div>
                      <Link href={`/exp/jobs/${job.id}`}>
                        <Button size="sm">View</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>

        <Card className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 flex-wrap">
              <TrendingUp className="w-10 h-10 text-primary shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold">Get Noticed by Employers</h3>
                <p className="text-sm text-muted-foreground">
                  Complete your portfolio with skills, projects, and certifications to stand out.
                </p>
              </div>
              <Link href="/exp/portfolio">
                <Button variant="outline">
                  Update Portfolio
                  <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </EXPLayout>
  );
}
