// KXP Questions - Q&A platform
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowLeft, Search, MessageSquare, Eye, CheckCircle, Plus } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Question } from "@shared/schema";

export default function KXPQuestions() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: questions = [], isLoading } = useQuery<Question[]>({
    queryKey: ["/api/questions"],
  });

  const filteredQuestions = questions.filter(q => 
    q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">Questions</h1>
              <p className="text-sm text-muted-foreground">Ask, answer, and learn from the community</p>
            </div>
            <ThemeToggle />
            <Link href="/kxp/ask">
              <Button data-testid="button-ask-question">
                <Plus className="w-4 h-4 mr-2" />
                Ask Question
              </Button>
            </Link>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-questions"
            />
          </div>
        </div>
      </header>

      {/* Questions List */}
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading questions...</div>
        ) : filteredQuestions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">
                {searchTerm ? "No questions found matching your search" : "No questions yet. Be the first to ask!"}
              </p>
              <Link href="/kxp/ask">
                <Button data-testid="button-ask-first">
                  <Plus className="w-4 h-4 mr-2" />
                  Ask a Question
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map(question => (
              <Link key={question.id} href={`/kxp/questions/${question.id}`}>
                <Card className="hover-elevate active-elevate-2 cursor-pointer" data-testid={`card-question-${question.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <CardTitle className="text-lg line-clamp-2 flex-1">
                        {question.title}
                      </CardTitle>
                      {question.isResolved && (
                        <Badge variant="default" className="flex-shrink-0">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Resolved
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-2 mb-3">
                      {question.content}
                    </p>
                    
                    {question.tags && JSON.parse(question.tags).length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {JSON.parse(question.tags).slice(0, 3).map((tag: string, idx: number) => (
                          <Badge key={idx} variant="secondary" className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MessageSquare className="w-4 h-4" />
                        <span>{question.answersCount || 0} answers</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{question.viewsCount || 0} views</span>
                      </div>
                      <div className="ml-auto">
                        {new Date(question.createdAt!).toLocaleDateString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
