import React, { useEffect, useState } from "react";
import { grammarService, lessonsService } from "../../services/apiService";
import type { Lesson } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

interface GrammarContent {
  grammarId: number;
  lessonId: number;
  title: string;
  explanation: string;
  formula?: string;
  rules?: string;
  examples: string;
  notes?: string;
  lesson?: Lesson;
}

const GrammarPage: React.FC = () => {
  const [contents, setContents] = useState<GrammarContent[]>([]);
  const [allContents, setAllContents] = useState<GrammarContent[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<GrammarContent | null>(
    null
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [formData, setFormData] = useState({
    lessonId: "",
    title: "",
    explanation: "",
    formula: "",
    rules: "",
    examples: "",
    notes: "",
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
        grammarService.getAll(),
        lessonsService.getAll(),
      ]);
      setAllContents(contentsData);
      setContents(contentsData);
      setLessons(
        (lessonsData || []).filter((l: Lesson) => l.lessonType === "grammar")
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
      explanation: "",
      formula: "",
      rules: "",
      examples: "",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (content: GrammarContent) => {
    setEditingContent(content);
    setFormData({
      lessonId: content.lessonId.toString(),
      title: content.title,
      explanation: content.explanation,
      formula: content.formula || "",
      rules: content.rules || "",
      examples: content.examples,
      notes: content.notes || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        lessonId: parseInt(formData.lessonId),
        title: formData.title,
        explanation: formData.explanation,
        formula: formData.formula || undefined,
        rules: formData.rules || undefined,
        examples: formData.examples,
        notes: formData.notes || undefined,
      };

      if (editingContent) {
        await grammarService.update(editingContent.grammarId, data);
      } else {
        await grammarService.create(data);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save grammar content");
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm("Are you sure you want to delete this grammar content?")
    )
      return;

    try {
      await grammarService.delete(id);
      loadData();
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Failed to delete grammar content"
      );
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📚 Grammar Content Management</h1>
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
            + Add Grammar Content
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
              <th>Formula</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(contents || []).length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-state">
                  <div className="empty-state-icon">📚</div>
                  <p>No grammar content found. Create your first one!</p>
                </td>
              </tr>
            ) : (
              (contents || []).map((content) => (
                <tr key={content.grammarId}>
                  <td>{content.grammarId}</td>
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
                    {content.formula || "-"}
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
                        onClick={() => handleDelete(content.grammarId)}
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
        title={editingContent ? "Edit Grammar Content" : "Add Grammar Content"}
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
            <label>Formula</label>
            <input
              type="text"
              value={formData.formula}
              onChange={(e) =>
                setFormData({ ...formData, formula: e.target.value })
              }
              placeholder="e.g., S + V + O"
            />
          </div>

          <div className="form-group">
            <label>Explanation *</label>
            <textarea
              required
              rows={4}
              value={formData.explanation}
              onChange={(e) =>
                setFormData({ ...formData, explanation: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Rules</label>
            <textarea
              rows={3}
              value={formData.rules}
              onChange={(e) =>
                setFormData({ ...formData, rules: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Examples * (JSON array)</label>
            <textarea
              required
              rows={4}
              value={formData.examples}
              onChange={(e) =>
                setFormData({ ...formData, examples: e.target.value })
              }
              placeholder='["Example 1", "Example 2"]'
            />
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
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

export default GrammarPage;
