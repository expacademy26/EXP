import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { KXPLayout } from "@/components/kxp-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, Users, Star, Clock, Calendar, Globe, 
  CheckCircle, Filter, Video, MessageSquare
} from "lucide-react";
import type { KxpMentorProfile, User } from "@shared/schema";

interface MentorWithUser extends KxpMentorProfile {
  user?: User;
}

const expertiseAreas = [
  "Machine Learning",
  "Cybersecurity",
  "Data Science",
  "Cloud Computing",
  "Blockchain",
  "Natural Language Processing",
  "Computer Vision",
  "Software Engineering",
];

export default function KXPMentors() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expertiseFilter, setExpertiseFilter] = useState<string>("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<string>("all");

  const { data: mentors, isLoading } = useQuery<MentorWithUser[]>({
    queryKey: ["/api/kxp/mentors", { search: searchQuery, expertise: expertiseFilter, availability: availabilityFilter }],
  });

  const getExpertiseTags = (mentor: KxpMentorProfile): string[] => {
    if (!mentor.expertiseTags) return [];
    try {
      return JSON.parse(mentor.expertiseTags);
    } catch {
      return [];
    }
  };

  const getLanguages = (mentor: KxpMentorProfile): string[] => {
    if (!mentor.languages) return [];
    try {
      return JSON.parse(mentor.languages);
    } catch {
      return [];
    }
  };

  const formatRate = (mentor: KxpMentorProfile): string => {
    if (!mentor.hourlyRate) return "Rate on request";
    const currency = mentor.currency || "AED";
    return `${mentor.hourlyRate} ${currency}/hr`;
  };

  return (
    <KXPLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Users className="w-6 h-6" />
              Find a Mentor
            </h1>
            <p className="text-muted-foreground">Connect with industry experts and researchers for guidance</p>
          </div>
          <Button variant="outline" data-testid="button-become-mentor">
            Become a Mentor
          </Button>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search mentors by name, expertise, or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-mentor-search"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Select value={expertiseFilter} onValueChange={setExpertiseFilter}>
                  <SelectTrigger className="w-[180px]" data-testid="select-expertise-filter">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Expertise" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Expertise</SelectItem>
                    {expertiseAreas.map((area) => (
                      <SelectItem key={area} value={area.toLowerCase().replace(/\s+/g, '-')}>
                        {area}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                  <SelectTrigger className="w-[160px]" data-testid="select-availability-filter">
                    <Calendar className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Time</SelectItem>
                    <SelectItem value="today">Available Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="weekend">Weekends</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <Skeleton className="w-16 h-16 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-2/3 mb-2" />
                      <Skeleton className="h-4 w-full" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : mentors && mentors.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mentors.map((mentor) => (
              <Card key={mentor.id} className="hover-elevate">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={mentor.user?.profileImageUrl || undefined} />
                      <AvatarFallback>
                        {mentor.user?.firstName?.[0] || mentor.user?.email?.[0] || "M"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold truncate">
                          {mentor.user?.firstName} {mentor.user?.lastName}
                        </h3>
                        {mentor.isVerified && (
                          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {mentor.headline || "Research Mentor"}
                      </p>
                      {mentor.avgRating && (
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{(mentor.avgRating / 10).toFixed(1)}</span>
                          <span className="text-xs text-muted-foreground">
                            ({mentor.totalBookings || 0} sessions)
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {mentor.bio && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {mentor.bio}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1 mb-4">
                    {getExpertiseTags(mentor).slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {getExpertiseTags(mentor).length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{getExpertiseTags(mentor).length - 3}
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Globe className="w-4 h-4" />
                      <span>{getLanguages(mentor).join(", ") || "English"}</span>
                    </div>
                    {mentor.timezone && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{mentor.timezone}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="font-semibold text-primary">{formatRate(mentor)}</span>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" data-testid={`button-message-mentor-${mentor.id}`}>
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      <Button size="sm" data-testid={`button-book-mentor-${mentor.id}`}>
                        <Video className="w-4 h-4 mr-2" />
                        Book
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No mentors found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery
                  ? "Try adjusting your search terms or filters"
                  : "Mentors will appear here as they join the platform"}
              </p>
              <Button variant="outline">Become a Mentor</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </KXPLayout>
  );
}
