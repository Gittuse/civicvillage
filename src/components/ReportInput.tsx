"use client";

import { useState, useRef } from "react";
import VoiceInput from "./VoiceInput";
import VoiceCall from "./VoiceCall";

type InputMode = "text" | "voice" | "call" | "photo";

interface ReportInputProps {
  onDescriptionChange: (description: string) => void;
  onPhotoUpload?: (files: File[]) => void;
  description: string;
}

export default function ReportInput({
  onDescriptionChange,
  onPhotoUpload,
  description,
}: ReportInputProps) {
  const [activeMode, setActiveMode] = useState<InputMode>("text");
  const [isRecording, setIsRecording] = useState(false);
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
  const [photoPreviewUrls, setPhotoPreviewUrls] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const inputModes = [
    { id: "text" as const, icon: "edit_note", label: "Text" },
    { id: "voice" as const, icon: "mic", label: "Voice" },
    { id: "call" as const, icon: "call", label: "Call" },
    { id: "photo" as const, icon: "photo_camera", label: "Photo" },
  ];

  const handleVoiceTranscript = (text: string) => {
    onDescriptionChange(description + " " + text);
  };

  const handleCallEnd = (duration: number, transcript: string) => {
    // Extract relevant content from call transcript
    const userLines = transcript
      .split("\n")
      .filter((line) => line.startsWith("You:"))
      .map((line) => line.replace("You: ", ""))
      .join(" ");
    
    if (userLines) {
      onDescriptionChange(description + " " + userLines);
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setUploadedPhotos((prev) => [...prev, ...files]);
      
      // Create preview URLs
      const newUrls = files.map((file) => URL.createObjectURL(file));
      setPhotoPreviewUrls((prev) => [...prev, ...newUrls]);
      
      onPhotoUpload?.(files);
    }
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photoPreviewUrls[index]);
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files).filter((file) =>
      file.type.startsWith("image/")
    );
    
    if (files.length > 0) {
      setUploadedPhotos((prev) => [...prev, ...files]);
      const newUrls = files.map((file) => URL.createObjectURL(file));
      setPhotoPreviewUrls((prev) => [...prev, ...newUrls]);
      onPhotoUpload?.(files);
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Mode Tabs */}
      <div className="flex gap-2 p-1 bg-surface-container rounded-xl">
        {inputModes.map((mode) => (
          <button
            key={mode.id}
            onClick={() => setActiveMode(mode.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg transition-all ${
              activeMode === mode.id
                ? "bg-primary text-on-primary shadow-md"
                : "text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            <span className="material-symbols-outlined text-xl">{mode.icon}</span>
            <span className="text-sm font-semibold hidden sm:inline">{mode.label}</span>
          </button>
        ))}
      </div>

      {/* Text Input Mode */}
      {activeMode === "text" && (
        <div className="space-y-4">
          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className="w-full rounded-xl border border-outline-variant focus:ring-2 focus:ring-primary focus:border-primary p-4 bg-white min-h-[150px] resize-none"
              placeholder="Describe the issue in detail. Include location, what you observed, and any relevant information..."
            />
            <div className="absolute bottom-3 right-3 text-xs text-outline">
              {description.length} characters
            </div>
          </div>
          
          {/* Quick Templates */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
              Quick Templates
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                "There is a pothole at...",
                "The street light at... is not working",
                "I noticed water leaking from...",
                "There is graffiti on...",
              ].map((template, i) => (
                <button
                  key={i}
                  onClick={() => onDescriptionChange(template)}
                  className="text-xs px-3 py-1.5 bg-surface-container-high rounded-full text-on-surface-variant hover:bg-primary-fixed hover:text-on-primary-fixed transition-all"
                >
                  {template}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Voice Input Mode */}
      {activeMode === "voice" && (
        <div className="space-y-4">
          <div className="p-6 bg-surface-container-low rounded-xl border border-outline-variant">
            <VoiceInput
              onTranscript={handleVoiceTranscript}
              onRecordingChange={setIsRecording}
            />
          </div>
          
          {/* Current Description */}
          {description && (
            <div className="p-4 bg-white rounded-xl border border-outline-variant">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-on-surface-variant uppercase">
                  Combined Text
                </span>
                <button
                  onClick={() => onDescriptionChange("")}
                  className="text-xs text-error hover:underline"
                >
                  Clear
                </button>
              </div>
              <p className="text-on-surface">{description}</p>
            </div>
          )}
          
          {/* Tips */}
          <div className="flex items-start gap-3 p-4 bg-primary-fixed/10 rounded-xl">
            <span className="material-symbols-outlined text-primary">tips_and_updates</span>
            <div className="text-sm text-on-surface-variant">
              <p className="font-semibold text-on-surface mb-1">Tips for voice input:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Speak clearly and at a normal pace</li>
                <li>Mention the specific location of the issue</li>
                <li>Describe what you see and any safety concerns</li>
                <li>You can pause and resume anytime</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Call Mode */}
      {activeMode === "call" && (
        <div className="space-y-4">
          <VoiceCall
            onCallEnd={handleCallEnd}
            onTranscript={(text) => console.log("Call transcript:", text)}
          />
          
          {/* Call Info */}
          <div className="flex items-start gap-3 p-4 bg-secondary-container/30 rounded-xl">
            <span className="material-symbols-outlined text-secondary">info</span>
            <div className="text-sm text-on-surface-variant">
              <p className="font-semibold text-on-surface mb-1">About Voice Calls</p>
              <p className="text-xs">
                Speak directly with our support team to report complex issues. 
                Your conversation will be transcribed and used to create a detailed report. 
                Calls are for demonstration purposes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Photo Input Mode */}
      {activeMode === "photo" && (
        <div className="space-y-4">
          {/* Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary-fixed/5 transition-all"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handlePhotoSelect}
              className="hidden"
            />
            <div className="w-16 h-16 bg-primary-fixed rounded-full flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-3xl text-on-primary-fixed">
                add_a_photo
              </span>
            </div>
            <p className="text-on-surface font-semibold mb-1">
              Upload photos of the issue
            </p>
            <p className="text-sm text-on-surface-variant text-center">
              Drag and drop or click to select • JPEG, PNG up to 10MB
            </p>
          </div>

          {/* Photo Previews */}
          {photoPreviewUrls.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Uploaded Photos ({photoPreviewUrls.length})
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photoPreviewUrls.map((url, index) => (
                  <div key={index} className="relative group aspect-square rounded-xl overflow-hidden">
                    <img
                      src={url}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => removePhoto(index)}
                        className="w-10 h-10 bg-error text-on-error rounded-full flex items-center justify-center"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                      {uploadedPhotos[index]?.name.substring(0, 15)}...
                    </div>
                  </div>
                ))}
                {/* Add More Button */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-outline-variant flex flex-col items-center justify-center hover:border-primary hover:bg-primary-fixed/5 transition-all"
                >
                  <span className="material-symbols-outlined text-2xl text-outline">add</span>
                  <span className="text-xs text-outline mt-1">Add More</span>
                </button>
              </div>
            </div>
          )}

          {/* Photo Tips */}
          <div className="flex items-start gap-3 p-4 bg-tertiary-fixed/20 rounded-xl">
            <span className="material-symbols-outlined text-tertiary">tips_and_updates</span>
            <div className="text-sm text-on-surface-variant">
              <p className="font-semibold text-on-surface mb-1">Photo Tips</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Take clear, well-lit photos</li>
                <li>Include nearby landmarks for location context</li>
                <li>Capture the full extent of the issue</li>
                <li>Multiple angles help our team assess severity</li>
              </ul>
            </div>
          </div>

          {/* Text description for photos */}
          <div>
            <label className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider block mb-2">
              Add a description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className="w-full rounded-xl border border-outline-variant focus:ring-2 focus:ring-primary focus:border-primary p-4 bg-white min-h-[100px] resize-none"
              placeholder="Add any additional details about the photos..."
            />
          </div>
        </div>
      )}

      {/* Input Status Bar */}
      <div className="flex items-center justify-between p-3 bg-surface-container rounded-xl">
        <div className="flex items-center gap-3">
          {isRecording && (
            <div className="flex items-center gap-2 text-error">
              <span className="w-2 h-2 bg-error rounded-full animate-pulse"></span>
              <span className="text-xs font-semibold">Recording</span>
            </div>
          )}
          {photoPreviewUrls.length > 0 && (
            <div className="flex items-center gap-2 text-on-surface-variant">
              <span className="material-symbols-outlined text-sm">photo</span>
              <span className="text-xs">{photoPreviewUrls.length} photo(s)</span>
            </div>
          )}
          {description && (
            <div className="flex items-center gap-2 text-on-surface-variant">
              <span className="material-symbols-outlined text-sm">notes</span>
              <span className="text-xs">{description.split(" ").length} words</span>
            </div>
          )}
        </div>
        <div className="text-xs text-outline">
          {activeMode === "text" && "Type your description"}
          {activeMode === "voice" && "Speak to describe"}
          {activeMode === "call" && "Call support"}
          {activeMode === "photo" && "Upload evidence"}
        </div>
      </div>
    </div>
  );
}
