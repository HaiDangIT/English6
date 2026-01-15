import React, { useEffect, useState } from "react";
import {
  vocabulariesService,
  lessonsService,
  unitsService,
} from "../../services/apiService";
import type { Vocabulary, Lesson, Unit } from "../../types";
import Modal from "../../components/Modal";
import FileUpload from "../../components/FileUpload";
import "../../styles/common.css";

const VocabulariesPage: React.FC = () => {
  const [vocabularies, setVocabularies] = useState<Vocabulary[]>([]);
  const [allVocabularies, setAllVocabularies] = useState<Vocabulary[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVocabulary, setEditingVocabulary] = useState<Vocabulary | null>(
    null
  );
  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");
  const [formData, setFormData] = useState({
    word: "",
    phonetic: "",
    partOfSpeech: "",
    meaning: "",
    example: "",
    imageUrl: "",
    audioUrl: "",
    level: "A1",
    lessonId: "",
    unitId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLessonId) {
      setVocabularies(
        allVocabularies.filter((v) => v.lessonId === parseInt(selectedLessonId))
      );
    } else {
      setVocabularies(allVocabularies);
    }
  }, [selectedLessonId, allVocabularies]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [vocabData, lessonsData, unitsData] = await Promise.all([
        vocabulariesService.getAll(),
        lessonsService.getAll(),
        unitsService.getAll(),
      ]);
      setAllVocabularies(vocabData);
      setVocabularies(vocabData);
      setLessons(lessonsData.filter((l) => l.lessonType === "vocabulary"));
      setUnits(unitsData);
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
      const data = await vocabulariesService.search(searchKeyword);
      setVocabularies(data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterByLevel = async () => {
    if (!filterLevel) {
      loadData();
      return;
    }
    try {
      setLoading(true);
      const data = await vocabulariesService.getByLevel(filterLevel);
      setVocabularies(data);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Filter failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingVocabulary(null);
    setFormData({
      word: "",
      phonetic: "",
      partOfSpeech: "",
      meaning: "",
      example: "",
      imageUrl: "",
      audioUrl: "",
      level: "A1",
      lessonId: "",
      unitId: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (vocabulary: Vocabulary) => {
    setEditingVocabulary(vocabulary);
    setFormData({
      word: vocabulary.word,
      phonetic: vocabulary.phonetic || "",
      partOfSpeech: vocabulary.partOfSpeech || "",
      meaning: vocabulary.meaning,
      example: vocabulary.example || "",
      imageUrl: vocabulary.imageUrl || "",
      audioUrl: vocabulary.audioUrl || "",
      level: vocabulary.level,
      lessonId: vocabulary.lessonId?.toString() || "",
      unitId: vocabulary.unit?.unitId?.toString() || "",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        word: formData.word,
        phonetic: formData.phonetic || undefined,
        partOfSpeech: formData.partOfSpeech || undefined,
        meaning: formData.meaning,
        example: formData.example || undefined,
        imageUrl: formData.imageUrl || undefined,
        audioUrl: formData.audioUrl || undefined,
        level: formData.level,
        lessonId: formData.lessonId ? parseInt(formData.lessonId) : undefined,
        unitId: formData.unitId ? parseInt(formData.unitId) : undefined,
      };

      if (editingVocabulary) {
        await vocabulariesService.update(
          editingVocabulary.vocabularyId,
          payload
        );
      } else {
        await vocabulariesService.create(payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this vocabulary?"))
      return;
    try {
      await vocabulariesService.delete(id);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📚 Vocabularies Management</h1>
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
            + Add Vocabulary
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filters">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by word or meaning..."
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
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
          >
            <option value="">All Levels</option>
            <option value="A1">A1</option>
            <option value="A2">A2</option>
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
            <option value="C2">C2</option>
          </select>
          <button onClick={handleFilterByLevel} className="btn-secondary">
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
              <th>Word</th>
              <th>Phonetic</th>
              <th>Part of Speech</th>
              <th>Meaning</th>
              <th>Level</th>
              <th>Lesson/Unit</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(vocabularies || []).length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: "center" }}>
                  No vocabularies found
                </td>
              </tr>
            ) : (
              (vocabularies || []).map((vocab) => (
                <tr key={vocab.vocabularyId}>
                  <td>{vocab.vocabularyId}</td>
                  <td>
                    <strong>{vocab.word}</strong>
                  </td>
                  <td>{vocab.phonetic || "-"}</td>
                  <td>{vocab.partOfSpeech || "-"}</td>
                  <td>{vocab.meaning}</td>
                  <td>
                    <span className="badge">{vocab.level}</span>
                  </td>
                  <td>{vocab.lesson?.title || vocab.unit?.title || "-"}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleEdit(vocab)}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(vocab.vocabularyId)}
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
        title={editingVocabulary ? "Edit Vocabulary" : "Add Vocabulary"}
      >
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label>Word *</label>
            <input
              type="text"
              value={formData.word}
              onChange={(e) =>
                setFormData({ ...formData, word: e.target.value })
              }
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phonetic</label>
              <input
                type="text"
                placeholder="/ˈvəʊkæb.jə.lər.i/"
                value={formData.phonetic}
                onChange={(e) =>
                  setFormData({ ...formData, phonetic: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label>Part of Speech</label>
              <select
                value={formData.partOfSpeech}
                onChange={(e) =>
                  setFormData({ ...formData, partOfSpeech: e.target.value })
                }
              >
                <option value="">Select</option>
                <option value="noun">Noun</option>
                <option value="verb">Verb</option>
                <option value="adjective">Adjective</option>
                <option value="adverb">Adverb</option>
                <option value="pronoun">Pronoun</option>
                <option value="preposition">Preposition</option>
                <option value="conjunction">Conjunction</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Meaning *</label>
            <textarea
              value={formData.meaning}
              onChange={(e) =>
                setFormData({ ...formData, meaning: e.target.value })
              }
              required
              rows={3}
            />
          </div>

          <div className="form-group">
            <label>Example</label>
            <textarea
              value={formData.example}
              onChange={(e) =>
                setFormData({ ...formData, example: e.target.value })
              }
              rows={2}
            />
          </div>

          <FileUpload
            label="Image URL"
            accept="image/*"
            value={formData.imageUrl}
            onChange={(url) => setFormData({ ...formData, imageUrl: url })}
            placeholder="https://..."
          />

          <FileUpload
            label="Audio URL"
            accept="audio/*"
            value={formData.audioUrl}
            onChange={(url) => setFormData({ ...formData, audioUrl: url })}
            placeholder="https://..."
          />

          <div className="form-row">
            <div className="form-group">
              <label>Level *</label>
              <select
                value={formData.level}
                onChange={(e) =>
                  setFormData({ ...formData, level: e.target.value })
                }
                required
              >
                <option value="A1">A1 - Beginner</option>
                <option value="A2">A2 - Elementary</option>
                <option value="B1">B1 - Intermediate</option>
                <option value="B2">B2 - Upper Intermediate</option>
                <option value="C1">C1 - Advanced</option>
                <option value="C2">C2 - Proficiency</option>
              </select>
            </div>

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

            <div className="form-group">
              <label>Unit (Optional)</label>
              <select
                value={formData.unitId}
                onChange={(e) =>
                  setFormData({ ...formData, unitId: e.target.value })
                }
              >
                <option value="">None</option>
                {(units || []).map((unit) => (
                  <option key={unit.unitId} value={unit.unitId}>
                    {unit.title}
                  </option>
                ))}
              </select>
            </div>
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
              {editingVocabulary ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VocabulariesPage;
