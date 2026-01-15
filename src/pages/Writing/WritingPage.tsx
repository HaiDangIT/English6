import React, { useEffect, useState } from "react";
import { writingService, lessonsService } from "../../services/apiService";
import type { Lesson } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

interface WritingContent {
  writingId: number;
  lessonId: number;
  title: string;
  topic: string;
  instructions: string;
  outline?: string;
  sampleEssay?: string;
  tips?: string;
  lesson?: Lesson;
}

const WritingPage: React.FC = () => {
  const [contents, setContents] = useState<WritingContent[]>([]);
  const [allContents, setAllContents] = useState<WritingContent[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<WritingContent | null>(
    null
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [formData, setFormData] = useState({
    lessonId: "",
    title: "",
    topic: "",
    instructions: "",
    outline: "",
    sampleEssay: "",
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
        writingService.getAll(),
        lessonsService.getAll(),
      ]);
      setAllContents(contentsData);
      setContents(contentsData);
      setLessons(
        (lessonsData || []).filter((l: Lesson) => l.lessonType === "writing")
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
      topic: "",
      instructions: "",
      outline: "",
      sampleEssay: "",
      tips: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (content: WritingContent) => {
    setEditingContent(content);
    setFormData({
      lessonId: content.lessonId.toString(),
      title: content.title,
      topic: content.topic,
      instructions: content.instructions,
      outline: content.outline || "",
      sampleEssay: content.sampleEssay || "",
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
        topic: formData.topic,
        instructions: formData.instructions,
        outline: formData.outline || undefined,
        sampleEssay: formData.sampleEssay || undefined,
        tips: formData.tips || undefined,
      };

      if (editingContent) {
        await writingService.update(editingContent.writingId, data);
      } else {
        await writingService.create(data);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save writing content");
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm("Are you sure you want to delete this writing content?")
    )
      return;

    try {
      await writingService.delete(id);
      loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to delete writing content"
      );
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>✍️ Writing Content Management</h1>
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
            + Add Writing Content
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
              <th>Topic</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(contents || []).length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-state">
                  <div className="empty-state-icon">✍️</div>
                  <p>No writing content found. Create your first one!</p>
                </td>
              </tr>
            ) : (
              (contents || []).map((content) => (
                <tr key={content.writingId}>
                  <td>{content.writingId}</td>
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
                    {content.topic}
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
                        onClick={() => handleDelete(content.writingId)}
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
        title={editingContent ? "Edit Writing Content" : "Add Writing Content"}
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
            <label>Topic *</label>
            <input
              type="text"
              required
              value={formData.topic}
              onChange={(e) =>
                setFormData({ ...formData, topic: e.target.value })
              }
              placeholder="e.g., Write about your daily routine"
            />
          </div>

          <div className="form-group">
            <label>Instructions *</label>
            <textarea
              required
              rows={3}
              value={formData.instructions}
              onChange={(e) =>
                setFormData({ ...formData, instructions: e.target.value })
              }
              placeholder="Clear writing instructions..."
            />
          </div>

          <div className="form-group">
            <label>Outline (JSON)</label>
            <textarea
              rows={3}
              value={formData.outline}
              onChange={(e) =>
                setFormData({ ...formData, outline: e.target.value })
              }
              placeholder='{"intro": "...", "body": "...", "conclusion": "..."}'
            />
          </div>

          <div className="form-group">
            <label>Sample Essay</label>
            <textarea
              rows={4}
              value={formData.sampleEssay}
              onChange={(e) =>
                setFormData({ ...formData, sampleEssay: e.target.value })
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

export default WritingPage;
