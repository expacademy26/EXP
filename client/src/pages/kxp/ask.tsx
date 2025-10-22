// KXP Ask Question page
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Link, useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const questionSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters").max(500),
  content: z.string().min(20, "Content must be at least 20 characters"),
  tags: z.string().optional(),
  stream: z.string().optional(),
});

type QuestionFormData = z.infer<typeof questionSchema>;

export default function AskQuestion() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      title: "",
      content: "",
      tags: "",
      stream: "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: QuestionFormData) => {
      const tags = data.tags ? data.tags.split(",").map(t => t.trim()).filter(t => t) : [];
      await apiRequest("POST", "/api/questions", {
        title: data.title,
        content: data.content,
        tags,
        stream: data.stream || undefined,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      toast({
        title: "Question posted!",
        description: "Your question has been published to the community",
      });
      setLocation("/kxp/questions");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/kxp/questions">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Ask a Question</h1>
              <p className="text-sm text-muted-foreground">Get help from the community</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Write Your Question</CardTitle>
            <CardDescription>
              Be specific and provide enough detail to help others understand your question
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))} className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Question Title</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="e.g., How do I implement authentication in React?"
                          data-testid="input-question-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Question Details</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Provide details about your question. What have you tried? What specific help do you need?"
                          className="min-h-48"
                          data-testid="input-question-content"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="stream"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stream (Optional)</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="e.g., IT, Finance, Marketing"
                          data-testid="input-question-stream"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tags (Optional)</FormLabel>
                      <FormControl>
                        <Input 
                          {...field} 
                          placeholder="Comma-separated tags: react, javascript, authentication"
                          data-testid="input-question-tags"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-4">
                  <Link href="/kxp/questions">
                    <Button type="button" variant="outline" data-testid="button-cancel">
                      Cancel
                    </Button>
                  </Link>
                  <Button
                    type="submit"
                    disabled={mutation.isPending}
                    className="flex-1"
                    data-testid="button-submit-question"
                  >
                    {mutation.isPending ? "Posting..." : "Post Question"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
