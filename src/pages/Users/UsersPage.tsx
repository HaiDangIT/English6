import React, { useEffect, useState } from "react";
import { usersService } from "../../services/apiService";
import type { User } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    xp: "",
    level: "",
    streakCount: "",
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await usersService.getAll();
      setUsers(data);
      setError("");
    } catch (err: any) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      fullName: user.fullName,
      email: user.email,
      xp: user.xp.toString(),
      level: user.level.toString(),
      streakCount: user.streakCount.toString(),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      const data = {
        fullName: formData.fullName,
        email: formData.email,
        xp: parseInt(formData.xp),
        level: parseInt(formData.level),
        streakCount: parseInt(formData.streakCount),
      };

      await usersService.update(editingUser.userId, data);
      setSuccessMessage("User updated successfully!");
      setIsModalOpen(false);
      loadUsers();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          "Failed to update user"
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this user? This action is irreversible and will delete all user data, progress, and achievements."
      )
    )
      return;

    try {
      await usersService.delete(id);
      setSuccessMessage("User deleted successfully!");
      loadUsers();
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          "Failed to delete user"
      );
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>👥 Users Management</h1>
      </div>

      {error && <div className="error-message">{error}</div>}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Full Name</th>
              <th>Level</th>
              <th>XP</th>
              <th>Streak</th>
              <th>Roles</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(users || []).length === 0 ? (
              <tr>
                <td colSpan={8} className="empty-state">
                  <div className="empty-state-icon">👥</div>
                  <p>No users found.</p>
                </td>
              </tr>
            ) : (
              (users || []).map((user) => (
                <tr key={user.userId}>
                  <td>{user.email}</td>
                  <td>{user.fullName}</td>
                  <td>{user.level}</td>
                  <td>{user.xp.toLocaleString()}</td>
                  <td>{user.streakCount} 🔥</td>
                  <td>
                    {user.userRoles?.map((ur) => ur.role.name).join(", ") ||
                      "N/A"}
                  </td>
                  <td>
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString()
                      : "N/A"}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleEdit(user)}
                      style={{ marginRight: "0.5rem" }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(user.userId)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingUser(null);
        }}
        title="Edit User"
      >
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>XP</label>
            <input
              type="number"
              value={formData.xp}
              onChange={(e) => setFormData({ ...formData, xp: e.target.value })}
              required
              min="0"
            />
          </div>

          <div className="form-group">
            <label>Level</label>
            <input
              type="number"
              value={formData.level}
              onChange={(e) =>
                setFormData({ ...formData, level: e.target.value })
              }
              required
              min="1"
            />
          </div>

          <div className="form-group">
            <label>Streak Count</label>
            <input
              type="number"
              value={formData.streakCount}
              onChange={(e) =>
                setFormData({ ...formData, streakCount: e.target.value })
              }
              required
              min="0"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                setEditingUser(null);
              }}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Update User
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UsersPage;

