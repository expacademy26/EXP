// EXP Rich Portfolio — learner self-view + public employer view
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, Controller } from "react-hook-form";
import { Link } from "wouter";
import {
  Award, BookOpen, Trophy, Share2, ExternalLink, Github,
  Twitter, Linkedin, Globe, Edit, Plus, Trash2, Code2,
  Target, MapPin, Building2, CheckCircle, Send, GraduationCap,
  Briefcase, FlaskConical, Users, MessageSquare,
} from "lucide-react";
import { SiDevdotto } from "react-icons/si";
import { EXPLayout } from "@/components/exp-layout";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Certification, PortfolioProject } from "@shared/schema";

// ─── Types ──────────────────────────────────────────────────────────────────

interface PortfolioUser {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
  bio?: string | null;
  headline?: string | null;
  location?: string | null;
  institution?: string | null;
  company?: string | null;
  role?: string | null;
  learnerType?: string | null;
  educatorType?: string | null;
  industryProfType?: string | null;
  academicInstitutionType?: string | null;
  industryPartnerType?: string | null;
  careerGoals?: string | null;
  techStack?: string | null;
  twitterUrl?: string | null;
  linkedinUrl?: string | null;
  githubProfileUrl?: string | null;
  websiteUrl?: string | null;
  devtoUrl?: string | null;
  candidateType?: string | null;
  availability?: string | null;
  expertise?: string | null;
}

interface UserEducation {
  id: string;
  institution: string;
  degree?: string | null;
  fieldOfStudy?: string | null;
  startYear?: number | null;
  endYear?: number | null;
  grade?: string | null;
  description?: string | null;
}

interface PublicPortfolio {
  user: PortfolioUser;
  skills: Skill[];
  projects: PortfolioProject[];
  certifications: Certification[];
  externalCertifications: ExternalCert[];
  education: UserEducation[];
  coeExperiences: CoeExperience[];
  coursesCompleted: number;
}

interface ExternalCert {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string | null;
  credentialUrl?: string | null;
}

interface Skill {
  id: string;
  name: string;
  level?: string | null;
}

interface CoeExperience {
  id: string;
  title?: string | null;
  role?: string | null;
  description?: string | null;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseTechStack(raw?: string | null): string[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function parseTechnologies(raw?: string | null): string[] {
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return raw.split(",").map(s => s.trim()).filter(Boolean); }
}

function getDisplayName(u: PortfolioUser) {
  if (u.firstName || u.lastName) return [u.firstName, u.lastName].filter(Boolean).join(" ");
  return "Unknown User";
}

function getInitials(u: PortfolioUser) {
  return [u.firstName?.[0], u.lastName?.[0]].filter(Boolean).join("").toUpperCase() || "U";
}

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

const ROLE_LABELS: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  learner:               { label: "Learner",              icon: BookOpen,      color: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300" },
  educator:              { label: "Educator",             icon: GraduationCap, color: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300" },
  industry_professional: { label: "Industry Professional",icon: Briefcase,     color: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300" },
  academic_institution:  { label: "Academic Institution", icon: Building2,     color: "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300" },
  industry_partner:      { label: "Industry Partner",     icon: Users,         color: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300" },
  exp_admin:             { label: "EXP Admin",            icon: CheckCircle,   color: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300" },
};

const SUBROLE_LABELS: Record<string, string> = {
  // learner sub-roles
  school_student:    "School Student",
  college_student:   "College Student",
  fresh_graduate:    "Fresh Graduate",
  career_switcher:   "Career Switcher",
  // educator sub-roles
  school_teacher:    "School Teacher",
  college_professor: "Professor",
  lecturer:          "Lecturer",
  researcher:        "Researcher",
  alumni_educator:   "Alumni Educator",
  // industry professional sub-roles
  industry_expert:         "Industry Expert",
  working_professional:    "Working Professional",
  freelancer_consultant:   "Freelancer / Consultant",
  mentor:                  "Mentor",
  // academic institution sub-roles
  university_admin:        "University Admin",
  department_head:         "Department Head",
  faculty_lead:            "Faculty Lead",
  research_lead:           "Research Lead",
  accreditation_officer:   "Accreditation Officer",
  industry_liaison:        "Industry Liaison",
  // industry partner sub-roles
  hr_recruiter:            "HR Recruiter",
  talent_manager:          "Talent Manager",
  learning_development:    "L&D Specialist",
  csr_lead:                "CSR Lead",
  operations_manager:      "Operations Manager",
  project_sponsor:         "Project Sponsor",
};

const DEGREE_LABELS: Record<string, string> = {
  high_school:      "High School Diploma",
  diploma:          "Diploma",
  associate:        "Associate Degree",
  bachelor:         "Bachelor's Degree",
  master:           "Master's Degree",
  mba:              "MBA",
  phd:              "PhD",
  md:               "MD",
  professional_cert:"Professional Certificate",
  bootcamp:         "Bootcamp",
  other:            "Other",
};

function getSubRole(user: PortfolioUser): string | null {
  if (user.learnerType)              return SUBROLE_LABELS[user.learnerType] ?? null;
  if (user.educatorType)             return SUBROLE_LABELS[user.educatorType] ?? null;
  if (user.industryProfType)         return SUBROLE_LABELS[user.industryProfType] ?? null;
  if (user.academicInstitutionType)  return SUBROLE_LABELS[user.academicInstitutionType] ?? null;
  if (user.industryPartnerType)      return SUBROLE_LABELS[user.industryPartnerType] ?? null;
  return null;
}

// ─── Add Project Dialog ───────────────────────────────────────────────────────

function AddProjectDialog({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<{
    title: string;
    description: string;
    githubUrl: string;
    demoUrl: string;
    technologies: string;
  }>();

  const mutation = useMutation({
    mutationFn: (data: { title: string; description?: string; githubUrl?: string; demoUrl?: string; technologies: string[]; isPublic: boolean }) =>
      apiRequest("POST", "/api/users/projects", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", "projects"] });
      onAdded();
      reset();
      setOpen(false);
      toast({ title: "Project added" });
    },
    onError: () => toast({ title: "Failed to add project", variant: "destructive" }),
  });

  const onSubmit = (data: { title: string; description: string; githubUrl: string; demoUrl: string; technologies: string }) => {
    const techArr = data.technologies
      ? data.technologies.split(",").map((s: string) => s.trim()).filter(Boolean)
      : [];
    mutation.mutate({ ...data, technologies: techArr, isPublic: true });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-add-project">
          <Plus className="w-4 h-4 mr-1" /> Add Project
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add Project</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="project-title">Title *</Label>
            <Input id="project-title" {...register("title", { required: true })} data-testid="input-project-title" />
          </div>
          <div>
            <Label htmlFor="project-desc">Description</Label>
            <Textarea id="project-desc" {...register("description")} data-testid="input-project-description" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="project-github">GitHub URL</Label>
              <Input id="project-github" {...register("githubUrl")} placeholder="https://github.com/..." data-testid="input-project-github" />
            </div>
            <div>
              <Label htmlFor="project-demo">Live URL</Label>
              <Input id="project-demo" {...register("demoUrl")} placeholder="https://..." data-testid="input-project-demo" />
            </div>
          </div>
          <div>
            <Label htmlFor="project-tech">Tech Stack (comma-separated)</Label>
            <Input id="project-tech" {...register("technologies")} placeholder="React, Node.js, PostgreSQL" data-testid="input-project-tech" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-submit-project">
              {mutation.isPending ? "Adding..." : "Add Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Project Dialog ──────────────────────────────────────────────────────

interface PortfolioProject {
  id: string;
  title?: string | null;
  description?: string | null;
  githubUrl?: string | null;
  demoUrl?: string | null;
  technologies?: string | null;
}

function EditProjectDialog({ project, onSaved }: { project: PortfolioProject; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { register, handleSubmit } = useForm<{
    title: string;
    description: string;
    githubUrl: string;
    demoUrl: string;
    technologies: string;
  }>({
    defaultValues: {
      title: project.title || "",
      description: project.description || "",
      githubUrl: project.githubUrl || "",
      demoUrl: project.demoUrl || "",
      technologies: parseTechnologies(project.technologies).join(", "),
    },
  });

  const mutation = useMutation({
    mutationFn: (data: { title: string; description?: string; githubUrl?: string; demoUrl?: string; technologies: string[] }) =>
      apiRequest("PATCH", `/api/users/projects/${project.id}`, data),
    onSuccess: () => { onSaved(); setOpen(false); toast({ title: "Project updated" }); },
    onError: () => toast({ title: "Failed to update project", variant: "destructive" }),
  });

  const onSubmit = (data: { title: string; description: string; githubUrl: string; demoUrl: string; technologies: string }) => {
    const techArr = data.technologies
      ? data.technologies.split(",").map((s: string) => s.trim()).filter(Boolean)
      : [];
    mutation.mutate({ ...data, technologies: techArr });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" data-testid={`button-edit-project-${project.id}`}>
          <Edit className="w-3.5 h-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Edit Project</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Title *</Label>
            <Input {...register("title", { required: true })} data-testid="input-edit-project-title" />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea {...register("description")} data-testid="input-edit-project-description" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>GitHub URL</Label>
              <Input {...register("githubUrl")} placeholder="https://github.com/..." data-testid="input-edit-project-github" />
            </div>
            <div>
              <Label>Live URL</Label>
              <Input {...register("demoUrl")} placeholder="https://..." data-testid="input-edit-project-demo" />
            </div>
          </div>
          <div>
            <Label>Tech Stack (comma-separated)</Label>
            <Input {...register("technologies")} placeholder="React, Node.js, PostgreSQL" data-testid="input-edit-project-tech" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-submit-edit-project">
              {mutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add External Cert Dialog ─────────────────────────────────────────────────

function AddCertDialog({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { register, handleSubmit, reset } = useForm<{
    name: string; issuer: string; issueDate: string; credentialUrl: string;
  }>();

  const mutation = useMutation({
    mutationFn: (data: { name: string; issuer: string; issueDate?: string; credentialUrl?: string }) =>
      apiRequest("POST", "/api/users/external-certs", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", "external-certs"] });
      onAdded();
      reset();
      setOpen(false);
      toast({ title: "Certification added" });
    },
    onError: () => toast({ title: "Failed to add certification", variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-add-external-cert">
          <Plus className="w-4 h-4 mr-1" /> Add Certification
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add External Certification</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <div>
            <Label>Certification Name *</Label>
            <Input {...register("name", { required: true })} placeholder="AWS Solutions Architect" data-testid="input-cert-name" />
          </div>
          <div>
            <Label>Issuing Organization *</Label>
            <Input {...register("issuer", { required: true })} placeholder="Amazon Web Services" data-testid="input-cert-issuer" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Issue Date</Label>
              <Input type="month" {...register("issueDate")} data-testid="input-cert-date" />
            </div>
            <div>
              <Label>Credential URL</Label>
              <Input {...register("credentialUrl")} placeholder="https://..." data-testid="input-cert-url" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-submit-cert">
              {mutation.isPending ? "Adding..." : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit External Cert Dialog ────────────────────────────────────────────────

function EditExternalCertDialog({ cert, onSaved }: { cert: ExternalCert; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { register, handleSubmit } = useForm<{
    name: string; issuer: string; issueDate: string; credentialUrl: string;
  }>({
    defaultValues: {
      name: cert.name || "",
      issuer: cert.issuer || "",
      issueDate: cert.issueDate || "",
      credentialUrl: cert.credentialUrl || "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: { name: string; issuer: string; issueDate?: string; credentialUrl?: string }) =>
      apiRequest("PUT", `/api/users/external-certs/${cert.id}`, data),
    onSuccess: () => { onSaved(); setOpen(false); toast({ title: "Certification updated" }); },
    onError: () => toast({ title: "Failed to update certification", variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" data-testid={`button-edit-cert-${cert.id}`}>
          <Edit className="w-3.5 h-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Edit Certification</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <div>
            <Label>Certification Name *</Label>
            <Input {...register("name", { required: true })} data-testid="input-edit-cert-name" />
          </div>
          <div>
            <Label>Issuing Organization *</Label>
            <Input {...register("issuer", { required: true })} data-testid="input-edit-cert-issuer" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Issue Date</Label>
              <Input type="month" {...register("issueDate")} data-testid="input-edit-cert-date" />
            </div>
            <div>
              <Label>Credential URL</Label>
              <Input {...register("credentialUrl")} placeholder="https://..." data-testid="input-edit-cert-url" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-submit-edit-cert">
              {mutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add / Edit Education Dialog ──────────────────────────────────────────────

type EduFormData = {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startYear: string;
  endYear: string;
  grade: string;
  description: string;
};

function AddEducationDialog({ onAdded }: { onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { register, handleSubmit, control, reset } = useForm<EduFormData>({
    defaultValues: { institution: "", degree: "", fieldOfStudy: "", startYear: "", endYear: "", grade: "", description: "" },
  });

  const mutation = useMutation({
    mutationFn: (data: EduFormData) =>
      apiRequest("POST", "/api/users/education", {
        institution: data.institution,
        degree: data.degree || undefined,
        fieldOfStudy: data.fieldOfStudy || undefined,
        startYear: data.startYear ? parseInt(data.startYear) : undefined,
        endYear: (data.endYear === "present" || !data.endYear) ? null : parseInt(data.endYear),
        grade: data.grade || undefined,
        description: data.description || undefined,
      }),
    onSuccess: () => { onAdded(); reset(); setOpen(false); toast({ title: "Education added" }); },
    onError: () => toast({ title: "Failed to add education", variant: "destructive" }),
  });

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 60 }, (_, i) => currentYear - i);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-add-education">
          <Plus className="w-4 h-4 mr-1" /> Add Education
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Add Education</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <div>
            <Label>Institution *</Label>
            <Input {...register("institution", { required: true })} placeholder="MIT, Stanford, IIT Delhi…" data-testid="input-edu-institution" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Degree</Label>
              <Controller name="degree" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger data-testid="select-edu-degree"><SelectValue placeholder="Select degree" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(DEGREE_LABELS).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )} />
            </div>
            <div>
              <Label>Field of Study</Label>
              <Input {...register("fieldOfStudy")} placeholder="Computer Science" data-testid="input-edu-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Start Year</Label>
              <Controller name="startYear" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger data-testid="select-edu-start"><SelectValue placeholder="Year" /></SelectTrigger>
                  <SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </div>
            <div>
              <Label>End Year <span className="text-muted-foreground">(blank = Present)</span></Label>
              <Controller name="endYear" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger data-testid="select-edu-end"><SelectValue placeholder="Present" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>
          <div>
            <Label>Grade / GPA <span className="text-muted-foreground">(optional)</span></Label>
            <Input {...register("grade")} placeholder="3.8 GPA, First Class, Distinction…" data-testid="input-edu-grade" />
          </div>
          <div>
            <Label>Description <span className="text-muted-foreground">(optional)</span></Label>
            <Textarea {...register("description")} placeholder="Activities, achievements, thesis topic…" data-testid="input-edu-description" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-submit-education">
              {mutation.isPending ? "Saving..." : "Add"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EditEducationDialog({ edu, onSaved }: { edu: UserEducation; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { register, handleSubmit, control } = useForm<EduFormData>({
    defaultValues: {
      institution: edu.institution,
      degree: edu.degree || "",
      fieldOfStudy: edu.fieldOfStudy || "",
      startYear: edu.startYear ? String(edu.startYear) : "",
      endYear: edu.endYear ? String(edu.endYear) : "present",
      grade: edu.grade || "",
      description: edu.description || "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: EduFormData) =>
      apiRequest("PUT", `/api/users/education/${edu.id}`, {
        institution: data.institution,
        degree: data.degree || undefined,
        fieldOfStudy: data.fieldOfStudy || undefined,
        startYear: data.startYear ? parseInt(data.startYear) : undefined,
        endYear: (data.endYear === "present" || !data.endYear) ? null : parseInt(data.endYear),
        grade: data.grade || undefined,
        description: data.description || undefined,
      }),
    onSuccess: () => { onSaved(); setOpen(false); toast({ title: "Education updated" }); },
    onError: () => toast({ title: "Failed to update education", variant: "destructive" }),
  });

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 60 }, (_, i) => currentYear - i);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" data-testid={`button-edit-edu-${edu.id}`}>
          <Edit className="w-3.5 h-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Edit Education</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
          <div>
            <Label>Institution *</Label>
            <Input {...register("institution", { required: true })} data-testid="input-edit-edu-institution" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Degree</Label>
              <Controller name="degree" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Select degree" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(DEGREE_LABELS).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )} />
            </div>
            <div>
              <Label>Field of Study</Label>
              <Input {...register("fieldOfStudy")} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Start Year</Label>
              <Controller name="startYear" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
                  <SelectContent>{years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
                </Select>
              )} />
            </div>
            <div>
              <Label>End Year</Label>
              <Controller name="endYear" control={control} render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger><SelectValue placeholder="Present" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    {years.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                  </SelectContent>
                </Select>
              )} />
            </div>
          </div>
          <div>
            <Label>Grade / GPA</Label>
            <Input {...register("grade")} />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea {...register("description")} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-submit-edit-edu">
              {mutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Edit Profile Dialog ──────────────────────────────────────────────────────

function EditProfileDialog({ portfolio, onSaved }: { portfolio: PublicPortfolio; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const { user: portfolioUser } = portfolio;

  const { register, handleSubmit } = useForm({
    defaultValues: {
      headline: portfolioUser.headline || "",
      bio: portfolioUser.bio || "",
      careerGoals: portfolioUser.careerGoals || "",
      techStack: parseTechStack(portfolioUser.techStack).join(", "),
      twitterUrl: portfolioUser.twitterUrl || "",
      linkedinUrl: portfolioUser.linkedinUrl || "",
      githubProfileUrl: portfolioUser.githubProfileUrl || "",
      websiteUrl: portfolioUser.websiteUrl || "",
      devtoUrl: portfolioUser.devtoUrl || "",
      candidateType: portfolioUser.candidateType || "",
      availability: portfolioUser.availability || "",
    },
  });

  const mutation = useMutation({
    mutationFn: (data: Record<string, string>) => apiRequest("PATCH", "/api/users/profile", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      onSaved();
      setOpen(false);
      toast({ title: "Profile updated" });
    },
    onError: () => toast({ title: "Failed to update profile", variant: "destructive" }),
  });

  const onSubmit = (data: Record<string, string>) => {
    const techArr = data.techStack
      ? data.techStack.split(",").map((s: string) => s.trim()).filter(Boolean)
      : [];
    mutation.mutate({ ...data, techStack: JSON.stringify(techArr) });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-edit-profile">
          <Edit className="w-4 h-4 mr-1" /> Edit Profile
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Edit Portfolio Profile</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label>Headline</Label>
            <Input {...register("headline")} placeholder="Software Engineering Student | React, Node.js" data-testid="input-headline" />
          </div>
          <div>
            <Label>Bio</Label>
            <Textarea {...register("bio")} placeholder="Tell employers about yourself..." data-testid="input-bio" />
          </div>
          <div>
            <Label>Career Goals</Label>
            <Textarea {...register("careerGoals")} placeholder="Describe your career aspirations..." data-testid="input-career-goals" />
          </div>
          <div>
            <Label>Tech Stack (comma-separated)</Label>
            <Input {...register("techStack")} placeholder="React, TypeScript, Node.js, Python" data-testid="input-tech-stack" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Candidate Type</Label>
              <select {...register("candidateType")} className="w-full h-9 rounded-md border px-3 text-sm bg-background" data-testid="select-candidate-type">
                <option value="">Select type</option>
                <option value="intern">Intern</option>
                <option value="fresher">Fresher</option>
                <option value="career_switcher">Career Switcher</option>
                <option value="open_to_work">Open to Work</option>
              </select>
            </div>
            <div>
              <Label>Availability</Label>
              <select {...register("availability")} className="w-full h-9 rounded-md border px-3 text-sm bg-background" data-testid="select-availability">
                <option value="">Select availability</option>
                <option value="available">Actively Looking</option>
                <option value="open">Open to Opportunities</option>
                <option value="not_looking">Not Looking</option>
              </select>
            </div>
          </div>
          <Separator />
          <p className="text-sm font-medium text-muted-foreground">Social Links</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>LinkedIn</Label>
              <Input {...register("linkedinUrl")} placeholder="https://linkedin.com/in/..." data-testid="input-linkedin" />
            </div>
            <div>
              <Label>GitHub</Label>
              <Input {...register("githubProfileUrl")} placeholder="https://github.com/..." data-testid="input-github" />
            </div>
            <div>
              <Label>Twitter / X</Label>
              <Input {...register("twitterUrl")} placeholder="https://x.com/..." data-testid="input-twitter" />
            </div>
            <div>
              <Label>Personal Website</Label>
              <Input {...register("websiteUrl")} placeholder="https://yoursite.com" data-testid="input-website" />
            </div>
            <div>
              <Label>Dev.to</Label>
              <Input {...register("devtoUrl")} placeholder="https://dev.to/..." data-testid="input-devto" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending} data-testid="button-save-profile">
              {mutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Connect Button (employer view) ──────────────────────────────────────────

function ConnectButton({ learnerId }: { learnerId: string }) {
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);

  const { data: status } = useQuery<any>({
    queryKey: ["/api/exp/connect", learnerId, "status"],
    queryFn: async () => {
      const res = await fetch(`/api/exp/connect/${learnerId}/status`, { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const mutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/exp/connect/${learnerId}`, { message }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/exp/connect", learnerId, "status"] });
      setOpen(false);
      toast({ title: "Connection request sent" });
    },
    onError: () => toast({ title: "Failed to send request", variant: "destructive" }),
  });

  if (status?.id) {
    return (
      <Badge variant="secondary" className="gap-1" data-testid="badge-connection-status">
        <CheckCircle className="w-3 h-3" />
        {status.status === "accepted" ? "Connected" : "Request Sent"}
      </Badge>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-connect-learner">
          <Send className="w-4 h-4 mr-2" /> Connect
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Send Connection Request</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Label>Add a message (optional)</Label>
          <Textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            placeholder="Introduce yourself or mention the opportunity..."
            data-testid="input-connect-message"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending} data-testid="button-send-connect">
            {mutation.isPending ? "Sending..." : "Send Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function EXPPortfolio() {
  const { user: authUser } = useAuth();
  const [, params] = useRoute("/exp/portfolio/:userId");
  const { toast } = useToast();

  // Determine whose portfolio we're viewing
  const viewUserId = params?.userId || authUser?.id;
  const isOwnProfile = !params?.userId || params?.userId === authUser?.id;
  const isEmployer = authUser?.role === "industry_professional" || authUser?.role === "industry_partner" || authUser?.role === "exp_admin";

  const { data: portfolio, isLoading, refetch } = useQuery<PublicPortfolio>({
    queryKey: ["/api/users", viewUserId, "public-profile"],
    queryFn: async () => {
      const res = await fetch(`/api/users/${viewUserId}/public-profile`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load portfolio");
      return res.json();
    },
    enabled: !!viewUserId,
  });

  const { data: recentPosts } = useQuery<{ id: string; content: string; createdAt: string }[]>({
    queryKey: ["/api/posts", "user", viewUserId],
    queryFn: async () => {
      const res = await fetch(`/api/posts?authorId=${viewUserId}`, { credentials: "include" });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data.slice(0, 3) : [];
    },
    enabled: !!viewUserId,
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/users/projects/${id}`, {}),
    onSuccess: () => {
      refetch();
      toast({ title: "Project removed" });
    },
  });

  const deleteCertMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/users/external-certs/${id}`, {}),
    onSuccess: () => {
      refetch();
      toast({ title: "Certification removed" });
    },
  });

  if (isLoading) {
    return (
      <EXPLayout>
        <div className="flex items-center justify-center py-24 text-muted-foreground">Loading portfolio…</div>
      </EXPLayout>
    );
  }

  if (!portfolio) {
    return (
      <EXPLayout>
        <div className="text-center py-24 text-muted-foreground">Portfolio not found or private.</div>
      </EXPLayout>
    );
  }

  const { user: pUser, projects, certifications, externalCertifications, education, coursesCompleted } = portfolio;
  const techStack = parseTechStack(pUser.techStack);

  const deleteEduMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/users/education/${id}`, {}),
    onSuccess: () => { refetch(); toast({ title: "Education removed" }); },
  });

  const roleInfo = pUser.role ? ROLE_LABELS[pUser.role] : null;
  const subRole = getSubRole(pUser);

  return (
    <EXPLayout>
      <div className="max-w-6xl mx-auto space-y-4 pb-12">
        {/* Page actions */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-2xl font-bold">{isOwnProfile ? "My Portfolio" : `${getDisplayName(pUser)}'s Portfolio`}</h2>
            <p className="text-muted-foreground text-sm mt-0.5">
              {isOwnProfile ? "Your public profile seen by employers" : "Candidate profile"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isOwnProfile && <EditProfileDialog portfolio={portfolio} onSaved={refetch} />}
            {!isOwnProfile && isEmployer && <ConnectButton learnerId={pUser.id} />}
            <Button variant="outline" size="sm" data-testid="button-share-portfolio">
              <Share2 className="w-4 h-4 mr-1" /> Share
            </Button>
            {isOwnProfile && (
              <Link href="/exp/certificates">
                <Button variant="default" size="sm" data-testid="button-view-certificates">
                  <Award className="w-4 h-4 mr-1" /> Blockchain Certs
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Main layout: left sidebar + right content */}
        <div className="grid md:grid-cols-[300px_1fr] gap-6 items-start">
          {/* ── LEFT PANEL ─────────────────────────────────────── */}
          <div className="space-y-4">
            {/* Identity card */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center gap-3">
                  <Avatar className="w-24 h-24">
                    <AvatarImage src={pUser.profileImageUrl || undefined} />
                    <AvatarFallback className="text-2xl bg-primary/10 text-primary font-bold">
                      {getInitials(pUser)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-bold" data-testid="text-portfolio-name">{getDisplayName(pUser)}</h3>
                    {roleInfo && (
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium ${roleInfo.color}`}
                          data-testid="badge-role"
                        >
                          <roleInfo.icon className="w-3 h-3" />
                          {roleInfo.label}
                        </span>
                        {subRole && (
                          <span className="text-xs text-muted-foreground" data-testid="text-subrole">· {subRole}</span>
                        )}
                      </div>
                    )}
                    {pUser.headline && (
                      <p className="text-sm text-muted-foreground mt-1" data-testid="text-portfolio-headline">{pUser.headline}</p>
                    )}
                  </div>
                  {pUser.availability && (
                    <Badge
                      variant={pUser.availability === "available" ? "default" : "secondary"}
                      data-testid="badge-availability"
                    >
                      {AVAILABILITY_LABELS[pUser.availability] || pUser.availability}
                    </Badge>
                  )}
                  {pUser.candidateType && (
                    <Badge variant="outline" data-testid="badge-candidate-type">
                      {CANDIDATE_TYPE_LABELS[pUser.candidateType] || pUser.candidateType}
                    </Badge>
                  )}
                </div>

                {pUser.bio && (
                  <>
                    <Separator className="my-4" />
                    <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-portfolio-bio">{pUser.bio}</p>
                  </>
                )}

                <Separator className="my-4" />
                <div className="space-y-2 text-sm text-muted-foreground">
                  {pUser.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span data-testid="text-portfolio-location">{pUser.location}</span>
                    </div>
                  )}
                  {(pUser.institution || pUser.company) && (
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span data-testid="text-portfolio-org">{pUser.institution || pUser.company}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Social links */}
            {(pUser.linkedinUrl || pUser.githubProfileUrl || pUser.twitterUrl || pUser.websiteUrl || pUser.devtoUrl) && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Links</CardTitle>
                </CardHeader>
                <CardContent className="pt-0 space-y-2">
                  {pUser.linkedinUrl && (
                    <a href={pUser.linkedinUrl} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid="link-linkedin">
                      <Linkedin className="w-4 h-4 text-blue-600" />
                      LinkedIn
                    </a>
                  )}
                  {pUser.githubProfileUrl && (
                    <a href={pUser.githubProfileUrl} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid="link-github">
                      <Github className="w-4 h-4" />
                      GitHub
                    </a>
                  )}
                  {pUser.twitterUrl && (
                    <a href={pUser.twitterUrl} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid="link-twitter">
                      <Twitter className="w-4 h-4 text-sky-500" />
                      Twitter / X
                    </a>
                  )}
                  {pUser.websiteUrl && (
                    <a href={pUser.websiteUrl} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid="link-website">
                      <Globe className="w-4 h-4" />
                      Website
                    </a>
                  )}
                  {pUser.devtoUrl && (
                    <a href={pUser.devtoUrl} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      data-testid="link-devto">
                      <SiDevdotto className="w-4 h-4" />
                      Dev.to
                    </a>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Tech stack */}
            {techStack.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Code2 className="w-4 h-4" /> Tech Stack
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-1.5">
                    {techStack.map(tech => (
                      <Badge key={tech} variant="secondary" className="text-xs" data-testid={`badge-tech-${tech}`}>
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Stats */}
            <Card>
              <CardContent className="p-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <div className="text-xl font-bold text-primary">{coursesCompleted}</div>
                    <div className="text-xs text-muted-foreground">Completed</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-primary">{certifications.length}</div>
                    <div className="text-xs text-muted-foreground">Certs</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-primary">{projects.length}</div>
                    <div className="text-xs text-muted-foreground">Projects</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ── RIGHT PANEL ────────────────────────────────────── */}
          <div className="space-y-6">
            {/* Career Goals */}
            {(pUser.careerGoals || isOwnProfile) && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-4 h-4" /> Career Goals
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {pUser.careerGoals ? (
                    <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-career-goals">
                      {pUser.careerGoals}
                    </p>
                  ) : isOwnProfile ? (
                    <p className="text-sm text-muted-foreground italic">
                      Add your career goals to help employers understand your aspirations.
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            )}

            {/* Projects */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2">
                  <Code2 className="w-4 h-4" /> Projects
                </CardTitle>
                {isOwnProfile && <AddProjectDialog onAdded={refetch} />}
              </CardHeader>
              <CardContent>
                {projects.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    {isOwnProfile ? "Add your first project to showcase your work." : "No projects added yet."}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {projects.map(project => {
                      const techs = parseTechnologies(project.technologies);
                      return (
                        <Card key={project.id} className="hover-elevate" data-testid={`card-project-${project.id}`}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-semibold text-sm leading-snug">{project.title}</h4>
                              {isOwnProfile && (
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <EditProjectDialog project={project} onSaved={refetch} />
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => deleteProjectMutation.mutate(project.id)}
                                    data-testid={`button-delete-project-${project.id}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                                  </Button>
                                </div>
                              )}
                            </div>
                            {project.description && (
                              <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                                {project.description}
                              </p>
                            )}
                            {techs.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {techs.map(t => (
                                  <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                                ))}
                              </div>
                            )}
                            <div className="flex items-center gap-2 mt-3">
                              {project.githubUrl && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-xs flex items-center gap-1 text-muted-foreground hover:text-foreground"
                                  data-testid={`link-project-github-${project.id}`}
                                >
                                  <Github className="w-3 h-3" /> Code
                                </a>
                              )}
                              {project.demoUrl && (
                                <a
                                  href={project.demoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-xs flex items-center gap-1 text-muted-foreground hover:text-foreground"
                                  data-testid={`link-project-demo-${project.id}`}
                                >
                                  <ExternalLink className="w-3 h-3" /> Live
                                </a>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Certifications: LXP (blockchain-verified) + External */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-4 h-4" /> Certifications
                </CardTitle>
                {isOwnProfile && <AddCertDialog onAdded={refetch} />}
              </CardHeader>
              <CardContent className="space-y-4">
                {/* LXP Certs */}
                {certifications.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                      Platform Certifications
                    </p>
                    <div className="space-y-2">
                      {certifications.map(cert => (
                        <div key={cert.id} className="flex items-center gap-3 p-3 rounded-md border" data-testid={`card-cert-${cert.id}`}>
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                            <Trophy className="w-4 h-4 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">Course Certificate</p>
                            <p className="text-xs text-muted-foreground">
                              {cert.tier} tier · {new Date(cert.issuedAt!).toLocaleDateString()}
                            </p>
                          </div>
                          <Badge variant="secondary" className="text-xs capitalize shrink-0">{cert.tier}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* External Certs */}
                {externalCertifications.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                      External Certifications
                    </p>
                    <div className="space-y-2">
                      {externalCertifications.map((cert: ExternalCert) => (
                        <div key={cert.id} className="flex items-center gap-3 p-3 rounded-md border" data-testid={`card-external-cert-${cert.id}`}>
                          <div className="w-8 h-8 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center shrink-0">
                            <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{cert.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {cert.issuer}{cert.issueDate ? ` · ${cert.issueDate}` : ""}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {cert.credentialUrl && (
                              <a href={cert.credentialUrl} target="_blank" rel="noreferrer">
                                <Button size="icon" variant="ghost" data-testid={`link-cert-${cert.id}`}>
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </Button>
                              </a>
                            )}
                            {isOwnProfile && (
                              <>
                                <EditExternalCertDialog cert={cert} onSaved={refetch} />
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => deleteCertMutation.mutate(cert.id)}
                                  data-testid={`button-delete-cert-${cert.id}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {certifications.length === 0 && externalCertifications.length === 0 && (
                  <div className="text-center py-6 text-muted-foreground text-sm">
                    {isOwnProfile
                      ? "Complete courses to earn platform certifications, or add external ones above."
                      : "No certifications yet."}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Education */}
            {(education.length > 0 || isOwnProfile) && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" /> Education
                  </CardTitle>
                  {isOwnProfile && <AddEducationDialog onAdded={refetch} />}
                </CardHeader>
                <CardContent>
                  {education.length === 0 ? (
                    <div className="text-center py-6 text-muted-foreground text-sm">
                      Add your degree, PhD, diploma, or certifications to build your academic profile.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {education.map((edu, idx) => (
                        <div key={edu.id} data-testid={`card-edu-${edu.id}`}>
                          {idx > 0 && <Separator className="mb-4" />}
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                              <GraduationCap className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 flex-wrap">
                                <div>
                                  <p className="font-semibold text-sm leading-snug">{edu.institution}</p>
                                  {(edu.degree || edu.fieldOfStudy) && (
                                    <p className="text-sm text-foreground/80 mt-0.5">
                                      {edu.degree ? DEGREE_LABELS[edu.degree] ?? edu.degree : ""}
                                      {edu.degree && edu.fieldOfStudy ? " · " : ""}
                                      {edu.fieldOfStudy || ""}
                                    </p>
                                  )}
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    {edu.startYear || ""}
                                    {edu.startYear ? " – " : ""}
                                    {edu.endYear ? String(edu.endYear) : edu.startYear ? "Present" : ""}
                                    {edu.grade ? ` · ${edu.grade}` : ""}
                                  </p>
                                  {edu.description && (
                                    <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{edu.description}</p>
                                  )}
                                </div>
                                {isOwnProfile && (
                                  <div className="flex items-center gap-1 shrink-0">
                                    <EditEducationDialog edu={edu} onSaved={refetch} />
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      onClick={() => deleteEduMutation.mutate(edu.id)}
                                      data-testid={`button-delete-edu-${edu.id}`}
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Recent Activity */}
            {recentPosts && recentPosts.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    <span className="font-semibold text-sm">Recent Activity</span>
                  </div>
                  <div className="space-y-3">
                    {recentPosts.map((post) => (
                      <div key={post.id} className="text-sm border-b last:border-0 pb-2 last:pb-0" data-testid={`portfolio-post-${post.id}`}>
                        <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">{post.content}</p>
                        <p className="text-xs text-muted-foreground/60 mt-1">
                          {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </EXPLayout>
  );
}
