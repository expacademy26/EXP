import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, Link } from "wouter";
import React from "react";
import {
  Check,
  X,
  GraduationCap,
  Zap,
  Hammer,
  Building2,
  Globe,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import logoImage from "@assets/Render-01_1769020608557.png";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const TIERS = [
  {
    id: "explorer",
    name: "Explorer",
    tagline: "For individual learners getting started",
    icon: GraduationCap,
    iconColor: "text-blue-400",
    iconBg: "bg-blue-500/20",
    priceMonthly: 0,
    priceAnnual: 0,
    badge: null,
    highlight: false,
    cta: "Get Started Free",
    ctaVariant: "outline" as const,
    features: [
      "Access to LXP learning paths",
      "Basic TXP social feed",
      "Community Q&A (KXP)",
      "EXP Portfolio (3 items)",
      "Silver tier courses",
      "AI content suggestions",
      "5 course enrollments/month",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "For serious learners leveling up",
    icon: Zap,
    iconColor: "text-purple-400",
    iconBg: "bg-purple-500/20",
    priceMonthly: 49,
    priceAnnual: 39,
    badge: null,
    highlight: false,
    cta: "Start Free Trial",
    ctaVariant: "outline" as const,
    features: [
      "Everything in Explorer",
      "Gold & Platinum LXP courses",
      "AI Tutor & Roadmap Builder",
      "TXP Study Circles",
      "KXP Research Copilot",
      "Unlimited EXP Portfolio",
      "Blockchain-verified certificates",
      "Mentor session credits (2/mo)",
      "Priority support",
    ],
  },
  {
    id: "builder",
    name: "Builder",
    tagline: "For creators, educators & freelancers",
    icon: Hammer,
    iconColor: "text-amber-400",
    iconBg: "bg-amber-500/20",
    priceMonthly: 99,
    priceAnnual: 79,
    badge: "Most Popular",
    highlight: true,
    cta: "Start Free Trial",
    ctaVariant: "default" as const,
    features: [
      "Everything in Pro",
      "Publish courses on LXP",
      "COE Hub access & creation",
      "KXP Webinar hosting",
      "EXP Talent profile visibility",
      "Job posting (up to 5/mo)",
      "Analytics dashboard",
      "Mentor session credits (5/mo)",
      "API access (beta)",
    ],
  },
  {
    id: "campus",
    name: "Campus",
    tagline: "For universities & educational institutions",
    icon: Building2,
    iconColor: "text-green-400",
    iconBg: "bg-green-500/20",
    priceMonthly: null,
    priceAnnual: null,
    badge: null,
    highlight: false,
    cta: "Contact Sales",
    ctaVariant: "outline" as const,
    features: [
      "Everything in Builder",
      "Up to 10,000 student seats",
      "Campus-branded environment",
      "LMS / SIS integration",
      "Dedicated success manager",
      "Custom learning pathways",
      "Institutional analytics",
      "Bulk certificate issuance",
      "SLA & compliance support",
    ],
  },
  {
    id: "talent-cloud",
    name: "Talent Cloud",
    tagline: "For enterprise recruiters & talent teams",
    icon: Globe,
    iconColor: "text-red-400",
    iconBg: "bg-red-500/20",
    priceMonthly: null,
    priceAnnual: null,
    badge: null,
    highlight: false,
    cta: "Contact Sales",
    ctaVariant: "outline" as const,
    features: [
      "Full EXP Talent Intelligence",
      "AI-powered candidate matching",
      "Unlimited job postings",
      "Talent pool analytics",
      "ATS / HRIS integration",
      "Campus partnership pipeline",
      "Custom branding & portals",
      "Dedicated account team",
      "Custom SLAs",
    ],
  },
];

type FeatureValue = boolean | string;

interface ComparisonCategory {
  label: string;
  features: Array<{
    name: string;
    values: Record<string, FeatureValue>;
  }>;
}

const COMPARISON: ComparisonCategory[] = [
  {
    label: "LXP — Learning",
    features: [
      { name: "Course enrollment", values: { explorer: "5/mo", pro: "Unlimited", builder: "Unlimited", campus: "Unlimited", "talent-cloud": "Unlimited" } },
      { name: "Course tiers (Silver/Gold/Platinum)", values: { explorer: "Silver only", pro: true, builder: true, campus: true, "talent-cloud": true } },
      { name: "AI Tutor & Roadmap Builder", values: { explorer: false, pro: true, builder: true, campus: true, "talent-cloud": false } },
      { name: "Course publishing", values: { explorer: false, pro: false, builder: true, campus: true, "talent-cloud": false } },
    ],
  },
  {
    label: "TXP — Social",
    features: [
      { name: "Social feed access", values: { explorer: true, pro: true, builder: true, campus: true, "talent-cloud": false } },
      { name: "Study Circles", values: { explorer: false, pro: true, builder: true, campus: true, "talent-cloud": false } },
      { name: "Community moderation tools", values: { explorer: false, pro: false, builder: true, campus: true, "talent-cloud": false } },
    ],
  },
  {
    label: "KXP — Research",
    features: [
      { name: "Community Q&A", values: { explorer: true, pro: true, builder: true, campus: true, "talent-cloud": false } },
      { name: "Research Copilot (AI)", values: { explorer: false, pro: true, builder: true, campus: true, "talent-cloud": false } },
      { name: "Webinar hosting", values: { explorer: false, pro: false, builder: true, campus: true, "talent-cloud": false } },
      { name: "Mentor session credits", values: { explorer: false, pro: "2/mo", builder: "5/mo", campus: "Custom", "talent-cloud": false } },
    ],
  },
  {
    label: "EXP Portfolio",
    features: [
      { name: "Portfolio items", values: { explorer: "3 items", pro: "Unlimited", builder: "Unlimited", campus: "Unlimited", "talent-cloud": "View only" } },
      { name: "Blockchain certificates", values: { explorer: false, pro: true, builder: true, campus: true, "talent-cloud": false } },
      { name: "Talent profile visibility", values: { explorer: false, pro: false, builder: true, campus: true, "talent-cloud": true } },
    ],
  },
  {
    label: "AI Features",
    features: [
      { name: "AI content suggestions", values: { explorer: true, pro: true, builder: true, campus: true, "talent-cloud": true } },
      { name: "AI Tutor", values: { explorer: false, pro: true, builder: true, campus: true, "talent-cloud": false } },
      { name: "AI candidate matching", values: { explorer: false, pro: false, builder: false, campus: false, "talent-cloud": true } },
    ],
  },
  {
    label: "Admin & Analytics",
    features: [
      { name: "Analytics dashboard", values: { explorer: false, pro: false, builder: true, campus: true, "talent-cloud": true } },
      { name: "Job postings", values: { explorer: false, pro: false, builder: "5/mo", campus: "Custom", "talent-cloud": "Unlimited" } },
      { name: "Custom branding", values: { explorer: false, pro: false, builder: false, campus: true, "talent-cloud": true } },
      { name: "API access", values: { explorer: false, pro: false, builder: "Beta", campus: true, "talent-cloud": true } },
    ],
  },
];

function ContactSalesModal({ open, onClose, tierName }: { open: boolean; onClose: () => void; tierName: string }) {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", institution: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast({ title: "Message sent!", description: "Our team will be in touch within 1-2 business days." });
  };

  const handleClose = () => {
    setSubmitted(false);
    setForm({ name: "", email: "", institution: "", message: "" });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md" data-testid="modal-contact-sales">
        <DialogHeader>
          <DialogTitle>Contact Sales — {tierName}</DialogTitle>
          <DialogDescription>
            Tell us about your organization and we'll get back to you within 1–2 business days.
          </DialogDescription>
        </DialogHeader>
        {submitted ? (
          <div className="py-8 text-center space-y-3" data-testid="contact-sales-success">
            <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 text-green-400" />
            </div>
            <p className="font-semibold">Thanks, we'll be in touch!</p>
            <p className="text-sm text-muted-foreground">Our sales team will reach out to {form.email} shortly.</p>
            <Button onClick={handleClose} className="mt-2" data-testid="button-close-success">Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cs-name">Full Name</Label>
              <Input
                id="cs-name"
                required
                placeholder="Jane Smith"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                data-testid="input-contact-name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cs-email">Work Email</Label>
              <Input
                id="cs-email"
                type="email"
                required
                placeholder="jane@university.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                data-testid="input-contact-email"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cs-institution">Institution / Company</Label>
              <Input
                id="cs-institution"
                required
                placeholder="State University"
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                data-testid="input-contact-institution"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cs-message">Message</Label>
              <Textarea
                id="cs-message"
                rows={3}
                placeholder="Tell us about your team size, goals, or any questions..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                data-testid="input-contact-message"
              />
            </div>
            <Button type="submit" className="w-full" data-testid="button-submit-contact">
              Send Message <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function FeatureCell({ value }: { value: FeatureValue }) {
  if (value === true) return <Check className="w-4 h-4 text-green-500 dark:text-green-400 mx-auto" />;
  if (value === false) return <X className="w-4 h-4 text-muted-foreground/30 mx-auto" />;
  return <span className="text-xs text-muted-foreground text-center block">{value}</span>;
}

export default function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [contactSalesTier, setContactSalesTier] = useState<string | null>(null);
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();

  const handleCTA = (tier: typeof TIERS[0]) => {
    if (tier.cta === "Contact Sales") {
      setContactSalesTier(tier.name);
      return;
    }
    if (tier.id === "explorer") {
      window.location.href = "/api/login";
      return;
    }
    // Pro / Builder — wait for auth state to settle before deciding
    if (authLoading) return;
    if (isAuthenticated) {
      navigate("/partners/upgrade");
    } else {
      window.location.href = "/api/login";
    }
  };

  const getPrice = (tier: typeof TIERS[0]) => {
    if (tier.priceMonthly === null) return null;
    if (tier.priceMonthly === 0) return 0;
    return isAnnual ? tier.priceAnnual! : tier.priceMonthly;
  };

  return (
    <div className="min-h-screen bg-background dark:bg-[#0a0a12] text-foreground dark:text-white overflow-x-hidden">
      {/* Background orbs */}
      <div className="gradient-orb w-[500px] h-[500px] bg-blue-600 -top-40 -left-40 fixed" />
      <div className="gradient-orb w-[400px] h-[400px] bg-red-600 top-1/2 -right-40 fixed" />
      <div className="gradient-orb w-[350px] h-[350px] bg-purple-600 bottom-0 left-1/3 fixed" />

      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark py-3">
        <div className="container mx-auto px-4 flex items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-3" data-testid="nav-logo">
            <img src={logoImage} alt="EXP" className="w-10 h-10" />
            <span className="text-xl font-bold">EXP</span>
          </a>
          <div className="flex items-center gap-3">
            <a href="/" className="text-sm font-medium text-white/70 hover:text-white transition-colors" data-testid="nav-back-home">
              Home
            </a>
            <ThemeToggle />
            <Button
              onClick={() => window.location.href = "/api/login"}
              className="bg-gradient-to-r from-blue-600 to-blue-500 text-white border-0 px-5"
              data-testid="button-nav-get-started"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-16 text-center px-4">
        <div className="inline-flex items-center gap-2 glass-card px-4 py-2 rounded-full text-sm mb-6">
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span className="text-white/80">Transparent, Flexible Pricing</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Choose your <span className="text-gradient-brand">plan</span>
        </h1>
        <p className="text-white/60 max-w-xl mx-auto text-lg">
          From solo learners to global institutions — a tier built for every stage of your journey.
        </p>

        {/* Billing toggle */}
        <div className="flex items-center justify-center gap-4 mt-8" data-testid="billing-toggle">
          <span className={`text-sm font-medium transition-colors ${!isAnnual ? "text-white" : "text-white/50"}`}>Monthly</span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${isAnnual ? "bg-blue-600" : "bg-white/20"}`}
            data-testid="toggle-billing"
            aria-label="Toggle annual billing"
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-300 ${isAnnual ? "translate-x-6" : "translate-x-0"}`}
            />
          </button>
          <span className={`text-sm font-medium transition-colors ${isAnnual ? "text-white" : "text-white/50"}`}>
            Annual
          </span>
          {isAnnual && (
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30" data-testid="badge-annual-discount">
              Save 20%
            </Badge>
          )}
        </div>
      </section>

      {/* Tier cards */}
      <section className="relative px-4 pb-16" data-testid="section-pricing-cards">
        <div className="container mx-auto">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {TIERS.map((tier) => {
              const Icon = tier.icon;
              const price = getPrice(tier);
              return (
                <div
                  key={tier.id}
                  className={`dark:glass-card bg-card border rounded-2xl p-6 flex flex-col relative transition-transform duration-300 hover:scale-[1.02] ${
                    tier.highlight ? "border-blue-500/40 shadow-lg shadow-blue-500/10 dark:border-blue-500/40" : "border-border"
                  }`}
                  data-testid={`card-tier-${tier.id}`}
                >
                  {tier.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-blue-600 text-white border-0 px-3 whitespace-nowrap" data-testid={`badge-popular-${tier.id}`}>
                        {tier.badge}
                      </Badge>
                    </div>
                  )}

                  {/* Icon + name */}
                  <div className={`w-12 h-12 rounded-xl ${tier.iconBg} flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 ${tier.iconColor}`} />
                  </div>
                  <h3 className="text-lg font-bold mb-1" data-testid={`text-tier-name-${tier.id}`}>{tier.name}</h3>
                  <p className="text-xs text-muted-foreground mb-4 leading-relaxed">{tier.tagline}</p>

                  {/* Price */}
                  <div className="mb-5" data-testid={`text-price-${tier.id}`}>
                    {price === null ? (
                      <div className="text-2xl font-bold">Custom</div>
                    ) : price === 0 ? (
                      <div className="text-2xl font-bold">Free</div>
                    ) : (
                      <>
                        <div className="text-2xl font-bold">
                          <span className="text-sm font-medium text-muted-foreground align-top mt-1.5 inline-block">AED </span>
                          {price}
                          <span className="text-sm font-medium text-muted-foreground">/mo</span>
                        </div>
                        {isAnnual && (
                          <p className="text-xs text-muted-foreground mt-0.5">billed annually</p>
                        )}
                      </>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-2 flex-1 mb-6">
                    {tier.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground dark:text-white/70">
                        <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${tier.iconColor}`} />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <Button
                    variant={tier.ctaVariant}
                    className={`w-full ${tier.ctaVariant === "outline" ? "border-white/20 text-white hover:bg-white/10" : "bg-gradient-to-r from-blue-600 to-blue-500 text-white border-0"}`}
                    onClick={() => handleCTA(tier)}
                    data-testid={`button-cta-${tier.id}`}
                  >
                    {tier.cta} <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature comparison table */}
      <section className="relative px-4 pb-24" data-testid="section-comparison-table">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Full Feature Comparison</h2>
            <p className="text-muted-foreground text-sm">See exactly what's included in every plan.</p>
          </div>

          <div className="dark:glass-card bg-card border border-border rounded-2xl overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-5 font-medium text-muted-foreground w-48">Feature</th>
                  {TIERS.map((tier) => (
                    <th key={tier.id} className="py-4 px-3 text-center font-semibold" data-testid={`th-tier-${tier.id}`}>
                      <span className={tier.highlight ? "text-blue-500 dark:text-blue-400" : ""}>{tier.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((category) => (
                  <React.Fragment key={category.label}>
                    <tr className="border-t border-border bg-muted/30">
                      <td colSpan={6} className="py-2 px-5 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        {category.label}
                      </td>
                    </tr>
                    {category.features.map((feat) => (
                      <tr
                        key={feat.name}
                        className="border-t border-border hover:bg-muted/20 transition-colors"
                        data-testid={`row-feature-${feat.name.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <td className="py-3 px-5 text-muted-foreground">{feat.name}</td>
                        {TIERS.map((tier) => (
                          <td key={tier.id} className="py-3 px-3 text-center">
                            <FeatureCell value={feat.values[tier.id]} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="dark:glass-card bg-card border border-border rounded-3xl p-10 max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">Not sure which plan fits?</h2>
            <p className="text-muted-foreground mb-6">
              Start for free — upgrade or contact us anytime. No credit card required.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                size="lg"
                onClick={() => window.location.href = "/api/login"}
                className="bg-gradient-to-r from-blue-600 to-red-500 text-white border-0 px-8"
                data-testid="button-bottom-cta-free"
              >
                Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 px-8"
                onClick={() => setContactSalesTier("Campus")}
                data-testid="button-bottom-cta-sales"
              >
                Talk to Sales
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4" data-testid="footer-pricing">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/40">
          <a href="/" className="flex items-center gap-2" data-testid="footer-logo">
            <img src={logoImage} alt="EXP" className="w-8 h-8" />
            <span className="font-bold text-white/60">EXP</span>
          </a>
          <span>2025 EXP Education. All rights reserved.</span>
        </div>
      </footer>

      {/* Contact Sales Modal */}
      <ContactSalesModal
        open={contactSalesTier !== null}
        onClose={() => setContactSalesTier(null)}
        tierName={contactSalesTier ?? ""}
      />
    </div>
  );
}
