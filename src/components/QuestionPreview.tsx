import React from "react";
import type { Question } from "../types";

interface QuestionPreviewProps {
  question: Question;
  onClose: () => void;
  onEdit?: () => void;
}

const QuestionPreview: React.FC<QuestionPreviewProps> = ({
  question,
  onClose,
  onEdit,
}) => {
  const renderQuestionContent = () => {
    const { questionType, contentJson, correctAnswer } = question;

    switch (questionType) {
      case "phonetics_pronunciation":
        return (
          <div>
            <h4>📢 Pronunciation</h4>
            <p>{question.questionText}</p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.5rem",
              }}
            >
              {contentJson.options?.map((opt: any) => (
                <div
                  key={opt.id}
                  style={{
                    padding: "0.75rem",
                    border:
                      correctAnswer === opt.id
                        ? "2px solid #27ae60"
                        : "1px solid #ddd",
                    borderRadius: "5px",
                    background: correctAnswer === opt.id ? "#d4edda" : "white",
                  }}
                >
                  <strong>{opt.id}.</strong>{" "}
                  <span style={{ textDecoration: "underline" }}>
                    {opt.underlined}
                  </span>{" "}
                  in <strong>{opt.word}</strong>{" "}
                  {opt.pronunciation && `(${opt.pronunciation})`}
                </div>
              ))}
            </div>
          </div>
        );

      case "phonetics_stress":
        return (
          <div>
            <h4>🎵 Stress Pattern</h4>
            <p>{question.questionText}</p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.5rem",
              }}
            >
              {contentJson.options?.map((opt: any) => (
                <div
                  key={opt.id}
                  style={{
                    padding: "0.75rem",
                    border:
                      correctAnswer === opt.id
                        ? "2px solid #27ae60"
                        : "1px solid #ddd",
                    borderRadius: "5px",
                    background: correctAnswer === opt.id ? "#d4edda" : "white",
                  }}
                >
                  <strong>{opt.id}.</strong> <strong>{opt.word}</strong>
                </div>
              ))}
            </div>
          </div>
        );

      case "multiple_choice":
      case "reading_comprehension":
      case "listening_multiple_choice":
        return (
          <div>
            <h4>
              {questionType === "listening_multiple_choice"
                ? "🎧 Listening Multiple Choice"
                : questionType === "reading_comprehension"
                ? "📖 Reading Comprehension"
                : "📝 Multiple Choice"}
            </h4>
            {contentJson.passage && (
              <div
                style={{
                  padding: "1rem",
                  background: "#f8f9fa",
                  borderRadius: "5px",
                  marginBottom: "1rem",
                }}
              >
                <strong>Passage:</strong>
                <p>{contentJson.passage}</p>
              </div>
            )}
            <p>
              <strong>Q:</strong> {question.questionText}
            </p>
            <div style={{ marginLeft: "1rem" }}>
              {contentJson.options?.map((opt: any) => (
                <div
                  key={opt.id}
                  style={{
                    padding: "0.5rem",
                    marginBottom: "0.25rem",
                    background:
                      correctAnswer === opt.id ? "#d4edda" : "transparent",
                    fontWeight: correctAnswer === opt.id ? "bold" : "normal",
                  }}
                >
                  {opt.id}. {opt.text}
                  {correctAnswer === opt.id && " ✓"}
                </div>
              ))}
            </div>
          </div>
        );

      case "fill_in_blank":
      case "verb_tenses":
      case "listening_fill_blank":
        return (
          <div>
            <h4>
              {questionType === "listening_fill_blank"
                ? "🎧 Listening Fill Blank"
                : "✏️ Fill in the Blank"}
            </h4>
            <p>{question.questionText}</p>
            <div
              style={{
                marginTop: "1rem",
                padding: "1rem",
                background: "#d4edda",
                borderRadius: "5px",
              }}
            >
              <strong>Correct Answers:</strong>
              <ul style={{ marginTop: "0.5rem", marginBottom: 0 }}>
                {contentJson.blanks?.map((blank: any) => (
                  <li key={blank.position}>
                    Blank {blank.position}:{" "}
                    <strong>{blank.acceptedAnswers?.join(" / ")}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );

      case "word_form":
        return (
          <div>
            <h4>🔤 Word Form</h4>
            <p>{question.questionText}</p>
            <div style={{ marginTop: "1rem" }}>
              <p>
                <strong>Base word:</strong> {contentJson.word} (
                {contentJson.partOfSpeech})
              </p>
              <p>
                <strong>Target form:</strong> {contentJson.targetForm}
              </p>
              <p
                style={{
                  padding: "0.75rem",
                  background: "#d4edda",
                  borderRadius: "5px",
                }}
              >
                <strong>Answer:</strong>{" "}
                {contentJson.acceptedAnswers?.join(" / ")}
              </p>
            </div>
          </div>
        );

      case "true_false":
      case "listening_true_false":
        return (
          <div>
            <h4>
              {questionType === "listening_true_false"
                ? "🎧 Listening True/False"
                : "✔️ True/False"}
            </h4>
            {contentJson.passage && (
              <div
                style={{
                  padding: "1rem",
                  background: "#f8f9fa",
                  borderRadius: "5px",
                  marginBottom: "1rem",
                }}
              >
                <strong>Passage:</strong>
                <p>{contentJson.passage}</p>
              </div>
            )}
            <p>
              <strong>Statement:</strong> {contentJson.statement}
            </p>
            <div
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                background: correctAnswer ? "#d4edda" : "#f8d7da",
                borderRadius: "5px",
              }}
            >
              <strong>Answer:</strong> {correctAnswer ? "TRUE ✓" : "FALSE ✗"}
            </div>
          </div>
        );

      case "cloze_test":
        return (
          <div>
            <h4>📄 Cloze Test</h4>
            <p>{question.questionText}</p>
            <div
              style={{
                padding: "1rem",
                background: "#f8f9fa",
                borderRadius: "5px",
                marginBottom: "1rem",
                whiteSpace: "pre-wrap",
              }}
            >
              {contentJson.passage}
            </div>
            <div>
              <strong>Blanks:</strong>
              {contentJson.blanks?.map((blank: any, idx: number) => (
                <div
                  key={idx}
                  style={{
                    marginTop: "0.5rem",
                    padding: "0.5rem",
                    background: "#e8f5e9",
                  }}
                >
                  <strong>Blank {blank.position}:</strong>
                  <div style={{ marginLeft: "1rem" }}>
                    {blank.options?.map((opt: any) => (
                      <div key={opt.id}>
                        {opt.id}. {opt.text}
                        {correctAnswer?.[blank.position.toString()] ===
                          opt.id && " ✓"}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "sentence_transformation":
        return (
          <div>
            <h4>🔄 Sentence Transformation</h4>
            <p>
              <strong>Original:</strong> {contentJson.originalSentence}
            </p>
            <p>
              <strong>Start with:</strong> <em>{contentJson.startWith}</em>
            </p>
            <p>
              <strong>Grammar point:</strong> {contentJson.grammarPoint}
            </p>
            <div
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                background: "#d4edda",
                borderRadius: "5px",
              }}
            >
              <strong>Accepted answers:</strong>
              <ul style={{ marginTop: "0.5rem", marginBottom: 0 }}>
                {contentJson.acceptedAnswers?.map(
                  (ans: string, idx: number) => (
                    <li key={idx}>{ans}</li>
                  )
                )}
              </ul>
            </div>
          </div>
        );

      case "word_arrangement":
        return (
          <div>
            <h4>🔀 Word Arrangement</h4>
            <p>{question.questionText}</p>
            <div
              style={{
                padding: "1rem",
                background: "#f8f9fa",
                borderRadius: "5px",
                marginBottom: "1rem",
              }}
            >
              <strong>Words:</strong>{" "}
              {contentJson.words?.map((word: string, idx: number) => (
                <span
                  key={idx}
                  style={{
                    display: "inline-block",
                    padding: "0.25rem 0.5rem",
                    margin: "0.25rem",
                    background: "#e3f2fd",
                    borderRadius: "3px",
                  }}
                >
                  {word}
                </span>
              ))}
            </div>
            <div
              style={{
                padding: "0.75rem",
                background: "#d4edda",
                borderRadius: "5px",
              }}
            >
              <strong>Correct sentence:</strong> {correctAnswer}
            </div>
          </div>
        );

      case "paragraph_writing":
        return (
          <div>
            <h4>✍️ Paragraph Writing</h4>
            <p>{question.questionText}</p>
            <p>
              <strong>Topic:</strong> {contentJson.topic}
            </p>
            <p>
              <strong>Word count:</strong> {contentJson.minWords} -{" "}
              {contentJson.maxWords} words
            </p>
            <div style={{ marginTop: "1rem" }}>
              <strong>Guidelines:</strong>
              <ul>
                {contentJson.guidelines?.map((guide: string, idx: number) => (
                  <li key={idx}>{guide}</li>
                ))}
              </ul>
            </div>
            {contentJson.rubric && (
              <div
                style={{
                  marginTop: "1rem",
                  padding: "0.75rem",
                  background: "#fff3cd",
                  borderRadius: "5px",
                }}
              >
                <strong>Rubric:</strong>
                <ul style={{ marginTop: "0.5rem", marginBottom: 0 }}>
                  <li>Content: {contentJson.rubric.content}%</li>
                  <li>Grammar: {contentJson.rubric.grammar}%</li>
                  <li>Vocabulary: {contentJson.rubric.vocabulary}%</li>
                  <li>Organization: {contentJson.rubric.organization}%</li>
                </ul>
              </div>
            )}
          </div>
        );

      case "matching":
        return (
          <div>
            <h4>🔗 Matching</h4>
            <p>{question.questionText}</p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              <div>
                <strong>Column A:</strong>
                <div style={{ marginTop: "0.5rem" }}>
                  {contentJson.columnA?.map((item: any) => (
                    <div
                      key={item.id}
                      style={{
                        padding: "0.5rem",
                        marginBottom: "0.25rem",
                        background: "#e3f2fd",
                        borderRadius: "3px",
                      }}
                    >
                      {item.id}. {item.text}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <strong>Column B:</strong>
                <div style={{ marginTop: "0.5rem" }}>
                  {contentJson.columnB?.map((item: any) => (
                    <div
                      key={item.id}
                      style={{
                        padding: "0.5rem",
                        marginBottom: "0.25rem",
                        background: "#e8f5e9",
                        borderRadius: "3px",
                      }}
                    >
                      {item.id}. {item.text}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                background: "#d4edda",
                borderRadius: "5px",
              }}
            >
              <strong>Correct matches:</strong>
              <ul style={{ marginTop: "0.5rem", marginBottom: 0 }}>
                {Object.entries(correctAnswer || {}).map(([key, value]) => (
                  <li key={key}>
                    {key} → {value as string}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );

      case "speaking_response":
        return (
          <div>
            <h4>🎤 Speaking Response</h4>
            <p>{question.questionText}</p>
            <p>
              <strong>Prompt:</strong> {contentJson.prompt}
            </p>
            <p>
              <strong>Duration:</strong> {contentJson.minDuration}s -{" "}
              {contentJson.maxDuration}s
            </p>
            <div
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                background: "#fff3cd",
                borderRadius: "5px",
              }}
            >
              ⚠️ <strong>Note:</strong> This question requires manual grading by
              teacher.
            </div>
          </div>
        );

      case "dialogue_completion":
        return (
          <div>
            <h4>💬 Dialogue Completion</h4>
            <p>{question.questionText}</p>
            <div
              style={{
                padding: "1rem",
                background: "#f8f9fa",
                borderRadius: "5px",
                marginBottom: "1rem",
              }}
            >
              {contentJson.dialogue?.map((line: any, idx: number) => (
                <div key={idx} style={{ marginBottom: "0.5rem" }}>
                  <strong>{line.speaker}:</strong>{" "}
                  {line.isBlank ? (
                    <span style={{ color: "#e74c3c" }}>
                      ___________ (Blank)
                    </span>
                  ) : (
                    line.text
                  )}
                </div>
              ))}
            </div>
            <div
              style={{
                padding: "0.75rem",
                background: "#d4edda",
                borderRadius: "5px",
              }}
            >
              <strong>Accepted answers for blanks:</strong>
              <ul style={{ marginTop: "0.5rem", marginBottom: 0 }}>
                {Object.entries(contentJson.acceptedAnswers || {}).map(
                  ([key, value]) => (
                    <li key={key}>
                      Blank {key}: {(value as string[]).join(" / ")}
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        );

      default:
        return (
          <div>
            <p>Preview not available for this question type.</p>
            <pre
              style={{
                background: "#f8f9fa",
                padding: "1rem",
                borderRadius: "5px",
                overflow: "auto",
              }}
            >
              {JSON.stringify(contentJson, null, 2)}
            </pre>
          </div>
        );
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

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          marginBottom: "1rem",
        }}
      >
        <div>
          <h3 style={{ margin: 0 }}>Question #{question.questionId}</h3>
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              marginTop: "0.5rem",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                padding: "0.25rem 0.75rem",
                background: "#9b59b6",
                color: "white",
                borderRadius: "15px",
                fontSize: "0.85rem",
              }}
            >
              {question.questionType}
            </span>
            {question.difficulty && (
              <span
                style={{
                  padding: "0.25rem 0.75rem",
                  background: getDifficultyColor(question.difficulty),
                  color: "white",
                  borderRadius: "15px",
                  fontSize: "0.85rem",
                }}
              >
                {question.difficulty}
              </span>
            )}
            <span
              style={{
                padding: "0.25rem 0.75rem",
                background: "#3498db",
                color: "white",
                borderRadius: "15px",
                fontSize: "0.85rem",
              }}
            >
              {question.points} {question.points === 1 ? "point" : "points"}
            </span>
            {question.timeLimit && (
              <span
                style={{
                  padding: "0.25rem 0.75rem",
                  background: "#e67e22",
                  color: "white",
                  borderRadius: "15px",
                  fontSize: "0.85rem",
                }}
              >
                ⏱️ {question.timeLimit}s
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Instruction */}
      {question.instruction && (
        <div
          style={{
            padding: "0.75rem",
            background: "#e8f4f8",
            borderRadius: "5px",
            marginBottom: "1rem",
            fontStyle: "italic",
          }}
        >
          <strong>Instruction:</strong> {question.instruction}
        </div>
      )}

      {/* Audio/Image */}
      {question.audioUrl && (
        <div style={{ marginBottom: "1rem" }}>
          <strong>🎧 Audio:</strong>{" "}
          <a href={question.audioUrl} target="_blank" rel="noopener noreferrer">
            {question.audioUrl}
          </a>
        </div>
      )}
      {question.imageUrl && (
        <div style={{ marginBottom: "1rem" }}>
          <strong>🖼️ Image:</strong>{" "}
          <a href={question.imageUrl} target="_blank" rel="noopener noreferrer">
            {question.imageUrl}
          </a>
        </div>
      )}

      {/* Main Content */}
      <div style={{ marginTop: "1rem" }}>{renderQuestionContent()}</div>

      {/* Explanation */}
      {question.explanation && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            background: "#fffbea",
            borderLeft: "4px solid #f39c12",
            borderRadius: "5px",
          }}
        >
          <strong>💡 Explanation:</strong>
          <p style={{ marginTop: "0.5rem", marginBottom: 0 }}>
            {question.explanation}
          </p>
        </div>
      )}

      {/* Categories & Vocabularies */}
      {question.questionCategories &&
        question.questionCategories.length > 0 && (
          <div style={{ marginTop: "1rem" }}>
            <strong>Categories:</strong>{" "}
            {question.questionCategories.map((qc) => (
              <span
                key={qc.categoryId}
                style={{
                  display: "inline-block",
                  padding: "0.25rem 0.5rem",
                  margin: "0.25rem",
                  background: "#e3f2fd",
                  borderRadius: "3px",
                  fontSize: "0.85rem",
                }}
              >
                {qc.category?.name}
              </span>
            ))}
          </div>
        )}

      {question.questionVocabularies &&
        question.questionVocabularies.length > 0 && (
          <div style={{ marginTop: "1rem" }}>
            <strong>Related Vocabularies:</strong>{" "}
            {question.questionVocabularies.map((qv) => (
              <span
                key={qv.vocabularyId}
                style={{
                  display: "inline-block",
                  padding: "0.25rem 0.5rem",
                  margin: "0.25rem",
                  background: "#f3e5f5",
                  borderRadius: "3px",
                  fontSize: "0.85rem",
                }}
              >
                {qv.vocabulary?.word}
              </span>
            ))}
          </div>
        )}

      {/* Actions */}
      <div style={{ display: "flex", gap: "0.5rem", marginTop: "2rem" }}>
        <button className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        {onEdit && (
          <button className="btn btn-warning" onClick={onEdit}>
            Edit Question
          </button>
        )}
      </div>
    </div>
  );
};

export default QuestionPreview;
