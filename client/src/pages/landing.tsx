import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PLATFORMS } from "@/constants/platforms";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  GraduationCap, 
  MessageCircle, 
  BookOpen, 
  Award,
  Users,
  Play,
  ArrowRight,
  Sparkles,
  Building2,
  FlaskConical,
  Video,
  Briefcase,
  ChevronRight
} from "lucide-react";
import logoImage from "@assets/Render-01_1769020608557.png";

const platformIcons = {
  lxp: GraduationCap,
  txp: MessageCircle,
  kxp: BookOpen,
  exp: Award,
};

const platformColors = {
  lxp: { bg: "bg-blue-500", border: "border-blue-400", glow: "shadow-blue-500/30", text: "text-blue-400" },
  txp: { bg: "bg-blue-400", border: "border-blue-300", glow: "shadow-blue-400/30", text: "text-blue-300" },
  kxp: { bg: "bg-white/20", border: "border-white/40", glow: "shadow-white/20", text: "text-white" },
  exp: { bg: "bg-red-500", border: "border-red-400", glow: "shadow-red-500/30", text: "text-red-400" },
};

const featuredExperiences = [
  { id: 1, title: "IR Simulation", subtitle: "Incident Response Lab", icon: Building2, color: "from-blue-500 to-blue-700" },
  { id: 2, title: "Cloud Lab", subtitle: "AWS & Azure Sandbox", icon: FlaskConical, color: "from-purple-500 to-purple-700" },
  { id: 3, title: "Research Sprint", subtitle: "Academic Deep Dive", icon: BookOpen, color: "from-green-500 to-green-700" },
  { id: 4, title: "Mentor Webinar", subtitle: "Live Expert Sessions", icon: Video, color: "from-amber-500 to-amber-700" },
  { id: 5, title: "Portfolio Proof", subtitle: "Blockchain Verified", icon: Award, color: "from-red-500 to-red-700" },
  { id: 6, title: "Career Track", subtitle: "Industry Readiness", icon: Briefcase, color: "from-cyan-500 to-cyan-700" },
];

function LearningLoop({ activeNode, setActiveNode }: { activeNode: string; setActiveNode: (id: string) => void }) {
  const nodes = [
    { id: "lxp", label: "LXP", desc: "Learn & Build Skills", angle: 270 },
    { id: "txp", label: "TXP", desc: "Connect & Share", angle: 0 },
    { id: "kxp", label: "KXP", desc: "Research & Discover", angle: 90 },
    { id: "exp", label: "EXP", desc: "Prove & Earn", angle: 180 },
  ];

  return (
    <div className="relative w-80 h-80 md:w-96 md:h-96 mx-auto">
      <div className="absolute inset-8 rounded-full border-2 border-white/10" />
      <div className="absolute inset-12 rounded-full border border-white/5" />
      
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 400">
        <defs>
          <linearGradient id="loopGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0A4DFF" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#E11D2E" stopOpacity="0.8" />
          </linearGradient>
        </defs>
        <circle 
          cx="200" cy="200" r="120" 
          fill="none" 
          stroke="url(#loopGradient)" 
          strokeWidth="3"
          strokeDasharray="8 4"
          className="animate-[spin_30s_linear_infinite]"
        />
      </svg>

      {nodes.map((node) => {
        const Icon = platformIcons[node.id as keyof typeof platformIcons];
        const colors = platformColors[node.id as keyof typeof platformColors];
        const isActive = activeNode === node.id;
        const radians = (node.angle * Math.PI) / 180;
        const radius = 130;
        const x = 50 + (radius / 192) * 100 * Math.cos(radians);
        const y = 50 + (radius / 192) * 100 * Math.sin(radians);

        return (
          <button
            key={node.id}
            onClick={() => setActiveNode(node.id)}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 group ${isActive ? 'scale-110 z-10' : 'scale-100'}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            data-testid={`loop-node-${node.id}`}
          >
            <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl ${colors.bg} ${colors.border} border-2 flex items-center justify-center transition-all duration-300 ${isActive ? `shadow-lg ${colors.glow}` : 'shadow-md'}`}>
              <Icon className="w-8 h-8 md:w-10 md:h-10 text-white" />
            </div>
            <div className={`absolute -bottom-12 left-1/2 -translate-x-1/2 text-center whitespace-nowrap transition-opacity ${isActive ? 'opacity-100' : 'opacity-70'}`}>
              <div className={`font-bold ${colors.text}`}>{node.label}</div>
              <div className="text-xs text-white/60">{node.desc}</div>
            </div>
          </button>
        );
      })}

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <img 
            src={logoImage} 
            alt="EXP Logo" 
            className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-2 animate-[spin_8s_linear_infinite]" 
          />
          <div className="text-xs text-white/50 font-medium">Learning Loop</div>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeLoopNode, setActiveLoopNode] = useState("lxp");

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const activeNodeDetails = {
    lxp: { title: "Learning Experience Platform", features: ["AI-Powered Roadmaps", "Silver/Gold/Platinum Tiers", "Hands-on Courses", "Career Missions"] },
    txp: { title: "Tweet Exchange Platform", features: ["Academic Social Feed", "Community Discussions", "Peer Connections", "Trending Topics"] },
    kxp: { title: "Knowledge Exchange Platform", features: ["Research Papers", "AI Copilot", "Mentor Network", "Live Webinars"] },
    exp: { title: "Experiential Portfolio", features: ["Blockchain Certificates", "Skills Showcase", "Job Marketplace", "Talent Matching"] },
  };

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white overflow-x-hidden">
      <div className="gradient-orb w-[600px] h-[600px] bg-blue-600 -top-40 -left-40 fixed" />
      <div className="gradient-orb w-[500px] h-[500px] bg-red-600 top-1/2 -right-40 fixed" />
      <div className="gradient-orb w-[400px] h-[400px] bg-purple-600 bottom-0 left-1/3 fixed" />

      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'glass-dark py-3' : 'bg-transparent py-5'}`}>
        <div className="container mx-auto px-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logoImage} alt="EXP" className="w-10 h-10 md:w-12 md:h-12" />
            <span className="text-xl md:text-2xl font-bold">EXP</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={() => scrollToSection("learning-loop")}
              className="text-sm font-medium text-white/70 hover:text-white transition-colors uppercase tracking-wide"
              data-testid="nav-lxp"
            >
              LXP
            </button>
            <button
              onClick={() => scrollToSection("learning-loop")}
              className="text-sm font-medium text-white/70 hover:text-white transition-colors uppercase tracking-wide"
              data-testid="nav-txp"
            >
              TXP
            </button>
            <button
              onClick={() => scrollToSection("learning-loop")}
              className="text-sm font-medium text-white/70 hover:text-white transition-colors uppercase tracking-wide"
              data-testid="nav-kxp"
            >
              KXP
            </button>
            <button
              onClick={() => scrollToSection("platforms")}
              className="text-sm font-medium text-white/70 hover:text-white transition-colors uppercase tracking-wide"
              data-testid="nav-exp"
            >
              EXP
            </button>
            <a
              href="/pricing"
              className="text-sm font-medium text-white/70 hover:text-white transition-colors uppercase tracking-wide"
              data-testid="nav-pricing"
            >
              Pricing
            </a>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button 
              onClick={() => window.location.href = "/api/login"}
              className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white border-0 px-6"
              data-testid="button-get-started"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      <section className="relative min-h-screen flex items-center pt-20">
        <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 z-10">
            <div className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full text-sm">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-white/80">Next-Gen Experiential Learning</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              <span className="text-white">Experience</span>
              <br />
              <span className="text-gradient-brand">the Experience</span>
            </h1>
            
            <p className="text-lg md:text-xl text-white/70 max-w-lg">
              Bridge the gap between academic learning and real-world industry experience through immersive simulations, expert mentorship, and blockchain-verified credentials.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button 
                size="lg"
                onClick={() => window.location.href = "/api/login"}
                className="bg-gradient-to-r from-blue-600 to-red-500 hover:from-blue-500 hover:to-red-400 text-white border-0 px-8 h-12 text-lg"
                data-testid="button-hero-cta"
              >
                Get Started <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 px-8 h-12 text-lg"
                data-testid="button-watch-demo"
              >
                <Play className="mr-2 w-5 h-5" /> Watch Demo
              </Button>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-red-500/20 rounded-3xl blur-3xl" />
            <div className="relative space-y-4">
              <div className="glass-card rounded-2xl p-6 animate-float">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <div className="font-semibold">Course Progress</div>
                    <div className="text-sm text-white/60">Cybersecurity Fundamentals</div>
                  </div>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full w-3/4 bg-gradient-to-r from-blue-500 to-blue-400 rounded-full" />
                </div>
                <div className="text-right text-sm text-white/60 mt-2">75% Complete</div>
              </div>

              <div className="glass-card rounded-2xl p-6 ml-12 animate-float-delayed">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                    <Award className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <div className="font-semibold">New Certificate</div>
                    <div className="text-sm text-white/60">Cloud Security Expert - NFT Verified</div>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6 animate-float" style={{ animationDelay: "1s" }}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <Users className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <div className="font-semibold">Mentor Session</div>
                    <div className="text-sm text-white/60">Tomorrow at 3:00 PM</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-12 border-y border-white/10" id="stats">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2" data-testid="stat-learners">
              <div className="text-3xl md:text-4xl font-bold text-gradient-brand">10K+</div>
              <div className="text-sm text-white/60">Active Learners</div>
            </div>
            <div className="space-y-2" data-testid="stat-mentors">
              <div className="text-3xl md:text-4xl font-bold text-gradient-brand">500+</div>
              <div className="text-sm text-white/60">Expert Mentors</div>
            </div>
            <div className="space-y-2" data-testid="stat-courses">
              <div className="text-3xl md:text-4xl font-bold text-gradient-brand">2K+</div>
              <div className="text-sm text-white/60">Courses</div>
            </div>
            <div className="space-y-2" data-testid="stat-certifications">
              <div className="text-3xl md:text-4xl font-bold text-gradient-brand">5K+</div>
              <div className="text-sm text-white/60">Certifications</div>
            </div>
          </div>
        </div>
      </section>

      <section id="learning-loop" className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">The EX Learning Loop</h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              A continuous journey of learning, connecting, discovering, and proving your expertise
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <LearningLoop activeNode={activeLoopNode} setActiveNode={setActiveLoopNode} />

            <div className="glass-card rounded-2xl p-8 space-y-6">
              <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${platformColors[activeLoopNode as keyof typeof platformColors].bg}`}>
                {activeLoopNode.toUpperCase()}
              </div>
              <h3 className="text-2xl font-bold">
                {activeNodeDetails[activeLoopNode as keyof typeof activeNodeDetails].title}
              </h3>
              <ul className="space-y-3">
                {activeNodeDetails[activeLoopNode as keyof typeof activeNodeDetails].features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-white/80">
                    <ChevronRight className={`w-5 h-5 ${platformColors[activeLoopNode as keyof typeof platformColors].text}`} />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className={`${platformColors[activeLoopNode as keyof typeof platformColors].bg} text-white border-0`}
                data-testid={`button-explore-${activeLoopNode}`}
              >
                Explore {activeLoopNode.toUpperCase()} <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="platforms" className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Four Integrated Platforms</h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              Each platform works seamlessly together to create a complete learning ecosystem
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PLATFORMS.map((platform) => {
              const Icon = platformIcons[platform.id as keyof typeof platformIcons];
              const colors = platformColors[platform.id as keyof typeof platformColors];
              return (
                <div 
                  key={platform.id}
                  className="glass-card rounded-2xl p-6 hover:scale-105 transition-transform duration-300 cursor-pointer group"
                  data-testid={`platform-card-${platform.id}`}
                >
                  <div className={`w-16 h-16 rounded-2xl ${colors.bg} flex items-center justify-center mb-4 group-hover:shadow-lg ${colors.glow} transition-shadow`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className={`text-xl font-bold mb-1 ${colors.text}`}>{platform.title}</h3>
                  <p className="text-sm font-medium text-white/80 mb-2">{platform.subtitle}</p>
                  <p className="text-xs text-white/50">{platform.description}</p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-white/40">
                    <div className={`w-2 h-2 rounded-full ${colors.bg}`} />
                    Part of Learning Loop
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Experiences</h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              Immersive, hands-on learning experiences designed for the real world
            </p>
          </div>

          <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide">
            {featuredExperiences.map((exp) => (
              <div 
                key={exp.id}
                className="flex-shrink-0 w-64 snap-start glass-card rounded-2xl overflow-hidden group hover:scale-105 transition-transform duration-300"
                data-testid={`experience-card-${exp.id}`}
              >
                <div className={`h-32 bg-gradient-to-br ${exp.color} flex items-center justify-center`}>
                  <exp.icon className="w-12 h-12 text-white opacity-80 group-hover:scale-110 transition-transform" />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-white">{exp.title}</h3>
                  <p className="text-sm text-white/60">{exp.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 relative" id="about">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="glass-card rounded-2xl p-8 hover:scale-[1.02] transition-transform" data-testid="card-mission">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-6">
                <Sparkles className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
              <p className="text-white/70 leading-relaxed">
                To provide learners with hands-on, real-world experience across diverse industries through 
                immersive business units and expert mentorship enabling them to develop the skills, mindset, 
                and confidence needed to thrive in their careers.
              </p>
            </div>

            <div className="glass-card rounded-2xl p-8 hover:scale-[1.02] transition-transform" data-testid="card-vision">
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center mb-6">
                <Award className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
              <p className="text-white/70 leading-relaxed">
                To become the world's most impactful experiential learning ecosystem that transforms how 
                individuals learn, grow, and contribute by uniting academia, industry, and community under 
                one platform where learning is driven by doing.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 relative">
        <div className="container mx-auto px-4 text-center">
          <div className="glass-card rounded-3xl p-12 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Start Your Journey?</h2>
            <p className="text-white/60 mb-8 max-w-lg mx-auto">
              Join thousands of learners transforming their careers through experiential learning
            </p>
            <Button 
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              className="bg-gradient-to-r from-blue-600 to-red-500 hover:from-blue-500 hover:to-red-400 text-white border-0 px-10 h-14 text-lg"
              data-testid="button-final-cta"
            >
              Get Started Now <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-12" data-testid="footer">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3" data-testid="footer-logo">
              <img src={logoImage} alt="EXP" className="w-10 h-10" />
              <span className="text-xl font-bold">EXP</span>
            </div>

            <nav className="flex flex-wrap justify-center gap-6 text-sm text-white/60" data-testid="footer-nav">
              <button onClick={() => scrollToSection("platforms")} className="hover:text-white transition-colors">Platforms</button>
              <button onClick={() => scrollToSection("learning-loop")} className="hover:text-white transition-colors">Learning Loop</button>
              <button onClick={() => scrollToSection("about")} className="hover:text-white transition-colors">About</button>
              <a href="/kxp/mentors" className="hover:text-white transition-colors">Mentors</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
            </nav>

            <div className="text-sm text-white/40" data-testid="footer-copyright">
              2025 EXP Education. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
