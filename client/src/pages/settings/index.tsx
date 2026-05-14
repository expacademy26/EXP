// Settings Page - User preferences and account management
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import { ArrowLeft, User, Bell, Lock, Shield, Save, KeyRound, CheckCircle2, XCircle } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const FEATURE_META: Record<string, { label: string; description: string }> = {
  courseCreation: {
    label: "Course Creation",
    description: "Create and publish courses for learners on the LXP platform",
  },
  courseUpload: {
    label: "Course Upload",
    description: "Upload course materials, videos, and resources",
  },
  coeHubAccess: {
    label: "Center of Excellence Hub",
    description: "Access COE Hub and enroll in simulated company environments",
  },
  microDegreeAccess: {
    label: "Micro-Degree Programs",
    description: "Enroll in and earn recognized micro-degree certifications",
  },
  talentDiscovery: {
    label: "Talent Discovery",
    description: "Search and discover learner talent profiles as an employer",
  },
  sempiVerifiedTargeting: {
    label: "Verified Audience Targeting",
    description: "Target posts exclusively to verified users on TXP",
  },
  sempiPremiumTargeting: {
    label: "Premium Audience Targeting",
    description: "Target posts to specific SEMPI role groups (premium feature)",
  },
  aiComplianceBypass: {
    label: "AI Compliance Bypass",
    description: "Post content without AI-powered compliance screening",
  },
  mentorBooking: {
    label: "Mentor Booking",
    description: "Book one-on-one sessions with research mentors on KXP",
  },
  adminDashboard: {
    label: "Admin Dashboard",
    description: "Access the platform administration and management panel",
  },
};

export default function Settings() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: permissionsData, isLoading: permissionsLoading } = useQuery<{
    role: string;
    permissions: Array<{ feature: string; enabled: boolean }>;
  }>({
    queryKey: ["/api/user/permissions"],
  });

  // Profile state
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [location, setLocation] = useState(user?.location || "");
  const [currency, setCurrency] = useState(user?.preferredCurrency || "");
  const [institution, setInstitution] = useState(user?.institution || "");
  const [company, setCompany] = useState(user?.company || "");

  // Notification preferences state
  const [emailNotifications, setEmailNotifications] = useState(user?.emailNotifications ?? true);
  const [courseUpdates, setCourseUpdates] = useState(user?.courseUpdates ?? true);
  const [socialNotifications, setSocialNotifications] = useState(user?.socialNotifications ?? true);
  const [weeklyDigest, setWeeklyDigest] = useState(user?.weeklyDigest ?? false);

  // Privacy state
  const [profileVisibility, setProfileVisibility] = useState(user?.profileVisibility || "public");
  const [showActivity, setShowActivity] = useState(user?.showActivity ?? true);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: {
      firstName?: string;
      lastName?: string;
      bio?: string;
      location?: string;
      preferredCurrency?: string;
      institution?: string;
      company?: string;
    }) => {
      return apiRequest("PATCH", "/api/user/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: {
      emailNotifications?: boolean;
      courseUpdates?: boolean;
      socialNotifications?: boolean;
      weeklyDigest?: boolean;
      profileVisibility?: string;
      showActivity?: boolean;
    }) => {
      return apiRequest("PATCH", "/api/user/preferences", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "Preferences updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveProfile = () => {
    const profileData: any = {
      firstName,
      lastName,
      bio,
    };
    
    // Only include location and currency if they have values
    if (location) {
      profileData.location = location as "UAE" | "India";
    }
    if (currency) {
      profileData.preferredCurrency = currency as "AED" | "INR";
    }
    if (institution) {
      profileData.institution = institution;
    }
    if (company) {
      profileData.company = company;
    }
    
    updateProfileMutation.mutate(profileData);
  };

  const handleSaveNotifications = () => {
    updatePreferencesMutation.mutate({
      emailNotifications,
      courseUpdates,
      socialNotifications,
      weeklyDigest,
    });
  };

  const handleSavePrivacy = () => {
    updatePreferencesMutation.mutate({
      profileVisibility,
      showActivity,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">Settings</h1>
              <p className="text-sm text-muted-foreground">Manage your account and preferences</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="profile" data-testid="tab-profile">
              <User className="w-4 h-4 mr-2" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="notifications" data-testid="tab-notifications">
              <Bell className="w-4 h-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="privacy" data-testid="tab-privacy">
              <Shield className="w-4 h-4 mr-2" />
              Privacy
            </TabsTrigger>
            <TabsTrigger value="permissions" data-testid="tab-permissions">
              <KeyRound className="w-4 h-4 mr-2" />
              Permissions
            </TabsTrigger>
            <TabsTrigger value="account" data-testid="tab-account">
              <Lock className="w-4 h-4 mr-2" />
              Account
            </TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Update your personal information and preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      data-testid="input-first-name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      data-testid="input-last-name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={user?.email || ""}
                    disabled
                    className="bg-muted"
                    data-testid="input-email"
                  />
                  <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    data-testid="input-bio"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Select value={location} onValueChange={setLocation}>
                      <SelectTrigger data-testid="select-location">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UAE">UAE</SelectItem>
                        <SelectItem value="India">India</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Preferred Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger data-testid="select-currency">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="AED">AED (Dirham)</SelectItem>
                        <SelectItem value="INR">INR (Rupee)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {user?.role === "learner" && (
                  <div className="space-y-2">
                    <Label htmlFor="institution">Institution</Label>
                    <Input
                      id="institution"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="Your school or university"
                      data-testid="input-institution"
                    />
                  </div>
                )}

                {(user?.role === "industry_professional" || user?.role === "educator") && (
                  <div className="space-y-2">
                    <Label htmlFor="company">Company/Organization</Label>
                    <Input
                      id="company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Your company or organization"
                      data-testid="input-company"
                    />
                  </div>
                )}

                <Separator />

                <div className="flex justify-end">
                  <Button
                    onClick={handleSaveProfile}
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Choose what notifications you want to receive</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="email-notifications">Email Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    id="email-notifications"
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                    data-testid="switch-email-notifications"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="course-updates">Course Updates</Label>
                    <p className="text-sm text-muted-foreground">
                      Get notified about new missions and course content
                    </p>
                  </div>
                  <Switch
                    id="course-updates"
                    checked={courseUpdates}
                    onCheckedChange={setCourseUpdates}
                    data-testid="switch-course-updates"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="social-notifications">Social Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Likes, replies, and mentions on your posts
                    </p>
                  </div>
                  <Switch
                    id="social-notifications"
                    checked={socialNotifications}
                    onCheckedChange={setSocialNotifications}
                    data-testid="switch-social-notifications"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="weekly-digest">Weekly Digest</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive a weekly summary of your activity
                    </p>
                  </div>
                  <Switch
                    id="weekly-digest"
                    checked={weeklyDigest}
                    onCheckedChange={setWeeklyDigest}
                    data-testid="switch-weekly-digest"
                  />
                </div>

                <Separator />

                <div className="flex justify-end">
                  <Button
                    onClick={handleSaveNotifications}
                    disabled={updatePreferencesMutation.isPending}
                    data-testid="button-save-notifications"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {updatePreferencesMutation.isPending ? "Saving..." : "Save Preferences"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy">
            <Card>
              <CardHeader>
                <CardTitle>Privacy Settings</CardTitle>
                <CardDescription>Control who can see your information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="profile-visibility">Profile Visibility</Label>
                  <Select value={profileVisibility} onValueChange={setProfileVisibility}>
                    <SelectTrigger data-testid="select-profile-visibility">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public - Anyone can view your profile</SelectItem>
                      <SelectItem value="connections">Connections Only - Only people you follow</SelectItem>
                      <SelectItem value="private">Private - Only you can see your profile</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="show-activity">Show Activity</Label>
                    <p className="text-sm text-muted-foreground">
                      Let others see your recent activity and achievements
                    </p>
                  </div>
                  <Switch
                    id="show-activity"
                    checked={showActivity}
                    onCheckedChange={setShowActivity}
                    data-testid="switch-show-activity"
                  />
                </div>

                <Separator />

                <div className="flex justify-end">
                  <Button
                    onClick={handleSavePrivacy}
                    disabled={updatePreferencesMutation.isPending}
                    data-testid="button-save-privacy"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {updatePreferencesMutation.isPending ? "Saving..." : "Save Privacy Settings"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Permissions Tab */}
          <TabsContent value="permissions">
            <Card>
              <CardHeader>
                <CardTitle>My Permissions</CardTitle>
                <CardDescription>
                  Features available to your account based on your role:{" "}
                  <span className="font-semibold text-foreground">
                    {user?.role?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                {permissionsLoading ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : permissionsData ? (
                  <div className="space-y-1" data-testid="permissions-list">
                    {permissionsData.permissions.map((perm, index) => {
                      const meta = FEATURE_META[perm.feature];
                      const label = meta?.label ?? perm.feature;
                      const description = meta?.description ?? "";
                      return (
                        <div key={perm.feature}>
                          <div
                            className="flex items-start gap-4 py-4"
                            data-testid={`permission-row-${perm.feature}`}
                          >
                            <div className="mt-0.5 flex-shrink-0">
                              {perm.enabled ? (
                                <CheckCircle2
                                  className="w-5 h-5 text-green-500"
                                  data-testid={`icon-enabled-${perm.feature}`}
                                />
                              ) : (
                                <XCircle
                                  className="w-5 h-5 text-muted-foreground/50"
                                  data-testid={`icon-disabled-${perm.feature}`}
                                />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p
                                className={`text-sm font-medium ${perm.enabled ? "text-foreground" : "text-muted-foreground"}`}
                                data-testid={`text-permission-label-${perm.feature}`}
                              >
                                {label}
                              </p>
                              <p className="text-xs text-muted-foreground mt-0.5">
                                {perm.enabled
                                  ? description
                                  : `${label} is not available for ${
                                      permissionsData.role
                                        ?.replace(/_/g, " ")
                                        ?.replace(/\b\w/g, (c) => c.toUpperCase()) ?? "your role"
                                    }s`}
                              </p>
                            </div>
                            <div className="flex-shrink-0">
                              {perm.enabled ? (
                                <span
                                  className="text-xs font-medium text-green-600 dark:text-green-400"
                                  data-testid={`badge-status-${perm.feature}`}
                                >
                                  Enabled
                                </span>
                              ) : (
                                <span
                                  className="text-xs font-medium text-muted-foreground/60"
                                  data-testid={`badge-status-${perm.feature}`}
                                >
                                  Not available
                                </span>
                              )}
                            </div>
                          </div>
                          {index < permissionsData.permissions.length - 1 && (
                            <Separator />
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-8 text-center">
                    Could not load permissions. Please try again.
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Account Tab */}
          <TabsContent value="account">
            <Card>
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
                <CardDescription>View and manage your account</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Account Type</Label>
                    <p className="text-sm text-muted-foreground mt-1" data-testid="text-account-role">
                      {user?.role?.replace(/_/g, " ").toUpperCase()}
                    </p>
                  </div>

                  <Separator />

                  <div>
                    <Label className="text-sm font-medium">Member Since</Label>
                    <p className="text-sm text-muted-foreground mt-1" data-testid="text-member-since">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                    </p>
                  </div>

                  <Separator />

                  <div>
                    <Label className="text-sm font-medium">Premium Status</Label>
                    <p className="text-sm text-muted-foreground mt-1" data-testid="text-premium-status">
                      {user?.isPremium ? "Premium Member" : "Free Account"}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4 pt-4">
                  <div>
                    <h3 className="text-sm font-medium text-destructive mb-2">Danger Zone</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Permanently delete your account and all associated data
                    </p>
                    <Button variant="destructive" data-testid="button-delete-account">
                      Delete Account
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
