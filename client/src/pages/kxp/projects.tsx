import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { KXPLayout } from "@/components/kxp-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { 
  FolderKanban, Search, Plus, Users, CheckSquare, 
  MessageSquare, Calendar, Lock, Globe, Eye, Share2
} from "lucide-react";
import { ShareButton } from "@/components/kxp-share-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { KxpProject, KxpProjectMember, KxpProjectTask, User } from "@shared/schema";

interface ProjectWithDetails extends KxpProject {
  owner?: User;
  members?: (KxpProjectMember & { user?: User })[];
  tasks?: KxpProjectTask[];
  completedTasksCount?: number;
}

export default function KXPProjects() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("my");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    visibility: "private",
  });

  const buildProjectsUrl = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (activeTab) params.set("filter", activeTab);
    const queryString = params.toString();
    return queryString ? `/api/kxp/projects?${queryString}` : "/api/kxp/projects";
  };

  const { data: projects, isLoading } = useQuery<ProjectWithDetails[]>({
    queryKey: ["/api/kxp/projects", searchQuery, activeTab],
    queryFn: async () => {
      const res = await fetch(buildProjectsUrl(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch projects");
      return res.json();
    },
  });

  const createProjectMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string; visibility?: string }) => {
      const res = await apiRequest("POST", "/api/kxp/projects", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kxp/projects"] });
      setCreateDialogOpen(false);
      setNewProject({ name: "", description: "", visibility: "private" });
      toast({ title: "Project created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create project", variant: "destructive" });
    },
  });

  const handleCreateProject = () => {
    if (!newProject.name.trim()) return;
    createProjectMutation.mutate({
      name: newProject.name,
      description: newProject.description || undefined,
      visibility: newProject.visibility as "public" | "community" | "private",
    });
  };

  const getTags = (project: KxpProject): string[] => {
    if (!project.tags) return [];
    try {
      return JSON.parse(project.tags);
    } catch {
      return [];
    }
  };

  const getProgress = (project: ProjectWithDetails): number => {
    if (!project.tasksCount || project.tasksCount === 0) return 0;
    return Math.round(((project.completedTasksCount || 0) / project.tasksCount) * 100);
  };

  const getVisibilityIcon = (visibility: string | null) => {
    switch (visibility) {
      case "public": return <Globe className="w-4 h-4" />;
      case "community": return <Users className="w-4 h-4" />;
      default: return <Lock className="w-4 h-4" />;
    }
  };

  return (
    <KXPLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <FolderKanban className="w-6 h-6" />
              Collaboration Projects
            </h1>
            <p className="text-muted-foreground">Work together on research projects and publications</p>
          </div>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-project">
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Project</DialogTitle>
                <DialogDescription>
                  Start a collaboration space for your research team
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name">Project Name</Label>
                  <Input
                    id="project-name"
                    placeholder="e.g., AI Ethics Research Paper"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    data-testid="input-project-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="project-desc">Description</Label>
                  <Textarea
                    id="project-desc"
                    placeholder="What is this project about?"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    data-testid="input-project-description"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Visibility</Label>
                  <Select
                    value={newProject.visibility}
                    onValueChange={(v) => setNewProject({ ...newProject, visibility: v })}
                  >
                    <SelectTrigger data-testid="select-project-visibility">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="private">
                        <div className="flex items-center gap-2">
                          <Lock className="w-4 h-4" />
                          Private - Only members
                        </div>
                      </SelectItem>
                      <SelectItem value="community">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          Community - KXP users
                        </div>
                      </SelectItem>
                      <SelectItem value="public">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          Public - Anyone
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateProject}
                  disabled={!newProject.name.trim() || createProjectMutation.isPending}
                  data-testid="button-create-project-submit"
                >
                  Create Project
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search projects by name or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-project-search"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="my" data-testid="tab-my-projects">
              <FolderKanban className="w-4 h-4 mr-2" />
              My Projects
            </TabsTrigger>
            <TabsTrigger value="member" data-testid="tab-member-projects">
              <Users className="w-4 h-4 mr-2" />
              Member Of
            </TabsTrigger>
            <TabsTrigger value="discover" data-testid="tab-discover">
              <Eye className="w-4 h-4 mr-2" />
              Discover
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-2/3 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <Skeleton className="h-2 w-full mb-4" />
                      <div className="flex gap-2">
                        <Skeleton className="w-8 h-8 rounded-full" />
                        <Skeleton className="w-8 h-8 rounded-full" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : projects && projects.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <Card key={project.id} className="hover-elevate cursor-pointer">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <CardTitle className="text-lg line-clamp-1">{project.name}</CardTitle>
                            {getVisibilityIcon(project.visibility)}
                          </div>
                          <Badge variant={project.status === "active" ? "default" : "secondary"}>
                            {project.status}
                          </Badge>
                        </div>
                      </div>
                      {project.description && (
                        <CardDescription className="line-clamp-2">
                          {project.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {project.tasksCount && project.tasksCount > 0 && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium">{getProgress(project)}%</span>
                          </div>
                          <Progress value={getProgress(project)} className="h-2" />
                          <p className="text-xs text-muted-foreground">
                            {project.completedTasksCount || 0} of {project.tasksCount} tasks completed
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1">
                        {getTags(project).slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            <span>{project.membersCount || 1}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <CheckSquare className="w-4 h-4" />
                            <span>{project.tasksCount || 0}</span>
                          </div>
                          <ShareButton
                            type="project"
                            item={{
                              id: project.id,
                              title: project.name,
                              description: project.description || undefined,
                            }}
                            variant="ghost"
                            size="icon"
                          />
                        </div>
                        <div className="flex -space-x-2">
                          {project.members?.slice(0, 3).map((member) => (
                            <Avatar key={member.id} className="w-8 h-8 border-2 border-background">
                              <AvatarImage src={member.user?.profileImageUrl || undefined} />
                              <AvatarFallback className="text-xs">
                                {member.user?.firstName?.[0] || "U"}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {(project.membersCount || 1) > 3 && (
                            <div className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-medium">
                              +{(project.membersCount || 1) - 3}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <FolderKanban className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {activeTab === "my" ? "No projects yet" : 
                     activeTab === "member" ? "Not a member of any projects" :
                     "No public projects to discover"}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {activeTab === "my" 
                      ? "Create your first project to start collaborating"
                      : activeTab === "member"
                      ? "Join projects to collaborate with others"
                      : "Public projects from the community will appear here"}
                  </p>
                  {activeTab === "my" && (
                    <Button onClick={() => setCreateDialogOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Your First Project
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </KXPLayout>
  );
}
