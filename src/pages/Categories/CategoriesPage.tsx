import React, { useEffect, useState } from "react";
import { categoriesService } from "../../services/apiService";
import type { Category, CategoryStatistics } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [selectedStats, setSelectedStats] = useState<CategoryStatistics | null>(
    null
  );
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await categoriesService.getAll();
      setCategories(data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCategory(null);
    setFormData({ name: "", description: "" });
    setIsModalOpen(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await categoriesService.update(editingCategory.categoryId, formData);
        setSuccessMessage("Category updated successfully!");
      } else {
        await categoriesService.create(formData);
        setSuccessMessage("Category created successfully!");
      }
      setIsModalOpen(false);
      loadCategories();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save category");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this category?"))
      return;

    try {
      await categoriesService.delete(id);
      setSuccessMessage("Category deleted successfully!");
      loadCategories();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete category");
    }
  };

  const handleViewStatistics = async (category: Category) => {
    try {
      setLoading(true);
      const stats = await categoriesService.getStatistics(category.categoryId);
      setSelectedStats(stats);
      setIsStatsModalOpen(true);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load statistics");
    } finally {
      setLoading(false);
    }
  };

  if (loading && categories.length === 0) {
    return (
      <div className="page-container">
        <div className="loading">Loading categories...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📂 Categories Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Create Category
        </button>
      </div>

      {error && (
        <div className="error-message" style={{ marginBottom: "1rem" }}>
          {error}
          <button
            onClick={() => setError("")}
            style={{
              float: "right",
              background: "none",
              border: "none",
              color: "white",
              cursor: "pointer",
              fontSize: "1.2rem",
            }}
          >
            ×
          </button>
        </div>
      )}

      {successMessage && (
        <div
          style={{
            padding: "1rem",
            background: "#d4edda",
            color: "#155724",
            borderRadius: "5px",
            marginBottom: "1rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {successMessage}
          <button
            onClick={() => setSuccessMessage("")}
            style={{
              background: "none",
              border: "none",
              color: "#155724",
              cursor: "pointer",
              fontSize: "1.2rem",
            }}
          >
            ×
          </button>
        </div>
      )}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(categories || []).length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-state">
                  <div className="empty-state-icon">📂</div>
                  <p>No categories found. Create your first category!</p>
                </td>
              </tr>
            ) : (
              (categories || []).map((category) => (
                <tr key={category.categoryId}>
                  <td>{category.categoryId}</td>
                  <td>
                    <strong>{category.name}</strong>
                  </td>
                  <td>{category.description || "-"}</td>
                  <td>
                    {category.createdAt
                      ? new Date(category.createdAt).toLocaleDateString()
                      : "-"}
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-info"
                        onClick={() => handleViewStatistics(category)}
                        style={{
                          padding: "0.4rem 0.8rem",
                          fontSize: "0.85rem",
                        }}
                      >
                        📊 Stats
                      </button>
                      <button
                        className="btn btn-warning"
                        onClick={() => handleEdit(category)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(category.categoryId)}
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

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? "Edit Category" : "Create Category"}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="e.g., Grammar, Vocabulary, Reading..."
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Optional description..."
              rows={3}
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
              {editingCategory ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Statistics Modal */}
      <Modal
        isOpen={isStatsModalOpen}
        onClose={() => {
          setIsStatsModalOpen(false);
          setSelectedStats(null);
        }}
        title="Category Statistics"
      >
        {selectedStats && (
          <div>
            <div
              style={{
                padding: "1.5rem",
                background: "#f8f9fa",
                borderRadius: "8px",
                marginBottom: "1.5rem",
                textAlign: "center",
              }}
            >
              <h2 style={{ margin: 0, color: "#3498db", fontSize: "3rem" }}>
                {selectedStats.totalQuestions}
              </h2>
              <p
                style={{
                  margin: "0.5rem 0 0",
                  color: "#7f8c8d",
                  fontSize: "1.1rem",
                }}
              >
                Total Questions
              </p>
            </div>

            <h3 style={{ marginBottom: "1rem" }}>By Difficulty:</h3>
            <div style={{ display: "grid", gap: "1rem" }}>
              {(selectedStats.byDifficulty || []).map((item) => {
                const color =
                  item.difficulty === "easy"
                    ? "#27ae60"
                    : item.difficulty === "medium"
                    ? "#f39c12"
                    : item.difficulty === "hard"
                    ? "#e74c3c"
                    : "#95a5a6";

                return (
                  <div
                    key={item.difficulty}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "1rem",
                      background: `${color}15`,
                      border: `2px solid ${color}`,
                      borderRadius: "8px",
                    }}
                  >
                    <span
                      style={{
                        fontWeight: "bold",
                        textTransform: "capitalize",
                        color,
                      }}
                    >
                      {item.difficulty || "Not Set"}
                    </span>
                    <span
                      style={{
                        fontSize: "1.5rem",
                        fontWeight: "bold",
                        color,
                      }}
                    >
                      {item.count}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              className="btn btn-secondary"
              onClick={() => {
                setIsStatsModalOpen(false);
                setSelectedStats(null);
              }}
              style={{ marginTop: "2rem", width: "100%" }}
            >
              Close
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CategoriesPage;
