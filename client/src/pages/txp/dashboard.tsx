// TXP Dashboard with social engagement overview
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Sparkles, TrendingUp, Users, MessageCircle, Heart, Send } from "lucide-react";
import { TXPLayout } from "@/components/txp-layout";
import txpIcon from "@/assets/icons/txp.svg";

export default function TXPDashboard() {
  const { user } = useAuth();

  return (
    <TXPLayout>
      <div className="space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 border">
          <div className="flex items-center gap-4 mb-2">
            <img src={txpIcon} alt="TXP" className="w-12 h-12" />
            <h2 className="text-3xl font-bold">
              Welcome to TXP Community!
            </h2>
          </div>
          <p className="text-muted-foreground text-lg">
            Connect with peers, share insights, and join academic discussions
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <Send className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Posts Created</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Heart className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Likes Received</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <MessageCircle className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Replies</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Users className="w-8 h-8 mx-auto text-primary mb-2" />
              <div className="text-2xl font-bold text-foreground mb-1">0</div>
              <div className="text-sm text-muted-foreground">Following</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Actions */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Start Posting */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Share Your Thoughts
              </CardTitle>
              <CardDescription>
                Join the conversation and engage with the community
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/txp/feed">
                <Button className="w-full justify-start" data-testid="button-action-feed">
                  <Send className="w-4 h-4 mr-2" />
                  Go to Feed
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground">
                Share insights, ask questions, and connect with peers in your field
              </p>
            </CardContent>
          </Card>

          {/* Discover Trending */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Discover Trending Topics
              </CardTitle>
              <CardDescription>
                See what's popular in the academic community
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 rounded hover-elevate cursor-pointer">
                  <span className="text-sm font-medium">#AI</span>
                  <span className="text-xs text-muted-foreground">0 posts</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded hover-elevate cursor-pointer">
                  <span className="text-sm font-medium">#Blockchain</span>
                  <span className="text-xs text-muted-foreground">0 posts</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded hover-elevate cursor-pointer">
                  <span className="text-sm font-medium">#FinTech</span>
                  <span className="text-xs text-muted-foreground">0 posts</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Get Started with TXP</CardTitle>
            <CardDescription>Make the most of your social learning experience</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="font-medium mb-2">1. Create Your First Post</div>
                <p className="text-sm text-muted-foreground">
                  Share your thoughts, insights, or questions with the community
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-medium mb-2">2. Follow Interesting People</div>
                <p className="text-sm text-muted-foreground">
                  Connect with peers and experts in your field of study
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="font-medium mb-2">3. Engage with Content</div>
                <p className="text-sm text-muted-foreground">
                  Like, reply, and participate in meaningful discussions
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </TXPLayout>
  );
}
