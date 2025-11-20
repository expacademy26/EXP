// KXP Dashboard with Q&A engagement overview
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { MessageSquare, HelpCircle, CheckCircle, Award, Tag } from "lucide-react";
import { KXPLayout } from "@/components/kxp-layout";
import kxpIcon from "@/assets/icons/kxp.svg";

export default function KXPDashboard() {
  const { user } = useAuth();

  return (
    <KXPLayout>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 border">
          <div className="flex items-center gap-4 mb-2">
            <img src={kxpIcon} alt="KXP" className="w-12 h-12" />
            <h2 className="text-3xl font-bold">
              Welcome to Knowledge Exchange!
            </h2>
          </div>
          <p className="text-muted-foreground text-lg">
            Ask questions, share knowledge, and learn from the community
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <HelpCircle className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Questions Asked</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <MessageSquare className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Answers Given</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <CheckCircle className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Accepted Answers</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Award className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Reputation Points</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Ask Question */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Need Help?
              </CardTitle>
              <CardDescription>
                Ask the community and get expert answers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/kxp/ask">
                <Button className="w-full justify-start" data-testid="button-action-ask-question">
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Ask a Question
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Get help from peers and experts on any topic
              </p>
            </CardContent>
          </Card>

          {/* Browse Questions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Share Your Knowledge
              </CardTitle>
              <CardDescription>
                Help others by answering questions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/kxp/questions">
                <Button variant="outline" className="w-full justify-start" data-testid="button-action-browse-questions">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Browse Questions
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Contribute to the community by sharing your expertise
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Popular Tags */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5" />
              Popular Tags
            </CardTitle>
            <CardDescription>Explore topics being discussed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {["JavaScript", "Python", "Machine Learning", "React", "Data Science", "Algorithms", "Web Development", "AI"].map((tag) => (
                <Button key={tag} variant="outline" size="sm" className="rounded-full">
                  {tag}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Getting Started Guide */}
        <Card>
          <CardHeader>
            <CardTitle>How KXP Works</CardTitle>
            <CardDescription>Build your reputation and help the community</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="font-medium mb-2">1. Ask Quality Questions</div>
                <p className="text-sm text-muted-foreground">
                  Be clear, specific, and provide context for better answers
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-medium mb-2">2. Provide Helpful Answers</div>
                <p className="text-sm text-muted-foreground">
                  Share your knowledge and earn reputation points
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-medium mb-2">3. Engage with Community</div>
                <p className="text-sm text-muted-foreground">
                  Vote, comment, and help maintain quality content
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </KXPLayout>
  );
}
