import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { TXPLayout } from "@/components/txp-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  Hash, 
  TrendingUp, 
  GraduationCap, 
  Users, 
  Building,
  Globe,
  Sparkles,
  ChevronRight
} from "lucide-react";
import { useLocation } from "wouter";
import type { User as UserType, Community, Post } from "@shared/schema";

interface TrendingTopic {
  hashtag: string;
  count: number;
  category?: string;
}

export default function TXPExplore() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("trending");

  // Fetch trending hashtags
  const { data: trendingHashtags = [], isLoading: trendingLoading } = useQuery<string[]>({
    queryKey: ["/api/txp/trending-hashtags"],
  });

  // Fetch trending hashtags for user's institution
  const { data: institutionTrending = [] } = useQuery<string[]>({
    queryKey: ["/api/txp/trending-hashtags", user?.institution],
    enabled: !!user?.institution,
  });

  // Fetch recommended communities
  const { data: recommendedCommunities = [] } = useQuery<Community[]>({
    queryKey: ["/api/communities"],
  });

  // Fetch suggested users to follow
  const { data: suggestedUsers = [] } = useQuery<UserType[]>({
    queryKey: ["/api/txp/suggested-users"],
  });

  // Fetch posts by hashtag
  const { data: hashtagPosts = [], isLoading: hashtagPostsLoading } = useQuery<Post[]>({
    queryKey: ["/api/txp/posts", { hashtag: searchQuery }],
    enabled: searchQuery.startsWith("#") && searchQuery.length > 1,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/txp/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Categories for explore
  const categories = [
    { id: "academic", label: "Academic", icon: GraduationCap, color: "text-blue-500" },
    { id: "research", label: "Research", icon: Sparkles, color: "text-purple-500" },
    { id: "career", label: "Career", icon: Building, color: "text-green-500" },
    { id: "campus", label: "Campus Life", icon: Users, color: "text-orange-500" },
    { id: "global", label: "Global", icon: Globe, color: "text-primary" },
  ];

  const getTrendingTopics = (): TrendingTopic[] => {
    return trendingHashtags.map((tag, index) => ({
      hashtag: tag,
      count: Math.floor(Math.random() * 1000) + 100,
      category: categories[index % categories.length]?.id,
    }));
  };

  const trendingTopics = getTrendingTopics();

  if (authLoading) {
    return (
      <TXPLayout hideRightSidebar>
        <div className="p-4 space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </TXPLayout>
    );
  }

  return (
    <TXPLayout hideRightSidebar>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="p-4">
          <h1 className="text-xl font-bold mb-4">Explore</h1>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search posts, hashtags, users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-full bg-muted border-0 focus-visible:ring-2 focus-visible:ring-primary"
                data-testid="input-explore-search"
              />
            </div>
          </form>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full justify-start rounded-none h-auto p-0 bg-transparent border-b">
            <TabsTrigger 
              value="trending" 
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
              data-testid="tab-trending"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Trending
            </TabsTrigger>
            {user?.institution && (
              <TabsTrigger 
                value="institution" 
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
                data-testid="tab-institution"
              >
                <GraduationCap className="w-4 h-4 mr-2" />
                My University
              </TabsTrigger>
            )}
            <TabsTrigger 
              value="communities" 
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
              data-testid="tab-explore-communities"
            >
              <Users className="w-4 h-4 mr-2" />
              Communities
            </TabsTrigger>
          </TabsList>

          {/* Trending Tab */}
          <TabsContent value="trending" className="m-0">
            {/* Categories */}
            <div className="p-4 border-b">
              <h3 className="text-sm font-semibold text-muted-foreground mb-3">CATEGORIES</h3>
              <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant="outline"
                    size="sm"
                    className="flex-shrink-0 rounded-full"
                    onClick={() => setLocation(`/txp/search?category=${category.id}`)}
                    data-testid={`button-category-${category.id}`}
                  >
                    <category.icon className={`w-4 h-4 mr-2 ${category.color}`} />
                    {category.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Trending Topics */}
            <div className="divide-y">
              {trendingLoading ? (
                [...Array(5)].map((_, i) => (
                  <div key={i} className="p-4">
                    <Skeleton className="h-4 w-20 mb-2" />
                    <Skeleton className="h-5 w-32 mb-1" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                ))
              ) : trendingTopics.length === 0 ? (
                <div className="p-8 text-center">
                  <Hash className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-medium mb-1">No trending topics yet</h3>
                  <p className="text-sm text-muted-foreground">
                    Start posting and engaging to see what's trending!
                  </p>
                </div>
              ) : (
                trendingTopics.map((topic, index) => (
                  <div
                    key={topic.hashtag}
                    className="p-4 hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => setLocation(`/txp/search?q=${encodeURIComponent("#" + topic.hashtag)}`)}
                    data-testid={`trending-topic-${index}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground mb-0.5">
                          {index + 1} · Trending in {topic.category || "General"}
                        </p>
                        <p className="font-bold text-sm">#{topic.hashtag}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {topic.count.toLocaleString()} posts
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Institution Tab */}
          <TabsContent value="institution" className="m-0">
            {user?.institution ? (
              <>
                {/* Institution Header */}
                <div className="p-4 border-b bg-primary/5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold">{user.institution}</h3>
                      <p className="text-sm text-muted-foreground">Trending at your university</p>
                    </div>
                  </div>
                </div>

                {/* Institution Trending */}
                <div className="divide-y">
                  {institutionTrending.length === 0 ? (
                    <div className="p-8 text-center">
                      <Building className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-medium mb-1">No university trends yet</h3>
                      <p className="text-sm text-muted-foreground">
                        Be the first to start a conversation at {user.institution}!
                      </p>
                    </div>
                  ) : (
                    institutionTrending.map((hashtag, index) => (
                      <div
                        key={hashtag}
                        className="p-4 hover:bg-muted/30 cursor-pointer transition-colors"
                        onClick={() => setLocation(`/txp/search?q=${encodeURIComponent("#" + hashtag)}&institution=${encodeURIComponent(user.institution!)}`)}
                        data-testid={`institution-trending-${index}`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-muted-foreground mb-0.5">
                              {index + 1} · Trending at {user.institution}
                            </p>
                            <p className="font-bold text-sm">#{hashtag}</p>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            <GraduationCap className="w-3 h-3 mr-1" />
                            University
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* University Communities */}
                <div className="p-4 border-t">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3">
                    COMMUNITIES AT {user.institution?.toUpperCase()}
                  </h3>
                  <div className="space-y-3">
                    {recommendedCommunities
                      .filter(c => c.universityName === user.institution)
                      .slice(0, 3)
                      .map((community) => (
                        <div
                          key={community.id}
                          className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/30 cursor-pointer transition-colors"
                          onClick={() => setLocation(`/txp/communities/${community.id}`)}
                          data-testid={`university-community-${community.id}`}
                        >
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{community.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {community.membersCount || 0} members
                            </p>
                          </div>
                          <Button size="sm" variant="outline" className="rounded-full">
                            View
                          </Button>
                        </div>
                      ))}
                    {recommendedCommunities.filter(c => c.universityName === user.institution).length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No communities for your university yet
                      </p>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-8 text-center">
                <GraduationCap className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-medium mb-1">Set your institution</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Add your university to see what's trending there
                </p>
                <Button onClick={() => setLocation("/settings")} data-testid="button-set-institution">
                  Update Profile
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Communities Tab */}
          <TabsContent value="communities" className="m-0">
            <div className="p-4 space-y-4">
              {/* Featured Communities */}
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3">FEATURED COMMUNITIES</h3>
                <div className="space-y-3">
                  {recommendedCommunities.slice(0, 5).map((community) => (
                    <Card 
                      key={community.id} 
                      className="cursor-pointer hover-elevate transition-all"
                      onClick={() => setLocation(`/txp/communities/${community.id}`)}
                      data-testid={`explore-community-${community.id}`}
                    >
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                          {community.type === "university" ? (
                            <GraduationCap className="w-7 h-7 text-primary" />
                          ) : (
                            <Users className="w-7 h-7 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold truncate">{community.name}</h4>
                            {community.isVerified && (
                              <Badge variant="secondary" className="text-xs">Verified</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {community.description || "No description"}
                          </p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            <span>{community.membersCount || 0} members</span>
                            {community.universityName && (
                              <span className="flex items-center gap-1">
                                <GraduationCap className="w-3 h-3" />
                                {community.universityName}
                              </span>
                            )}
                          </div>
                        </div>
                        <Button size="sm" className="rounded-full">
                          Join
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Browse All */}
              <Button 
                variant="outline" 
                className="w-full rounded-full"
                onClick={() => setLocation("/txp/communities")}
                data-testid="button-browse-all-communities"
              >
                Browse All Communities
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Who to Follow Section (if logged in) */}
      {user && suggestedUsers.length > 0 && (
        <div className="p-4 border-t">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">WHO TO FOLLOW</h3>
          <div className="space-y-3">
            {suggestedUsers.slice(0, 3).map((suggestedUser) => (
              <div
                key={suggestedUser.id}
                className="flex items-center gap-3"
                data-testid={`suggested-user-${suggestedUser.id}`}
              >
                <Avatar className="w-10 h-10">
                  <AvatarImage src={suggestedUser.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {suggestedUser.firstName?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {suggestedUser.firstName} {suggestedUser.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    @{suggestedUser.email?.split("@")[0]}
                  </p>
                </div>
                <Button size="sm" variant="outline" className="rounded-full">
                  Follow
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </TXPLayout>
  );
}
