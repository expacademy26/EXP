import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { KXPLayout } from "@/components/kxp-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Library, FileText, FolderPlus, Bookmark, StickyNote, 
  Plus, Search, MoreHorizontal, Trash2, Edit2, Eye
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { KxpCollection, KxpSavedPaper, KxpNote, KxpPaper } from "@shared/schema";

interface SavedPaperWithDetails extends KxpSavedPaper {
  paper?: KxpPaper;
}

interface CollectionWithPapers extends KxpCollection {
  papers?: KxpPaper[];
}

export default function KXPLibrary() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("saved");
  const [newCollectionName, setNewCollectionName] = useState("");
  const [newCollectionDesc, setNewCollectionDesc] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const { data: savedPapers, isLoading: loadingSaved } = useQuery<SavedPaperWithDetails[]>({
    queryKey: ["/api/kxp/saved-papers"],
  });

  const { data: collections, isLoading: loadingCollections } = useQuery<CollectionWithPapers[]>({
    queryKey: ["/api/kxp/collections"],
  });

  const { data: notes, isLoading: loadingNotes } = useQuery<KxpNote[]>({
    queryKey: ["/api/kxp/notes"],
  });

  const createCollectionMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      const res = await apiRequest("POST", "/api/kxp/collections", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kxp/collections"] });
      setCreateDialogOpen(false);
      setNewCollectionName("");
      setNewCollectionDesc("");
      toast({ title: "Collection created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create collection", variant: "destructive" });
    },
  });

  const handleCreateCollection = () => {
    if (!newCollectionName.trim()) return;
    createCollectionMutation.mutate({
      name: newCollectionName,
      description: newCollectionDesc || undefined,
    });
  };

  return (
    <KXPLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Library className="w-6 h-6" />
              My Library
            </h1>
            <p className="text-muted-foreground">Organize your saved papers, collections, and notes</p>
          </div>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-new-collection">
                <FolderPlus className="w-4 h-4 mr-2" />
                New Collection
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Collection</DialogTitle>
                <DialogDescription>
                  Group related papers into a collection for easy access
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="collection-name">Name</Label>
                  <Input
                    id="collection-name"
                    placeholder="e.g., Machine Learning Papers"
                    value={newCollectionName}
                    onChange={(e) => setNewCollectionName(e.target.value)}
                    data-testid="input-collection-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="collection-desc">Description (optional)</Label>
                  <Textarea
                    id="collection-desc"
                    placeholder="What is this collection about?"
                    value={newCollectionDesc}
                    onChange={(e) => setNewCollectionDesc(e.target.value)}
                    data-testid="input-collection-description"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateCollection}
                  disabled={!newCollectionName.trim() || createCollectionMutation.isPending}
                  data-testid="button-create-collection-submit"
                >
                  Create Collection
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="saved" data-testid="tab-saved-papers">
              <Bookmark className="w-4 h-4 mr-2" />
              Saved Papers ({savedPapers?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="collections" data-testid="tab-collections">
              <FolderPlus className="w-4 h-4 mr-2" />
              Collections ({collections?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="notes" data-testid="tab-notes">
              <StickyNote className="w-4 h-4 mr-2" />
              Notes ({notes?.length || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="saved" className="mt-6">
            {loadingSaved ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : savedPapers && savedPapers.length > 0 ? (
              <div className="space-y-4">
                {savedPapers.map((saved) => (
                  <Card key={saved.id} className="hover-elevate">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <FileText className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium line-clamp-1">
                              {saved.paper?.title || "Untitled Paper"}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                              {saved.paper?.abstract || "No abstract available"}
                            </p>
                            <p className="text-xs text-muted-foreground mt-2">
                              Saved {saved.savedAt ? new Date(saved.savedAt).toLocaleDateString() : "recently"}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Bookmark className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No saved papers yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Browse papers and save them to your library for quick access
                  </p>
                  <Button asChild>
                    <a href="/kxp/explore">Explore Papers</a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="collections" className="mt-6">
            {loadingCollections ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-2/3 mb-2" />
                      <Skeleton className="h-4 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : collections && collections.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {collections.map((collection) => (
                  <Card key={collection.id} className="hover-elevate cursor-pointer">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <FolderPlus className="w-5 h-5 text-primary flex-shrink-0" />
                          <CardTitle className="text-lg line-clamp-1">{collection.name}</CardTitle>
                        </div>
                        <Button variant="ghost" size="icon" className="flex-shrink-0">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </div>
                      {collection.description && (
                        <CardDescription className="line-clamp-2">
                          {collection.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{collection.papersCount || 0} papers</span>
                        <Badge variant="outline">{collection.visibility}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <FolderPlus className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No collections yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create collections to organize your research papers by topic
                  </p>
                  <Button onClick={() => setCreateDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Collection
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="notes" className="mt-6">
            {loadingNotes ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-6 w-1/2 mb-2" />
                      <Skeleton className="h-16 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : notes && notes.length > 0 ? (
              <div className="space-y-4">
                {notes.map((note) => (
                  <Card key={note.id} className="hover-elevate">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <StickyNote className="w-5 h-5 text-primary" />
                          <CardTitle className="text-lg">{note.title || "Untitled Note"}</CardTitle>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="icon">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground line-clamp-3">{note.content}</p>
                      <p className="text-xs text-muted-foreground mt-4">
                        Last updated {note.updatedAt ? new Date(note.updatedAt).toLocaleDateString() : "recently"}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <StickyNote className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No notes yet</h3>
                  <p className="text-muted-foreground">
                    Add notes while reading papers to capture your insights
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </KXPLayout>
  );
}
