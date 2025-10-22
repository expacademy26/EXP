// Landing page for non-authenticated users
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GraduationCap, Users, Briefcase, Award } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-[60vh] bg-gradient-to-br from-primary via-primary/90 to-destructive overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-primary/80"></div>
        <div className="relative h-full flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-5xl md:text-6xl font-bold text-primary-foreground mb-4">
            EXP
          </h1>
          <p className="text-2xl md:text-3xl font-semibold text-primary-foreground/95 mb-6">
            Experience the Experience
          </p>
          <p className="text-lg md:text-xl text-primary-foreground/90 max-w-3xl mb-8">
            Bridge the gap between academic learning and real-world industry experience through 
            experiential learning, mentorship, and real-time job role simulation
          </p>
          <Button 
            size="lg" 
            variant="default"
            className="bg-white text-primary hover:bg-white/90 text-lg px-8 h-12"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-login"
          >
            Get Started
          </Button>
        </div>
      </div>

      {/* Mission & Vision */}
      <div className="container mx-auto px-4 py-16 max-w-6xl">
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <Card className="hover-elevate">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed">
                To provide learners with hands-on, real-world experience across diverse industries through 
                immersive business units, expert mentorship—enabling them to develop the skills, mindset, 
                and confidence needed to thrive in their careers.
              </p>
            </CardContent>
          </Card>
          <Card className="hover-elevate">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">Our Vision</h2>
              <p className="text-muted-foreground leading-relaxed">
                To become the world's most impactful experiential learning ecosystem that transforms how 
                individuals learn, grow, and contribute—by uniting academia, industry, and community under 
                one platform where learning is driven by doing, guided by mentors, and grounded in purpose.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Platform Features */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Four Integrated Platforms</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover-elevate active-elevate-2 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-1/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-8 h-8 text-chart-1" />
                </div>
                <h3 className="text-lg font-semibold mb-2">LXP</h3>
                <p className="text-sm text-muted-foreground">Learning Experience Platform</p>
                <p className="text-xs text-muted-foreground mt-2">Mission-first learning with career roadmaps</p>
              </CardContent>
            </Card>

            <Card className="hover-elevate active-elevate-2 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-2/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-chart-2" />
                </div>
                <h3 className="text-lg font-semibold mb-2">TXP</h3>
                <p className="text-sm text-muted-foreground">Tweet Exchange Platform</p>
                <p className="text-xs text-muted-foreground mt-2">Academic microblogging and community</p>
              </CardContent>
            </Card>

            <Card className="hover-elevate active-elevate-2 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-3/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Briefcase className="w-8 h-8 text-chart-3" />
                </div>
                <h3 className="text-lg font-semibold mb-2">KXP</h3>
                <p className="text-sm text-muted-foreground">Knowledge Exchange Platform</p>
                <p className="text-xs text-muted-foreground mt-2">Q&A, forums, and resource sharing</p>
              </CardContent>
            </Card>

            <Card className="hover-elevate active-elevate-2 cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-4/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-chart-4" />
                </div>
                <h3 className="text-lg font-semibold mb-2">EXP</h3>
                <p className="text-sm text-muted-foreground">Experiential Portfolio</p>
                <p className="text-xs text-muted-foreground mt-2">Showcase skills and certifications</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-muted/50 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-center mb-8">Join Our Growing Community</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2">10K+</div>
              <div className="text-sm text-muted-foreground">Active Learners</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">500+</div>
              <div className="text-sm text-muted-foreground">Expert Mentors</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">2K+</div>
              <div className="text-sm text-muted-foreground">Courses</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-primary mb-2">5K+</div>
              <div className="text-sm text-muted-foreground">Certifications</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
