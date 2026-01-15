import React, { useEffect, useState } from "react";
import { listeningService, lessonsService } from "../../services/apiService";
import type { ListeningContent, Lesson } from "../../types";
import Modal from "../../components/Modal";
import FileUpload from "../../components/FileUpload";
import "../../styles/common.css";

const ListeningPage: React.FC = () => {
  const [listeningContents, setListeningContents] = useState<
    ListeningContent[]
  >([]);
  const [allContents, setAllContents] = useState<ListeningContent[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<ListeningContent | null>(
    null
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [formData, setFormData] = useState({
    lessonId: "",
    audioUrl: "",
    transcriptText: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLessonId) {
      setListeningContents(
        allContents.filter((c) => c.lessonId === parseInt(selectedLessonId))
      );
    } else {
      setListeningContents(allContents);
    }
  }, [selectedLessonId, allContents]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [contentData, lessonsData] = await Promise.all([
        listeningService.getAll(),
        lessonsService.getAll(),
      ]);
      setAllContents(contentData);
      setListeningContents(contentData);
      setLessons(lessonsData.filter((l) => l.lessonType === "listening"));
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingContent(null);
    setFormData({ lessonId: "", audioUrl: "", transcriptText: "" });
    setIsModalOpen(true);
  };

  const handleEdit = (content: ListeningContent) => {
    setEditingContent(content);
    setFormData({
      lessonId: content.lessonId.toString(),
      audioUrl: content.audioUrl,
      transcriptText: content.transcriptText || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        lessonId: parseInt(formData.lessonId),
        audioUrl: formData.audioUrl,
        transcriptText: formData.transcriptText || undefined,
      };

      if (editingContent) {
        await listeningService.update(editingContent.listeningId, data);
      } else {
        await listeningService.create(data);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to save listening content"
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm("Are you sure you want to delete this listening content?")
    )
      return;

    try {
      await listeningService.delete(id);
      loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to delete listening content"
      );
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🎧 Listening Content Management</h1>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <select
            value={selectedLessonId}
            onChange={(e) => setSelectedLessonId(e.target.value)}
            style={{
              padding: "8px",
              borderRadius: "4px",
              border: "1px solid #ddd",
            }}
          >
            <option value="">All Lessons</option>
            {(lessons || []).map((lesson) => (
              <option key={lesson.lessonId} value={lesson.lessonId}>
                {lesson.title}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={handleCreate}>
            + Add Listening Content
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Lesson</th>
              <th>Audio URL</th>
              <th>Has Transcript</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(listeningContents || []).length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-state">
                  <div className="empty-state-icon">🎧</div>
                  <p>No listening content found.</p>
                </td>
              </tr>
            ) : (
              (listeningContents || []).map((content) => (
                <tr key={content.listeningId}>
                  <td>{content.listeningId}</td>
                  <td>{content.lesson?.title || content.lessonId}</td>
                  <td style={{ fontSize: "0.85rem" }}>
                    {content.audioUrl.substring(0, 50)}...
                  </td>
                  <td>{content.transcriptText ? "✓" : "-"}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-warning"
                        onClick={() => handleEdit(content)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(content.listeningId)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingContent ? "Edit Listening Content" : "Add Listening Content"
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Lesson (Listening Type) *</label>
            <select
              value={formData.lessonId}
              onChange={(e) =>
                setFormData({ ...formData, lessonId: e.target.value })
              }
              required
            >
              <option value="">Select a lesson</option>
              {(lessons || []).map((lesson) => (
                <option key={lesson.lessonId} value={lesson.lessonId}>
                  {lesson.title}
                </option>
              ))}
            </select>
          </div>

          <FileUpload
            label="Audio URL"
            accept="audio/*"
            value={formData.audioUrl}
            onChange={(url) => setFormData({ ...formData, audioUrl: url })}
            placeholder="https://example.com/audio.mp3"
            required
          />

          <div className="form-group">
            <label>Transcript Text</label>
            <textarea
              value={formData.transcriptText}
              onChange={(e) =>
                setFormData({ ...formData, transcriptText: e.target.value })
              }
              placeholder="Enter the audio transcript..."
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-success">
              {editingContent ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ListeningPage;
