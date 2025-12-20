// EXP My Applications - Track job applications
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Briefcase, 
  MapPin, 
  Building2, 
  ArrowLeft,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  Eye
} from "lucide-react";
import { EXPLayout } from "@/components/exp-layout";
import type { JobApplication, Job } from "@shared/schema";

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: "Pending Review", color: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400", icon: Clock },
  shortlisted: { label: "Shortlisted", color: "bg-green-500/10 text-green-600 dark:text-green-400", icon: CheckCircle },
  interviewing: { label: "Interviewing", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400", icon: Eye },
  offered: { label: "Offered", color: "bg-green-500/10 text-green-600 dark:text-green-400", icon: CheckCircle },
  accepted: { label: "Accepted", color: "bg-primary/10 text-primary", icon: CheckCircle },
  rejected: { label: "Not Selected", color: "bg-red-500/10 text-red-600 dark:text-red-400", icon: XCircle },
  withdrawn: { label: "Withdrawn", color: "bg-muted text-muted-foreground", icon: XCircle },
};

export default function MyApplications() {
  const { data: applications = [], isLoading } = useQuery<JobApplication[]>({
    queryKey: ["/api/jobs/my-applications"],
  });
  
  const { data: allJobs = [] } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });
  
  const jobsMap = new Map(allJobs.map(j => [j.id, j]));
  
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
              <Briefcase className="w-6 h-6" />
              My Applications
            </h1>
            <p className="text-muted-foreground">Track the status of your job applications</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold">{applications.length}</div>
              <div className="text-sm text-muted-foreground">Total</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {applications.filter(a => a.status === "pending").length}
              </div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {applications.filter(a => a.status === "shortlisted").length}
              </div>
              <div className="text-sm text-muted-foreground">Shortlisted</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {applications.filter(a => a.status === "interviewing").length}
              </div>
              <div className="text-sm text-muted-foreground">Interviewing</div>
            </CardContent>
          </Card>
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
        ) : applications.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Briefcase className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No applications yet</h3>
              <p className="text-muted-foreground mb-4">
                Start applying to jobs that match your skills and interests
              </p>
              <Link href="/exp/jobs">
                <Button>Browse Jobs</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {applications.map(application => {
              const job = jobsMap.get(application.jobId);
              const status = statusConfig[application.status || "pending"] || statusConfig.pending;
              const StatusIcon = status.icon;
              
              return (
                <Card key={application.id} className="hover-elevate" data-testid={`card-application-${application.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center shrink-0">
                        {job?.companyLogo ? (
                          <img src={job.companyLogo} alt={job.companyName || ""} className="w-10 h-10 object-contain" />
                        ) : (
                          <Building2 className="w-7 h-7 text-muted-foreground" />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-lg">{job?.title || "Job"}</h3>
                        <p className="text-muted-foreground">{job?.companyName}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <Badge className={status.color}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {status.label}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Applied {new Date(application.appliedAt!).toLocaleDateString()}
                          </span>
                          {job?.location && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {job.location}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <Link href={`/exp/jobs/${application.jobId}`}>
                        <Button variant="outline" size="sm" data-testid={`button-view-application-${application.id}`}>
                          View Job
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </Link>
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
