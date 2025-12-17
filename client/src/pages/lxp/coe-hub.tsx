import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  Shield, 
  Monitor, 
  Building2, 
  Users, 
  BookOpen, 
  ArrowRight,
  Briefcase,
  Target,
  Zap
} from "lucide-react";
import { LXPLayout } from "@/components/lxp-layout";
import type { CenterOfExcellence } from "@shared/schema";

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

export default function COEHub() {
  const { data: coes = [], isLoading } = useQuery<CenterOfExcellence[]>({
    queryKey: ["/api/coe"],
  });

  return (
    <LXPLayout>
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-purple-600/10 rounded-lg p-8 border">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Centers of Excellence</h1>
              <p className="text-muted-foreground">
                Platinum EXP - Immersive Job-Role Simulations
              </p>
            </div>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl">
            Step into simulated company environments and experience real-world job roles. 
            Work on authentic scenarios, collaborate with virtual teams, and build portfolio-ready experience.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="p-6 text-center">
              <Briefcase className="w-10 h-10 mx-auto text-primary mb-3" />
              <div className="text-2xl font-bold mb-1">{coes.length}</div>
              <div className="text-sm text-muted-foreground">Active COEs</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-500/5 to-amber-500/10 border-amber-500/20">
            <CardContent className="p-6 text-center">
              <Users className="w-10 h-10 mx-auto text-amber-500 mb-3" />
              <div className="text-2xl font-bold mb-1">
                {coes.reduce((acc, coe) => acc + (coe.totalLearners || 0), 0)}
              </div>
              <div className="text-sm text-muted-foreground">Total Learners</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 border-emerald-500/20">
            <CardContent className="p-6 text-center">
              <BookOpen className="w-10 h-10 mx-auto text-emerald-500 mb-3" />
              <div className="text-2xl font-bold mb-1">
                {coes.reduce((acc, coe) => acc + (coe.totalCourses || 0), 0)}
              </div>
              <div className="text-sm text-muted-foreground">Courses Available</div>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-6">Available Centers of Excellence</h2>
          
          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2].map(i => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-8">
                    <div className="h-12 w-12 bg-muted rounded-lg mb-4" />
                    <div className="h-6 w-48 bg-muted rounded mb-2" />
                    <div className="h-4 w-full bg-muted rounded mb-4" />
                    <div className="h-10 w-32 bg-muted rounded" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : coes.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Building2 className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">Coming Soon</h3>
                <p className="text-muted-foreground">
                  Centers of Excellence are being set up. Check back soon!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {coes.map(coe => {
                const Icon = coeIcons[coe.stream] || Building2;
                const gradient = coeColors[coe.stream] || "from-gray-500 to-gray-600";
                const jobRoles = coe.jobRoles ? JSON.parse(coe.jobRoles) : [];
                
                return (
                  <Card 
                    key={coe.id} 
                    className="overflow-hidden hover-elevate group"
                    data-testid={`card-coe-${coe.id}`}
                  >
                    <div className={`h-2 bg-gradient-to-r ${gradient}`} />
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        <div className={`p-3 bg-gradient-to-br ${gradient} rounded-lg shrink-0`}>
                          <Icon className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-xl mb-1">{coe.name}</CardTitle>
                          <CardDescription className="line-clamp-2">
                            {coe.description}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {coe.companyName && (
                        <div className="p-3 bg-muted/50 rounded-lg">
                          <div className="text-xs text-muted-foreground mb-1">Simulated Company</div>
                          <div className="font-medium">{coe.companyName}</div>
                        </div>
                      )}
                      
                      {jobRoles.length > 0 && (
                        <div>
                          <div className="text-sm text-muted-foreground mb-2">Available Roles</div>
                          <div className="flex flex-wrap gap-2">
                            {jobRoles.slice(0, 4).map((role: any, idx: number) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {role.title}
                              </Badge>
                            ))}
                            {jobRoles.length > 4 && (
                              <Badge variant="outline" className="text-xs">
                                +{jobRoles.length - 4} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {coe.totalLearners || 0} learners
                          </span>
                          <span className="flex items-center gap-1">
                            <BookOpen className="w-4 h-4" />
                            {coe.totalCourses || 0} courses
                          </span>
                        </div>
                        <Link href={`/lxp/coe/${coe.id}`}>
                          <Button 
                            className="group-hover:translate-x-1 transition-transform"
                            data-testid={`button-enter-coe-${coe.id}`}
                          >
                            Enter
                            <ArrowRight className="w-4 h-4 ml-2" />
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

        <Card className="bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 border-primary/20">
          <CardContent className="p-8">
            <div className="flex items-start gap-6 flex-wrap md:flex-nowrap">
              <div className="p-4 bg-primary/10 rounded-xl">
                <Zap className="w-12 h-12 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold mb-2">What is a Center of Excellence?</h3>
                <p className="text-muted-foreground mb-4">
                  A COE is a simulated company environment where you take on real job roles and 
                  work through authentic scenarios. Unlike traditional courses, COEs provide:
                </p>
                <ul className="grid md:grid-cols-2 gap-2 text-sm">
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Real-world project simulations
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Team collaboration scenarios
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Industry-standard tools & processes
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    Portfolio-ready experience
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </LXPLayout>
  );
}
