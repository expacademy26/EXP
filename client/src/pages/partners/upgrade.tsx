import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowLeft, AlertTriangle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function UpgradePlan() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  interface SubscriptionPlan {
    id: string;
    name: string;
    tier: string;
    description: string;
    priceMonthly: number;
    priceYearly: number;
  }

  interface SubscriptionInfo {
    tier: string;
    subscription: any;
    plan: any;
  }

  const { data: plans, isLoading: plansLoading } = useQuery<SubscriptionPlan[]>({
    queryKey: ["/api/subscriptions/plans"],
  });

  const { data: currentSubscription, isLoading: subLoading } = useQuery<SubscriptionInfo>({
    queryKey: ["/api/subscriptions/my-subscription"],
  });

  const { data: config } = useQuery<{ allAccessMode: boolean }>({
    queryKey: ["/api/subscriptions/config"],
  });

  const subscribeMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await apiRequest("POST", "/api/subscriptions/subscribe", {
        planId,
        paymentMethod: "card",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions/my-subscription"] });
      toast({
        title: "Subscription Updated",
        description: "Your subscription has been upgraded successfully.",
      });
      navigate("/partners");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (plansLoading || subLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading plans...</p>
        </div>
      </div>
    );
  }

  const currentTier = currentSubscription?.tier || "free";

  const features: Record<string, string[]> = {
    free: [
      "Basic platform access",
      "1 course upload limit",
      "Up to 10 students",
    ],
    pro: [
      "10 course uploads",
      "Up to 100 students",
      "COE Hub access",
      "Job posting allowed",
      "Analytics dashboard",
    ],
    premium: [
      "Unlimited courses",
      "Unlimited students",
      "COE Hub access",
      "Job posting allowed",
      "Micro-degree programs",
      "Priority support",
    ],
    enterprise: [
      "Everything in Premium",
      "Custom branding",
      "Dedicated support",
      "API access",
      "Custom integrations",
    ],
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <Link href="/partners">
          <Button variant="ghost" data-testid="button-back">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>

        {config?.allAccessMode && (
          <div className="flex items-center gap-3 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-3" data-testid="banner-all-access-upgrade">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
            <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
              All Access Mode is active — all features are unlocked for testing. No subscription required.
            </p>
          </div>
        )}

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold" data-testid="text-upgrade-title">Upgrade Your Plan</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Unlock powerful features to grow your partnership with EXP Education Ecosystem
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans?.map((plan: any) => {
            const isCurrentPlan = plan.tier === currentTier;
            const tierFeatures = features[plan.tier] || [];

            return (
              <Card 
                key={plan.id} 
                className={isCurrentPlan ? "border-primary" : ""}
                data-testid={`card-plan-${plan.tier}`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    {isCurrentPlan && (
                      <Badge data-testid="badge-current-plan">Current</Badge>
                    )}
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <div className="text-3xl font-bold" data-testid={`text-price-${plan.tier}`}>
                      {plan.priceMonthly === 0 ? "Free" : `${plan.priceMonthly} AED`}
                    </div>
                    {plan.priceMonthly > 0 && (
                      <p className="text-sm text-muted-foreground">per month</p>
                    )}
                    {plan.priceYearly > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        or {plan.priceYearly} AED/year (save {Math.round((1 - plan.priceYearly / (plan.priceMonthly * 12)) * 100)}%)
                      </p>
                    )}
                  </div>

                  <ul className="space-y-2">
                    {tierFeatures.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className="w-full"
                    variant={isCurrentPlan ? "secondary" : "default"}
                    disabled={isCurrentPlan || subscribeMutation.isPending}
                    onClick={() => subscribeMutation.mutate(plan.id)}
                    data-testid={`button-select-${plan.tier}`}
                  >
                    {isCurrentPlan 
                      ? "Current Plan" 
                      : subscribeMutation.isPending 
                        ? "Processing..." 
                        : plan.priceMonthly === 0 
                          ? "Select" 
                          : "Upgrade"
                    }
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center text-sm text-muted-foreground">
          <p>All plans include access to the EXP Education Ecosystem platform.</p>
          <p>Need a custom solution? <Link href="/contact" className="text-primary hover:underline">Contact us</Link></p>
        </div>
      </div>
    </div>
  );
}
