// TXP 2.0 - Post Media Upload Component
import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Image as ImageIcon, 
  Film, 
  X, 
  Loader2,
  Plus
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export interface MediaItem {
  id: string;
  type: "image" | "video" | "gif";
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
  duration?: number;
  file?: File;
  uploadProgress?: number;
  isUploading?: boolean;
}

interface TXPMediaUploadProps {
  media: MediaItem[];
  onMediaChange: (media: MediaItem[]) => void;
  maxFiles?: number;
  maxImageSize?: number;
  maxVideoSize?: number;
  disabled?: boolean;
}

export function TXPMediaUpload({
  media,
  onMediaChange,
  maxFiles = 4,
  maxImageSize = 10 * 1024 * 1024, // 10MB
  maxVideoSize = 50 * 1024 * 1024, // 50MB
  disabled = false,
}: TXPMediaUploadProps) {
  const { toast } = useToast();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const getMediaType = (file: File): "image" | "video" | "gif" => {
    if (file.type === "image/gif") return "gif";
    if (file.type.startsWith("video/")) return "video";
    return "image";
  };

  const validateFile = (file: File): string | null => {
    const type = getMediaType(file);
    const maxSize = type === "video" ? maxVideoSize : maxImageSize;
    
    if (file.size > maxSize) {
      return `File too large. ${type === "video" ? "Videos" : "Images"} must be under ${Math.round(maxSize / 1024 / 1024)}MB`;
    }
    
    if (type === "image" && !file.type.startsWith("image/")) {
      return "Invalid file type. Please select an image file.";
    }
    
    if (type === "video" && !file.type.startsWith("video/")) {
      return "Invalid file type. Please select a video file.";
    }
    
    return null;
  };

  const uploadFile = async (file: File): Promise<string> => {
    // Get upload URL
    const uploadRes = await apiRequest("POST", "/api/objects/upload", {});
    const { uploadURL } = await uploadRes.json() as { uploadURL: string };
    
    // Upload file directly to storage
    await fetch(uploadURL, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": file.type,
      },
    });
    
    // Extract the object path from the upload URL
    const url = new URL(uploadURL);
    const objectPath = url.pathname;
    
    // Set ACL to public for media
    const aclRes = await apiRequest("PUT", "/api/objects/set-acl", {
      objectUrl: `https://storage.googleapis.com${objectPath}`,
      visibility: "public",
    });
    const { objectPath: normalizedPath } = await aclRes.json() as { objectPath: string };
    
    return normalizedPath;
  };

  const getImageDimensions = (file: File): Promise<{ width: number; height: number }> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => {
        resolve({ width: 0, height: 0 });
      };
      img.src = URL.createObjectURL(file);
    });
  };

  const getVideoDimensions = (file: File): Promise<{ width: number; height: number; duration: number }> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.onloadedmetadata = () => {
        resolve({
          width: video.videoWidth,
          height: video.videoHeight,
          duration: Math.round(video.duration),
        });
      };
      video.onerror = () => {
        resolve({ width: 0, height: 0, duration: 0 });
      };
      video.src = URL.createObjectURL(file);
    });
  };

  const handleFileSelect = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const remainingSlots = maxFiles - media.length;
    if (remainingSlots <= 0) {
      toast({
        title: "Maximum files reached",
        description: `You can only attach up to ${maxFiles} files`,
        variant: "destructive",
      });
      return;
    }
    
    const filesToProcess = Array.from(files).slice(0, remainingSlots);
    
    // Validate all files first
    for (const file of filesToProcess) {
      const error = validateFile(file);
      if (error) {
        toast({
          title: "Invalid file",
          description: error,
          variant: "destructive",
        });
        return;
      }
    }
    
    setIsUploading(true);
    
    try {
      const newMedia: MediaItem[] = [];
      
      for (const file of filesToProcess) {
        const type = getMediaType(file);
        const id = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        
        // Get dimensions
        let dimensions: { width: number; height: number; duration?: number };
        if (type === "video") {
          dimensions = await getVideoDimensions(file);
        } else {
          dimensions = await getImageDimensions(file);
        }
        
        // Create temporary preview URL
        const previewUrl = URL.createObjectURL(file);
        
        // Add to preview immediately
        const tempMedia: MediaItem = {
          id,
          type,
          url: previewUrl,
          width: dimensions.width,
          height: dimensions.height,
          duration: (dimensions as any).duration,
          file,
          isUploading: true,
          uploadProgress: 0,
        };
        
        newMedia.push(tempMedia);
      }
      
      // Update with all temp media
      const updatedMedia = [...media, ...newMedia];
      onMediaChange(updatedMedia);
      
      // Upload files one by one
      for (const tempItem of newMedia) {
        try {
          const uploadedUrl = await uploadFile(tempItem.file!);
          
          // Find and update the item in the current media state
          const currentMedia = [...media, ...newMedia];
          const updatedItems = currentMedia.map((m) => 
            m.id === tempItem.id 
              ? {
                  id: tempItem.id,
                  type: tempItem.type,
                  url: uploadedUrl,
                  width: tempItem.width,
                  height: tempItem.height,
                  duration: tempItem.duration,
                  isUploading: false,
                } as MediaItem
              : m
          );
          onMediaChange(updatedItems);
        } catch (uploadError) {
          console.error("Upload error:", uploadError);
          toast({
            title: "Upload failed",
            description: "Failed to upload file. Please try again.",
            variant: "destructive",
          });
          // Remove failed upload
          const currentMedia = [...media, ...newMedia];
          onMediaChange(currentMedia.filter((m) => m.id !== tempItem.id));
        }
      }
    } finally {
      setIsUploading(false);
    }
  }, [media, maxFiles, toast, onMediaChange]);

  const removeMedia = (id: string) => {
    onMediaChange(media.filter((m) => m.id !== id));
  };

  const canAddMore = media.length < maxFiles && !disabled && !isUploading;

  return (
    <div className="space-y-3">
      {/* Upload buttons */}
      <div className="flex items-center gap-1">
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*,image/gif"
          multiple
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
          disabled={!canAddMore}
          data-testid="input-image-upload"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
          disabled={!canAddMore}
          data-testid="input-video-upload"
        />
        
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => imageInputRef.current?.click()}
          disabled={!canAddMore}
          className="text-primary hover:bg-primary/10 rounded-full"
          data-testid="button-add-image"
        >
          <ImageIcon className="w-5 h-5" />
        </Button>
        
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => videoInputRef.current?.click()}
          disabled={!canAddMore}
          className="text-primary hover:bg-primary/10 rounded-full"
          data-testid="button-add-video"
        >
          <Film className="w-5 h-5" />
        </Button>
        
        {isUploading && (
          <span className="text-sm text-muted-foreground flex items-center gap-1">
            <Loader2 className="w-4 h-4 animate-spin" />
            Uploading...
          </span>
        )}
      </div>
      
      {/* Media preview grid */}
      {media.length > 0 && (
        <div className={`grid gap-2 ${
          media.length === 1 ? "grid-cols-1" : 
          media.length === 2 ? "grid-cols-2" : 
          media.length === 3 ? "grid-cols-2" : 
          "grid-cols-2"
        }`}>
          {media.map((item, index) => (
            <div 
              key={item.id}
              className={`relative rounded-xl overflow-hidden bg-muted ${
                media.length === 3 && index === 0 ? "row-span-2" : ""
              }`}
              data-testid={`media-preview-${index}`}
            >
              {item.type === "video" ? (
                <video
                  src={item.url}
                  className="w-full h-full object-cover max-h-64"
                  controls={!item.isUploading}
                  muted
                />
              ) : (
                <img
                  src={item.url}
                  alt=""
                  className="w-full h-full object-cover max-h-64"
                />
              )}
              
              {/* Uploading overlay */}
              {item.isUploading && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <div className="text-white text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <span className="text-sm">Uploading...</span>
                  </div>
                </div>
              )}
              
              {/* Remove button */}
              {!item.isUploading && (
                <button
                  type="button"
                  onClick={() => removeMedia(item.id)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black transition-colors"
                  data-testid={`button-remove-media-${index}`}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              
              {/* Video duration badge */}
              {item.type === "video" && item.duration && !item.isUploading && (
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-white text-xs">
                  {Math.floor(item.duration / 60)}:{String(item.duration % 60).padStart(2, "0")}
                </div>
              )}
              
              {/* GIF badge */}
              {item.type === "gif" && !item.isUploading && (
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white text-xs font-bold">
                  GIF
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
