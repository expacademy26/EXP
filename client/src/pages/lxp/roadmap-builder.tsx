// Enhanced LXP Career Roadmap Builder with drag-drop skill library
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { 
  ArrowLeft, Sparkles, Send, MessageSquare, Loader2, Code, Database, Palette, 
  BarChart, Wrench, Layers, Clock, Award, CheckCircle2, Circle, GripVertical, Plus, X, Library,
  BookOpen, GraduationCap
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShareToTXP } from "@/components/share-to-txp";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  DragOverEvent,
  useDraggable,
  useDroppable,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Predefined skill library organized by category
const SKILL_LIBRARY = {
  programming: {
    title: "Programming",
    color: "bg-blue-500",
    skills: ["Python", "JavaScript", "TypeScript", "Java", "C++", "Go", "Rust", "Ruby", "PHP", "Swift"],
  },
  frontend: {
    title: "Frontend",
    color: "bg-purple-500",
    skills: ["React", "Vue.js", "Angular", "HTML5", "CSS3", "Tailwind CSS", "Bootstrap", "Next.js", "Svelte"],
  },
  backend: {
    title: "Backend",
    color: "bg-green-500",
    skills: ["Node.js", "Express", "Django", "Flask", "FastAPI", "Spring Boot", "Laravel", "Rails"],
  },
  database: {
    title: "Databases",
    color: "bg-orange-500",
    skills: ["PostgreSQL", "MongoDB", "MySQL", "Redis", "Elasticsearch", "Cassandra", "DynamoDB"],
  },
  devops: {
    title: "DevOps & Cloud",
    color: "bg-red-500",
    skills: ["Docker", "Kubernetes", "AWS", "Azure", "GCP", "CI/CD", "Jenkins", "GitHub Actions", "Terraform"],
  },
  tools: {
    title: "Tools & Design",
    color: "bg-pink-500",
    skills: ["Git", "Figma", "Adobe XD", "VS Code", "Postman", "Jira", "Slack", "Notion"],
  },
  ml: {
    title: "ML & Data",
    color: "bg-indigo-500",
    skills: ["TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Jupyter", "Keras", "MLflow"],
  },
};

// Predefined career paths
const CAREER_PATHS = {
  frontend: {
    title: "Frontend Developer",
    icon: Code,
    color: "bg-blue-500",
    description: "Build beautiful and responsive user interfaces",
    estimatedTime: "6-8 months",
    milestones: [
      {
        id: "fe-1",
        title: "HTML & CSS Fundamentals",
        skills: ["HTML5", "CSS3", "Responsive Design", "Flexbox", "Grid"],
        estimatedWeeks: 4,
        completed: false,
      },
      {
        id: "fe-2",
        title: "JavaScript Mastery",
        skills: ["ES6+", "DOM Manipulation", "Async/Await", "Fetch API"],
        estimatedWeeks: 6,
        completed: false,
      },
      {
        id: "fe-3",
        title: "React Framework",
        skills: ["Components", "Hooks", "State Management", "React Router"],
        estimatedWeeks: 8,
        completed: false,
      },
      {
        id: "fe-4",
        title: "Build Tools & Deployment",
        skills: ["Vite/Webpack", "Git", "CI/CD", "Vercel/Netlify"],
        estimatedWeeks: 3,
        completed: false,
      },
    ],
  },
  backend: {
    title: "Backend Developer",
    icon: Database,
    color: "bg-green-500",
    description: "Design and build server-side applications",
    estimatedTime: "6-8 months",
    milestones: [
      {
        id: "be-1",
        title: "Programming Fundamentals",
        skills: ["Python/Node.js", "Data Structures", "Algorithms", "OOP"],
        estimatedWeeks: 6,
        completed: false,
      },
      {
        id: "be-2",
        title: "Databases & SQL",
        skills: ["PostgreSQL", "MongoDB", "Database Design", "Queries"],
        estimatedWeeks: 5,
        completed: false,
      },
      {
        id: "be-3",
        title: "API Development",
        skills: ["RESTful APIs", "Authentication", "JWT", "Express/FastAPI"],
        estimatedWeeks: 6,
        completed: false,
      },
      {
        id: "be-4",
        title: "DevOps & Deployment",
        skills: ["Docker", "Cloud Services", "CI/CD", "Monitoring"],
        estimatedWeeks: 4,
        completed: false,
      },
    ],
  },
  fullstack: {
    title: "Full Stack Developer",
    icon: Layers,
    color: "bg-purple-500",
    description: "Master both frontend and backend development",
    estimatedTime: "10-12 months",
    milestones: [
      {
        id: "fs-1",
        title: "Frontend Basics",
        skills: ["HTML", "CSS", "JavaScript", "React"],
        estimatedWeeks: 8,
        completed: false,
      },
      {
        id: "fs-2",
        title: "Backend Development",
        skills: ["Node.js", "Express", "Databases", "APIs"],
        estimatedWeeks: 8,
        completed: false,
      },
      {
        id: "fs-3",
        title: "Full Stack Integration",
        skills: ["Authentication", "State Management", "Real-time Features"],
        estimatedWeeks: 6,
        completed: false,
      },
      {
        id: "fs-4",
        title: "Production & Deployment",
        skills: ["Docker", "Cloud Hosting", "CI/CD", "Monitoring"],
        estimatedWeeks: 4,
        completed: false,
      },
    ],
  },
  datascience: {
    title: "Data Scientist",
    icon: BarChart,
    color: "bg-orange-500",
    description: "Analyze data and build machine learning models",
    estimatedTime: "8-10 months",
    milestones: [
      {
        id: "ds-1",
        title: "Python & Math Foundations",
        skills: ["Python", "Statistics", "Linear Algebra", "Calculus"],
        estimatedWeeks: 6,
        completed: false,
      },
      {
        id: "ds-2",
        title: "Data Analysis",
        skills: ["Pandas", "NumPy", "Data Visualization", "SQL"],
        estimatedWeeks: 6,
        completed: false,
      },
      {
        id: "ds-3",
        title: "Machine Learning",
        skills: ["Scikit-learn", "Supervised Learning", "Unsupervised Learning"],
        estimatedWeeks: 8,
        completed: false,
      },
      {
        id: "ds-4",
        title: "Deep Learning & Deployment",
        skills: ["TensorFlow", "Neural Networks", "Model Deployment"],
        estimatedWeeks: 6,
        completed: false,
      },
    ],
  },
  uiux: {
    title: "UI/UX Designer",
    icon: Palette,
    color: "bg-pink-500",
    description: "Create intuitive and beautiful user experiences",
    estimatedTime: "6-8 months",
    milestones: [
      {
        id: "ui-1",
        title: "Design Fundamentals",
        skills: ["Color Theory", "Typography", "Layout", "Visual Hierarchy"],
        estimatedWeeks: 4,
        completed: false,
      },
      {
        id: "ui-2",
        title: "UX Research & Strategy",
        skills: ["User Research", "Personas", "User Flows", "Wireframing"],
        estimatedWeeks: 5,
        completed: false,
      },
      {
        id: "ui-3",
        title: "Design Tools",
        skills: ["Figma", "Adobe XD", "Prototyping", "Design Systems"],
        estimatedWeeks: 6,
        completed: false,
      },
      {
        id: "ui-4",
        title: "Interaction & Testing",
        skills: ["Micro-interactions", "Usability Testing", "A/B Testing"],
        estimatedWeeks: 4,
        completed: false,
      },
    ],
  },
  devops: {
    title: "DevOps Engineer",
    icon: Wrench,
    color: "bg-red-500",
    description: "Automate and optimize software deployment",
    estimatedTime: "8-10 months",
    milestones: [
      {
        id: "do-1",
        title: "Linux & Networking",
        skills: ["Linux Commands", "Bash Scripting", "Networking Basics"],
        estimatedWeeks: 5,
        completed: false,
      },
      {
        id: "do-2",
        title: "Version Control & CI/CD",
        skills: ["Git", "GitHub Actions", "Jenkins", "GitLab CI"],
        estimatedWeeks: 6,
        completed: false,
      },
      {
        id: "do-3",
        title: "Containerization",
        skills: ["Docker", "Kubernetes", "Container Orchestration"],
        estimatedWeeks: 7,
        completed: false,
      },
      {
        id: "do-4",
        title: "Cloud & Monitoring",
        skills: ["AWS/Azure", "Terraform", "Prometheus", "Grafana"],
        estimatedWeeks: 6,
        completed: false,
      },
    ],
  },
};

// Draggable Skill from Library
function DraggableSkill({ skill, category }: { skill: string; category: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `library-${category}-${skill}`,
    data: { skill, source: "library" },
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Badge 
        variant="secondary" 
        className="cursor-grab active:cursor-grabbing text-xs"
        data-testid={`skill-library-${skill.toLowerCase().replace(/\s+/g, '-')}`}
      >
        {skill}
      </Badge>
    </div>
  );
}

// Droppable Milestone Component
function DroppableMilestone({ milestone, index, onToggle, onRemoveSkill, onAddSkill }: any) {
  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
  } = useSortable({ id: milestone.id });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `milestone-drop-${milestone.id}`,
    data: { milestoneId: milestone.id },
  });

  // Combine refs
  const setRefs = (node: HTMLElement | null) => {
    setSortableRef(node);
    setDroppableRef(node);
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const [newSkill, setNewSkill] = useState("");
  const [showAddSkill, setShowAddSkill] = useState(false);

  const handleAddSkill = () => {
    if (newSkill.trim()) {
      onAddSkill(milestone.id, newSkill.trim());
      setNewSkill("");
      setShowAddSkill(false);
    }
  };

  return (
    <div ref={setRefs} style={style} className="relative pl-8 pb-6 last:pb-0">
      {/* Connection Line */}
      <div className="absolute left-[15px] top-8 w-0.5 h-full bg-border" />
      
      {/* Milestone Node */}
      <div className="absolute left-0 top-1">
        <button
          onClick={() => onToggle(milestone.id)}
          className="hover:scale-110 transition-transform"
          data-testid={`checkbox-milestone-${index}`}
        >
          {milestone.completed ? (
            <CheckCircle2 className="w-8 h-8 text-primary" />
          ) : (
            <Circle className="w-8 h-8 text-muted-foreground" />
          )}
        </button>
      </div>

      {/* Milestone Content */}
      <Card className={`${milestone.completed ? 'bg-primary/5' : ''} ${isOver ? 'ring-2 ring-primary' : ''} transition-all`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 flex-1">
              <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
                <GripVertical className="w-5 h-5 text-muted-foreground" />
              </div>
              <h4 className="font-semibold">{milestone.title}</h4>
            </div>
            <Badge variant="outline" className="text-xs flex-shrink-0">
              <Clock className="w-3 h-3 mr-1" />
              {milestone.estimatedWeeks}w
            </Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            {milestone.skills.map((skill: string, idx: number) => (
              <Badge key={idx} variant="secondary" className="text-xs group">
                {skill}
                <button
                  onClick={() => onRemoveSkill(milestone.id, skill)}
                  className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  data-testid={`button-remove-skill-${skill.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
            {showAddSkill ? (
              <div className="flex items-center gap-1">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
                  placeholder="Skill name"
                  className="h-6 text-xs px-2 w-32"
                  autoFocus
                  data-testid="input-add-skill"
                />
                <Button size="icon" variant="ghost" onClick={handleAddSkill} className="h-6 w-6">
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAddSkill(true)}
                className="h-6 px-2 text-xs"
                data-testid="button-add-skill-manual"
              >
                <Plus className="w-3 h-3 mr-1" />
                Add Skill
              </Button>
            )}
          </div>
          {isOver && (
            <p className="text-xs text-primary mt-2 flex items-center gap-1">
              <Library className="w-3 h-3" />
              Drop skill here to add
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function RoadmapBuilder() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState("");
  const [customGoals, setCustomGoals] = useState("");
  const [milestones, setMilestones] = useState<any[]>([]);
  const [aiQuestion, setAiQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: string; content: string }>>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const { data: userRoadmaps = [] } = useQuery<any[]>({
    queryKey: ["/api/roadmaps"],
  });

  const createRoadmapMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/roadmaps", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roadmaps"] });
      toast({
        title: "Roadmap created!",
        description: "Your career roadmap has been saved",
      });
      setSelectedPath(null);
      setCustomTitle("");
      setCustomGoals("");
      setMilestones([]);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const aiChatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/ai-tutor/chat", { message }) as any;
      return response.response;
    },
    onSuccess: (response) => {
      setChatHistory(prev => [...prev, { role: "assistant", content: response }]);
      setAiQuestion("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSelectPath = (pathKey: string) => {
    setSelectedPath(pathKey);
    const path = CAREER_PATHS[pathKey as keyof typeof CAREER_PATHS];
    setCustomTitle(path.title);
    setMilestones(JSON.parse(JSON.stringify(path.milestones)));
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setMilestones(prev => prev.map(m => 
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    ));
  };

  const handleRemoveSkill = (milestoneId: string, skill: string) => {
    setMilestones(prev => prev.map(m => 
      m.id === milestoneId ? { ...m, skills: m.skills.filter((s: string) => s !== skill) } : m
    ));
  };

  const handleAddSkill = (milestoneId: string, skill: string): boolean => {
    let added = false;
    setMilestones(prev => prev.map(m => {
      if (m.id === milestoneId) {
        // Check if skill already exists
        if (m.skills.includes(skill)) {
          toast({
            title: "Skill already exists",
            description: `"${skill}" is already in this milestone`,
            variant: "destructive",
          });
          return m;
        }
        added = true;
        return { ...m, skills: [...m.skills, skill] };
      }
      return m;
    }));
    return added;
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Visual feedback is handled by isOver in DroppableMilestone
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    // Normalize over.id - extract milestone ID if it's a drop zone
    let overMilestoneId = over.id.toString();
    if (overMilestoneId.startsWith("milestone-drop-")) {
      overMilestoneId = overMilestoneId.replace("milestone-drop-", "");
    }

    // Check if it's a skill from the library being dropped on a milestone
    if (active.data.current?.source === "library") {
      const skill = active.data.current.skill;
      const milestoneId = over.data.current?.milestoneId || overMilestoneId;
      
      if (milestoneId && skill) {
        const wasAdded = handleAddSkill(milestoneId, skill);
        if (wasAdded) {
          toast({
            title: "Skill added!",
            description: `"${skill}" added to milestone`,
          });
        }
      }
      return;
    }

    // Reordering milestones - use normalized ID
    if (active.id !== overMilestoneId && !active.id.toString().startsWith("library-")) {
      setMilestones((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === overMilestoneId);
        
        // Only reorder if both indices are valid
        if (oldIndex !== -1 && newIndex !== -1) {
          return arrayMove(items, oldIndex, newIndex);
        }
        return items;
      });
    }
  };

  const handleCreateRoadmap = () => {
    const pathData = selectedPath ? CAREER_PATHS[selectedPath as keyof typeof CAREER_PATHS] : null;
    
    if (!user?.id) {
      toast({
        title: "Error",
        description: "You must be logged in to create a roadmap",
        variant: "destructive",
      });
      return;
    }
    
    createRoadmapMutation.mutate({
      learnerId: user.id,
      title: customTitle || pathData?.title || "Custom Roadmap",
      targetRole: customTitle || pathData?.title,
      passion: customGoals,
      strengths: "",
      milestones: milestones,
    });
  };

  const handleAskAI = () => {
    if (!aiQuestion.trim()) return;
    setChatHistory(prev => [...prev, { role: "user", content: aiQuestion }]);
    aiChatMutation.mutate(aiQuestion);
  };

  const totalMilestones = milestones.length;
  const completedMilestones = milestones.filter(m => m.completed).length;
  const progressPercentage = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  // Get active drag item for overlay
  const activeSkill = activeId && activeId.startsWith("library-") 
    ? activeId.split("-").slice(2).join(" ")
    : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/lxp/courses">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">LXP - Career Roadmap Builder</h1>
              <p className="text-sm text-muted-foreground">Plan your path with drag-and-drop skill library</p>
            </div>
            <ThemeToggle />
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 flex-wrap">
            <Link href="/lxp/courses">
              <Button variant="outline" data-testid="button-nav-courses">
                <BookOpen className="w-4 h-4 mr-2" />
                Course Catalog
              </Button>
            </Link>
            <Link href="/lxp/my-courses">
              <Button variant="outline" data-testid="button-nav-my-courses">
                <GraduationCap className="w-4 h-4 mr-2" />
                My Courses
              </Button>
            </Link>
            <Link href="/lxp/roadmap">
              <Button variant="default" data-testid="button-nav-roadmap">
                <Award className="w-4 h-4 mr-2" />
                Career Roadmap
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Tabs defaultValue="create" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="create" data-testid="tab-create">Create Roadmap</TabsTrigger>
            <TabsTrigger value="my-roadmaps" data-testid="tab-my-roadmaps">My Roadmaps</TabsTrigger>
            <TabsTrigger value="ai-tutor" data-testid="tab-ai-tutor">AI Tutor</TabsTrigger>
          </TabsList>

          <TabsContent value="create">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
            >
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Path Selection */}
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Choose Your Career Path</CardTitle>
                      <CardDescription>Select from 6 predefined paths</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {Object.entries(CAREER_PATHS).map(([key, path]) => {
                        const Icon = path.icon;
                        return (
                          <button
                            key={key}
                            onClick={() => handleSelectPath(key)}
                            className={`w-full p-4 rounded-lg border-2 transition-all text-left hover-elevate ${
                              selectedPath === key ? 'border-primary bg-primary/5' : 'border-border'
                            }`}
                            data-testid={`button-path-${key}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-10 h-10 rounded-lg ${path.color} flex items-center justify-center flex-shrink-0`}>
                                <Icon className="w-5 h-5 text-white" />
                              </div>
                              <div className="flex-1">
                                <h3 className="font-semibold mb-1">{path.title}</h3>
                                <p className="text-sm text-muted-foreground mb-2">{path.description}</p>
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {path.estimatedTime}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Award className="w-3 h-3" />
                                    {path.milestones.length} milestones
                                  </div>
                                </div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </CardContent>
                  </Card>

                  {selectedPath && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Customize Your Roadmap</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Roadmap Title</label>
                          <Input
                            value={customTitle}
                            onChange={(e) => setCustomTitle(e.target.value)}
                            placeholder="e.g., My Frontend Journey"
                            data-testid="input-custom-title"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Your Goals (Optional)</label>
                          <Textarea
                            value={customGoals}
                            onChange={(e) => setCustomGoals(e.target.value)}
                            placeholder="What do you hope to achieve with this roadmap?"
                            className="min-h-24"
                            data-testid="input-custom-goals"
                          />
                        </div>
                        <Button
                          onClick={handleCreateRoadmap}
                          disabled={!customTitle || createRoadmapMutation.isPending}
                          className="w-full"
                          data-testid="button-save-roadmap"
                        >
                          {createRoadmapMutation.isPending ? "Creating..." : "Create Roadmap"}
                        </Button>
                      </CardContent>
                    </Card>
                  )}

                  {/* Skill Library */}
                  {selectedPath && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Library className="w-5 h-5" />
                          Skill Library
                        </CardTitle>
                        <CardDescription>Drag skills to add them to milestones</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-[400px] pr-4">
                          <div className="space-y-4">
                            {Object.entries(SKILL_LIBRARY).map(([key, category]) => (
                              <div key={key}>
                                <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                                  <div className={`w-2 h-2 rounded-full ${category.color}`} />
                                  {category.title}
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {category.skills.map((skill) => (
                                    <DraggableSkill key={skill} skill={skill} category={key} />
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Roadmap Visualization */}
                <div className="lg:col-span-2">
                  {selectedPath ? (
                    <Card>
                      <CardHeader>
                        <CardTitle>Roadmap Preview</CardTitle>
                        <CardDescription>Drag milestones to reorder, drag skills from library to add</CardDescription>
                        {milestones.length > 0 && (
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-sm mb-2">
                              <span className="text-muted-foreground">Progress</span>
                              <span className="font-medium">{completedMilestones} / {totalMilestones} completed</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full transition-all"
                                style={{ width: `${progressPercentage}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-[600px] pr-4">
                          <SortableContext
                            items={milestones.map(m => m.id)}
                            strategy={verticalListSortingStrategy}
                          >
                            <div className="space-y-0">
                              {milestones.map((milestone, index) => (
                                <DroppableMilestone
                                  key={milestone.id}
                                  milestone={milestone}
                                  index={index}
                                  onToggle={handleToggleMilestone}
                                  onRemoveSkill={handleRemoveSkill}
                                  onAddSkill={handleAddSkill}
                                />
                              ))}
                            </div>
                          </SortableContext>
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card>
                      <CardContent className="py-12 text-center">
                        <Layers className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                        <p className="text-muted-foreground mb-2">Select a career path to start building your roadmap</p>
                        <p className="text-sm text-muted-foreground">or create a custom roadmap from scratch</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>

              {/* Drag Overlay */}
              <DragOverlay>
                {activeSkill && (
                  <Badge variant="secondary" className="cursor-grabbing">
                    {activeSkill}
                  </Badge>
                )}
              </DragOverlay>
            </DndContext>
          </TabsContent>

          <TabsContent value="my-roadmaps">
            {userRoadmaps.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Layers className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
                  <p className="text-muted-foreground mb-4">You haven't created any roadmaps yet</p>
                  <Button onClick={() => document.querySelector('[value="create"]')?.dispatchEvent(new Event('click', { bubbles: true }))}>
                    Create Your First Roadmap
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userRoadmaps.map((roadmap: any) => (
                  <Card key={roadmap.id} className="hover-elevate">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <CardTitle className="line-clamp-2">{roadmap.title}</CardTitle>
                        <ShareToTXP
                          type="roadmap"
                          title={roadmap.title}
                          description={roadmap.targetRole ? `Working towards becoming a ${roadmap.targetRole}!` : "Check out my career roadmap!"}
                          hashtags={["career", "roadmap", "learning", "EXP"]}
                          variant="icon"
                        />
                      </div>
                      {roadmap.targetRole && (
                        <Badge variant="outline" className="w-fit">{roadmap.targetRole}</Badge>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        {roadmap.milestones && (
                          <div className="flex items-center gap-1">
                            <Award className="w-4 h-4" />
                            <span>{Array.isArray(roadmap.milestones) ? roadmap.milestones.length : 0} milestones</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ai-tutor">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    AI Career Tutor
                  </CardTitle>
                  <CardDescription>Get personalized career guidance powered by GPT-4</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ScrollArea className="h-[400px] pr-4 border rounded-md p-4">
                    {chatHistory.length === 0 ? (
                      <div className="text-center text-muted-foreground py-12">
                        <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>Ask me anything about your career path!</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {chatHistory.map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[80%] rounded-lg p-3 ${
                              msg.role === "user" 
                                ? "bg-primary text-primary-foreground" 
                                : "bg-muted"
                            }`}>
                              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                            </div>
                          </div>
                        ))}
                        {aiChatMutation.isPending && (
                          <div className="flex justify-start">
                            <div className="bg-muted rounded-lg p-3">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </ScrollArea>
                  <div className="flex gap-2">
                    <Input
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleAskAI()}
                      placeholder="Ask about skills, career paths, learning strategies..."
                      disabled={aiChatMutation.isPending}
                      data-testid="input-ai-question"
                    />
                    <Button
                      onClick={handleAskAI}
                      disabled={!aiQuestion.trim() || aiChatMutation.isPending}
                      size="icon"
                      data-testid="button-ask-ai"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Sample Questions</CardTitle>
                  <CardDescription>Try asking the AI tutor about:</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      "What skills should I learn for a frontend developer role?",
                      "How long does it take to become a full-stack developer?",
                      "What's the difference between React and Vue.js?",
                      "Which programming language should I start with?",
                      "How can I transition from backend to full-stack?",
                    ].map((question, idx) => (
                      <button
                        key={idx}
                        onClick={() => setAiQuestion(question)}
                        className="w-full text-left p-3 rounded-lg border hover-elevate active-elevate-2 text-sm"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
