import React, { useRef, useState } from "react";
import { uploadService } from "../services/apiService";

interface FileUploadProps {
  label: string;
  accept: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  required?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({
  label,
  accept,
  value,
  onChange,
  placeholder = "Enter URL or select file...",
  required = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string>("");

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError("");

    try {
      // Determine upload type based on accept attribute
      const isAudio = accept.includes("audio");
      const isImage = accept.includes("image");

      // Upload file to server
      const result = await uploadService.uploadFile(
        file,
        isAudio ? "audio" : isImage ? "image" : "file"
      );

      // Use the URL returned from server
      onChange(result.url);
      setUploadProgress(100);
    } catch (err: unknown) {
      console.error("Error uploading file:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Failed to upload file";
      setError(errorMessage);
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  // Check if URL is from our upload server or external
  const isUploadedFile = value?.includes("/uploads/");
  const displayValue =
    value?.length > 60 ? value.substring(0, 60) + "..." : value;

  return (
    <div className="form-group">
      <label>
        {label} {required && "*"}
      </label>
      {error && (
        <div style={{ color: "red", fontSize: "12px", marginBottom: "5px" }}>
          {error}
        </div>
      )}
      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <input
          type="text"
          value={displayValue || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          style={{ flex: 1 }}
          readOnly={isUploadedFile}
        />
        <input
          type="file"
          ref={fileInputRef}
          accept={accept}
          onChange={handleFileSelect}
          style={{ display: "none" }}
        />
        <button
          type="button"
          onClick={handleBrowseClick}
          className="btn btn-secondary"
          disabled={isUploading}
          style={{
            padding: "8px 16px",
            whiteSpace: "nowrap",
          }}
        >
          {isUploading ? `${uploadProgress}%` : "Browse..."}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="btn btn-danger"
            style={{
              padding: "8px 12px",
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Preview for images */}
      {value && accept.includes("image") && (
        <div style={{ marginTop: "10px" }}>
          <img
            src={value}
            alt="Preview"
            style={{
              maxWidth: "200px",
              maxHeight: "150px",
              borderRadius: "8px",
              border: "1px solid #ddd",
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      )}

      {/* Preview for audio */}
      {value && accept.includes("audio") && (
        <div style={{ marginTop: "10px" }}>
          <audio
            controls
            src={value}
            style={{ maxWidth: "100%" }}
            onError={(e) => {
              (e.target as HTMLAudioElement).style.display = "none";
            }}
          />
        </div>
      )}
    </div>
  );
};

export default FileUpload;
