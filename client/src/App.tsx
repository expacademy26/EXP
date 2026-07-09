// Main application with routing and authentication
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth";
import Landing from "@/pages/landing";
import CompleteProfile from "@/pages/complete-profile";
import Dashboard from "@/pages/dashboard";
import LXPDashboard from "@/pages/lxp/dashboard";
import LXPCourses from "@/pages/lxp/courses";
import CreateCourse from "@/pages/lxp/create-course";
import EditCourse from "@/pages/lxp/edit-course";
import CourseDetail from "@/pages/lxp/course-detail";
import MyCourses from "@/pages/lxp/my-courses";
import RoadmapBuilder from "@/pages/lxp/roadmap-builder";
import Mentorship from "@/pages/lxp/mentorship";
import COEHub from "@/pages/lxp/coe-hub";
import COEDetail from "@/pages/lxp/coe-detail";
import CoxChatPage from "@/pages/lxp/cox-chat";
import LXPShorts from "@/pages/lxp/shorts";
import TXPDashboard from "@/pages/txp/dashboard";
import TXPFeed from "@/pages/txp/feed";
import TXPCommunities from "@/pages/txp/communities";
import TXPNotifications from "@/pages/txp/notifications";
import TXPExplore from "@/pages/txp/explore";
import TXPSearch from "@/pages/txp/search";
import TXPThreads from "@/pages/txp/threads";
import TXPThreadDetail from "@/pages/txp/thread-detail";
import TXPCircles from "@/pages/txp/circles";
import TXPCircleDetail from "@/pages/txp/circle-detail";
import KXPDashboard from "@/pages/kxp/dashboard";
import KXPExplore from "@/pages/kxp/explore";
import KXPLibrary from "@/pages/kxp/library";
import KXPCopilot from "@/pages/kxp/copilot";
import KXPMentors from "@/pages/kxp/mentors";
import KXPWebinars from "@/pages/kxp/webinars";
import KXPProjects from "@/pages/kxp/projects";
import KXPQuestions from "@/pages/kxp/questions";
import AskQuestion from "@/pages/kxp/ask";
import EXPDashboard from "@/pages/exp/dashboard";
import EXPPortfolio from "@/pages/exp/portfolio";
import TalentDiscovery from "@/pages/exp/talent-discovery";
import EXPJobs from "@/pages/exp/jobs";
import JobDetail from "@/pages/exp/job-detail";
import SavedJobs from "@/pages/exp/saved-jobs";
import MyApplications from "@/pages/exp/my-applications";
import Certificates from "@/pages/exp/certificates";
import AdminDashboard from "@/pages/admin/dashboard";
import Settings from "@/pages/settings";
import PartnerDashboard from "@/pages/partners/dashboard";
import PartnerOnboarding from "@/pages/partners/onboarding";
import PartnerUpgrade from "@/pages/partners/upgrade";
import Pricing from "@/pages/pricing";

function Router() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [location] = useLocation();

  // Public routes rendered immediately (no auth needed)
  if (location === "/pricing") {
    return (
      <Switch>
        <Route path="/pricing" component={Pricing} />
      </Switch>
    );
  }

  // Show loading state for auth-dependent routes
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - show landing and public pages
  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/auth" component={AuthPage} />
        <Route path="/login" component={AuthPage} />
        <Route path="/pricing" component={Pricing} />
        <Route component={Landing} />
      </Switch>
    );
  }

  // Authenticated but profile not completed
  if (user && !user.profileCompleted) {
    return (
      <Switch>
        <Route path="/" component={CompleteProfile} />
        <Route component={CompleteProfile} />
      </Switch>
    );
  }

  // Authenticated with profile completed - show all pages
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      
      {/* LXP Routes */}
      <Route path="/lxp" component={LXPDashboard} />
      <Route path="/lxp/courses" component={LXPCourses} />
      <Route path="/lxp/create-course" component={CreateCourse} />
      <Route path="/lxp/edit-course/:id" component={EditCourse} />
      <Route path="/lxp/course/:id" component={CourseDetail} />
      <Route path="/lxp/my-courses" component={MyCourses} />
      <Route path="/lxp/roadmap" component={RoadmapBuilder} />
      <Route path="/lxp/mentorship" component={Mentorship} />
      <Route path="/lxp/coe" component={COEHub} />
      <Route path="/lxp/cox/cybertech/chat" component={CoxChatPage} />
      <Route path="/lxp/coe/:id" component={COEDetail} />
      <Route path="/lxp/shorts" component={LXPShorts} />
      
      {/* TXP Routes */}
      <Route path="/txp" component={TXPDashboard} />
      <Route path="/txp/feed" component={TXPFeed} />
      <Route path="/txp/communities" component={TXPCommunities} />
      <Route path="/txp/notifications" component={TXPNotifications} />
      <Route path="/txp/explore" component={TXPExplore} />
      <Route path="/txp/search" component={TXPSearch} />
      <Route path="/txp/threads/:id" component={TXPThreadDetail} />
      <Route path="/txp/threads" component={TXPThreads} />
      <Route path="/txp/circles/:id" component={TXPCircleDetail} />
      <Route path="/txp/circles" component={TXPCircles} />
      
      {/* KXP Routes */}
      <Route path="/kxp" component={KXPDashboard} />
      <Route path="/kxp/explore" component={KXPExplore} />
      <Route path="/kxp/library" component={KXPLibrary} />
      <Route path="/kxp/copilot" component={KXPCopilot} />
      <Route path="/kxp/mentors" component={KXPMentors} />
      <Route path="/kxp/webinars" component={KXPWebinars} />
      <Route path="/kxp/projects" component={KXPProjects} />
      <Route path="/kxp/questions" component={KXPQuestions} />
      <Route path="/kxp/ask" component={AskQuestion} />
      
      {/* EXP Routes */}
      <Route path="/exp" component={EXPDashboard} />
      <Route path="/exp/portfolio" component={EXPPortfolio} />
      <Route path="/exp/portfolio/:userId" component={EXPPortfolio} />
      <Route path="/exp/employer/talent" component={TalentDiscovery} />
      <Route path="/exp/jobs" component={EXPJobs} />
      <Route path="/exp/jobs/saved" component={SavedJobs} />
      <Route path="/exp/jobs/applications" component={MyApplications} />
      <Route path="/exp/jobs/:id" component={JobDetail} />
      <Route path="/exp/certificates" component={Certificates} />
      
      {/* Settings Route */}
      <Route path="/settings" component={Settings} />
      
      {/* Pricing Route */}
      <Route path="/pricing" component={Pricing} />
      
      {/* Partner Routes */}
      <Route path="/partners" component={PartnerDashboard} />
      <Route path="/partners/onboarding" component={PartnerOnboarding} />
      <Route path="/partners/upgrade" component={PartnerUpgrade} />
      
      {/* Admin Routes */}
      {user?.role === "exp_admin" && (
        <Route path="/admin" component={AdminDashboard} />
      )}
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
