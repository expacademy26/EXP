// EXP Dashboard with portfolio and achievements overview
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { User, Award, Trophy, Share2, TrendingUp, Star } from "lucide-react";
import { EXPLayout } from "@/components/exp-layout";
import expIcon from "@/assets/icons/exp.svg";

export default function EXPDashboard() {
  const { user } = useAuth();

  return (
    <EXPLayout>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 border">
          <div className="flex items-center gap-4 mb-2">
            <img src={expIcon} alt="EXP" className="w-12 h-12" />
            <h2 className="text-3xl font-bold">
              Your Experiential Portfolio
            </h2>
          </div>
          <p className="text-muted-foreground text-lg">
            Showcase your achievements, skills, and blockchain-verified certificates
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <Award className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Certificates</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Trophy className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Achievements</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Star className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Skills Verified</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <TrendingUp className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Profile Views</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* View Portfolio */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Your Portfolio
              </CardTitle>
              <CardDescription>
                Manage and showcase your professional profile
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/exp/portfolio">
                <Button className="w-full justify-start" data-testid="button-action-portfolio">
                  <User className="w-4 h-4 mr-2" />
                  View Portfolio
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Update your skills, projects, and work experience
              </p>
            </CardContent>
          </Card>

          {/* Certificates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Your Certificates
              </CardTitle>
              <CardDescription>
                Blockchain-verified NFT certificates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/exp/certificates">
                <Button variant="outline" className="w-full justify-start" data-testid="button-action-certificates">
                  <Award className="w-4 h-4 mr-2" />
                  View Certificates
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Access and share your verified credentials
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Portfolio Completion */}
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Profile</CardTitle>
            <CardDescription>Stand out by adding more details to your portfolio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground"></div>
                  <span className="text-sm">Add a professional photo</span>
                </div>
                <Button variant="ghost" size="sm">Add</Button>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground"></div>
                  <span className="text-sm">List your skills and expertise</span>
                </div>
                <Button variant="ghost" size="sm">Add</Button>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground"></div>
                  <span className="text-sm">Upload project work samples</span>
                </div>
                <Button variant="ghost" size="sm">Add</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Share Portfolio */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="w-5 h-5" />
              Share Your Achievements
            </CardTitle>
            <CardDescription>Let the world see your accomplishments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg text-center">
                <div className="font-medium mb-2">Public Profile Link</div>
                <p className="text-xs text-muted-foreground mb-3">
                  Share your portfolio URL
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  <Share2 className="w-3 h-3 mr-2" />
                  Copy Link
                </Button>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <div className="font-medium mb-2">Download as PDF</div>
                <p className="text-xs text-muted-foreground mb-3">
                  Export your portfolio
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Download
                </Button>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <div className="font-medium mb-2">Share on Social</div>
                <p className="text-xs text-muted-foreground mb-3">
                  Post to LinkedIn, Twitter
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Share
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </EXPLayout>
  );
}
