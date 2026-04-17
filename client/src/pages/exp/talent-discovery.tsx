// EXP Employer Talent Discovery — search and filter learner profiles
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { EXPLayout } from "@/components/exp-layout";
import { Search, MapPin, Code2, ExternalLink, SlidersHorizontal } from "lucide-react";

interface TalentProfile {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
  bio?: string | null;
  headline?: string | null;
  location?: string | null;
  institution?: string | null;
  company?: string | null;
  learnerType?: string | null;
  candidateType?: string | null;
  availability?: string | null;
  techStack?: string | null;
  expertise?: string | null;
}

function parseTechStack(raw?: string | null): string[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function getDisplayName(u: TalentProfile) {
  if (u.firstName || u.lastName) return [u.firstName, u.lastName].filter(Boolean).join(" ");
  return "Learner";
}

function getInitials(u: TalentProfile) {
  return [u.firstName?.[0], u.lastName?.[0]].filter(Boolean).join("").toUpperCase() || "L";
}

const AVAILABILITY_COLORS: Record<string, string> = {
  available: "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800",
  open: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800",
  not_looking: "text-muted-foreground bg-muted",
};

const AVAILABILITY_LABELS: Record<string, string> = {
  available: "Open to Work",
  open: "Passively Looking",
  not_looking: "Not Looking",
};

const CANDIDATE_TYPE_LABELS: Record<string, string> = {
  intern: "Internship",
  fresher: "Fresher",
  career_switcher: "Career Switcher",
  open_to_work: "Open to Work",
};

interface TalentPage {
  data: TalentProfile[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const CERT_TIER_LABELS: Record<string, string> = {
  silver: "Silver", gold: "Gold", platinum: "Platinum",
};

export default function TalentDiscovery() {
  const { user } = useAuth();
  const [searchSkills, setSearchSkills] = useState("");
  const [filterCandidateType, setFilterCandidateType] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("");
  const [filterCertTier, setFilterCertTier] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const isEmployer =
    user?.role === "industry_professional" ||
    user?.role === "industry_partner" ||
    user?.role === "exp_admin";

  // Reset to page 1 when filters change
  const handleFilterChange = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setCurrentPage(1);
  };

  // Build query params
  const queryParams = new URLSearchParams();
  if (searchSkills.trim()) queryParams.set("skills", searchSkills.trim());
  if (filterCandidateType) queryParams.set("candidateType", filterCandidateType);
  if (filterLocation) queryParams.set("location", filterLocation);
  if (filterAvailability) queryParams.set("availability", filterAvailability);
  if (filterCertTier) queryParams.set("certTier", filterCertTier);
  queryParams.set("page", String(currentPage));
  queryParams.set("limit", "12");

  const { data: pageResult, isLoading } = useQuery<TalentPage>({
    queryKey: ["/api/exp/talent", searchSkills, filterCandidateType, filterLocation, filterAvailability, filterCertTier, currentPage],
    queryFn: async () => {
      const res = await fetch(`/api/exp/talent?${queryParams.toString()}`, { credentials: "include" });
      if (!res.ok) return { data: [], total: 0, page: 1, limit: 12, totalPages: 0 };
      return res.json();
    },
    enabled: isEmployer,
  });

  const profiles = pageResult?.data ?? [];
  const totalPages = pageResult?.totalPages ?? 0;
  const total = pageResult?.total ?? 0;

  if (!isEmployer) {
    return (
      <EXPLayout>
        <div className="text-center py-24 text-muted-foreground">
          This page is only accessible to industry professionals and partners.
        </div>
      </EXPLayout>
    );
  }

  return (
    <EXPLayout>
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold">Talent Discovery</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Find interns, freshers, and career switchers from the EXP platform.
          </p>
        </div>

        {/* Search + Filter bar */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by skills (React, Python, SQL…)"
                value={searchSkills}
                onChange={e => { setSearchSkills(e.target.value); setCurrentPage(1); }}
                className="pl-9"
                data-testid="input-talent-search"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              data-testid="button-toggle-filters"
              className="gap-1 shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </Button>
          </div>

          {showFilters && (
            <div className="flex items-center gap-3 flex-wrap p-3 rounded-md border bg-muted/40">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">Type:</span>
                <select
                  value={filterCandidateType}
                  onChange={e => handleFilterChange(setFilterCandidateType)(e.target.value)}
                  className="h-8 rounded-md border text-xs px-2 bg-background"
                  data-testid="select-filter-type"
                >
                  <option value="">All</option>
                  <option value="intern">Internship</option>
                  <option value="fresher">Fresher</option>
                  <option value="career_switcher">Career Switcher</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">Location:</span>
                <select
                  value={filterLocation}
                  onChange={e => handleFilterChange(setFilterLocation)(e.target.value)}
                  className="h-8 rounded-md border text-xs px-2 bg-background"
                  data-testid="select-filter-location"
                >
                  <option value="">All</option>
                  <option value="UAE">UAE</option>
                  <option value="India">India</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">Availability:</span>
                <select
                  value={filterAvailability}
                  onChange={e => handleFilterChange(setFilterAvailability)(e.target.value)}
                  className="h-8 rounded-md border text-xs px-2 bg-background"
                  data-testid="select-filter-availability"
                >
                  <option value="">All</option>
                  <option value="available">Open to Work</option>
                  <option value="open">Passively Looking</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-medium">Cert Tier:</span>
                <select
                  value={filterCertTier}
                  onChange={e => handleFilterChange(setFilterCertTier)(e.target.value)}
                  className="h-8 rounded-md border text-xs px-2 bg-background"
                  data-testid="select-filter-cert-tier"
                >
                  <option value="">All Tiers</option>
                  {Object.entries(CERT_TIER_LABELS).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
                            <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setFilterCandidateType("");
                  setFilterLocation("");
                  setFilterAvailability("");
                  setFilterCertTier("");
                  setSearchSkills("");
                  setCurrentPage(1);
                }}
                data-testid="button-clear-filters"
              >
                Clear
              </Button>
            </div>
          )}
        </div>

        <Separator />

        {/* Results */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-md border p-4 space-y-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted" />
                  <div className="space-y-1 flex-1">
                    <div className="h-3 bg-muted rounded w-24" />
                    <div className="h-2.5 bg-muted rounded w-36" />
                  </div>
                </div>
                <div className="h-2.5 bg-muted rounded w-full" />
                <div className="flex gap-1">
                  <div className="h-5 bg-muted rounded w-12" />
                  <div className="h-5 bg-muted rounded w-16" />
                </div>
              </div>
            ))}
          </div>
        ) : profiles.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">No candidates found</p>
            <p className="text-sm mt-1">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground" data-testid="text-results-count">
              Showing {profiles.length} of {total} candidate{total !== 1 ? "s" : ""}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {profiles.map(profile => {
                const techStack = parseTechStack(profile.techStack);
                return (
                  <Card key={profile.id} className="hover-elevate" data-testid={`card-candidate-${profile.id}`}>
                    <CardContent className="p-4 space-y-3">
                      {/* Avatar + name */}
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={profile.profileImageUrl || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                            {getInitials(profile)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm leading-tight truncate" data-testid={`text-candidate-name-${profile.id}`}>
                            {getDisplayName(profile)}
                          </p>
                          {profile.headline ? (
                            <p className="text-xs text-muted-foreground truncate">{profile.headline}</p>
                          ) : profile.learnerType ? (
                            <p className="text-xs text-muted-foreground capitalize">
                              {profile.learnerType.replace(/_/g, " ")}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {/* Availability + candidate type */}
                      <div className="flex flex-wrap gap-1.5">
                        {profile.availability && (
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full border font-medium ${AVAILABILITY_COLORS[profile.availability] || "text-muted-foreground bg-muted"}`}
                            data-testid={`badge-avail-${profile.id}`}
                          >
                            {AVAILABILITY_LABELS[profile.availability] || profile.availability}
                          </span>
                        )}
                        {profile.candidateType && (
                          <Badge variant="outline" className="text-xs">
                            {CANDIDATE_TYPE_LABELS[profile.candidateType] || profile.candidateType}
                          </Badge>
                        )}
                      </div>

                      {/* Location */}
                      {profile.location && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="w-3 h-3" />
                          <span data-testid={`text-candidate-location-${profile.id}`}>{profile.location}</span>
                          {(profile.institution || profile.company) && (
                            <span className="text-muted-foreground/60">
                              · {profile.institution || profile.company}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Top tech stack (max 3 visible) */}
                      {techStack.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap">
                          <Code2 className="w-3 h-3 text-muted-foreground shrink-0" />
                          {techStack.slice(0, 3).map(t => (
                            <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>
                          ))}
                          {techStack.length > 3 && (
                            <span className="text-xs text-muted-foreground">+{techStack.length - 3}</span>
                          )}
                        </div>
                      )}

                      {/* View Profile link */}
                      <Link href={`/exp/portfolio/${profile.id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full gap-1"
                          data-testid={`button-view-profile-${profile.id}`}
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> View Profile
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2" data-testid="pagination-talent">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  data-testid="button-page-prev"
                >
                  Prev
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                  data-testid="button-page-next"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </EXPLayout>
  );
}
