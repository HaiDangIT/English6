import React, { useEffect, useState } from "react";
import { unitsService, booksService } from "../../services/apiService";
import type { Unit, Book } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

const UnitsPage: React.FC = () => {
  const [units, setUnits] = useState<Unit[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    imageUrl: "",
    orderNumber: "",
    bookId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [unitsData, booksData] = await Promise.all([
        unitsService.getAll(),
        booksService.getAll(),
      ]);
      setUnits(unitsData);
      setBooks(booksData);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingUnit(null);
    setFormData({
      title: "",
      description: "",
      imageUrl: "",
      orderNumber: "",
      bookId: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (unit: Unit) => {
    setEditingUnit(unit);
    setFormData({
      title: unit.title,
      description: unit.description || "",
      imageUrl: unit.imageUrl || "",
      orderNumber: unit.orderNumber.toString(),
      bookId: unit.bookId.toString(),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        title: formData.title,
        description: formData.description || undefined,
        imageUrl: formData.imageUrl || undefined,
        orderNumber: parseInt(formData.orderNumber),
        bookId: parseInt(formData.bookId),
      };

      if (editingUnit) {
        await unitsService.update(editingUnit.unitId, data);
      } else {
        await unitsService.create(data);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save unit");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this unit?")) return;

    try {
      await unitsService.delete(id);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete unit");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📝 Units Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Create Unit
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
              <th>Book</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(units || []).length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-state">
                  <div className="empty-state-icon">📝</div>
                  <p>No units found. Create your first unit!</p>
                </td>
              </tr>
            ) : (
              (units || []).map((unit) => (
                <tr key={unit.unitId}>
                  <td>{unit.unitId}</td>
                  <td>{unit.orderNumber}</td>
                  <td>{unit.title}</td>
                  <td>{unit.book?.name || unit.bookId}</td>
                  <td>
                    {unit.description
                      ? unit.description.substring(0, 50) + "..."
                      : "-"}
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-warning"
                        onClick={() => handleEdit(unit)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(unit.unitId)}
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
        title={editingUnit ? "Edit Unit" : "Create Unit"}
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
              placeholder="e.g., My New School"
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
              placeholder="Unit description..."
            />
          </div>

          <div className="form-group">
            <label>Image URL</label>
            <input
              type="text"
              value={formData.imageUrl}
              onChange={(e) =>
                setFormData({ ...formData, imageUrl: e.target.value })
              }
              placeholder="https://example.com/image.jpg"
            />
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
            <label>Book *</label>
            <select
              value={formData.bookId}
              onChange={(e) =>
                setFormData({ ...formData, bookId: e.target.value })
              }
              required
            >
              <option value="">Select a book</option>
              {(books || []).map((book) => (
                <option key={book.bookId} value={book.bookId}>
                  {book.name}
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
              {editingUnit ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UnitsPage;

