import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Search } from "lucide-react";

export interface ThreadFilters {
  search: string;
  roles: string[];
  evidence: string[];
  topics: string[];
  institutions: string[];
}

interface FilterSidebarProps {
  filters: ThreadFilters;
  onFiltersChange: (filters: ThreadFilters) => void;
  availableTopics?: string[];
  availableInstitutions?: string[];
}

export function ThreadFilterSidebar({ 
  filters, 
  onFiltersChange,
  availableTopics = ["Cybersecurity", "Cloud", "Research", "Internships", "AI/ML", "Data Science"],
  availableInstitutions = ["UAE University", "Menlo University", "Global"]
}: FilterSidebarProps) {
  
  const toggleFilter = (category: keyof ThreadFilters, value: string) => {
    const currentValues = filters[category] as string[];
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value)
      : [...currentValues, value];
    onFiltersChange({ ...filters, [category]: newValues });
  };

  const roles = [
    { id: "student", label: "Student" },
    { id: "educator", label: "Educator" },
    { id: "mentor", label: "Mentor" },
    { id: "partner", label: "Partner" },
    { id: "institution", label: "Institution" },
  ];

  const evidence = [
    { id: "references", label: "With References" },
    { id: "recordings", label: "With Recordings" },
  ];

  return (
    <div className="glass-card rounded-2xl p-5 space-y-6" data-testid="filter-sidebar">
      <h3 className="text-lg font-semibold text-white">Filters</h3>
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
        <Input
          placeholder="Search threads..."
          value={filters.search}
          onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
          className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40"
          data-testid="filter-search"
        />
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-white/70">Role</h4>
        <div className="space-y-2">
          {roles.map(role => (
            <div key={role.id} className="flex items-center gap-2">
              <Checkbox
                id={`role-${role.id}`}
                checked={filters.roles.includes(role.id)}
                onCheckedChange={() => toggleFilter("roles", role.id)}
                className="border-white/30 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                data-testid={`filter-role-${role.id}`}
              />
              <Label 
                htmlFor={`role-${role.id}`} 
                className="text-sm text-white/60 cursor-pointer hover:text-white"
              >
                {role.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-white/70">Evidence</h4>
        <div className="space-y-2">
          {evidence.map(item => (
            <div key={item.id} className="flex items-center gap-2">
              <Checkbox
                id={`evidence-${item.id}`}
                checked={filters.evidence.includes(item.id)}
                onCheckedChange={() => toggleFilter("evidence", item.id)}
                className="border-white/30 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                data-testid={`filter-evidence-${item.id}`}
              />
              <Label 
                htmlFor={`evidence-${item.id}`} 
                className="text-sm text-white/60 cursor-pointer hover:text-white"
              >
                {item.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-white/70">Topic</h4>
        <div className="space-y-2">
          {availableTopics.map(topic => (
            <div key={topic} className="flex items-center gap-2">
              <Checkbox
                id={`topic-${topic}`}
                checked={filters.topics.includes(topic)}
                onCheckedChange={() => toggleFilter("topics", topic)}
                className="border-white/30 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                data-testid={`filter-topic-${topic.toLowerCase().replace(/\s+/g, '-')}`}
              />
              <Label 
                htmlFor={`topic-${topic}`} 
                className="text-sm text-white/60 cursor-pointer hover:text-white"
              >
                {topic}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-white/70">Institution</h4>
        <div className="space-y-2">
          {availableInstitutions.map(inst => (
            <div key={inst} className="flex items-center gap-2">
              <Checkbox
                id={`inst-${inst}`}
                checked={filters.institutions.includes(inst)}
                onCheckedChange={() => toggleFilter("institutions", inst)}
                className="border-white/30 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                data-testid={`filter-inst-${inst.toLowerCase().replace(/\s+/g, '-')}`}
              />
              <Label 
                htmlFor={`inst-${inst}`} 
                className="text-sm text-white/60 cursor-pointer hover:text-white"
              >
                {inst}
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
