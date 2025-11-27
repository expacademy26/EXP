import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { TXPLayout } from "@/components/txp-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Bell, 
  Heart, 
  MessageCircle, 
  Repeat2, 
  UserPlus, 
  GraduationCap, 
  Users,
  AtSign,
  Trophy,
  CheckCircle2,
  MailCheck
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Notification } from "@shared/schema";

export default function TXPNotifications() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const { data: notifications, isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: !!user,
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return apiRequest("PUT", `/api/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PUT", "/api/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
      toast({
        title: "All notifications marked as read",
      });
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5 text-red-500" />;
      case "reply":
      case "comment":
        return <MessageCircle className="w-5 h-5 text-primary" />;
      case "repost":
        return <Repeat2 className="w-5 h-5 text-green-500" />;
      case "follow":
        return <UserPlus className="w-5 h-5 text-primary" />;
      case "mention":
        return <AtSign className="w-5 h-5 text-yellow-500" />;
      case "course":
      case "curriculum":
        return <GraduationCap className="w-5 h-5 text-primary" />;
      case "community":
        return <Users className="w-5 h-5 text-purple-500" />;
      case "achievement":
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case "verified":
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      default:
        return <Bell className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;
  const allNotifications = notifications || [];
  const unreadNotifications = allNotifications.filter(n => !n.isRead);

  if (authLoading) {
    return (
      <TXPLayout>
        <div className="p-4 space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </TXPLayout>
    );
  }

  if (!user) {
    return (
      <TXPLayout>
        <div className="flex flex-col items-center justify-center h-64 p-4">
          <Bell className="w-12 h-12 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Sign in to see notifications</h2>
          <p className="text-muted-foreground text-center">
            Get updates on likes, replies, mentions, and more
          </p>
        </div>
      </TXPLayout>
    );
  }

  const renderNotification = (notification: Notification) => (
    <div
      key={notification.id}
      onClick={() => {
        if (!notification.isRead) {
          markAsReadMutation.mutate(notification.id);
        }
        if (notification.link) {
          window.location.href = notification.link;
        }
      }}
      className={`flex items-start gap-3 p-4 border-b cursor-pointer transition-colors hover:bg-muted/30 ${
        !notification.isRead ? "bg-primary/5" : ""
      }`}
      data-testid={`notification-${notification.id}`}
    >
      <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-muted">
        {getNotificationIcon(notification.type)}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`font-medium text-sm ${!notification.isRead ? "text-foreground" : "text-muted-foreground"}`}>
            {notification.title}
          </span>
          {!notification.isRead && (
            <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
          )}
        </div>
        
        {notification.message && (
          <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
            {notification.message}
          </p>
        )}
        
        <span className="text-xs text-muted-foreground mt-1 block">
          {formatDistanceToNow(new Date(notification.createdAt!), { addSuffix: true })}
        </span>
      </div>
    </div>
  );

  return (
    <TXPLayout>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold">Notifications</h1>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="rounded-full">
                {unreadCount}
              </Badge>
            )}
          </div>
          
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
              className="text-primary"
              data-testid="button-mark-all-read"
            >
              <MailCheck className="w-4 h-4 mr-2" />
              Mark all read
            </Button>
          )}
        </div>
        
        {/* Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="w-full justify-start rounded-none h-auto p-0 bg-transparent border-b">
            <TabsTrigger 
              value="all" 
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
              data-testid="tab-all-notifications"
            >
              All
            </TabsTrigger>
            <TabsTrigger 
              value="unread" 
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
              data-testid="tab-unread-notifications"
            >
              Unread
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-2 rounded-full text-xs">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="all" className="m-0">
            {isLoading ? (
              <div className="space-y-0">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 border-b">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : allNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <Bell className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No notifications yet</h3>
                <p className="text-sm text-muted-foreground text-center">
                  When you get notifications, they'll show up here
                </p>
              </div>
            ) : (
              <div className="divide-y" data-testid="notifications-list">
                {allNotifications.map(renderNotification)}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="unread" className="m-0">
            {isLoading ? (
              <div className="space-y-0">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 border-b">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : unreadNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                <CheckCircle2 className="w-12 h-12 text-green-500 mb-4" />
                <h3 className="text-lg font-medium mb-2">You're all caught up!</h3>
                <p className="text-sm text-muted-foreground text-center">
                  No unread notifications
                </p>
              </div>
            ) : (
              <div className="divide-y" data-testid="unread-notifications-list">
                {unreadNotifications.map(renderNotification)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </TXPLayout>
  );
}
