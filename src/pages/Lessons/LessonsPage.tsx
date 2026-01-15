import React, { useEffect, useState } from "react";
import { lessonsService, unitsService } from "../../services/apiService";
import type { Lesson, Unit } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

const LESSON_TYPES = [
  "reading",
  "listening",
  "speaking",
  "writing",
  "grammar",
  "vocabulary",
];

const LessonsPage: React.FC = () => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    lessonType: "",
    orderNumber: "",
    unitId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [lessonsData, unitsData] = await Promise.all([
        lessonsService.getAll(),
        unitsService.getAll(),
      ]);
      setLessons(lessonsData);
      setUnits(unitsData);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingLesson(null);
    setFormData({ title: "", lessonType: "", orderNumber: "", unitId: "" });
    setIsModalOpen(true);
  };

  const handleEdit = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setFormData({
      title: lesson.title,
      lessonType: lesson.lessonType,
      orderNumber: lesson.orderNumber.toString(),
      unitId: lesson.unitId.toString(),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        title: formData.title,
        lessonType: formData.lessonType as Lesson["lessonType"],
        orderNumber: parseInt(formData.orderNumber),
        unitId: parseInt(formData.unitId),
      };

      if (editingLesson) {
        await lessonsService.update(editingLesson.lessonId, data);
      } else {
        await lessonsService.create(data);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save lesson");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this lesson?")) return;

    try {
      await lessonsService.delete(id);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete lesson");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📄 Lessons Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Create Lesson
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Order</th>
              <th>Title</th>
              <th>Type</th>
              <th>Unit</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(lessons || []).length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-state">
                  <div className="empty-state-icon">📄</div>
                  <p>No lessons found. Create your first lesson!</p>
                </td>
              </tr>
            ) : (
              (lessons || []).map((lesson) => (
                <tr key={lesson.lessonId}>
                  <td>{lesson.lessonId}</td>
                  <td>{lesson.orderNumber}</td>
                  <td>{lesson.title}</td>
                  <td>
                    <span
                      style={{
                        padding: "0.25rem 0.5rem",
                        borderRadius: "3px",
                        background: "#3498db",
                        color: "white",
                        fontSize: "0.85rem",
                      }}
                    >
                      {lesson.lessonType}
                    </span>
                  </td>
                  <td>{lesson.unit?.title || lesson.unitId}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-warning"
                        onClick={() => handleEdit(lesson)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(lesson.lessonId)}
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
        title={editingLesson ? "Edit Lesson" : "Create Lesson"}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="e.g., Getting Started"
              required
            />
          </div>

          <div className="form-group">
            <label>Lesson Type *</label>
            <select
              value={formData.lessonType}
              onChange={(e) =>
                setFormData({ ...formData, lessonType: e.target.value })
              }
              required
            >
              <option value="">Select a type</option>
              {(LESSON_TYPES || []).map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Order Number *</label>
            <input
              type="number"
              value={formData.orderNumber}
              onChange={(e) =>
                setFormData({ ...formData, orderNumber: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Unit *</label>
            <select
              value={formData.unitId}
              onChange={(e) =>
                setFormData({ ...formData, unitId: e.target.value })
              }
              required
            >
              <option value="">Select a unit</option>
              {(units || []).map((unit) => (
                <option key={unit.unitId} value={unit.unitId}>
                  {unit.title} (Book: {unit.book?.name})
                </option>
              ))}
            </select>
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
              {editingLesson ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LessonsPage;

