import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { KXPLayout } from "@/components/kxp-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, FileText, Bookmark, Eye, Quote, ExternalLink, Filter, Calendar, Building2, Share2 } from "lucide-react";
import { ShareButton } from "@/components/kxp-share-dialog";
import type { KxpPaper } from "@shared/schema";

export default function KXPExplore() {
  const [searchQuery, setSearchQuery] = useState("");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("relevance");

  const buildPapersUrl = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (yearFilter && yearFilter !== "all") params.set("year", yearFilter);
    if (domainFilter && domainFilter !== "all") params.set("domain", domainFilter);
    if (sortBy) params.set("sortBy", sortBy);
    const queryString = params.toString();
    return queryString ? `/api/kxp/papers?${queryString}` : "/api/kxp/papers";
  };

  const { data: papers, isLoading } = useQuery<KxpPaper[]>({
    queryKey: ["/api/kxp/papers", searchQuery, yearFilter, domainFilter, sortBy],
    queryFn: async () => {
      const res = await fetch(buildPapersUrl(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch papers");
      return res.json();
    },
  });

  const { data: domains } = useQuery<{ id: string; name: string; slug: string; papersCount: number }[]>({
    queryKey: ["/api/kxp/domains"],
  });

  const years = ["2025", "2024", "2023", "2022", "2021", "2020"];

  const getKeywords = (paper: KxpPaper): string[] => {
    if (!paper.keywords) return [];
    try {
      return JSON.parse(paper.keywords);
    } catch {
      return [];
    }
  };

  const getDomainTags = (paper: KxpPaper): string[] => {
    if (!paper.domainTags) return [];
    try {
      return JSON.parse(paper.domainTags);
    } catch {
      return [];
    }
  };

  return (
    <KXPLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold">Explore Research Papers</h1>
            <p className="text-muted-foreground">Discover cutting-edge research across domains</p>
          </div>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search papers by title, abstract, author, or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-paper-search"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <Select value={yearFilter} onValueChange={setYearFilter}>
                  <SelectTrigger className="w-[120px]" data-testid="select-year-filter">
                    <Calendar className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Years</SelectItem>
                    {years.map((year) => (
                      <SelectItem key={year} value={year}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={domainFilter} onValueChange={setDomainFilter}>
                  <SelectTrigger className="w-[150px]" data-testid="select-domain-filter">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Domain" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Domains</SelectItem>
                    {domains?.map((domain) => (
                      <SelectItem key={domain.id} value={domain.slug}>
                        {domain.name} ({domain.papersCount})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[140px]" data-testid="select-sort">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relevance">Relevance</SelectItem>
                    <SelectItem value="citations">Citations</SelectItem>
                    <SelectItem value="recent">Most Recent</SelectItem>
                    <SelectItem value="views">Most Viewed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-2/3 mb-4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-6 w-16" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : papers && papers.length > 0 ? (
          <div className="space-y-4">
            {papers.map((paper) => (
              <Card key={paper.id} className="hover-elevate">
                <CardContent className="p-6">
                  <div className="flex justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-3 mb-2">
                        <FileText className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg line-clamp-2 hover:text-primary cursor-pointer" data-testid={`text-paper-title-${paper.id}`}>
                            {paper.title}
                          </h3>
                          {paper.venue && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                              <Building2 className="w-3 h-3" />
                              <span>{paper.venue}</span>
                              {paper.year && <span>({paper.year})</span>}
                            </div>
                          )}
                        </div>
                      </div>

                      {paper.abstract && (
                        <p className="text-muted-foreground text-sm line-clamp-3 mb-3 ml-8">
                          {paper.abstract}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2 ml-8 mb-3">
                        {getDomainTags(paper).slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                        {getKeywords(paper).slice(0, 3).map((keyword) => (
                          <Badge key={keyword} variant="outline">
                            {keyword}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground ml-8">
                        <div className="flex items-center gap-1">
                          <Quote className="w-4 h-4" />
                          <span>{paper.citationCount || 0} citations</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          <span>{paper.viewsCount || 0} views</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Bookmark className="w-4 h-4" />
                          <span>{paper.savesCount || 0} saves</span>
                        </div>
                        {paper.isOpenAccess && (
                          <Badge variant="default" className="bg-green-600">
                            Open Access
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Button variant="outline" size="sm" data-testid={`button-save-paper-${paper.id}`}>
                        <Bookmark className="w-4 h-4 mr-2" />
                        Save
                      </Button>
                      {paper.pdfUrl && (
                        <Button size="sm" asChild>
                          <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer">
                            <FileText className="w-4 h-4 mr-2" />
                            PDF
                          </a>
                        </Button>
                      )}
                      {paper.externalUrl && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={paper.externalUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </Button>
                      )}
                      <ShareButton
                        type="paper"
                        item={{
                          id: paper.id,
                          title: paper.title,
                          description: paper.abstract || undefined,
                          url: paper.pdfUrl || paper.externalUrl || undefined,
                        }}
                        variant="outline"
                        size="sm"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No papers found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery
                  ? "Try adjusting your search terms or filters"
                  : "Research papers will appear here as they are added"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </KXPLayout>
  );
}
