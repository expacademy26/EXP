// EXP Portfolio - Showcase achievements and certifications
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowLeft, Award, BookOpen, Trophy, Download, Share2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Certification, Enrollment } from "@shared/schema";

export default function EXPPortfolio() {
  const { user } = useAuth();

  const { data: certifications = [], isLoading: certsLoading } = useQuery<Certification[]>({
    queryKey: ["/api/certifications"],
  });

  const { data: enrollments = [], isLoading: enrollmentsLoading } = useQuery<Enrollment[]>({
    queryKey: ["/api/enrollments"],
  });

  const completedEnrollments = enrollments.filter(e => e.completedAt);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">EXP - My Portfolio</h1>
              <p className="text-sm text-muted-foreground">Showcase your achievements and skills</p>
            </div>
            <div className="flex gap-2">
              <ThemeToggle />
              <Link href="/exp/certificates">
                <Button variant="default" data-testid="button-view-certificates">
                  <Award className="w-4 h-4 mr-2" />
                  Blockchain Certificates
                </Button>
              </Link>
              <Button variant="outline" data-testid="button-share">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Profile Section */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <Avatar className="w-24 h-24">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="text-2xl">
                  {user?.firstName?.[0] || user?.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-2">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}`
                    : user?.email}
                </h2>
                <p className="text-muted-foreground mb-4">{user?.bio || "No bio yet"}</p>
                <div className="flex flex-wrap gap-2">
                  {user?.location && (
                    <Badge variant="secondary">{user.location}</Badge>
                  )}
                  {user?.expertise && (
                    <Badge variant="outline">{user.expertise}</Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <BookOpen className="w-10 h-10 mx-auto text-chart-1 mb-3" />
              <div className="text-3xl font-bold mb-1">{completedEnrollments.length}</div>
              <div className="text-sm text-muted-foreground">Courses Completed</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Trophy className="w-10 h-10 mx-auto text-chart-2 mb-3" />
              <div className="text-3xl font-bold mb-1">{certifications.length}</div>
              <div className="text-sm text-muted-foreground">Certifications</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Award className="w-10 h-10 mx-auto text-chart-3 mb-3" />
              <div className="text-3xl font-bold mb-1">0</div>
              <div className="text-sm text-muted-foreground">Achievements</div>
            </CardContent>
          </Card>
        </div>

        {/* Certifications */}
        <Card>
          <CardHeader>
            <CardTitle>Certifications</CardTitle>
          </CardHeader>
          <CardContent>
            {certsLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading certifications...</div>
            ) : certifications.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No certifications yet. Complete courses to earn certifications!
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {certifications.map(cert => (
                  <Card key={cert.id} className="hover-elevate" data-testid={`card-cert-${cert.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                          <Award className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold mb-1">Course Certificate</div>
                          <Badge variant="outline" className="mb-2 capitalize">
                            {cert.tier} Tier
                          </Badge>
                          <div className="text-sm text-muted-foreground">
                            Issued {new Date(cert.issuedAt!).toLocaleDateString()}
                          </div>
                        </div>
                        {cert.certificateUrl && (
                          <Button variant="ghost" size="icon" data-testid={`button-download-cert-${cert.id}`}>
                            <Download className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
