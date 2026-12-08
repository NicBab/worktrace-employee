import React, { useState, useRef, useEffect } from "react";
import {
  Camera, X, Loader2, Image as ImageIcon, CheckCircle2, AlertCircle, Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useConnectivity } from "@/lib/offline/useConnectivity";
import { addPhoto, getPhotosByWorkOrder } from "@/lib/offline/fieldDB";
import { enqueueOperation, generateLocalId } from "@/lib/offline/syncQueue";
import { processSyncQueue } from "@/lib/offline/syncEngine";
import { toast } from "@/components/ui/use-toast";

const PHOTO_CATEGORIES = [
  { key: "before_photo", label: "Before" },
  { key: "progress_photo", label: "Progress" },
  { key: "completion_photo", label: "Completion" },
  { key: "damage_photo", label: "Damage" },
  { key: "safety_photo", label: "Safety" },
  { key: "material_photo", label: "Material" },
  { key: "equipment_photo", label: "Equipment" },
];

export default function MobilePhotoCapture({ workOrder, member }) {
  const conn = useConnectivity();
  const fileRef = useRef(null);
  const [photos, setPhotos] = useState([]);
  const [category, setCategory] = useState("progress_photo");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPhotos();
  }, [workOrder?.id]);

  const loadPhotos = async () => {
    if (!workOrder?.id) return;
    try {
      const stored = await getPhotosByWorkOrder(workOrder.id);
      setPhotos(stored.sort((a, b) => (a.capturedAt < b.capturedAt ? 1 : -1)));
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const handleCapture = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ""; // reset input for re-capture

    setUploading(true);
    try {
      // Read file as data URL for local preview
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const photoId = `photo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const photoRecord = {
        id: photoId,
        workOrderId: workOrder.id,
        organizationId: workOrder.organizationId,
        category,
        caption: caption.trim(),
        capturedAt: new Date().toISOString(),
        capturedByMembershipId: member?.id,
        capturedByName: member ? `${member.firstName} ${member.lastName}` : "Field User",
        localBlobKey: photoId,
        localDataUrl: dataUrl, // for offline preview
        syncStatus: "pending",
        fileSize: file.size,
        mimeType: file.type,
        createdAt: new Date().toISOString(),
      };

      // Store locally in IndexedDB
      await addPhoto(photoRecord);

      if (conn.state !== "offline") {
        // Online — upload immediately
        try {
          const { base44 } = await import("@/api/base44Client");
          const upload = await base44.integrations.Core.UploadFile({ file });
          const fileUrl = upload.file_url;

          await base44.entities.FieldAttachment.create({
            organizationId: workOrder.organizationId,
            workOrderId: workOrder.id,
            fileUrl,
            category,
            caption: caption.trim(),
            capturedAt: photoRecord.capturedAt,
            uploadedByMembershipId: member?.id,
            uploadedByName: photoRecord.capturedByName,
            syncStatus: "synced",
          });

          photoRecord.syncStatus = "synced";
          photoRecord.fileUrl = fileUrl;
        } catch (uploadErr) {
          // Upload failed — keep as pending for later sync
          console.warn("Photo upload failed, will retry:", uploadErr);
        }
      } else {
        // Offline — queue for sync
        await enqueueOperation({
          entityType: "field_attachment",
          localEntityId: photoId,
          operationType: "photo_upload",
          payload: {
            workOrderId: workOrder.id,
            organizationId: workOrder.organizationId,
            category,
            caption: caption.trim(),
            capturedAt: photoRecord.capturedAt,
            uploadedByMembershipId: member?.id,
            uploadedByName: photoRecord.capturedByName,
            // The sync engine will upload the file from the photo queue
            photoLocalId: photoId,
          },
          priority: 8,
        });
      }

      setCaption("");
      await loadPhotos();
      toast({ title: "Photo captured", description: conn.state === "offline" ? "Saved offline" : "Uploaded" });
    } catch (err) {
      toast({ title: "Capture failed", description: err?.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const pendingCount = photos.filter((p) => p.syncStatus === "pending").length;
  const syncedCount = photos.filter((p) => p.syncStatus === "synced").length;

  return (
    <div className="space-y-4">
      {/* Category selector */}
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Photo Category</label>
        <div className="flex flex-wrap gap-1.5">
          {PHOTO_CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setCategory(c.key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                category === c.key
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground"
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Caption */}
      <Input
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Caption (optional)…"
        className="h-10"
      />

      {/* Capture button */}
      <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={handleCapture} className="hidden" />
      <Button
        className="w-full h-14 gap-2"
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
      >
        {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
        {uploading ? "Processing…" : "Take Photo"}
      </Button>

      {/* Stats */}
      {photos.length > 0 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{photos.length} photos</span>
          <span className="flex items-center gap-3">
            {pendingCount > 0 && (
              <span className="flex items-center gap-1 text-warning">
                <AlertCircle className="w-3 h-3" /> {pendingCount} pending
              </span>
            )}
            {syncedCount > 0 && (
              <span className="flex items-center gap-1 text-success">
                <CheckCircle2 className="w-3 h-3" /> {syncedCount} synced
              </span>
            )}
          </span>
        </div>
      )}

      {/* Photo grid */}
      {loading ? (
        <div className="text-center py-6 text-sm text-muted-foreground">Loading photos…</div>
      ) : photos.length === 0 ? (
        <div className="text-center py-8">
          <ImageIcon className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-50" />
          <p className="text-sm text-muted-foreground">No photos yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {photos.map((photo) => (
            <div key={photo.id} className="relative rounded-lg overflow-hidden border border-border bg-card">
              {photo.localDataUrl || photo.fileUrl ? (
                <img
                  src={photo.localDataUrl || photo.fileUrl}
                  alt={photo.caption || ""}
                  className="w-full aspect-square object-cover"
                />
              ) : (
                <div className="w-full aspect-square grid place-items-center bg-muted">
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
              {/* Category badge */}
              <div className="absolute top-1.5 left-1.5">
                <span className="rounded-full bg-black/70 text-white text-[10px] px-2 py-0.5">
                  {PHOTO_CATEGORIES.find((c) => c.key === photo.category)?.label || photo.category}
                </span>
              </div>
              {/* Sync status */}
              <div className="absolute top-1.5 right-1.5">
                {photo.syncStatus === "synced" ? (
                  <CheckCircle2 className="w-4 h-4 text-success bg-black/50 rounded-full p-0.5" />
                ) : photo.syncStatus === "pending" ? (
                  <div className="w-4 h-4 rounded-full bg-warning/80 grid place-items-center">
                    <Clock className="w-3 h-3 text-warning-foreground" />
                  </div>
                ) : (
                  <AlertCircle className="w-4 h-4 text-destructive bg-black/50 rounded-full p-0.5" />
                )}
              </div>
              {/* Caption */}
              {photo.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                  <p className="text-xs text-white truncate">{photo.caption}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {conn.state === "offline" && pendingCount > 0 && (
        <Button variant="outline" className="w-full h-10" onClick={() => processSyncQueue()}>
          Retry Sync ({pendingCount} pending)
        </Button>
      )}
    </div>
  );
}