// LXP - Mentorship Marketplace
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";
import { ChevronLeft, Search, Trophy, Rocket, GraduationCap, UserRoundCheck, Timer, DollarSign, CheckCircle2, Star, Zap, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import type { MentorshipPackage, User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function MentorshipMarketplace() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [packageTypeFilter, setPackageTypeFilter] = useState<string>("all");
  const [streamFilter, setStreamFilter] = useState<string>("all");
  const [isFreeFilter, setIsFreeFilter] = useState<string>("all");

  // Build query parameters for API filtering
  const buildQueryUrl = () => {
    const params = new URLSearchParams();
    if (packageTypeFilter !== "all") params.append("packageType", packageTypeFilter);
    if (streamFilter !== "all") params.append("stream", streamFilter);
    if (isFreeFilter !== "all") params.append("isFree", isFreeFilter);
    
    const queryString = params.toString();
    return `/api/mentorship-packages${queryString ? `?${queryString}` : ''}`;
  };

  const { data: packages = [], isLoading } = useQuery<MentorshipPackage[]>({
    queryKey: ["/api/mentorship-packages", packageTypeFilter, streamFilter, isFreeFilter],
    queryFn: async () => {
      const response = await fetch(buildQueryUrl());
      if (!response.ok) throw new Error("Failed to fetch packages");
      return response.json();
    },
  });

  const enrollMutation = useMutation({
    mutationFn: async (packageId: string) => {
      const pkg = packages.find(p => p.id === packageId);
      if (!pkg) throw new Error("Package not found");
      
      return apiRequest("POST", "/api/mentor-assignments", {
        packageId: packageId,
        mentorId: pkg.mentorId,
        status: "active",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "You've successfully enrolled in the mentorship program!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/mentor-assignments"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to enroll in mentorship",
        variant: "destructive",
      });
    },
  });

  // Apply client-side text search on already API-filtered packages
  const filteredPackages = packages.filter(pkg => {
    // If there's no search query, return all API-filtered packages
    if (!searchQuery.trim()) return true;
    
    // Apply text search on the API-filtered results
    const search = searchQuery.toLowerCase();
    const titleMatch = pkg.title.toLowerCase().includes(search);
    const descMatch = pkg.description?.toLowerCase().includes(search);
    const expertiseMatch = pkg.expertise ? pkg.expertise.toLowerCase().includes(search) : false;
    
    return titleMatch || descMatch || expertiseMatch;
  });

  const streams = ["IT", "Finance", "Science", "Doctor", "Engineering", "Business", "Arts"];
  const packageTypes = [
    { value: "mentorship", label: "Mentorship" },
    { value: "consultant_support", label: "Consultant Support" },
    { value: "progress_validation", label: "Progress Validation" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/lxp/courses">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ChevronLeft className="w-5 h-5 transition-transform hover:scale-110" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">LXP - Mentorship Marketplace</h1>
              <p className="text-sm text-muted-foreground">Connect with industry experts and mentors</p>
            </div>
            <ThemeToggle />
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 flex-wrap">
            <Link href="/lxp/courses">
              <Button variant="outline" data-testid="button-nav-courses">
                <Rocket className="w-4 h-4 mr-2" />
                Course Catalog
              </Button>
            </Link>
            <Link href="/lxp/my-courses">
              <Button variant="outline" data-testid="button-nav-my-courses">
                <GraduationCap className="w-4 h-4 mr-2" />
                My Courses
              </Button>
            </Link>
            <Link href="/lxp/roadmap">
              <Button variant="outline" data-testid="button-nav-roadmap">
                <Trophy className="w-4 h-4 mr-2" />
                Career Roadmap
              </Button>
            </Link>
            <Link href="/lxp/mentorship">
              <Button variant="default" data-testid="button-nav-mentorship">
                <UserRoundCheck className="w-4 h-4 mr-2 animate-pulse" />
                Mentorship
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Find Your Mentor</CardTitle>
            <CardDescription>Search and filter mentorship packages by type, stream, and pricing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, description, or expertise..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
            </div>
            
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Package Type</label>
                <Select value={packageTypeFilter} onValueChange={setPackageTypeFilter}>
                  <SelectTrigger data-testid="select-package-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {packageTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Stream</label>
                <Select value={streamFilter} onValueChange={setStreamFilter}>
                  <SelectTrigger data-testid="select-stream">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Streams</SelectItem>
                    {streams.map(stream => (
                      <SelectItem key={stream} value={stream}>{stream}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Pricing</label>
                <Select value={isFreeFilter} onValueChange={setIsFreeFilter}>
                  <SelectTrigger data-testid="select-pricing">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Packages</SelectItem>
                    <SelectItem value="true">Free Only</SelectItem>
                    <SelectItem value="false">Paid Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Package Grid */}
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading mentorship packages...</div>
        ) : filteredPackages.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              No mentorship packages found. Try adjusting your filters.
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map(pkg => {
              const features = pkg.features ? JSON.parse(pkg.features) : [];
              const expertise = pkg.expertise ? JSON.parse(pkg.expertise) : [];
              const streams = pkg.streams ? JSON.parse(pkg.streams) : [];
              
              return (
                <Card key={pkg.id} className="flex flex-col hover-elevate" data-testid={`card-package-${pkg.id}`}>
                  <CardHeader>
                    <div className="flex items-start gap-3 mb-3">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback>
                          <UserRoundCheck className="w-6 h-6" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <CardTitle className="text-lg leading-tight mb-1">{pkg.title}</CardTitle>
                        <div className="flex gap-2 flex-wrap">
                          {pkg.isFree ? (
                            <Badge variant="secondary" className="text-xs">Free</Badge>
                          ) : (
                            <Badge variant="default" className="text-xs">
                              {pkg.fee} {pkg.currency}
                            </Badge>
                          )}
                          {pkg.packageType && (
                            <Badge variant="outline" className="text-xs capitalize">
                              {pkg.packageType.replace(/_/g, ' ')}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <CardDescription className="line-clamp-2">{pkg.description}</CardDescription>
                  </CardHeader>
                  
                  <CardContent className="flex-1 space-y-4">
                    {pkg.duration && (
                      <div className="flex items-center gap-2 text-sm">
                        <Timer className="w-4 h-4 text-muted-foreground" />
                        <span>{pkg.duration} months duration</span>
                      </div>
                    )}
                    
                    {pkg.sessionsIncluded && (
                      <div className="flex items-center gap-2 text-sm">
                        <UserRoundCheck className="w-4 h-4 text-muted-foreground" />
                        <span>{pkg.sessionsIncluded} sessions included</span>
                      </div>
                    )}
                    
                    {expertise.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Expertise</p>
                        <div className="flex gap-2 flex-wrap">
                          {expertise.slice(0, 3).map((exp: string, idx: number) => (
                            <Badge key={idx} variant="secondary" className="text-xs">{exp}</Badge>
                          ))}
                          {expertise.length > 3 && (
                            <Badge variant="secondary" className="text-xs">+{expertise.length - 3}</Badge>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {features.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Features</p>
                        <ul className="space-y-1">
                          {features.slice(0, 3).map((feature: string, idx: number) => (
                            <li key={idx} className="text-sm flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                              <span className="text-muted-foreground">{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                  
                  <CardFooter>
                    <Button
                      className="w-full"
                      onClick={() => enrollMutation.mutate(pkg.id)}
                      disabled={enrollMutation.isPending}
                      data-testid={`button-enroll-${pkg.id}`}
                    >
                      {enrollMutation.isPending ? "Enrolling..." : "Enroll Now"}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
