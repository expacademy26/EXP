// Admin Dashboard with analytics, subscriptions, role permissions management, and audit log
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import { ArrowLeft, Users, BookOpen, Award, TrendingUp, Shield, AlertTriangle, Search, CreditCard, Settings2, ClipboardList, ChevronLeft, ChevronRight } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { UserSubscription, AdminAuditLog } from "@shared/schema";

interface Stats {
  totalUsers: number;
  totalCourses: number;
  totalEnrollments: number;
  totalCertifications: number;
  usersByRole: { role: string; count: number }[];
}

interface SubscriptionConfig {
  allAccessMode: boolean;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  tier: string;
}

interface AdminUserSub {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  role: string | null;
  subscription: UserSubscription | null;
  plan: SubscriptionPlan | null;
  tier: string;
}

interface RolePermission {
  id: string;
  role: string;
  feature: string;
  enabled: boolean;
}

const FEATURES = [
  { key: "courseCreation", label: "Course Creation" },
  { key: "courseUpload", label: "Course Upload" },
  { key: "coeHubAccess", label: "COE Hub Access" },
  { key: "microDegreeAccess", label: "Micro-Degree Access" },
  { key: "talentDiscovery", label: "Talent Discovery" },
  { key: "sempiVerifiedTargeting", label: "SEMPI Verified Targeting" },
  { key: "sempiPremiumTargeting", label: "SEMPI Premium Targeting" },
  { key: "aiComplianceBypass", label: "AI Compliance Bypass" },
  { key: "mentorBooking", label: "Mentor Booking" },
  { key: "adminDashboard", label: "Admin Dashboard" },
];

const ROLES = [
  { key: "learner", label: "Learner" },
  { key: "educator", label: "Educator" },
  { key: "industry_professional", label: "Mentor / Industry Pro" },
  { key: "academic_institution", label: "Academic Institution" },
  { key: "industry_partner", label: "Industry Partner" },
];

type Tab = "overview" | "subscriptions" | "role-permissions" | "audit-log";

const AUDIT_PAGE_SIZE = 20;

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");
  const [changePlanUser, setChangePlanUser] = useState<AdminUserSub | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [auditPage, setAuditPage] = useState(0);
  const { toast } = useToast();

  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
  });

  const { data: config } = useQuery<SubscriptionConfig>({
    queryKey: ["/api/subscriptions/config"],
  });

  const { data: adminSubs, isLoading: subsLoading } = useQuery<AdminUserSub[]>({
    queryKey: ["/api/admin/subscriptions"],
    enabled: activeTab === "subscriptions",
  });

  const { data: plans } = useQuery<SubscriptionPlan[]>({
    queryKey: ["/api/subscriptions/plans"],
    enabled: activeTab === "subscriptions" || !!changePlanUser,
  });

  const { data: rolePerms, isLoading: permsLoading } = useQuery<RolePermission[]>({
    queryKey: ["/api/admin/role-permissions"],
    enabled: activeTab === "role-permissions",
  });

  const { data: auditLogs, isLoading: auditLoading } = useQuery<AdminAuditLog[]>({
    queryKey: ["/api/admin/audit-logs", auditPage],
    queryFn: async () => {
      const res = await fetch(`/api/admin/audit-logs?limit=${AUDIT_PAGE_SIZE}&offset=${auditPage * AUDIT_PAGE_SIZE}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load audit logs");
      return res.json();
    },
    enabled: activeTab === "audit-log",
  });

  const changePlanMutation = useMutation({
    mutationFn: async ({ userId, planId }: { userId: string; planId: string }) => {
      const res = await apiRequest("PATCH", `/api/admin/subscriptions/${userId}`, { planId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/subscriptions"] });
      setChangePlanUser(null);
      setSelectedPlanId("");
      toast({ title: "Plan updated", description: "The user's subscription plan has been changed." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to change plan.", variant: "destructive" });
    },
  });

  const toggleAllAccessMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      const res = await apiRequest("PATCH", "/api/admin/config", { key: "allAccessMode", value: String(enabled) });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions/config"] });
      toast({ title: "All Access Mode updated", description: "The setting has been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update All Access Mode.", variant: "destructive" });
    },
  });

  const togglePermMutation = useMutation({
    mutationFn: async ({ role, feature, enabled }: { role: string; feature: string; enabled: boolean }) => {
      const res = await apiRequest("PATCH", "/api/admin/role-permissions", { role, feature, enabled });
      return res.json();
    },
    onMutate: async ({ role, feature, enabled }) => {
      await queryClient.cancelQueries({ queryKey: ["/api/admin/role-permissions"] });
      const previous = queryClient.getQueryData<RolePermission[]>(["/api/admin/role-permissions"]);
      queryClient.setQueryData<RolePermission[]>(["/api/admin/role-permissions"], (old) => {
        if (!old) return old;
        const exists = old.some(p => p.role === role && p.feature === feature);
        if (exists) {
          return old.map(p => p.role === role && p.feature === feature ? { ...p, enabled } : p);
        }
        return [...old, { id: `optimistic-${role}-${feature}`, role, feature, enabled, updatedAt: new Date() }];
      });
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["/api/admin/role-permissions"], context.previous);
      }
      toast({ title: "Error", description: "Failed to update permission.", variant: "destructive" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/role-permissions"] });
      toast({ title: "Permission updated", description: "Role permission has been saved." });
    },
  });

  const filteredUsers = adminSubs?.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    const name = `${u.firstName || ""} ${u.lastName || ""}`.toLowerCase();
    return name.includes(q) || (u.email || "").toLowerCase().includes(q) || (u.role || "").includes(q);
  });

  const getPermEnabled = (role: string, feature: string): boolean => {
    return rolePerms?.find(p => p.role === role && p.feature === feature)?.enabled ?? false;
  };

  const allAccessMode = config?.allAccessMode ?? false;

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
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Shield className="w-6 h-6" />
                Admin Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">Platform analytics and management</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* All Access Mode Banner */}
      {allAccessMode && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-3 flex items-center gap-3" data-testid="banner-all-access">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
          <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
            All Access Mode is active — all features are unlocked for every user for testing purposes.
          </p>
        </div>
      )}

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b">
          <button
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === "overview" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            onClick={() => setActiveTab("overview")}
            data-testid="tab-overview"
          >
            Overview
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === "subscriptions" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            onClick={() => setActiveTab("subscriptions")}
            data-testid="tab-subscriptions"
          >
            <CreditCard className="w-4 h-4" />
            Subscriptions
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === "role-permissions" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            onClick={() => setActiveTab("role-permissions")}
            data-testid="tab-role-permissions"
          >
            <Settings2 className="w-4 h-4" />
            Role Permissions
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === "audit-log" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            onClick={() => setActiveTab("audit-log")}
            data-testid="tab-audit-log"
          >
            <ClipboardList className="w-4 h-4" />
            Audit Log
          </button>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <>
            {statsLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading analytics...</div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                      <Users className="w-4 h-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold" data-testid="admin-total-users">{stats?.totalUsers || 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        <TrendingUp className="w-3 h-3 inline mr-1" />
                        +12% from last month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
                      <BookOpen className="w-4 h-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold" data-testid="admin-total-courses">{stats?.totalCourses || 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        <TrendingUp className="w-3 h-3 inline mr-1" />
                        +8% from last month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Enrollments</CardTitle>
                      <Users className="w-4 h-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold" data-testid="admin-total-enrollments">{stats?.totalEnrollments || 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        <TrendingUp className="w-3 h-3 inline mr-1" />
                        +24% from last month
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Certifications</CardTitle>
                      <Award className="w-4 h-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold" data-testid="admin-total-certifications">{stats?.totalCertifications || 0}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        <TrendingUp className="w-3 h-3 inline mr-1" />
                        +18% from last month
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Users by Role</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {stats?.usersByRole && stats.usersByRole.length > 0 ? (
                        stats.usersByRole.map((roleData) => (
                          <div key={roleData.role} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                <Users className="w-5 h-5 text-primary" />
                              </div>
                              <div>
                                <div className="font-medium capitalize">
                                  {roleData.role.replace(/_/g, " ")}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {roleData.count} {roleData.count === 1 ? "user" : "users"}
                                </div>
                              </div>
                            </div>
                            <div className="text-2xl font-bold">{roleData.count}</div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          No user data available
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* All Access Mode toggle */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                        All Access Mode
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        When enabled, all subscription feature gates are bypassed for every user. Use only for testing. This setting persists across server restarts.
                      </p>
                    </div>
                    <Switch
                      checked={allAccessMode}
                      onCheckedChange={(checked) => toggleAllAccessMutation.mutate(checked)}
                      disabled={toggleAllAccessMutation.isPending}
                      data-testid="switch-all-access-mode"
                    />
                  </CardHeader>
                  {allAccessMode && (
                    <CardContent>
                      <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">
                        All Access Mode is currently ON — all features are unlocked platform-wide.
                      </p>
                    </CardContent>
                  )}
                </Card>
              </>
            )}
          </>
        )}

        {/* SUBSCRIPTIONS TAB */}
        {activeTab === "subscriptions" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email or role..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                  data-testid="input-subscription-search"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                {filteredUsers?.length ?? 0} users
              </p>
            </div>

            {subsLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading subscriptions...</div>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/40">
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">User</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Role</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Plan</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground">Started</th>
                          <th className="text-right px-4 py-3 font-medium text-muted-foreground">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers && filteredUsers.length > 0 ? (
                          filteredUsers.map((u) => (
                            <tr key={u.id} className="border-b last:border-0 hover-elevate" data-testid={`row-user-${u.id}`}>
                              <td className="px-4 py-3">
                                <div className="font-medium">{u.firstName || ""} {u.lastName || ""}</div>
                                <div className="text-xs text-muted-foreground">{u.email}</div>
                              </td>
                              <td className="px-4 py-3">
                                <Badge variant="secondary" className="capitalize text-xs">
                                  {(u.role || "").replace(/_/g, " ")}
                                </Badge>
                              </td>
                              <td className="px-4 py-3">
                                <span className="capitalize font-medium">{u.plan?.name || "Free"}</span>
                              </td>
                              <td className="px-4 py-3">
                                <Badge variant={u.subscription?.status === "active" ? "default" : "secondary"} className="text-xs">
                                  {u.subscription?.status || "none"}
                                </Badge>
                              </td>
                              <td className="px-4 py-3 text-muted-foreground text-xs">
                                {u.subscription?.startDate
                                  ? new Date(u.subscription.startDate).toLocaleDateString()
                                  : "—"}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setChangePlanUser(u);
                                    setSelectedPlanId(u.subscription?.planId || "");
                                  }}
                                  data-testid={`button-change-plan-${u.id}`}
                                >
                                  Change Plan
                                </Button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="text-center py-10 text-muted-foreground">
                              No users found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* ROLE PERMISSIONS TAB */}
        {activeTab === "role-permissions" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Toggle which roles have access to each platform feature. Changes take effect immediately.
            </p>

            {permsLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading permissions...</div>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/40">
                          <th className="text-left px-4 py-3 font-medium text-muted-foreground min-w-[180px]">Feature</th>
                          {ROLES.map(r => (
                            <th key={r.key} className="text-center px-3 py-3 font-medium text-muted-foreground min-w-[140px]">
                              {r.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {FEATURES.map((f) => (
                          <tr key={f.key} className="border-b last:border-0">
                            <td className="px-4 py-3 font-medium">{f.label}</td>
                            {ROLES.map(r => {
                              const enabled = getPermEnabled(r.key, f.key);
                              const isPending = togglePermMutation.isPending &&
                                togglePermMutation.variables?.role === r.key &&
                                togglePermMutation.variables?.feature === f.key;
                              return (
                                <td key={r.key} className="px-3 py-3 text-center">
                                  <Switch
                                    checked={enabled}
                                    disabled={isPending}
                                    onCheckedChange={(val) => {
                                      togglePermMutation.mutate({ role: r.key, feature: f.key, enabled: val });
                                    }}
                                    data-testid={`toggle-perm-${r.key}-${f.key}`}
                                  />
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* AUDIT LOG TAB */}
        {activeTab === "audit-log" && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              A record of every subscription plan change and role permission toggle made by admins, newest first.
            </p>

            {auditLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading audit log...</div>
            ) : (
              <>
                <Card>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b bg-muted/40">
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">When</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Admin</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Action</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Target</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Change</th>
                          </tr>
                        </thead>
                        <tbody>
                          {auditLogs && auditLogs.length > 0 ? (
                            auditLogs.map((log) => {
                              let details: Record<string, unknown> = {};
                              try { details = JSON.parse(log.details); } catch { /* ignore */ }
                              const isSubChange = log.action === "subscription_change";
                              return (
                                <tr key={log.id} className="border-b last:border-0" data-testid={`audit-row-${log.id}`}>
                                  <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                                    {new Date(log.createdAt).toLocaleString()}
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="font-mono text-xs text-muted-foreground">
                                      {log.adminEmail ?? log.adminId}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <Badge variant="outline" className="text-xs capitalize">
                                      {isSubChange ? "Plan Change" : "Permission Change"}
                                    </Badge>
                                  </td>
                                  <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                                    {isSubChange
                                      ? (log.targetUserId ?? "—")
                                      : `${details.role ?? ""}/${details.feature ?? ""}`}
                                  </td>
                                  <td className="px-4 py-3">
                                    {isSubChange ? (
                                      <span className="text-xs">
                                        <span className="text-muted-foreground">{String(details.oldPlanId ?? "none")}</span>
                                        {" → "}
                                        <span className="font-medium">{String(details.newPlanId ?? "—")}</span>
                                      </span>
                                    ) : (
                                      <span className="text-xs">
                                        <span className="text-muted-foreground">{details.oldEnabled ? "enabled" : "disabled"}</span>
                                        {" → "}
                                        <span className={`font-medium ${details.newEnabled ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                                          {details.newEnabled ? "enabled" : "disabled"}
                                        </span>
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          ) : (
                            <tr>
                              <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                                No audit entries yet. Changes to subscriptions and role permissions will appear here.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                {/* Pagination */}
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Page {auditPage + 1}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={auditPage === 0}
                      onClick={() => setAuditPage(p => Math.max(0, p - 1))}
                      data-testid="button-audit-prev"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      disabled={!auditLogs || auditLogs.length < AUDIT_PAGE_SIZE}
                      onClick={() => setAuditPage(p => p + 1)}
                      data-testid="button-audit-next"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Change Plan Modal */}
      {changePlanUser && (
        <Dialog open={true} onOpenChange={() => { setChangePlanUser(null); setSelectedPlanId(""); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Subscription Plan</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <p className="text-sm text-muted-foreground">
                Changing plan for <span className="font-medium text-foreground">{changePlanUser.firstName} {changePlanUser.lastName}</span>
              </p>
              <div className="space-y-2">
                <Label htmlFor="plan-select">Select Plan</Label>
                <Select value={selectedPlanId} onValueChange={setSelectedPlanId}>
                  <SelectTrigger id="plan-select" data-testid="select-plan">
                    <SelectValue placeholder="Choose a plan..." />
                  </SelectTrigger>
                  <SelectContent>
                    {plans?.map(p => (
                      <SelectItem key={p.id} value={p.id} data-testid={`option-plan-${p.tier}`}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => { setChangePlanUser(null); setSelectedPlanId(""); }}>
                Cancel
              </Button>
              <Button
                disabled={!selectedPlanId || changePlanMutation.isPending}
                onClick={() => changePlanMutation.mutate({ userId: changePlanUser.id, planId: selectedPlanId })}
                data-testid="button-confirm-plan-change"
              >
                {changePlanMutation.isPending ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
