import React, { useEffect, useState } from "react";
import {
  questionsService,
  lessonsService,
  categoriesService,
} from "../../services/apiService";
import type { Question, Lesson, Category, QuestionType } from "../../types";
import Modal from "../../components/Modal";
import QuestionForm from "../../components/QuestionForm";
import QuestionPreview from "../../components/QuestionPreview";
import "../../styles/common.css";

const QuestionsPage: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [filterType, setFilterType] = useState<QuestionType | "">("");
  const [filterDifficulty, setFilterDifficulty] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<number | "">("");

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [lessonsData, categoriesData] = await Promise.all([
        lessonsService.getAll(),
        categoriesService.getAll(),
      ]);
      setLessons(Array.isArray(lessonsData) ? lessonsData : []);
      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      setError("");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const loadQuestionsByLesson = async (lessonId: number) => {
    try {
      setLoading(true);
      const data = await questionsService.getByLesson(lessonId);
      setQuestions(Array.isArray(data) ? data : []);
      setSelectedLessonId(lessonId);
      setError("");
      setSuccessMessage("");
    } catch (err: any) {
      console.error("Failed to load questions:", err);
      setError(err.response?.data?.message || "Failed to load questions");
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredQuestions = () => {
    let filtered = questions || [];

    if (filterType) {
      filtered = filtered.filter((q) => q.questionType === filterType);
    }

    if (filterDifficulty) {
      filtered = filtered.filter((q) => q.difficulty === filterDifficulty);
    }

    if (filterCategory) {
      filtered = filtered.filter((q) =>
        q.questionCategories?.some((qc) => qc.categoryId === filterCategory)
      );
    }

    return filtered;
  };

  const handleCreate = () => {
    setEditingQuestion(null);
    setIsModalOpen(true);
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setIsModalOpen(true);
  };

  const handlePreview = (question: Question) => {
    setPreviewQuestion(question);
    setIsPreviewOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (editingQuestion) {
        await questionsService.update(editingQuestion.questionId, data);
        setSuccessMessage("Question updated successfully!");
      } else {
        await questionsService.create(data);
        setSuccessMessage("Question created successfully!");
      }
      setIsModalOpen(false);
      setEditingQuestion(null);
      if (selectedLessonId) {
        loadQuestionsByLesson(selectedLessonId);
      }

      // Clear success message after 3s
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Failed to save question. Check your input."
      );
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this question?"))
      return;

    try {
      await questionsService.delete(id);
      setSuccessMessage("Question deleted successfully!");
      if (selectedLessonId) {
        loadQuestionsByLesson(selectedLessonId);
      }
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete question");
    }
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case "easy":
        return "#27ae60";
      case "medium":
        return "#f39c12";
      case "hard":
        return "#e74c3c";
      default:
        return "#95a5a6";
    }
  };

  const getTypeLabel = (type: QuestionType) => {
    const labels: Record<QuestionType, string> = {
      phonetics_pronunciation: "Pronunciation",
      phonetics_stress: "Stress",
      multiple_choice: "MCQ",
      fill_in_blank: "Fill Blank",
      word_form: "Word Form",
      verb_tenses: "Verb Tenses",
      true_false: "T/F",
      reading_comprehension: "Reading",
      cloze_test: "Cloze",
      sentence_transformation: "Transform",
      word_arrangement: "Arrange",
      paragraph_writing: "Writing",
      listening_fill_blank: "Listen Fill",
      listening_multiple_choice: "Listen MCQ",
      listening_true_false: "Listen T/F",
      matching: "Matching",
      speaking_response: "Speaking",
      dialogue_completion: "Dialogue",
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  const filteredQuestions = getFilteredQuestions();

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>❓ Questions Management</h1>
        {selectedLessonId && (
          <button className="btn btn-primary" onClick={handleCreate}>
            + Create Question
          </button>
        )}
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

      {/* Lesson Selector */}
      <div style={{ marginBottom: "2rem" }}>
        <label
          style={{ fontWeight: 600, display: "block", marginBottom: "0.5rem" }}
        >
          Select Lesson:
        </label>
        <select
          style={{
            padding: "0.75rem",
            border: "1px solid #ddd",
            borderRadius: "5px",
            fontSize: "1rem",
            minWidth: "400px",
          }}
          value={selectedLessonId || ""}
          onChange={(e) => {
            const lessonId = parseInt(e.target.value);
            loadQuestionsByLesson(lessonId);
            // Reset filters
            setFilterType("");
            setFilterDifficulty("");
            setFilterCategory("");
          }}
        >
          <option value="">-- Select a lesson --</option>
          {(lessons || []).map((lesson) => (
            <option key={lesson.lessonId} value={lesson.lessonId}>
              {lesson.title} ({lesson.lessonType}) - {lesson.unit?.title}
            </option>
          ))}
        </select>
      </div>

      {selectedLessonId && (
        <>
          {/* Filters */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "1rem",
              marginBottom: "1.5rem",
              padding: "1rem",
              background: "#f8f9fa",
              borderRadius: "5px",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontWeight: 500,
                }}
              >
                Filter by Type:
              </label>
              <select
                value={filterType}
                onChange={(e) =>
                  setFilterType(e.target.value as QuestionType | "")
                }
                style={{
                  width: "100%",
                  padding: "0.5rem",
                  borderRadius: "5px",
                  border: "1px solid #ddd",
                }}
              >
                <option value="">All Types</option>
                <optgroup label="Phonetics">
                  <option value="phonetics_pronunciation">Pronunciation</option>
                  <option value="phonetics_stress">Stress</option>
                </optgroup>
                <optgroup label="Grammar & Vocab">
                  <option value="multiple_choice">Multiple Choice</option>
                  <option value="fill_in_blank">Fill Blank</option>
                  <option value="word_form">Word Form</option>
                  <option value="verb_tenses">Verb Tenses</option>
                </optgroup>
                <optgroup label="Reading">
                  <option value="true_false">True/False</option>
                  <option value="reading_comprehension">Reading</option>
                  <option value="cloze_test">Cloze Test</option>
                </optgroup>
                <optgroup label="Writing">
                  <option value="sentence_transformation">Transform</option>
                  <option value="word_arrangement">Arrange</option>
                  <option value="paragraph_writing">Writing</option>
                </optgroup>
                <optgroup label="Listening">
                  <option value="listening_fill_blank">Listen Fill</option>
                  <option value="listening_multiple_choice">Listen MCQ</option>
                  <option value="listening_true_false">Listen T/F</option>
                </optgroup>
                <optgroup label="Speaking">
                  <option value="matching">Matching</option>
                  <option value="speaking_response">Speaking</option>
                  <option value="dialogue_completion">Dialogue</option>
                </optgroup>
              </select>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontWeight: 500,
                }}
              >
                Filter by Difficulty:
              </label>
              <select
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.5rem",
                  borderRadius: "5px",
                  border: "1px solid #ddd",
                }}
              >
                <option value="">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontWeight: 500,
                }}
              >
                Filter by Category:
              </label>
              <select
                value={filterCategory}
                onChange={(e) =>
                  setFilterCategory(
                    e.target.value ? parseInt(e.target.value) : ""
                  )
                }
                style={{
                  width: "100%",
                  padding: "0.5rem",
                  borderRadius: "5px",
                  border: "1px solid #ddd",
                }}
              >
                <option value="">All Categories</option>
                {(categories || []).map((cat) => (
                  <option key={cat.categoryId} value={cat.categoryId}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Summary */}
          <div
            style={{
              display: "flex",
              gap: "1rem",
              marginBottom: "1rem",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                padding: "0.75rem 1rem",
                background: "#3498db",
                color: "white",
                borderRadius: "5px",
              }}
            >
              <strong>Total:</strong> {(questions || []).length} questions
            </div>
            <div
              style={{
                padding: "0.75rem 1rem",
                background: "#9b59b6",
                color: "white",
                borderRadius: "5px",
              }}
            >
              <strong>Showing:</strong> {(filteredQuestions || []).length}{" "}
              questions
            </div>
          </div>

          {/* Questions Table */}
          <div className="data-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Order</th>
                  <th>Type</th>
                  <th>Question Text</th>
                  <th>Difficulty</th>
                  <th>Points</th>
                  <th>Categories</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {!filteredQuestions || (filteredQuestions || []).length === 0 ? (
                  <tr>
                    <td colSpan={8} className="empty-state">
                      <div className="empty-state-icon">❓</div>
                      <p>No questions found.</p>
                    </td>
                  </tr>
                ) : (
                  (filteredQuestions || []).map((question) => (
                    <tr key={question.questionId}>
                      <td>{question.questionId}</td>
                      <td>
                        <span
                          style={{
                            padding: "0.25rem 0.5rem",
                            background: "#ecf0f1",
                            borderRadius: "3px",
                            fontWeight: "bold",
                          }}
                        >
                          #{question.orderNumber}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            padding: "0.35rem 0.6rem",
                            borderRadius: "4px",
                            background: "#9b59b6",
                            color: "white",
                            fontSize: "0.8rem",
                            fontWeight: 500,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {getTypeLabel(question.questionType)}
                        </span>
                      </td>
                      <td
                        style={{
                          maxWidth: "300px",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                        title={question.questionText}
                      >
                        {question.questionText || question.instruction}
                      </td>
                      <td>
                        {question.difficulty ? (
                          <span
                            style={{
                              padding: "0.25rem 0.5rem",
                              borderRadius: "3px",
                              background: getDifficultyColor(
                                question.difficulty
                              ),
                              color: "white",
                              fontSize: "0.85rem",
                              textTransform: "capitalize",
                            }}
                          >
                            {question.difficulty}
                          </span>
                        ) : (
                          <span style={{ color: "#95a5a6" }}>-</span>
                        )}
                      </td>
                      <td>
                        <span
                          style={{
                            padding: "0.25rem 0.5rem",
                            background: "#3498db",
                            color: "white",
                            borderRadius: "3px",
                            fontSize: "0.85rem",
                          }}
                        >
                          {question.points}
                        </span>
                      </td>
                      <td>
                        {question.questionCategories &&
                        question.questionCategories.length > 0 ? (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "0.25rem",
                            }}
                          >
                            {(question.questionCategories || []).map((qc) => (
                              <span
                                key={qc.categoryId}
                                style={{
                                  padding: "0.2rem 0.4rem",
                                  background: "#e3f2fd",
                                  borderRadius: "3px",
                                  fontSize: "0.75rem",
                                }}
                              >
                                {qc.category?.name}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ color: "#95a5a6" }}>-</span>
                        )}
                      </td>
                      <td>
                        <div className="actions">
                          <button
                            className="btn btn-info"
                            onClick={() => handlePreview(question)}
                            style={{
                              padding: "0.4rem 0.8rem",
                              fontSize: "0.85rem",
                            }}
                          >
                            👁️ View
                          </button>
                          <button
                            className="btn btn-warning"
                            onClick={() => handleEdit(question)}
                            style={{
                              padding: "0.4rem 0.8rem",
                              fontSize: "0.85rem",
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleDelete(question.questionId)}
                            style={{
                              padding: "0.4rem 0.8rem",
                              fontSize: "0.85rem",
                            }}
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
        </>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingQuestion(null);
        }}
        title={editingQuestion ? "Edit Question" : "Create New Question"}
      >
        <QuestionForm
          question={editingQuestion}
          lessons={lessons}
          categories={categories}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setIsModalOpen(false);
            setEditingQuestion(null);
          }}
        />
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={isPreviewOpen}
        onClose={() => {
          setIsPreviewOpen(false);
          setPreviewQuestion(null);
        }}
        title="Question Preview"
      >
        {previewQuestion && (
          <QuestionPreview
            question={previewQuestion}
            onClose={() => {
              setIsPreviewOpen(false);
              setPreviewQuestion(null);
            }}
            onEdit={() => {
              setIsPreviewOpen(false);
              handleEdit(previewQuestion);
            }}
          />
        )}
      </Modal>
    </div>
  );
};

export default QuestionsPage;

