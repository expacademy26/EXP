// TXP Communities - University/School Groups and Interest Communities
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { 
  Users, 
  Plus, 
  Search, 
  Lock, 
  Globe, 
  GraduationCap,
  Building2,
  BookOpen,
  Sparkles,
  UserPlus,
  CheckCircle
} from "lucide-react";
import { TXPLayout } from "@/components/txp-layout";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Community } from "@shared/schema";

const createCommunitySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().optional(),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  type: z.enum(["university", "school", "department", "year_group", "interest", "course"]),
  visibility: z.enum(["public", "private", "university_only"]),
});

type CreateCommunityForm = z.infer<typeof createCommunitySchema>;

const communityTypeIcons: Record<string, typeof GraduationCap> = {
  university: GraduationCap,
  school: Building2,
  department: Building2,
  year_group: BookOpen,
  interest: Sparkles,
  course: BookOpen,
};

const communityTypeLabels: Record<string, string> = {
  university: "University",
  school: "School",
  department: "Department",
  year_group: "Year Group",
  interest: "Interest",
  course: "Course",
};

export default function CommunitiesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("discover");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const form = useForm<CreateCommunityForm>({
    resolver: zodResolver(createCommunitySchema),
    defaultValues: {
      name: "",
      description: "",
      slug: "",
      type: "interest",
      visibility: "public",
    },
  });

  // Fetch all communities
  const { data: allCommunities = [], isLoading: isLoadingAll } = useQuery<Community[]>({
    queryKey: ["/api/communities"],
  });

  // Fetch user's communities
  const { data: myCommunities = [], isLoading: isLoadingMy } = useQuery<Community[]>({
    queryKey: ["/api/users", user?.id, "communities"],
    enabled: !!user?.id,
  });

  const createCommunityMutation = useMutation({
    mutationFn: async (data: CreateCommunityForm) => {
      await apiRequest("POST", "/api/communities", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "communities"] });
      setIsCreateOpen(false);
      form.reset();
      toast({
        title: "Community created!",
        description: "Your community is now live.",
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

  const joinCommunityMutation = useMutation({
    mutationFn: async (communityId: string) => {
      await apiRequest("POST", `/api/communities/${communityId}/join`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "communities"] });
      toast({
        title: "Joined!",
        description: "You're now a member of this community.",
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

  const leaveCommunityMutation = useMutation({
    mutationFn: async (communityId: string) => {
      await apiRequest("DELETE", `/api/communities/${communityId}/leave`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "communities"] });
      toast({
        title: "Left community",
        description: "You've left the community.",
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

  const onSubmit = (data: CreateCommunityForm) => {
    createCommunityMutation.mutate(data);
  };

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    form.setValue("name", name);
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    form.setValue("slug", slug);
  };

  // Filter communities by search
  const filteredCommunities = allCommunities.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Check if user is a member
  const isMember = (communityId: string) => {
    return myCommunities.some(c => c.id === communityId);
  };

  const CommunityCard = ({ community }: { community: Community }) => {
    const communityType = community.type || "interest";
    const TypeIcon = communityTypeIcons[communityType] || Users;
    const memberStatus = isMember(community.id);

    return (
      <div 
        className="bg-card rounded-xl border p-4 hover-elevate transition-all"
        data-testid={`community-card-${community.id}`}
      >
        <div className="flex items-start gap-4">
          <Avatar className="w-14 h-14 rounded-xl">
            <AvatarImage src={community.avatarUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-lg rounded-xl">
              <TypeIcon className="w-6 h-6" />
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Link href={`/txp/communities/${community.slug}`}>
                <h3 className="font-bold text-lg hover:text-primary cursor-pointer" data-testid={`community-name-${community.id}`}>
                  {community.name}
                </h3>
              </Link>
              {community.isVerified && (
                <CheckCircle className="w-4 h-4 text-primary" />
              )}
              {community.visibility === "private" && (
                <Lock className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
            
            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
              <Badge variant="secondary" className="text-xs">
                {communityTypeLabels[communityType] || "Community"}
              </Badge>
              <span>·</span>
              <span>{community.membersCount || 0} members</span>
            </div>

            {community.description && (
              <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                {community.description}
              </p>
            )}
          </div>

          <div>
            {memberStatus ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => leaveCommunityMutation.mutate(community.id)}
                disabled={leaveCommunityMutation.isPending}
                data-testid={`button-leave-${community.id}`}
              >
                Joined
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => joinCommunityMutation.mutate(community.id)}
                disabled={joinCommunityMutation.isPending || community.visibility === "university_only"}
                data-testid={`button-join-${community.id}`}
              >
                <UserPlus className="w-4 h-4 mr-1" />
                Join
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <TXPLayout>
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur z-40 border-b">
        <div className="p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">Communities</h1>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="rounded-full" data-testid="button-create-community">
                  <Plus className="w-4 h-4 mr-2" />
                  Create
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create a Community</DialogTitle>
                  <DialogDescription>
                    Start a new community for your university, interest group, or study circle.
                  </DialogDescription>
                </DialogHeader>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Community Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., AI Research Group"
                              {...field}
                              onChange={(e) => handleNameChange(e.target.value)}
                              data-testid="input-community-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="slug"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>URL Slug</FormLabel>
                          <FormControl>
                            <div className="flex items-center">
                              <span className="text-sm text-muted-foreground mr-1">@</span>
                              <Input 
                                placeholder="ai-research-group"
                                {...field}
                                data-testid="input-community-slug"
                              />
                            </div>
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
                          <FormLabel>Description (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="What's this community about?"
                              className="resize-none"
                              {...field}
                              data-testid="input-community-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-community-type">
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="university">University</SelectItem>
                              <SelectItem value="school">School</SelectItem>
                              <SelectItem value="department">Department</SelectItem>
                              <SelectItem value="year_group">Year Group</SelectItem>
                              <SelectItem value="interest">Interest Group</SelectItem>
                              <SelectItem value="course">Course</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="visibility"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Visibility</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-community-visibility">
                                <SelectValue placeholder="Select visibility" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="public">
                                <div className="flex items-center gap-2">
                                  <Globe className="w-4 h-4" />
                                  Public - Anyone can join
                                </div>
                              </SelectItem>
                              <SelectItem value="private">
                                <div className="flex items-center gap-2">
                                  <Lock className="w-4 h-4" />
                                  Private - Requires approval
                                </div>
                              </SelectItem>
                              <SelectItem value="university_only">
                                <div className="flex items-center gap-2">
                                  <GraduationCap className="w-4 h-4" />
                                  University Only - Verified students
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="w-full rounded-full"
                      disabled={createCommunityMutation.isPending}
                      data-testid="button-submit-community"
                    >
                      {createCommunityMutation.isPending ? "Creating..." : "Create Community"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search */}
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search communities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-full bg-muted/50"
              data-testid="input-search-communities"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-t">
          <button
            onClick={() => setActiveTab("discover")}
            className={`flex-1 py-3 text-center relative font-medium transition-colors hover:bg-muted/50 ${
              activeTab === "discover" ? "font-bold" : "text-muted-foreground"
            }`}
            data-testid="tab-discover"
          >
            Discover
            {activeTab === "discover" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("my-communities")}
            className={`flex-1 py-3 text-center relative font-medium transition-colors hover:bg-muted/50 ${
              activeTab === "my-communities" ? "font-bold" : "text-muted-foreground"
            }`}
            data-testid="tab-my-communities"
          >
            My Communities
            {activeTab === "my-communities" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {activeTab === "discover" ? (
          <>
            {isLoadingAll ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filteredCommunities.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-bold mb-2">No communities found</h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery ? "Try a different search term" : "Be the first to create a community!"}
                </p>
                <Button onClick={() => setIsCreateOpen(true)} className="rounded-full">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Community
                </Button>
              </div>
            ) : (
              filteredCommunities.map(community => (
                <CommunityCard key={community.id} community={community} />
              ))
            )}
          </>
        ) : (
          <>
            {isLoadingMy ? (
              <div className="flex items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : myCommunities.length === 0 ? (
              <div className="text-center py-16">
                <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-bold mb-2">No communities yet</h3>
                <p className="text-muted-foreground mb-4">
                  Join or create a community to connect with others.
                </p>
                <div className="flex gap-2 justify-center">
                  <Button variant="outline" onClick={() => setActiveTab("discover")} className="rounded-full">
                    Discover
                  </Button>
                  <Button onClick={() => setIsCreateOpen(true)} className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Create
                  </Button>
                </div>
              </div>
            ) : (
              myCommunities.map(community => (
                <CommunityCard key={community.id} community={community} />
              ))
            )}
          </>
        )}
      </div>
    </TXPLayout>
  );
}
