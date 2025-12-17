// Course Edit Page - Edit existing courses for LXP
import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertCourseSchema, type Course } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Save, Award, GraduationCap } from "lucide-react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";

const courseFormSchema = insertCourseSchema.omit({ creatorId: true }).extend({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  stream: z.string().optional(),
  fee: z.coerce.number().min(0, "Fee must be 0 or greater").optional(),
  duration: z.coerce.number().min(1, "Duration must be at least 1 month").optional(),
  industryPartner: z.string().optional(),
  vrPlatform: z.string().optional(),
  vrContentUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  thumbnailUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
}).refine(
  (data) => {
    if (data.hasVRContent && (!data.vrContentUrl || data.vrContentUrl === "")) {
      return false;
    }
    return true;
  },
  {
    message: "VR Content URL is required when VR Content is enabled",
    path: ["vrContentUrl"],
  }
).refine(
  (data) => {
    if (data.hasVRContent && (!data.vrPlatform || data.vrPlatform === "")) {
      return false;
    }
    return true;
  },
  {
    message: "VR Platform is required when VR Content is enabled",
    path: ["vrPlatform"],
  }
).refine(
  (data) => {
    if (data.isMicroDegree && !data.duration) {
      return false;
    }
    return true;
  },
  {
    message: "Duration is required for Micro Degree programs",
    path: ["duration"],
  }
).refine(
  (data) => {
    if (data.includesIndustrialTraining && (!data.industryPartner || data.industryPartner === "")) {
      return false;
    }
    return true;
  },
  {
    message: "Industry Partner is required when Industrial Training is included",
    path: ["industryPartner"],
  }
);

type CourseFormData = z.infer<typeof courseFormSchema>;

export default function EditCourse() {
  const { id } = useParams();
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  // Fetch existing course data
  const { data: course, isLoading: courseLoading } = useQuery<Course>({
    queryKey: ["/api/courses", id],
    enabled: !!id,
  });
  
  // Authorization check - only course creator or admin can edit
  useEffect(() => {
    if (course && user) {
      const isCreator = course.creatorId === user.id;
      const isAdmin = user.role === "exp_admin";
      
      if (!isCreator && !isAdmin) {
        sessionStorage.setItem("courseAccessDenied", "true");
        navigate("/lxp/courses");
      }
    }
  }, [course, user, navigate]);
  
  const form = useForm<CourseFormData>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: "",
      description: "",
      stream: "",
      taskTier: "silver_exp",
      fee: 0,
      currency: "AED",
      isMicroDegree: false,
      isImmersive: false,
      duration: undefined,
      includesIndustrialTraining: false,
      industryPartner: "",
      hasVRContent: false,
      vrPlatform: "",
      vrContentUrl: "",
      certificationTier: "silver",
      thumbnailUrl: "",
    },
  });

  // Pre-fill form when course data loads
  useEffect(() => {
    if (course) {
      form.reset({
        title: course.title,
        description: course.description,
        stream: course.stream || "",
        taskTier: course.taskTier,
        fee: course.fee,
        currency: course.currency,
        isMicroDegree: course.isMicroDegree,
        isImmersive: course.isImmersive,
        duration: course.duration || undefined,
        includesIndustrialTraining: course.includesIndustrialTraining,
        industryPartner: course.industryPartner || "",
        hasVRContent: course.hasVRContent,
        vrPlatform: course.vrPlatform || "",
        vrContentUrl: course.vrContentUrl || "",
        certificationTier: course.certificationTier,
        thumbnailUrl: course.thumbnailUrl || "",
      });
    }
  }, [course, form]);

  const isMicroDegree = form.watch("isMicroDegree");
  const isImmersive = form.watch("isImmersive");
  const hasVRContent = form.watch("hasVRContent");
  const includesIndustrialTraining = form.watch("includesIndustrialTraining");

  const updateCourseMutation = useMutation({
    mutationFn: async (data: CourseFormData) => {
      return apiRequest("PATCH", `/api/courses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", id] });
      toast({
        title: "Success",
        description: "Course updated successfully!",
      });
      navigate("/lxp/courses");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CourseFormData) => {
    const cleanedData = { ...data };
    
    // Remove empty optional fields
    if (!cleanedData.stream) delete cleanedData.stream;
    if (!cleanedData.duration) delete cleanedData.duration;
    if (!cleanedData.industryPartner) delete cleanedData.industryPartner;
    if (!cleanedData.vrPlatform) delete cleanedData.vrPlatform;
    if (!cleanedData.vrContentUrl) delete cleanedData.vrContentUrl;
    if (!cleanedData.thumbnailUrl) delete cleanedData.thumbnailUrl;
    
    updateCourseMutation.mutate(cleanedData);
  };

  // Show loading state
  if (authLoading || courseLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading course...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Course not found</h2>
          <Link href="/lxp/courses">
            <Button>Back to Courses</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/lxp/courses">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">Edit Course</h1>
              <p className="text-sm text-muted-foreground">Update your learning experience</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Form {...form}>
          <form 
            onSubmit={form.handleSubmit(
              onSubmit, 
              (errors) => {
                console.log("Form validation failed with errors:", errors);
                toast({
                  title: "Validation Error",
                  description: "Please check all required fields",
                  variant: "destructive",
                });
              }
            )} 
            className="space-y-6"
          >
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  Basic Information
                </CardTitle>
                <CardDescription>Essential details about your course</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Introduction to Web Development" {...field} data-testid="input-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe what students will learn in this course..." 
                          className="min-h-32"
                          {...field}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="stream"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stream/Category</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., IT, Finance, Science, Medical" {...field} data-testid="input-stream" />
                        </FormControl>
                        <FormDescription>Optional: Subject area</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="taskTier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>EXP Tier</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-task-tier">
                              <SelectValue placeholder="Select EXP tier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="silver_exp">Silver EXP - Hands-on Learning</SelectItem>
                            <SelectItem value="gold_exp">Gold EXP - Project-Based Labs</SelectItem>
                            <SelectItem value="platinum_exp">Platinum EXP - COE Immersion</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Silver: Practical exercises | Gold: Real-world projects | Platinum: Job-role simulation
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="thumbnailUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thumbnail URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://example.com/image.jpg" {...field} data-testid="input-thumbnail-url" />
                      </FormControl>
                      <FormDescription>Optional: Course cover image</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
                <CardDescription>Set the course fee and currency</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="fee"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fee</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" placeholder="0" {...field} data-testid="input-fee" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-currency">
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="AED">AED - UAE Dirham</SelectItem>
                            <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Certification */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Certification
                </CardTitle>
                <CardDescription>Certificate tier for course completion</CardDescription>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="certificationTier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Certification Tier</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-certification-tier">
                            <SelectValue placeholder="Select certification tier" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="silver">Silver - Basic Certification</SelectItem>
                          <SelectItem value="gold">Gold - Advanced Certification</SelectItem>
                          <SelectItem value="platinum">Platinum - Expert Certification</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Course Type */}
            <Card>
              <CardHeader>
                <CardTitle>Course Type</CardTitle>
                <CardDescription>Select special course features</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Micro Degree */}
                <div className="flex flex-col gap-4 p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-base font-medium">Micro Degree Program</h4>
                      <p className="text-sm text-muted-foreground">This is a comprehensive program with industry training</p>
                    </div>
                    <FormField
                      control={form.control}
                      name="isMicroDegree"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-micro-degree"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  {isMicroDegree && (
                    <>
                      <Separator />
                      <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Duration (months)</FormLabel>
                            <FormControl>
                              <Input type="number" min="1" placeholder="6" {...field} data-testid="input-duration" />
                            </FormControl>
                            <FormDescription>Program duration in months</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="includesIndustrialTraining"
                        render={({ field }) => (
                          <div className="flex items-center justify-between">
                            <FormLabel>Includes Industrial Training</FormLabel>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="switch-industrial-training"
                              />
                            </FormControl>
                          </div>
                        )}
                      />
                      
                      {includesIndustrialTraining && (
                        <FormField
                          control={form.control}
                          name="industryPartner"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Industry Partner</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Google, Microsoft, Amazon" {...field} data-testid="input-industry-partner" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </>
                  )}
                </div>

                {/* Immersive Experience */}
                <div className="flex flex-col gap-4 p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-base font-medium">Immersive Experience</h4>
                      <p className="text-sm text-muted-foreground">VR/AR/Metaverse enhanced learning</p>
                    </div>
                    <FormField
                      control={form.control}
                      name="isImmersive"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-immersive"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  {isImmersive && (
                    <>
                      <Separator />
                      <FormField
                        control={form.control}
                        name="hasVRContent"
                        render={({ field }) => (
                          <div className="flex items-center justify-between">
                            <FormLabel>Has VR Content</FormLabel>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="switch-vr-content"
                              />
                            </FormControl>
                          </div>
                        )}
                      />
                      
                      {hasVRContent && (
                        <div className="space-y-4">
                          <FormField
                            control={form.control}
                            name="vrPlatform"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>VR Platform</FormLabel>
                                <FormControl>
                                  <Input placeholder="e.g., Meta Quest, HTC Vive, PlayStation VR" {...field} data-testid="input-vr-platform" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={form.control}
                            name="vrContentUrl"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>VR Content URL</FormLabel>
                                <FormControl>
                                  <Input placeholder="https://example.com/vr-experience" {...field} data-testid="input-vr-content-url" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4 justify-end">
              <Link href="/lxp/courses">
                <Button type="button" variant="outline" data-testid="button-cancel">
                  Cancel
                </Button>
              </Link>
              <Button 
                type="submit" 
                disabled={updateCourseMutation.isPending}
                data-testid="button-save-course"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateCourseMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
