// EXP Job Detail - View and apply to jobs
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { 
  Briefcase, 
  MapPin, 
  Clock, 
  DollarSign, 
  Building2, 
  Users,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Calendar,
  GraduationCap,
  CheckCircle
} from "lucide-react";
import { EXPLayout } from "@/components/exp-layout";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Job, SavedJob, JobApplication } from "@shared/schema";

const jobTypeLabels: Record<string, string> = {
  internship: "Internship",
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  freelance: "Freelance",
  coe_role: "COE Role",
};

export default function JobDetail() {
  const [, params] = useRoute("/exp/jobs/:id");
  const jobId = params?.id;
  const { user } = useAuth();
  const { toast } = useToast();
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  
  const { data: job, isLoading } = useQuery<Job>({
    queryKey: ["/api/jobs", jobId],
    enabled: !!jobId,
  });
  
  const { data: savedJobs = [] } = useQuery<SavedJob[]>({
    queryKey: ["/api/jobs/saved"],
  });
  
  const { data: myApplications = [] } = useQuery<JobApplication[]>({
    queryKey: ["/api/jobs/my-applications"],
  });
  
  const isSaved = savedJobs.some(s => s.jobId === jobId);
  const hasApplied = myApplications.some(a => a.jobId === jobId);
  
  const saveJobMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/jobs/${jobId}/save`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/saved"] });
      toast({ title: "Job saved!" });
    },
  });
  
  const unsaveJobMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("DELETE", `/api/jobs/${jobId}/save`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/saved"] });
      toast({ title: "Job removed from saved" });
    },
  });
  
  const applyMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/jobs/${jobId}/apply`, { coverLetter });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/my-applications"] });
      setApplyDialogOpen(false);
      setCoverLetter("");
      toast({ title: "Application submitted!", description: "The employer will review your application." });
    },
  });
  
  const handleSaveToggle = () => {
    if (isSaved) {
      unsaveJobMutation.mutate();
    } else {
      saveJobMutation.mutate();
    }
  };
  
  if (isLoading) {
    return (
      <EXPLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="animate-pulse">
            <div className="h-8 w-48 bg-muted rounded mb-4" />
            <div className="h-40 bg-muted rounded" />
          </div>
        </div>
      </EXPLayout>
    );
  }
  
  if (!job) {
    return (
      <EXPLayout>
        <div className="max-w-4xl mx-auto text-center py-12">
          <Briefcase className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Job not found</h2>
          <p className="text-muted-foreground mb-4">This job may have been removed or expired.</p>
          <Link href="/exp/jobs">
            <Button>Back to Jobs</Button>
          </Link>
        </div>
      </EXPLayout>
    );
  }
  
  const skills = job.skillsRequired ? JSON.parse(job.skillsRequired) : [];
  
  return (
    <EXPLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/exp/jobs">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Job Details</h1>
        </div>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center shrink-0">
                {job.companyLogo ? (
                  <img src={job.companyLogo} alt={job.companyName || ""} className="w-16 h-16 object-contain" />
                ) : (
                  <Building2 className="w-10 h-10 text-muted-foreground" />
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">{job.title}</h2>
                    <p className="text-lg text-muted-foreground">{job.companyName}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleSaveToggle}
                      data-testid="button-save-job"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-5 h-5 text-primary" />
                      ) : (
                        <Bookmark className="w-5 h-5" />
                      )}
                    </Button>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mt-4">
                  <Badge variant="default">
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
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t">
              {(job.salaryMin || job.stipend) && (
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <DollarSign className="w-5 h-5 mx-auto text-muted-foreground mb-1" />
                  <div className="font-semibold">
                    {job.stipend ? `${job.stipend} ${job.currency}/mo` : 
                     `${job.salaryMin}${job.salaryMax ? `-${job.salaryMax}` : ""} ${job.currency}`}
                  </div>
                  <div className="text-xs text-muted-foreground">Compensation</div>
                </div>
              )}
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <Users className="w-5 h-5 mx-auto text-muted-foreground mb-1" />
                <div className="font-semibold">{job.applicationsCount}</div>
                <div className="text-xs text-muted-foreground">Applicants</div>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <Calendar className="w-5 h-5 mx-auto text-muted-foreground mb-1" />
                <div className="font-semibold">{new Date(job.createdAt!).toLocaleDateString()}</div>
                <div className="text-xs text-muted-foreground">Posted</div>
              </div>
              {job.experienceLevel && (
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <GraduationCap className="w-5 h-5 mx-auto text-muted-foreground mb-1" />
                  <div className="font-semibold capitalize">{job.experienceLevel}</div>
                  <div className="text-xs text-muted-foreground">Experience</div>
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-6 border-t flex gap-3">
              {hasApplied ? (
                <Button disabled className="flex-1" data-testid="button-applied">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Application Submitted
                </Button>
              ) : (
                <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="flex-1" data-testid="button-apply">
                      Apply Now
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Apply for {job.title}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Cover Letter (Optional)</label>
                        <Textarea
                          placeholder="Tell the employer why you're a great fit for this role..."
                          value={coverLetter}
                          onChange={(e) => setCoverLetter(e.target.value)}
                          rows={6}
                          data-testid="textarea-cover-letter"
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Your portfolio and profile information will be shared with the employer.
                      </p>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setApplyDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={() => applyMutation.mutate()}
                        disabled={applyMutation.isPending}
                        data-testid="button-submit-application"
                      >
                        {applyMutation.isPending ? "Submitting..." : "Submit Application"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </CardContent>
        </Card>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About the Role</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{job.description}</p>
              </CardContent>
            </Card>
            
          </div>
          
          <div className="space-y-6">
            {skills.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Required Skills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill: string, idx: number) => (
                      <Badge key={idx} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            
            <Card>
              <CardHeader>
                <CardTitle>About the Company</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                    {job.companyLogo ? (
                      <img src={job.companyLogo} alt={job.companyName || ""} className="w-8 h-8 object-contain" />
                    ) : (
                      <Building2 className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold">{job.companyName}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </EXPLayout>
  );
}
