import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, BookOpen, GraduationCap, Briefcase, ArrowLeft, ArrowRight } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const partnerFormSchema = z.object({
  partnerType: z.enum(["industry_partner", "institution_partner", "academic_institution"]),
  organizationName: z.string().min(2, "Organization name is required"),
  registrationNumber: z.string().optional(),
  website: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  description: z.string().min(50, "Please provide at least 50 characters describing your organization"),
  contactEmail: z.string().email("Please enter a valid email"),
  contactPhone: z.string().optional(),
  address: z.string().optional(),
  location: z.enum(["UAE", "India"]),
  industryStream: z.string().optional(),
});

type PartnerFormValues = z.infer<typeof partnerFormSchema>;

export default function PartnerOnboarding() {
  const [step, setStep] = useState(1);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const form = useForm<PartnerFormValues>({
    resolver: zodResolver(partnerFormSchema),
    defaultValues: {
      partnerType: "industry_partner",
      organizationName: "",
      registrationNumber: "",
      website: "",
      description: "",
      contactEmail: "",
      contactPhone: "",
      address: "",
      location: "UAE",
      industryStream: "",
    },
  });

  const createProfileMutation = useMutation({
    mutationFn: async (data: PartnerFormValues) => {
      const response = await apiRequest("POST", "/api/partners/profile", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/partners/my-profile"] });
      toast({
        title: "Partner Profile Created",
        description: "Your partner profile has been submitted for verification.",
      });
      navigate("/partners");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PartnerFormValues) => {
    createProfileMutation.mutate(data);
  };

  const partnerType = form.watch("partnerType");

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => navigate("/partners")} data-testid="button-back">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Partners
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Partner Onboarding</CardTitle>
            <CardDescription>
              Join the EXP Education Ecosystem as a verified partner
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {step === 1 && (
                  <div className="space-y-6">
                    <FormField
                      control={form.control}
                      name="partnerType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Partner Type</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="grid gap-4 md:grid-cols-3"
                            >
                              <label className="cursor-pointer" data-testid="radio-industry-partner">
                                <RadioGroupItem value="industry_partner" className="sr-only" />
                                <Card className={`hover-elevate ${field.value === "industry_partner" ? "border-primary" : ""}`}>
                                  <CardHeader className="text-center">
                                    <Building2 className="h-8 w-8 mx-auto text-primary mb-2" />
                                    <CardTitle className="text-base">Industry Partner</CardTitle>
                                    <CardDescription className="text-xs">
                                      Upload courses
                                    </CardDescription>
                                  </CardHeader>
                                </Card>
                              </label>
                              <label className="cursor-pointer" data-testid="radio-institution-partner">
                                <RadioGroupItem value="institution_partner" className="sr-only" />
                                <Card className={`hover-elevate ${field.value === "institution_partner" ? "border-primary" : ""}`}>
                                  <CardHeader className="text-center">
                                    <Briefcase className="h-8 w-8 mx-auto text-primary mb-2" />
                                    <CardTitle className="text-base">Institution Partner</CardTitle>
                                    <CardDescription className="text-xs">
                                      COE Hub + Jobs
                                    </CardDescription>
                                  </CardHeader>
                                </Card>
                              </label>
                              <label className="cursor-pointer" data-testid="radio-academic-institution">
                                <RadioGroupItem value="academic_institution" className="sr-only" />
                                <Card className={`hover-elevate ${field.value === "academic_institution" ? "border-primary" : ""}`}>
                                  <CardHeader className="text-center">
                                    <GraduationCap className="h-8 w-8 mx-auto text-primary mb-2" />
                                    <CardTitle className="text-base">Academic Institution</CardTitle>
                                    <CardDescription className="text-xs">
                                      Micro-degrees
                                    </CardDescription>
                                  </CardHeader>
                                </Card>
                              </label>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="organizationName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Organization Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your organization name" {...field} data-testid="input-organization-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Primary Location</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-location">
                                <SelectValue placeholder="Select location" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="UAE">United Arab Emirates</SelectItem>
                              <SelectItem value="India">India</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end">
                      <Button type="button" onClick={() => setStep(2)} data-testid="button-next">
                        Next <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6">
                    <FormField
                      control={form.control}
                      name="registrationNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Registration Number</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter registration number (optional)" {...field} data-testid="input-registration" />
                          </FormControl>
                          <FormDescription>
                            Trade license or company registration number
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="website"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Website</FormLabel>
                          <FormControl>
                            <Input placeholder="https://example.com" {...field} data-testid="input-website" />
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
                          <FormLabel>Organization Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe your organization, expertise, and what you hope to contribute to the EXP ecosystem..."
                              className="min-h-[120px]"
                              {...field} 
                              data-testid="input-description"
                            />
                          </FormControl>
                          <FormDescription>
                            Minimum 50 characters
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {partnerType === "industry_partner" && (
                      <FormField
                        control={form.control}
                        name="industryStream"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Industry Stream</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-stream">
                                  <SelectValue placeholder="Select your primary industry" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Cybersecurity">Cybersecurity</SelectItem>
                                <SelectItem value="IT Services">IT Services</SelectItem>
                                <SelectItem value="Cloud Computing">Cloud Computing</SelectItem>
                                <SelectItem value="Data Science">Data Science</SelectItem>
                                <SelectItem value="Software Development">Software Development</SelectItem>
                                <SelectItem value="Digital Marketing">Digital Marketing</SelectItem>
                                <SelectItem value="Finance">Finance</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <div className="flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setStep(1)} data-testid="button-prev">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                      </Button>
                      <Button type="button" onClick={() => setStep(3)} data-testid="button-next-2">
                        Next <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-6">
                    <FormField
                      control={form.control}
                      name="contactEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="contact@organization.com" {...field} data-testid="input-contact-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="contactPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="+971 50 123 4567" {...field} data-testid="input-contact-phone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Office Address</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Enter your office address"
                              {...field} 
                              data-testid="input-address"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-between">
                      <Button type="button" variant="outline" onClick={() => setStep(2)} data-testid="button-prev-2">
                        <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createProfileMutation.isPending}
                        data-testid="button-submit"
                      >
                        {createProfileMutation.isPending ? "Submitting..." : "Submit Application"}
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
