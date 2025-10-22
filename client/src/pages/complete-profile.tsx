// Profile completion wizard for role-based onboarding
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { GraduationCap, Users, Briefcase, Building2, Handshake, Shield } from "lucide-react";

const profileSchema = z.object({
  role: z.enum(["learner", "educator", "industry_professional", "academic_institution", "industry_partner", "exp_admin"]),
  learnerType: z.enum(["school_student", "college_student", "fresh_graduate", "career_switcher"]).optional(),
  educatorType: z.enum(["school_teacher", "college_professor", "lecturer", "researcher", "alumni_educator"]).optional(),
  industryProfType: z.enum(["industry_expert", "working_professional", "freelancer_consultant", "mentor"]).optional(),
  location: z.enum(["UAE", "India"]),
  preferredCurrency: z.enum(["AED", "INR"]),
  bio: z.string().min(20, "Bio must be at least 20 characters").max(500),
  institution: z.string().optional(),
  company: z.string().optional(),
  expertise: z.string().optional(),
  yearsOfExperience: z.number().min(0).max(50).optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const roles = [
  { value: "learner", label: "Learner", icon: GraduationCap, desc: "Student, graduate, or career switcher" },
  { value: "educator", label: "Educator", icon: Users, desc: "Teacher, professor, or researcher" },
  { value: "industry_professional", label: "Industry Professional", icon: Briefcase, desc: "Expert, mentor, or working professional" },
  { value: "academic_institution", label: "Academic Institution", icon: Building2, desc: "School, college, or university" },
  { value: "industry_partner", label: "Industry Partner", icon: Handshake, desc: "Company or corporate partner" },
  { value: "exp_admin", label: "EXP Admin", icon: Shield, desc: "Platform administrator" },
];

export default function CompleteProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      location: "UAE",
      preferredCurrency: "AED",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      await apiRequest("PUT", "/api/user/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Profile completed!",
        description: "Welcome to EXP ecosystem",
      });
      window.location.href = "/";
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (!user) return null;

  // Role selection step
  if (!selectedRole) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-5xl w-full">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-3xl">Welcome to EXP!</CardTitle>
              <CardDescription>Select your role to personalize your experience</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {roles.map((role) => (
                  <Card
                    key={role.value}
                    className="hover-elevate active-elevate-2 cursor-pointer transition-all"
                    onClick={() => {
                      setSelectedRole(role.value);
                      form.setValue("role", role.value as any);
                    }}
                    data-testid={`card-role-${role.value}`}
                  >
                    <CardContent className="p-6 text-center">
                      <role.icon className="w-12 h-12 mx-auto mb-3 text-primary" />
                      <h3 className="font-semibold mb-1">{role.label}</h3>
                      <p className="text-sm text-muted-foreground">{role.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Profile details form
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle>Complete Your Profile</CardTitle>
          <CardDescription>Tell us more about yourself</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-6">
              {/* Location and Currency */}
              <div className="grid md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-location">
                            <SelectValue placeholder="Select location" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="UAE">UAE</SelectItem>
                          <SelectItem value="India">India</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="preferredCurrency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preferred Currency</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-currency">
                            <SelectValue placeholder="Select currency" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="AED">AED (Dirham)</SelectItem>
                          <SelectItem value="INR">INR (Rupee)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Role-specific fields */}
              {selectedRole === "learner" && (
                <FormField
                  control={form.control}
                  name="learnerType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Learner Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-learner-type">
                            <SelectValue placeholder="Select learner type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="school_student">School Student</SelectItem>
                          <SelectItem value="college_student">College Student</SelectItem>
                          <SelectItem value="fresh_graduate">Fresh Graduate</SelectItem>
                          <SelectItem value="career_switcher">Career Switcher</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {selectedRole === "educator" && (
                <FormField
                  control={form.control}
                  name="educatorType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Educator Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-educator-type">
                            <SelectValue placeholder="Select educator type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="school_teacher">School Teacher</SelectItem>
                          <SelectItem value="college_professor">College Professor</SelectItem>
                          <SelectItem value="lecturer">Lecturer</SelectItem>
                          <SelectItem value="researcher">Researcher</SelectItem>
                          <SelectItem value="alumni_educator">Alumni Educator</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {selectedRole === "industry_professional" && (
                <>
                  <FormField
                    control={form.control}
                    name="industryProfType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Professional Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-professional-type">
                              <SelectValue placeholder="Select professional type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="industry_expert">Industry Expert</SelectItem>
                            <SelectItem value="working_professional">Working Professional</SelectItem>
                            <SelectItem value="freelancer_consultant">Freelancer/Consultant</SelectItem>
                            <SelectItem value="mentor">Mentor</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="yearsOfExperience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Years of Experience</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field}
                            onChange={e => field.onChange(parseInt(e.target.value))}
                            data-testid="input-years-experience"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

              {/* Common fields */}
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Textarea 
                        {...field} 
                        placeholder="Tell us about yourself, your interests, and goals..."
                        className="min-h-24"
                        data-testid="input-bio"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {(selectedRole === "learner" || selectedRole === "educator") && (
                <FormField
                  control={form.control}
                  name="institution"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Institution</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Your school/college/university" data-testid="input-institution" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {(selectedRole === "industry_professional" || selectedRole === "industry_partner") && (
                <FormField
                  control={form.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Your company name" data-testid="input-company" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="expertise"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Areas of Expertise/Interest</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g., IT, Finance, Design, Marketing" data-testid="input-expertise" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setSelectedRole(null)}
                  data-testid="button-back"
                >
                  Back
                </Button>
                <Button 
                  type="submit" 
                  disabled={mutation.isPending}
                  className="flex-1"
                  data-testid="button-complete-profile"
                >
                  {mutation.isPending ? "Saving..." : "Complete Profile"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
