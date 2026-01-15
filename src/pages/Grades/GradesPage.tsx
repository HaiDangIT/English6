import React, { useEffect, useState } from "react";
import { gradesService } from "../../services/apiService";
import type { Grade } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

const GradesPage: React.FC = () => {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGrade, setEditingGrade] = useState<Grade | null>(null);
  const [formData, setFormData] = useState({ gradeId: "", name: "" });

  useEffect(() => {
    loadGrades();
  }, []);

  const loadGrades = async () => {
    try {
      setLoading(true);
      const data = await gradesService.getAll();
      setGrades(data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load grades");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingGrade(null);
    setFormData({ gradeId: "", name: "" });
    setIsModalOpen(true);
  };

  const handleEdit = (grade: Grade) => {
    setEditingGrade(grade);
    setFormData({ gradeId: grade.gradeId.toString(), name: grade.name });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGrade) {
        await gradesService.update(editingGrade.gradeId, {
          name: formData.name,
        });
      } else {
        await gradesService.create({
          gradeId: parseInt(formData.gradeId),
          name: formData.name,
        });
      }
      setIsModalOpen(false);
      loadGrades();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save grade");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this grade?")) return;

    try {
      await gradesService.delete(id);
      loadGrades();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete grade");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📚 Grades Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Create Grade
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Grade ID</th>
              <th>Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(grades || []).length === 0 ? (
              <tr>
                <td colSpan={3} className="empty-state">
                  <div className="empty-state-icon">📚</div>
                  <p>No grades found. Create your first grade!</p>
                </td>
              </tr>
            ) : (
              (grades || []).map((grade) => (
                <tr key={grade.gradeId}>
                  <td>{grade.gradeId}</td>
                  <td>{grade.name}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-warning"
                        onClick={() => handleEdit(grade)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(grade.gradeId)}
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
        title={editingGrade ? "Edit Grade" : "Create Grade"}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Grade ID *</label>
            <input
              type="number"
              value={formData.gradeId}
              onChange={(e) =>
                setFormData({ ...formData, gradeId: e.target.value })
              }
              required
              disabled={!!editingGrade}
            />
          </div>

          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="e.g., Grade 6"
              required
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
              {editingGrade ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default GradesPage;

