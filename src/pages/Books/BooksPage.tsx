import React, { useEffect, useState } from "react";
import { booksService, gradesService } from "../../services/apiService";
import type { Book, Grade } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

const BooksPage: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [formData, setFormData] = useState({ name: "", gradeId: "" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [booksData, gradesData] = await Promise.all([
        booksService.getAll(),
        gradesService.getAll(),
      ]);
      setBooks(booksData);
      setGrades(gradesData);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingBook(null);
    setFormData({ name: "", gradeId: "" });
    setIsModalOpen(true);
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setFormData({ name: book.name, gradeId: book.gradeId.toString() });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await booksService.update(editingBook.bookId, {
          name: formData.name,
          gradeId: parseInt(formData.gradeId),
        });
      } else {
        await booksService.create({
          name: formData.name,
          gradeId: parseInt(formData.gradeId),
        });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save book");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;

    try {
      await booksService.delete(id);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete book");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📖 Books Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Create Book
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Grade</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(books || []).length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  <div className="empty-state-icon">📖</div>
                  <p>No books found. Create your first book!</p>
                </td>
              </tr>
            ) : (
              (books || []).map((book) => (
                <tr key={book.bookId}>
                  <td>{book.bookId}</td>
                  <td>{book.name}</td>
                  <td>{book.grade?.name || book.gradeId}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-warning"
                        onClick={() => handleEdit(book)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(book.bookId)}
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
        title={editingBook ? "Edit Book" : "Create Book"}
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
              placeholder="e.g., English 6 - Global Success"
              required
            />
          </div>

          <div className="form-group">
            <label>Grade *</label>
            <select
              value={formData.gradeId}
              onChange={(e) =>
                setFormData({ ...formData, gradeId: e.target.value })
              }
              required
            >
              <option value="">Select a grade</option>
              {(grades || []).map((grade) => (
                <option key={grade.gradeId} value={grade.gradeId}>
                  {grade.name}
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
              {editingBook ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BooksPage;

