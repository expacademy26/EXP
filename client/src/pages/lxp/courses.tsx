// LXP Course Catalog page with filters and search
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Search, Timer, Trophy, Sparkles, Zap, Star, Flame, Edit, Rocket, GraduationCap } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { LXPLayout } from "@/components/lxp-layout";
import { ShareToTXP } from "@/components/share-to-txp";
import type { Course } from "@shared/schema";

export default function LXPCourses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStream, setSelectedStream] = useState<string>("all");
  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [showMicroDegreesOnly, setShowMicroDegreesOnly] = useState(false);
  const [showVROnly, setShowVROnly] = useState(false);

  // Check for access denied flag from create-course redirect
  useEffect(() => {
    const accessDenied = sessionStorage.getItem("courseAccessDenied");
    if (accessDenied === "true") {
      toast({
        title: "Access Denied",
        description: "You do not have permission to create courses",
        variant: "destructive",
      });
      sessionStorage.removeItem("courseAccessDenied");
    }
  }, [toast]);

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });
  
  const canCreateCourse = user?.role === "educator" || user?.role === "industry_professional" || user?.role === "exp_admin";

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStream = selectedStream === "all" || course.stream === selectedStream;
    const matchesTier = selectedTier === "all" || course.taskTier === selectedTier;
    const matchesMicroDegree = !showMicroDegreesOnly || course.isMicroDegree;
    const matchesVR = !showVROnly || course.hasVRContent;
    return matchesSearch && matchesStream && matchesTier && matchesMicroDegree && matchesVR;
  });

  const streams = ["IT", "Finance", "Marketing", "Design", "Science", "Engineering"];

  return (
    <LXPLayout>
      <div className="space-y-6">
        {/* Page Title */}
        <div>
          <h2 className="text-3xl font-bold">Course Catalog</h2>
          <p className="text-muted-foreground mt-1">
            Discover mission-first learning experiences
          </p>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-primary transition-all hover:scale-125" />
                <Input
                  placeholder="Search courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-courses"
                />
              </div>
              <Select value={selectedStream} onValueChange={setSelectedStream}>
                <SelectTrigger className="w-full md:w-48" data-testid="select-stream">
                  <SelectValue placeholder="All Streams" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Streams</SelectItem>
                  {streams.map(stream => (
                    <SelectItem key={stream} value={stream}>{stream}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedTier} onValueChange={setSelectedTier}>
                <SelectTrigger className="w-full md:w-48" data-testid="select-tier">
                  <SelectValue placeholder="All Tiers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All EXP Tiers</SelectItem>
                  <SelectItem value="silver_exp">Silver EXP - Hands-on</SelectItem>
                  <SelectItem value="gold_exp">Gold EXP - Projects</SelectItem>
                  <SelectItem value="platinum_exp">Platinum EXP - COE</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Special Filter Checkboxes */}
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="micro-degree-filter"
                  checked={showMicroDegreesOnly}
                  onCheckedChange={(checked) => setShowMicroDegreesOnly(checked as boolean)}
                  data-testid="checkbox-micro-degrees"
                />
                <label htmlFor="micro-degree-filter" className="text-sm font-medium cursor-pointer flex items-center gap-1">
                  <GraduationCap className="w-4 h-4 text-primary animate-bounce" />
                  Micro Degrees Only
                </label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="vr-filter"
                  checked={showVROnly}
                  onCheckedChange={(checked) => setShowVROnly(checked as boolean)}
                  data-testid="checkbox-vr-content"
                />
                <label htmlFor="vr-filter" className="text-sm font-medium cursor-pointer flex items-center gap-1">
                  <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
                  VR/Immersive Content
                </label>
              </div>
            </div>
          </div>

        {/* Course Grid */}
        <div>
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading courses...</div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-12">
            <Rocket className="w-16 h-16 mx-auto text-muted-foreground mb-4 animate-bounce" />
            <p className="text-muted-foreground">No courses found matching your filters</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map(course => {
              const canEditCourse = user?.id === course.creatorId || user?.role === "exp_admin";
              
              return (
                <div key={course.id} className="relative">
                  <Link href={`/lxp/course/${course.id}`}>
                    <Card className="hover-elevate active-elevate-2 cursor-pointer h-full" data-testid={`card-course-${course.id}`}>
                      {course.thumbnailUrl && (
                        <div className="aspect-video bg-muted overflow-hidden rounded-t-lg">
                          <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <CardHeader>
                        <div className="flex items-start justify-between gap-2 mb-2 flex-wrap">
                          {course.taskTier === "silver_exp" && (
                            <Badge className="bg-gradient-to-r from-gray-400 to-gray-500 text-white">
                              Silver EXP
                            </Badge>
                          )}
                          {course.taskTier === "gold_exp" && (
                            <Badge className="bg-gradient-to-r from-yellow-500 to-amber-500 text-white">
                              Gold EXP
                            </Badge>
                          )}
                          {course.taskTier === "platinum_exp" && (
                            <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                              Platinum EXP
                            </Badge>
                          )}
                      {course.stream && (
                        <Badge variant="secondary" className="text-xs">{course.stream}</Badge>
                      )}
                      {course.isMicroDegree && (
                        <Badge className="bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs">
                          <GraduationCap className="w-3 h-3 mr-1" />
                          Micro Degree
                        </Badge>
                      )}
                      {course.hasVRContent && (
                        <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs">
                          <Sparkles className="w-3 h-3 mr-1" />
                          VR Content
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                    <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                    {course.isMicroDegree && course.duration && (
                      <div className="mt-2 text-xs text-muted-foreground">
                        <Timer className="w-3 h-3 inline mr-1" />
                        {course.duration} months
                        {course.includesIndustrialTraining && " • Includes Industrial Training"}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Timer className="w-4 h-4" />
                        <span>Self-paced</span>
                      </div>
                      {course.certificationTier && (
                        <div className="flex items-center gap-1 text-primary">
                          <Trophy className="w-4 h-4 animate-pulse" />
                          <span className="capitalize">{course.certificationTier}</span>
                        </div>
                      )}
                    </div>
                    {course.fee && course.fee > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <div className="text-lg font-bold text-foreground">
                          {course.currency === "AED" ? "AED" : "₹"} {course.fee}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
              
              {/* Action buttons */}
              <div className="absolute top-2 right-2 z-10 flex gap-1">
                {/* Share to TXP button */}
                <ShareToTXP
                  type="course_catalog"
                  title={course.title}
                  description={course.description || "Check out this learning opportunity!"}
                  hashtags={[course.stream || "learning", "EXP", "education"]}
                  variant="icon"
                  className="shadow-lg bg-background/80 backdrop-blur-sm"
                />
                
                {/* Edit button - only visible to course creator or admin */}
                {canEditCourse && (
                  <Link href={`/lxp/edit-course/${course.id}`}>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="shadow-lg"
                      data-testid={`button-edit-course-${course.id}`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                  </Link>
                )}
              </div>
                </div>
              );
            })}
          </div>
        )}
        </div>
      </div>
    </LXPLayout>
  );
}
