import React, { useEffect, useState } from "react";
import { claimsService } from "../../services/apiService";
import type { Claim } from "../../types";
import Modal from "../../components/Modal";
import "../../styles/common.css";

const ClaimsPage: React.FC = () => {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClaim, setEditingClaim] = useState<Claim | null>(null);
  const [formData, setFormData] = useState({ code: "", description: "" });

  useEffect(() => {
    loadClaims();
  }, []);

  const loadClaims = async () => {
    try {
      setLoading(true);
      const data = await claimsService.getAll();
      setClaims(data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load claims");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingClaim(null);
    setFormData({ code: "", description: "" });
    setIsModalOpen(true);
  };

  const handleEdit = (claim: Claim) => {
    setEditingClaim(claim);
    setFormData({ code: claim.code, description: claim.description || "" });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingClaim) {
        await claimsService.update(editingClaim.claimId, formData);
      } else {
        await claimsService.create(formData);
      }
      setIsModalOpen(false);
      loadClaims();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save claim");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this claim?")) return;

    try {
      await claimsService.delete(id);
      loadClaims();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete claim");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🔑 Claims Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          + Create Claim
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Code</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(claims || []).length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  <div className="empty-state-icon">🔑</div>
                  <p>No claims found.</p>
                </td>
              </tr>
            ) : (
              (claims || []).map((claim) => (
                <tr key={claim.claimId}>
                  <td>{claim.claimId}</td>
                  <td>{claim.code}</td>
                  <td>{claim.description || "-"}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn btn-warning"
                        onClick={() => handleEdit(claim)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(claim.claimId)}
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
        title={editingClaim ? "Edit Claim" : "Create Claim"}
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Code *</label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
              placeholder="e.g., DO_LESSON"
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
              placeholder="Claim description..."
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
              {editingClaim ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ClaimsPage;

