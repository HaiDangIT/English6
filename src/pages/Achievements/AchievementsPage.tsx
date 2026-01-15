import React, { useEffect, useState } from "react";
import { achievementsService } from "../../services/apiService";
import type { Achievement } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

const AchievementsPage: React.FC = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAchievement, setEditingAchievement] =
    useState<Achievement | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    badgeIconUrl: "",
    requiredConditionJson: "{}",
  });

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      setLoading(true);
      const data = await achievementsService.getAll();
      setAchievements(data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load achievements");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingAchievement(null);
    setFormData({
      title: "",
      description: "",
      badgeIconUrl: "",
      requiredConditionJson: "{}",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (achievement: Achievement) => {
    setEditingAchievement(achievement);
    setFormData({
      title: achievement.title,
      description: achievement.description,
      badgeIconUrl: achievement.badgeIconUrl || "",
      requiredConditionJson: JSON.stringify(
        achievement.requiredConditionJson,
        null,
        2
      ),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        title: formData.title,
        description: formData.description,
        badgeIconUrl: formData.badgeIconUrl || undefined,
        requiredConditionJson: JSON.parse(formData.requiredConditionJson),
      };

      if (editingAchievement) {
        await achievementsService.update(
          editingAchievement.achievementId,
          data
        );
      } else {
        await achievementsService.create(data);
      }
      setIsModalOpen(false);
      loadAchievements();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save achievement");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this achievement?"))
      return;

    try {
      await achievementsService.delete(id);
      loadAchievements();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete achievement");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🏆 Achievements Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Create Achievement
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Badge Icon</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(achievements || []).length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  <div className="empty-state-icon">🏆</div>
                  <p>No achievements found.</p>
                </td>
              </tr>
            ) : (
              (achievements || []).map((achievement) => (
                <tr key={achievement.achievementId}>
                  <td>{achievement.title}</td>
                  <td>{achievement.description}</td>
                  <td>{achievement.badgeIconUrl ? "✓" : "-"}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-warning"
                        onClick={() => handleEdit(achievement)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(achievement.achievementId)}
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
        title={editingAchievement ? "Edit Achievement" : "Create Achievement"}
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
              required
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Badge Icon URL</label>
            <input
              type="text"
              value={formData.badgeIconUrl}
              onChange={(e) =>
                setFormData({ ...formData, badgeIconUrl: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label>Required Condition JSON *</label>
            <textarea
              value={formData.requiredConditionJson}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  requiredConditionJson: e.target.value,
                })
              }
              required
              style={{ fontFamily: "monospace", minHeight: "100px" }}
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
              {editingAchievement ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AchievementsPage;

