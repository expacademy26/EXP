// EXP Saved Jobs - View saved job listings
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bookmark, 
  MapPin, 
  Building2, 
  ArrowLeft,
  Trash2,
  ChevronRight
} from "lucide-react";
import { EXPLayout } from "@/components/exp-layout";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { SavedJob, Job } from "@shared/schema";

const jobTypeLabels: Record<string, string> = {
  internship: "Internship",
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  coe_role: "COE Role",
};

export default function SavedJobs() {
  const { toast } = useToast();
  
  const { data: savedJobs = [], isLoading } = useQuery<SavedJob[]>({
    queryKey: ["/api/jobs/saved"],
  });
  
  const { data: allJobs = [] } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });
  
  const jobsMap = new Map(allJobs.map(j => [j.id, j]));
  
  const unsaveJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      return apiRequest("DELETE", `/api/jobs/${jobId}/save`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/jobs/saved"] });
      toast({ title: "Job removed from saved" });
    },
  });
  
  return (
    <EXPLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/exp/jobs">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bookmark className="w-6 h-6" />
              Saved Jobs
            </h1>
            <p className="text-muted-foreground">Jobs you've bookmarked for later</p>
          </div>
        </div>
        
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-6 w-48 bg-muted rounded mb-2" />
                  <div className="h-4 w-32 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : savedJobs.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Bookmark className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No saved jobs</h3>
              <p className="text-muted-foreground mb-4">
                Save jobs you're interested in to review them later
              </p>
              <Link href="/exp/jobs">
                <Button>Browse Jobs</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {savedJobs.map(saved => {
              const job = jobsMap.get(saved.jobId);
              if (!job) return null;
              
              return (
                <Card key={saved.id} className="hover-elevate" data-testid={`card-saved-job-${job.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center shrink-0">
                        {job.companyLogo ? (
                          <img src={job.companyLogo} alt={job.companyName || ""} className="w-10 h-10 object-contain" />
                        ) : (
                          <Building2 className="w-7 h-7 text-muted-foreground" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg">{job.title}</h3>
                        <p className="text-muted-foreground">{job.companyName}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Badge variant="secondary">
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
                      
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => unsaveJobMutation.mutate(job.id)}
                          data-testid={`button-remove-saved-${job.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <Link href={`/exp/jobs/${job.id}`}>
                          <Button size="sm" data-testid={`button-view-job-${job.id}`}>
                            View
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </EXPLayout>
  );
}
