import React, { useEffect, useState } from "react";
import { speakingService, lessonsService } from "../../services/apiService";
import type { Lesson } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

interface SpeakingContent {
  speakingId: number;
  lessonId: number;
  title: string;
  context: string;
  dialogue?: string;
  expressions: string;
  pronunciation?: string;
  tips?: string;
  lesson?: Lesson;
}

const SpeakingPage: React.FC = () => {
  const [contents, setContents] = useState<SpeakingContent[]>([]);
  const [allContents, setAllContents] = useState<SpeakingContent[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<SpeakingContent | null>(
    null
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [formData, setFormData] = useState({
    lessonId: "",
    title: "",
    context: "",
    dialogue: "",
    expressions: "",
    pronunciation: "",
    tips: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLessonId) {
      setContents(
        allContents.filter((c) => c.lessonId === parseInt(selectedLessonId))
      );
    } else {
      setContents(allContents);
    }
  }, [selectedLessonId, allContents]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [contentsData, lessonsData] = await Promise.all([
        speakingService.getAll(),
        lessonsService.getAll(),
      ]);
      setAllContents(contentsData);
      setContents(contentsData);
      setLessons(
        (lessonsData || []).filter((l: Lesson) => l.lessonType === "speaking")
      );
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingContent(null);
    setFormData({
      lessonId: "",
      title: "",
      context: "",
      dialogue: "",
      expressions: "",
      pronunciation: "",
      tips: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (content: SpeakingContent) => {
    setEditingContent(content);
    setFormData({
      lessonId: content.lessonId.toString(),
      title: content.title,
      context: content.context,
      dialogue: content.dialogue || "",
      expressions: content.expressions,
      pronunciation: content.pronunciation || "",
      tips: content.tips || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        lessonId: parseInt(formData.lessonId),
        title: formData.title,
        context: formData.context,
        dialogue: formData.dialogue || undefined,
        expressions: formData.expressions,
        pronunciation: formData.pronunciation || undefined,
        tips: formData.tips || undefined,
      };

      if (editingContent) {
        await speakingService.update(editingContent.speakingId, data);
      } else {
        await speakingService.create(data);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to save speaking content"
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm("Are you sure you want to delete this speaking content?")
    )
      return;

    try {
      await speakingService.delete(id);
      loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to delete speaking content"
      );
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🎤 Speaking Content Management</h1>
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
            + Add Speaking Content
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
              <th>Title</th>
              <th>Context</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(contents || []).length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-state">
                  <div className="empty-state-icon">🎤</div>
                  <p>No speaking content found. Create your first one!</p>
                </td>
              </tr>
            ) : (
              (contents || []).map((content) => (
                <tr key={content.speakingId}>
                  <td>{content.speakingId}</td>
                  <td>
                    {content.lesson?.title || `Lesson ${content.lessonId}`}
                  </td>
                  <td>{content.title}</td>
                  <td
                    style={{
                      maxWidth: "200px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {content.context}
                  </td>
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
                        onClick={() => handleDelete(content.speakingId)}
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
          editingContent ? "Edit Speaking Content" : "Add Speaking Content"
        }
      >
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Lesson *</label>
            <select
              required
              value={formData.lessonId}
              onChange={(e) =>
                setFormData({ ...formData, lessonId: e.target.value })
              }
            >
              <option value="">Select a lesson</option>
              {(lessons || []).map((lesson) => (
                <option key={lesson.lessonId} value={lesson.lessonId}>
                  {lesson.title} - {lesson.unit?.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Context *</label>
            <textarea
              required
              rows={3}
              value={formData.context}
              onChange={(e) =>
                setFormData({ ...formData, context: e.target.value })
              }
              placeholder="Describe the speaking scenario..."
            />
          </div>

          <div className="form-group">
            <label>Dialogue</label>
            <textarea
              rows={4}
              value={formData.dialogue}
              onChange={(e) =>
                setFormData({ ...formData, dialogue: e.target.value })
              }
              placeholder="Sample dialogue..."
            />
          </div>

          <div className="form-group">
            <label>Expressions * (JSON array)</label>
            <textarea
              required
              rows={3}
              value={formData.expressions}
              onChange={(e) =>
                setFormData({ ...formData, expressions: e.target.value })
              }
              placeholder='["Expression 1", "Expression 2"]'
            />
          </div>

          <div className="form-group">
            <label>Pronunciation Tips</label>
            <textarea
              rows={2}
              value={formData.pronunciation}
              onChange={(e) =>
                setFormData({ ...formData, pronunciation: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Tips</label>
            <textarea
              rows={2}
              value={formData.tips}
              onChange={(e) =>
                setFormData({ ...formData, tips: e.target.value })
              }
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
            <button type="submit" className="btn btn-primary">
              {editingContent ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SpeakingPage;
