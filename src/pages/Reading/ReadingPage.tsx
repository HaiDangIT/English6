import React, { useEffect, useState } from "react";
import { readingsService, lessonsService } from "../../services/apiService";
import type { ReadingContent, Lesson } from "../../types";
import Modal from "../../components/Modal";
import FileUpload from "../../components/FileUpload";
import "../../styles/common.css";

const ReadingPage: React.FC = () => {
  const [readings, setReadings] = useState<ReadingContent[]>([]);
  const [allReadings, setAllReadings] = useState<ReadingContent[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReading, setEditingReading] = useState<ReadingContent | null>(
    null
  );
  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    imageUrl: "",
    topic: "",
    difficulty: "easy" as "easy" | "medium" | "hard",
    lessonId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLessonId) {
      setReadings(
        allReadings.filter((r) => r.lessonId === parseInt(selectedLessonId))
      );
    } else {
      setReadings(allReadings);
    }
  }, [selectedLessonId, allReadings]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [readingsData, lessonsData] = await Promise.all([
        readingsService.getAll(),
        lessonsService.getAll(),
      ]);
      setAllReadings(readingsData);
      setReadings(readingsData);
      setLessons(lessonsData.filter((l) => l.lessonType === "reading"));
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      loadData();
      return;
    }
    try {
      setLoading(true);
      const data = await readingsService.search(searchKeyword);
      setReadings(data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterByDifficulty = async () => {
    if (!filterDifficulty) {
      loadData();
      return;
    }
    try {
      setLoading(true);
      const data = await readingsService.getByDifficulty(filterDifficulty);
      setReadings(data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Filter failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingReading(null);
    setFormData({
      title: "",
      content: "",
      imageUrl: "",
      topic: "",
      difficulty: "easy",
      lessonId: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (reading: ReadingContent) => {
    setEditingReading(reading);
    setFormData({
      title: reading.title,
      content: reading.content,
      imageUrl: reading.imageUrl || "",
      topic: reading.topic || "",
      difficulty: reading.difficulty,
      lessonId: reading.lessonId?.toString() || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: formData.title,
        content: formData.content,
        imageUrl: formData.imageUrl || undefined,
        topic: formData.topic || undefined,
        difficulty: formData.difficulty,
        lessonId: formData.lessonId ? parseInt(formData.lessonId) : undefined,
      };

      if (editingReading) {
        await readingsService.update(editingReading.readingId, payload);
      } else {
        await readingsService.create(payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id: number) => {
    if (
      !window.confirm("Are you sure you want to delete this reading content?")
    )
      return;
    try {
      await readingsService.delete(id);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "#2ecc71";
      case "medium":
        return "#f39c12";
      case "hard":
        return "#e74c3c";
      default:
        return "#95a5a6";
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📖 Reading Contents Management</h1>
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
          <button onClick={handleCreate} className="btn-primary">
            + Add Reading
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by title or content..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          />
          <button onClick={handleSearch} className="btn-secondary">
            🔍 Search
          </button>
        </div>

        <div className="filter-group">
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <button onClick={handleFilterByDifficulty} className="btn-secondary">
            Filter
          </button>
          <button onClick={loadData} className="btn-secondary">
            Reset
          </button>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Topic</th>
              <th>Difficulty</th>
              <th>Word Count</th>
              <th>Est. Time</th>
              <th>Lesson</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(readings || []).length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: "center" }}>
                  No reading contents found
                </td>
              </tr>
            ) : (
              (readings || []).map((reading) => (
                <tr key={reading.readingId}>
                  <td>{reading.readingId}</td>
                  <td>
                    <strong>{reading.title}</strong>
                  </td>
                  <td>{reading.topic || "-"}</td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        backgroundColor: getDifficultyColor(reading.difficulty),
                      }}
                    >
                      {reading.difficulty}
                    </span>
                  </td>
                  <td>{reading.wordCount} words</td>
                  <td>{reading.estimatedTime} min</td>
                  <td>{reading.lesson?.title || "-"}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleEdit(reading)}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(reading.readingId)}
                        className="btn-delete"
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
        title={editingReading ? "Edit Reading Content" : "Add Reading Content"}
      >
        <form onSubmit={handleSubmit} className="form">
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
            <label>Content *</label>
            <textarea
              value={formData.content}
              onChange={(e) =>
                setFormData({ ...formData, content: e.target.value })
              }
              required
              rows={10}
              placeholder="Enter the reading content here..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Topic</label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) =>
                  setFormData({ ...formData, topic: e.target.value })
                }
                placeholder="e.g., Science, History, Literature"
              />
            </div>

            <div className="form-group">
              <label>Difficulty *</label>
              <select
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    difficulty: e.target.value as "easy" | "medium" | "hard",
                  })
                }
                required
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          </div>

          <FileUpload
            label="Image URL"
            accept="image/*"
            value={formData.imageUrl}
            onChange={(url) => setFormData({ ...formData, imageUrl: url })}
            placeholder="https://..."
          />

          <div className="form-group">
            <label>Lesson (Optional)</label>
            <select
              value={formData.lessonId}
              onChange={(e) =>
                setFormData({ ...formData, lessonId: e.target.value })
              }
            >
              <option value="">None</option>
              {(lessons || []).map((lesson) => (
                <option key={lesson.lessonId} value={lesson.lessonId}>
                  {lesson.title}
                </option>
              ))}
            </select>
          </div>

          <div className="form-info">
            <p>
              ℹ️ Word count and estimated reading time will be calculated
              automatically.
            </p>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingReading ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ReadingPage;
