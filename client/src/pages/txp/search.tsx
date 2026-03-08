import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { TXPLayout } from "@/components/txp-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Search as SearchIcon, 
  Users, 
  FileText,
  Hash,
  GraduationCap,
  ArrowLeft,
  X
} from "lucide-react";
import { SempiBar } from "@/components/sempi-bar";
import { useLocation, useSearch } from "wouter";
import { formatDistanceToNow } from "date-fns";
import type { User as UserType, Post, Community } from "@shared/schema";

interface SearchResults {
  users: UserType[];
  posts: Post[];
  communities: Community[];
}

export default function TXPSearch() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const searchParams = useSearch();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const q = params.get("q");
    if (q) {
      setSearchQuery(decodeURIComponent(q));
    }
  }, [searchParams]);

  const { data: searchResults, isLoading, refetch } = useQuery<SearchResults>({
    queryKey: ["/api/search", searchQuery, activeTab],
    queryFn: async () => {
      if (!searchQuery.trim()) return { users: [], posts: [], communities: [] };
      const type = activeTab === "all" ? undefined : activeTab;
      const url = `/api/search?q=${encodeURIComponent(searchQuery)}${type ? `&type=${type}` : ""}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Search failed");
      return response.json();
    },
    enabled: !!searchQuery.trim(),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/txp/search?q=${encodeURIComponent(searchQuery.trim())}`);
      refetch();
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setLocation("/txp/search");
  };

  const totalResults = (searchResults?.users?.length || 0) + 
                       (searchResults?.posts?.length || 0) + 
                       (searchResults?.communities?.length || 0);

  return (
    <TXPLayout hideRightSidebar>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="flex items-center gap-2 p-3">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setLocation("/txp/feed")}
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search posts, users, communities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10 rounded-full bg-muted border-0 focus-visible:ring-2 focus-visible:ring-primary"
                data-testid="input-search"
              />
              {searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={clearSearch}
                  data-testid="button-clear-search"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </form>
        </div>

        {/* Tabs */}
        {searchQuery && (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full justify-start rounded-none h-auto p-0 bg-transparent border-b overflow-x-auto">
              <TabsTrigger 
                value="all" 
                className="flex-1 min-w-fit rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
                data-testid="tab-all"
              >
                All
              </TabsTrigger>
              <TabsTrigger 
                value="posts" 
                className="flex-1 min-w-fit rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
                data-testid="tab-posts"
              >
                <FileText className="w-4 h-4 mr-2" />
                Posts
              </TabsTrigger>
              <TabsTrigger 
                value="users" 
                className="flex-1 min-w-fit rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
                data-testid="tab-users"
              >
                <Users className="w-4 h-4 mr-2" />
                People
              </TabsTrigger>
              <TabsTrigger 
                value="communities" 
                className="flex-1 min-w-fit rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
                data-testid="tab-communities"
              >
                <Hash className="w-4 h-4 mr-2" />
                Communities
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}
      </div>

      {/* Results */}
      <div className="pb-20">
        {!searchQuery ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <SearchIcon className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Search TXP</h2>
            <p className="text-muted-foreground text-center">
              Find posts, people, communities, and hashtags
            </p>
          </div>
        ) : isLoading ? (
          <div className="p-4 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : totalResults === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <SearchIcon className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No results for "{searchQuery}"</h3>
            <p className="text-sm text-muted-foreground text-center">
              Try searching for something else, or check the spelling
            </p>
          </div>
        ) : (
          <>
            {/* Users Results */}
            {(activeTab === "all" || activeTab === "users") && searchResults?.users && searchResults.users.length > 0 && (
              <div className="border-b">
                {activeTab === "all" && (
                  <div className="px-4 py-3 flex items-center justify-between">
                    <h3 className="font-semibold">People</h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setActiveTab("users")}
                      data-testid="button-see-all-users"
                    >
                      See all
                    </Button>
                  </div>
                )}
                <div className="divide-y">
                  {(activeTab === "all" ? searchResults.users.slice(0, 3) : searchResults.users).map((resultUser) => (
                    <div
                      key={resultUser.id}
                      className="flex items-center gap-3 p-4 hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => setLocation(`/txp/profile/${resultUser.id}`)}
                      data-testid={`search-user-${resultUser.id}`}
                    >
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={resultUser.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {resultUser.firstName?.[0] || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium truncate">
                            {resultUser.firstName} {resultUser.lastName}
                          </span>
                          {resultUser.role === "educator" && (
                            <GraduationCap className="w-4 h-4 text-primary flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          @{resultUser.email?.split("@")[0]}
                        </p>
                        {resultUser.institution && (
                          <p className="text-xs text-muted-foreground truncate">
                            {resultUser.institution}
                          </p>
                        )}
                      </div>
                      <Button size="sm" variant="outline" className="rounded-full flex-shrink-0">
                        Follow
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Posts Results */}
            {(activeTab === "all" || activeTab === "posts") && searchResults?.posts && searchResults.posts.length > 0 && (
              <div className="border-b">
                {activeTab === "all" && (
                  <div className="px-4 py-3 flex items-center justify-between">
                    <h3 className="font-semibold">Posts</h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setActiveTab("posts")}
                      data-testid="button-see-all-posts"
                    >
                      See all
                    </Button>
                  </div>
                )}
                <div className="divide-y">
                  {(activeTab === "all" ? searchResults.posts.slice(0, 5) : searchResults.posts).map((post) => (
                    <div
                      key={post.id}
                      className="p-4 hover:bg-muted/30 cursor-pointer transition-colors"
                      onClick={() => setLocation(`/txp/post/${post.id}`)}
                      data-testid={`search-post-${post.id}`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            P
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(post.createdAt!), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm line-clamp-3">
                        {post.content.split(/(#\w+)/g).map((part, i) => 
                          part.startsWith("#") ? (
                            <span key={i} className="text-primary">
                              {part}
                            </span>
                          ) : (
                            <span key={i}>{part}</span>
                          )
                        )}
                      </p>
                      {post.hashtags && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(() => {
                            try {
                              const tags = typeof post.hashtags === 'string' ? JSON.parse(post.hashtags) : post.hashtags;
                              if (Array.isArray(tags)) {
                                return tags.slice(0, 3).map((tag: string, i: number) => (
                                  <Badge key={i} variant="secondary" className="text-xs">
                                    #{tag}
                                  </Badge>
                                ));
                              }
                            } catch {
                              return null;
                            }
                            return null;
                          })()}
                        </div>
                      )}
                      <div className="mt-2">
                        <SempiBar postId={post.id} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Communities Results */}
            {(activeTab === "all" || activeTab === "communities") && searchResults?.communities && searchResults.communities.length > 0 && (
              <div>
                {activeTab === "all" && (
                  <div className="px-4 py-3 flex items-center justify-between">
                    <h3 className="font-semibold">Communities</h3>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setActiveTab("communities")}
                      data-testid="button-see-all-communities"
                    >
                      See all
                    </Button>
                  </div>
                )}
                <div className="p-4 space-y-3">
                  {(activeTab === "all" ? searchResults.communities.slice(0, 3) : searchResults.communities).map((community) => (
                    <Card 
                      key={community.id}
                      className="cursor-pointer hover-elevate transition-all"
                      onClick={() => setLocation(`/txp/communities/${community.id}`)}
                      data-testid={`search-community-${community.id}`}
                    >
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                          {community.type === "university" ? (
                            <GraduationCap className="w-6 h-6 text-primary" />
                          ) : (
                            <Users className="w-6 h-6 text-primary" />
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
                          <p className="text-xs text-muted-foreground mt-1">
                            {community.membersCount || 0} members
                          </p>
                        </div>
                        <Button size="sm" className="rounded-full flex-shrink-0">
                          Join
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </TXPLayout>
  );
}
