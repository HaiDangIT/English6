import React, { useState, useEffect } from "react";
import type { Question, QuestionType, Lesson, Category } from "../types";
import "./GoogleFormStyle.css";

interface QuestionFormProps {
  question?: Question | null;
  lessons: Lesson[];
  categories: Category[];
  onSubmit: (data: Partial<Question>) => void;
  onCancel: () => void;
}

interface Option {
  id: string;
  text: string;
  [key: string]: string | number | boolean | undefined;
}

const QUESTION_TYPES: { value: QuestionType; label: string; group: string }[] =
  [
    // Phonetics (2)
    {
      value: "phonetics_pronunciation",
      label: "Pronunciation (Phát âm)",
      group: "Phonetics",
    },
    {
      value: "phonetics_stress",
      label: "Stress (Trọng âm)",
      group: "Phonetics",
    },

    // Vocabulary & Grammar (4)
    {
      value: "multiple_choice",
      label: "Multiple Choice (Trắc nghiệm)",
      group: "Grammar & Vocab",
    },
    {
      value: "fill_in_blank",
      label: "Fill in Blank (Điền từ)",
      group: "Grammar & Vocab",
    },
    {
      value: "word_form",
      label: "Word Form (Dạng từ)",
      group: "Grammar & Vocab",
    },
    {
      value: "verb_tenses",
      label: "Verb Tenses (Chia động từ)",
      group: "Grammar & Vocab",
    },

    // Reading (3)
    { value: "true_false", label: "True/False", group: "Reading" },
    {
      value: "reading_comprehension",
      label: "Reading Comprehension",
      group: "Reading",
    },
    {
      value: "cloze_test",
      label: "Cloze Test (Điền vào đoạn văn)",
      group: "Reading",
    },

    // Writing (3)
    {
      value: "sentence_transformation",
      label: "Sentence Transformation (Viết lại câu)",
      group: "Writing",
    },
    {
      value: "word_arrangement",
      label: "Word Arrangement (Sắp xếp từ)",
      group: "Writing",
    },
    {
      value: "paragraph_writing",
      label: "Paragraph Writing (Viết đoạn văn)",
      group: "Writing",
    },

    // Listening (3)
    {
      value: "listening_fill_blank",
      label: "Listening Fill Blank",
      group: "Listening",
    },
    {
      value: "listening_multiple_choice",
      label: "Listening Multiple Choice",
      group: "Listening",
    },
    {
      value: "listening_true_false",
      label: "Listening True/False",
      group: "Listening",
    },

    // Speaking (3)
    { value: "matching", label: "Matching (Nối câu)", group: "Speaking" },
    {
      value: "speaking_response",
      label: "Speaking Response",
      group: "Speaking",
    },
    {
      value: "dialogue_completion",
      label: "Dialogue Completion",
      group: "Speaking",
    },
  ];

const DIFFICULTIES = ["easy", "medium", "hard"];

const QuestionForm: React.FC<QuestionFormProps> = ({
  question,
  lessons,
  categories,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    lessonId: "",
    questionType: "" as QuestionType | "",
    instruction: "",
    questionText: "",
    contentJson: "{}",
    correctAnswer: "",
    explanation: "",
    audioUrl: "",
    imageUrl: "",
    difficulty: "",
    points: "1",
    timeLimit: "",
    orderNumber: "",
    categoryIds: [] as number[],
  });

  // Visual editor states
  const [options, setOptions] = useState<Option[]>([]);
  const [passage, setPassage] = useState("");
  const [showJsonView, setShowJsonView] = useState(false);

  const [_jsonError, setJsonError] = useState("");
  void _jsonError; // Prevent unused variable warning
  const [useTemplates, setUseTemplates] = useState(true);

  useEffect(() => {
    if (question) {
      setFormData({
        lessonId: question.lessonId.toString(),
        questionType: question.questionType,
        instruction: question.instruction || "",
        questionText: question.questionText || "",
        contentJson: JSON.stringify(question.contentJson, null, 2),
        correctAnswer:
          typeof question.correctAnswer === "object"
            ? JSON.stringify(question.correctAnswer, null, 2)
            : question.correctAnswer?.toString() || "",
        explanation: question.explanation || "",
        audioUrl: question.audioUrl || "",
        imageUrl: question.imageUrl || "",
        difficulty: question.difficulty || "",
        points: question.points?.toString() || "1",
        timeLimit: question.timeLimit?.toString() || "",
        orderNumber: question.orderNumber.toString(),
        categoryIds:
          question.questionCategories?.map((qc) => qc.categoryId) || [],
      });
      setUseTemplates(false);

      // Load visual editor data
      const content = question.contentJson;
      if (content.options && Array.isArray(content.options)) {
        setOptions(content.options);
      }
      if (content.passage) {
        setPassage(content.passage);
      }
    }
  }, [question]);

  const syncVisualToJson = React.useCallback(() => {
    const type = formData.questionType;
    const contentObj: Record<string, unknown> = {};

    // Build content based on question type
    if (
      type === "multiple_choice" ||
      type === "listening_multiple_choice" ||
      type === "reading_comprehension" ||
      type === "phonetics_pronunciation" ||
      type === "phonetics_stress"
    ) {
      contentObj.options = options;
      if (passage && type === "reading_comprehension") {
        contentObj.passage = passage;
      }
    }

    setFormData((prev) => ({
      ...prev,
      contentJson: JSON.stringify(contentObj, null, 2),
    }));
  }, [formData.questionType, options, passage]);

  // Sync visual editor to JSON
  useEffect(() => {
    if (!showJsonView && formData.questionType) {
      syncVisualToJson();
    }
  }, [options, passage, showJsonView, formData.questionType, syncVisualToJson]);

  const syncJsonToVisual = () => {
    try {
      const content = JSON.parse(formData.contentJson);
      if (content.options && Array.isArray(content.options)) {
        setOptions(content.options);
      }
      if (content.passage) {
        setPassage(content.passage);
      }
      setJsonError("");
    } catch (_e) {
      setJsonError("Invalid JSON format");
    }
  };

  const getTemplateForType = (type: QuestionType) => {
    const templates: Record<QuestionType, any> = {
      phonetics_pronunciation: {
        contentJson: {
          options: [
            { id: "A", word: "cats", underlined: "s", pronunciation: "/s/" },
            { id: "B", word: "dogs", underlined: "s", pronunciation: "/z/" },
            { id: "C", word: "books", underlined: "s", pronunciation: "/s/" },
            { id: "D", word: "pens", underlined: "s", pronunciation: "/z/" },
          ],
        },
        correctAnswer: "B",
        questionText:
          "Choose the word whose underlined part is pronounced differently.",
      },
      phonetics_stress: {
        contentJson: {
          options: [
            { id: "A", word: "'teacher", stress: "1" },
            { id: "B", word: "stu'dent", stress: "2" },
            { id: "C", word: "'lesson", stress: "1" },
            { id: "D", word: "'classroom", stress: "1" },
          ],
        },
        correctAnswer: "B",
        questionText: "Choose the word that has a different stress pattern.",
      },
      multiple_choice: {
        contentJson: {
          options: [
            { id: "A", text: "am" },
            { id: "B", text: "is" },
            { id: "C", text: "are" },
            { id: "D", text: "be" },
          ],
        },
        correctAnswer: "B",
        questionText: "She ___ a student.",
      },
      fill_in_blank: {
        contentJson: {
          blanks: [
            { position: 1, acceptedAnswers: ["is", "'s"] },
            { position: 2, acceptedAnswers: ["studying", "learning"] },
          ],
        },
        correctAnswer: { "1": "is", "2": "studying" },
        questionText: "She ___(1)___ ___(2)___ English now.",
      },
      word_form: {
        contentJson: {
          word: "beauty",
          partOfSpeech: "noun",
          targetForm: "adjective",
          acceptedAnswers: ["beautiful"],
        },
        correctAnswer: "beautiful",
        questionText: "She is very ___ (BEAUTY).",
      },
      verb_tenses: {
        contentJson: {
          blanks: [{ position: 1, acceptedAnswers: ["played"] }],
        },
        correctAnswer: { "1": "played" },
        questionText: "They ___(1)___ (play) football yesterday.",
      },
      true_false: {
        contentJson: {
          passage:
            "My school is big. It has 20 classrooms, a library, and a playground.",
          statement: "The school has a swimming pool.",
        },
        correctAnswer: false,
        questionText:
          "Read the passage and decide if the statement is true or false.",
      },
      reading_comprehension: {
        contentJson: {
          passage: "My school is big. It has 20 classrooms...",
          options: [
            { id: "A", text: "10" },
            { id: "B", text: "15" },
            { id: "C", text: "20" },
            { id: "D", text: "25" },
          ],
        },
        correctAnswer: "C",
        questionText: "How many classrooms does the school have?",
      },
      cloze_test: {
        contentJson: {
          passage: "My school is ___(1)___ big. It ___(2)___ 20 classrooms.",
          blanks: [
            {
              position: 1,
              options: [
                { id: "A", text: "very" },
                { id: "B", text: "much" },
                { id: "C", text: "many" },
              ],
            },
            {
              position: 2,
              options: [
                { id: "A", text: "have" },
                { id: "B", text: "has" },
                { id: "C", text: "having" },
              ],
            },
          ],
        },
        correctAnswer: { "1": "A", "2": "B" },
        questionText: "Fill in the blanks with correct words.",
      },
      sentence_transformation: {
        contentJson: {
          originalSentence: "There are 30 students in my class.",
          startWith: "My class",
          grammarPoint: "There is/are <-> have/has",
          acceptedAnswers: [
            "My class has 30 students.",
            "My class has thirty students.",
          ],
        },
        correctAnswer: "My class has 30 students.",
        questionText: "Rewrite the sentence starting with the given words.",
      },
      word_arrangement: {
        contentJson: {
          words: ["is", "name", "My", "Lan", "."],
        },
        correctAnswer: "My name is Lan.",
        questionText: "Arrange the words to make a correct sentence.",
      },
      paragraph_writing: {
        contentJson: {
          topic: "My best friend",
          minWords: 50,
          maxWords: 80,
          guidelines: ["Name, age", "Appearance", "Personality", "Hobbies"],
          rubric: {
            content: 40,
            grammar: 30,
            vocabulary: 20,
            organization: 10,
          },
        },
        questionText: "Write a paragraph about your best friend (50-80 words).",
      },
      listening_fill_blank: {
        contentJson: {
          blanks: [
            { position: 1, type: "text", acceptedAnswers: ["nice", "kind"] },
          ],
        },
        correctAnswer: { "1": "nice" },
        questionText: "Listen and fill in the blank.",
        audioUrl: "/audio/unit1/lesson1.mp3",
      },
      listening_multiple_choice: {
        contentJson: {
          options: [
            { id: "A", text: "Maths" },
            { id: "B", text: "English" },
            { id: "C", text: "Science" },
            { id: "D", text: "History" },
          ],
        },
        correctAnswer: "B",
        questionText: "What subject does Nam like?",
        audioUrl: "/audio/unit1/lesson1.mp3",
      },
      listening_true_false: {
        contentJson: {
          statement: "Nam is a teacher.",
        },
        correctAnswer: false,
        questionText: "Listen and decide if the statement is true or false.",
        audioUrl: "/audio/unit1/lesson1.mp3",
      },
      matching: {
        contentJson: {
          columnA: [
            { id: "1", text: "bedroom" },
            { id: "2", text: "kitchen" },
            { id: "3", text: "living room" },
          ],
          columnB: [
            { id: "A", text: "sofa" },
            { id: "B", text: "bed" },
            { id: "C", text: "stove" },
          ],
        },
        correctAnswer: { "1": "B", "2": "C", "3": "A" },
        questionText: "Match the room with the furniture.",
      },
      speaking_response: {
        contentJson: {
          prompt: "What is your favorite subject?",
          minDuration: 30,
          maxDuration: 60,
        },
        questionText: "Answer the question: What is your favorite subject?",
      },
      dialogue_completion: {
        contentJson: {
          dialogue: [
            { speaker: "A", text: "Hello! How are you?" },
            { speaker: "B", text: "___", isBlank: true },
            { speaker: "A", text: "What's your name?" },
            { speaker: "B", text: "___", isBlank: true },
          ],
          acceptedAnswers: {
            "1": ["I'm fine, thank you", "Fine, thanks"],
            "2": ["My name is...", "I'm..."],
          },
        },
        questionText: "Complete the dialogue.",
      },
    };

    return (
      templates[type] || {
        contentJson: {},
        correctAnswer: "",
        questionText: "",
      }
    );
  };

  const handleTypeChange = (type: QuestionType) => {
    setFormData((prev) => ({ ...prev, questionType: type }));

    if (useTemplates) {
      const template = getTemplateForType(type);
      setFormData((prev) => ({
        ...prev,
        questionType: type,
        contentJson: JSON.stringify(template.contentJson, null, 2),
        correctAnswer:
          typeof template.correctAnswer === "object"
            ? JSON.stringify(template.correctAnswer, null, 2)
            : template.correctAnswer?.toString() || "",
        questionText: template.questionText || prev.questionText,
        audioUrl: template.audioUrl || prev.audioUrl,
      }));

      // Load template data to visual editor
      if (template.contentJson.options) {
        setOptions(template.contentJson.options);
      }
      if (template.contentJson.passage) {
        setPassage(template.contentJson.passage);
      }
    }
  };

  const validateJson = (jsonString: string): boolean => {
    try {
      JSON.parse(jsonString);
      setJsonError("");
      return true;
    } catch (_e) {
      setJsonError("Invalid JSON format");
      return false;
    }
  };

  // Visual editor handlers
  const addOption = () => {
    const newId = String.fromCharCode(65 + options.length); // A, B, C, D...
    setOptions([...options, { id: newId, text: "" }]);
  };

  const updateOption = (index: number, field: string, value: string) => {
    const updated = [...options];
    updated[index] = { ...updated[index], [field]: value };
    setOptions(updated);
  };

  const removeOption = (index: number) => {
    setOptions(options.filter((_, i) => i !== index));
  };

  // const moveOption = (index: number, direction: "up" | "down") => {
  //   const updated = [...options];
  //   const targetIndex = direction === "up" ? index - 1 : index + 1;
  //   if (targetIndex < 0 || targetIndex >= options.length) return;
  //   [updated[index], updated[targetIndex]] = [
  //     updated[targetIndex],
  //     updated[index],
  //   ];
  //   setOptions(updated);
  // };

  // Check if question type supports visual editor
  const supportsVisualEditor = (type: QuestionType | "") => {
    const supportedTypes = [
      "multiple_choice",
      "listening_multiple_choice",
      "reading_comprehension",
      "phonetics_pronunciation",
      "phonetics_stress",
      "true_false",
      "listening_true_false",
    ];
    return supportedTypes.includes(type as string);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateJson(formData.contentJson)) {
      return;
    }

    let correctAnswerParsed: any = formData.correctAnswer;
    try {
      correctAnswerParsed = JSON.parse(formData.correctAnswer);
    } catch {
      // Nếu không parse được thì giữ nguyên string
      if (formData.correctAnswer === "true") correctAnswerParsed = true;
      else if (formData.correctAnswer === "false") correctAnswerParsed = false;
    }

    // Backend now accepts lowercase + underscore format
    // Keep questionType as-is from frontend (no conversion needed)
    const data = {
      lessonId: parseInt(formData.lessonId),
      questionType: formData.questionType, // Send as-is: listening_fill_blank, multiple_choice, etc.
      instruction: formData.instruction || "",
      questionText: formData.questionText || "",
      contentJson: JSON.parse(formData.contentJson),
      correctAnswer: correctAnswerParsed,
      explanation: formData.explanation || "",
      audioUrl: formData.audioUrl || "",
      imageUrl: formData.imageUrl || "",
      difficulty: formData.difficulty || undefined,
      points: parseInt(formData.points) || 1,
      timeLimit: formData.timeLimit ? parseInt(formData.timeLimit) : undefined,
      orderNumber: parseInt(formData.orderNumber),
      categoryIds: formData.categoryIds,
    };

    console.log("📤 Sending to API:", JSON.stringify(data, null, 2));
    onSubmit(data);
  };

  const groupedTypes = QUESTION_TYPES.reduce((acc, type) => {
    if (!acc[type.group]) acc[type.group] = [];
    acc[type.group].push(type);
    return acc;
  }, {} as Record<string, typeof QUESTION_TYPES>);

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        maxHeight: "80vh",
        overflowY: "auto",
        padding: "0.5rem",
      }}
    >
      {/* Progress Indicator */}
      <div
        style={{
          background: "#ecf0f1",
          padding: "1rem",
          borderRadius: "8px",
          marginBottom: "1.5rem",
          border: "1px solid #bdc3c7",
        }}
      >
        <div
          style={{
            fontSize: "0.9rem",
            color: "#7f8c8d",
            marginBottom: "0.5rem",
          }}
        >
          {question ? "Editing Question" : "Creating New Question"}
        </div>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: "600", color: "#2c3e50" }}>
              {formData.questionType
                ? QUESTION_TYPES.find((t) => t.value === formData.questionType)
                    ?.label || "Unknown Type"
                : "No Type Selected"}
            </div>
            <div style={{ fontSize: "0.85rem", color: "#7f8c8d" }}>
              {formData.lessonId
                ? lessons.find(
                    (l) => l.lessonId.toString() === formData.lessonId
                  )?.title || "Lesson Selected"
                : "No Lesson Selected"}
            </div>
          </div>
          {formData.difficulty && (
            <span
              style={{
                padding: "0.25rem 0.75rem",
                borderRadius: "20px",
                fontSize: "0.85rem",
                fontWeight: "600",
                background:
                  formData.difficulty === "easy"
                    ? "#27ae60"
                    : formData.difficulty === "medium"
                    ? "#f39c12"
                    : "#e74c3c",
                color: "white",
              }}
            >
              {formData.difficulty.toUpperCase()}
            </span>
          )}
        </div>
      </div>

      {/* Basic Info Section */}
      <div
        style={{
          background: "#fff",
          padding: "1.5rem",
          borderRadius: "8px",
          marginBottom: "1.5rem",
          border: "1px solid #ddd",
        }}
      >
        <h3
          style={{
            margin: "0 0 1rem 0",
            color: "#2c3e50",
            fontSize: "1.1rem",
            borderBottom: "2px solid #3498db",
            paddingBottom: "0.5rem",
          }}
        >
          📚 Basic Information
        </h3>
        <div className="form-group">
          <label>Lesson *</label>
          <select
            value={formData.lessonId}
            onChange={(e) =>
              setFormData({ ...formData, lessonId: e.target.value })
            }
            required
          >
            <option value="">Select a lesson</option>
            {lessons.map((lesson) => (
              <option key={lesson.lessonId} value={lesson.lessonId}>
                {lesson.title} ({lesson.lessonType}) - {lesson.unit?.title}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Question Type *</label>
          <select
            value={formData.questionType}
            onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
            required
          >
            <option value="">Select a type</option>
            {Object.entries(groupedTypes).map(([group, types]) => (
              <optgroup key={group} label={group}>
                {types.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label
            style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
          >
            <input
              type="checkbox"
              checked={useTemplates}
              onChange={(e) => setUseTemplates(e.target.checked)}
              style={{ width: "18px", height: "18px" }}
            />
            <span>🎯 Use templates when changing question type</span>
          </label>
          <small
            style={{ color: "#7f8c8d", display: "block", marginTop: "0.25rem" }}
          >
            Automatically fill in sample content structure when you change
            question type
          </small>
        </div>
      </div>

      {/* Question Content Section */}
      <div
        style={{
          background: "#fff",
          padding: "1.5rem",
          borderRadius: "8px",
          marginBottom: "1.5rem",
          border: "1px solid #ddd",
        }}
      >
        <h3
          style={{
            margin: "0 0 1rem 0",
            color: "#2c3e50",
            fontSize: "1.1rem",
            borderBottom: "2px solid #3498db",
            paddingBottom: "0.5rem",
          }}
        >
          ✍️ Question Content
        </h3>

        <div className="form-group">
          <label style={{ fontWeight: "600", color: "#2c3e50" }}>
            📋 Instruction
          </label>
          <input
            type="text"
            value={formData.instruction}
            onChange={(e) =>
              setFormData({ ...formData, instruction: e.target.value })
            }
            placeholder="e.g., Choose the correct answer, Listen and complete, etc."
            style={{
              padding: "0.75rem",
              fontSize: "1rem",
              border: "1px solid #ddd",
              borderRadius: "5px",
            }}
          />
          <small
            style={{ color: "#7f8c8d", display: "block", marginTop: "0.25rem" }}
          >
            Optional - General instruction shown to students
          </small>
        </div>

        <div className="form-group">
          <label style={{ fontWeight: "600", color: "#2c3e50" }}>
            ❓ Question Text *
          </label>
          <textarea
            value={formData.questionText}
            onChange={(e) =>
              setFormData({ ...formData, questionText: e.target.value })
            }
            placeholder="e.g., She ___ a student. / What is the main idea of the passage?"
            required
            rows={3}
            style={{
              padding: "0.75rem",
              fontSize: "1rem",
              border: "1px solid #ddd",
              borderRadius: "5px",
              fontFamily: "inherit",
            }}
          />
          <small
            style={{ color: "#7f8c8d", display: "block", marginTop: "0.25rem" }}
          >
            The main question that students need to answer
          </small>
        </div>

        {/* Content JSON */}
        <div className="form-group">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
            }}
          >
            <label
              style={{
                margin: 0,
                fontWeight: "600",
                color: "#202124",
                fontSize: "1rem",
              }}
            >
              {supportsVisualEditor(formData.questionType) ? (
                <span>
                  <span style={{ marginRight: "0.5rem" }}>📋</span>
                  Tùy chọn trả lời
                </span>
              ) : (
                "Content JSON"
              )}{" "}
              *
            </label>
            {supportsVisualEditor(formData.questionType) && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  if (!showJsonView) {
                    syncVisualToJson();
                  } else {
                    syncJsonToVisual();
                  }
                  setShowJsonView(!showJsonView);
                }}
                style={{
                  padding: "0.4rem 0.9rem",
                  fontSize: "0.85rem",
                  background: "white",
                  color: "#5f6368",
                  border: "1px solid #dadce0",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontWeight: "500",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#f8f9fa";
                  e.currentTarget.style.borderColor = "#5f6368";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "white";
                  e.currentTarget.style.borderColor = "#dadce0";
                }}
              >
                {showJsonView ? "📝 Chế độ trực quan" : "{ } Xem JSON"}
              </button>
            )}
          </div>

          {supportsVisualEditor(formData.questionType) ? (
            // VISUAL EDITOR - Google Form Style
            <div
              style={{
                border: "1px solid #dadce0",
                borderRadius: "8px",
                padding: "1.5rem",
                background: "#ffffff",
                boxShadow:
                  "0 1px 2px 0 rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15)",
              }}
            >
              {/* Passage for Reading Comprehension */}
              {formData.questionType === "reading_comprehension" && (
                <div style={{ marginBottom: "1rem" }}>
                  <label
                    style={{
                      display: "block",
                      marginBottom: "0.5rem",
                      fontWeight: "600",
                    }}
                  >
                    📖 Reading Passage
                  </label>
                  <textarea
                    value={passage}
                    onChange={(e) => setPassage(e.target.value)}
                    placeholder="Enter the reading passage here..."
                    rows={5}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      border: "1px solid #ddd",
                      borderRadius: "5px",
                      fontFamily: "inherit",
                    }}
                  />
                </div>
              )}

              {/* Options List */}
              <div style={{ marginBottom: "1rem" }}>
                {options.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "2.5rem",
                      color: "#5f6368",
                      background: "#f8f9fa",
                      borderRadius: "8px",
                      border: "2px dashed #dadce0",
                    }}
                  >
                    <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
                      📝
                    </div>
                    <p
                      style={{ margin: 0, fontSize: "1rem", fontWeight: "500" }}
                    >
                      Chưa có tùy chọn nào
                    </p>
                    <p
                      style={{
                        margin: "0.5rem 0 0 0",
                        fontSize: "0.9rem",
                        color: "#80868b",
                      }}
                    >
                      Nhấn "Thêm tùy chọn" bên dưới để bắt đầu
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.5rem",
                    }}
                  >
                    {options.map((option, index) => (
                      <div
                        key={index}
                        style={{
                          display: "flex",
                          gap: "0.75rem",
                          alignItems: "center",
                          background: "#fff",
                          padding: "0.5rem 0.75rem",
                          borderRadius: "4px",
                          border: "1px solid #dadce0",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#f8f9fa";
                          e.currentTarget.style.borderColor = "#5f6368";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "#fff";
                          e.currentTarget.style.borderColor = "#dadce0";
                        }}
                      >
                        {/* Radio/Circle indicator */}
                        <div
                          style={{
                            width: "20px",
                            height: "20px",
                            borderRadius: "50%",
                            border: "2px solid #5f6368",
                            flexShrink: 0,
                            background: "white",
                          }}
                        />

                        {/* Option Text - giống Google Form */}
                        <div style={{ flex: 1, position: "relative" }}>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) =>
                              updateOption(index, "text", e.target.value)
                            }
                            placeholder={`Tùy chọn ${index + 1}`}
                            style={{
                              width: "100%",
                              padding: "0.5rem 0",
                              border: "none",
                              borderBottom: "1px solid transparent",
                              fontSize: "1rem",
                              fontFamily: "inherit",
                              outline: "none",
                              background: "transparent",
                              color: "#202124",
                            }}
                            onFocus={(e) => {
                              e.target.style.borderBottomColor = "#1a73e8";
                            }}
                            onBlur={(e) => {
                              e.target.style.borderBottomColor = "transparent";
                            }}
                          />
                        </div>

                        {/* Action Icons - hover to show */}
                        <div
                          style={{
                            display: "flex",
                            gap: "0.25rem",
                            flexShrink: 0,
                            opacity: 0.7,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.opacity = "1";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.opacity = "0.7";
                          }}
                        >
                          {/* Delete button */}
                          <button
                            type="button"
                            onClick={() => removeOption(index)}
                            style={{
                              padding: "0.4rem",
                              border: "none",
                              background: "transparent",
                              cursor: "pointer",
                              borderRadius: "4px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "1.1rem",
                              color: "#5f6368",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "#f1f3f4";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "transparent";
                            }}
                            title="Xóa"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Option Button - Google Form style */}
              <div
                style={{ display: "flex", gap: "1rem", alignItems: "center" }}
              >
                <div
                  style={{
                    width: "20px",
                    height: "20px",
                    borderRadius: "50%",
                    border: "2px solid #5f6368",
                    flexShrink: 0,
                    background: "white",
                  }}
                />
                <button
                  type="button"
                  onClick={addOption}
                  style={{
                    padding: "0",
                    border: "none",
                    background: "transparent",
                    color: "#5f6368",
                    cursor: "pointer",
                    fontSize: "0.95rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.textDecoration = "underline";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.textDecoration = "none";
                  }}
                >
                  Thêm tùy chọn
                </button>
                {options.length > 0 && (
                  <span
                    style={{
                      fontSize: "0.85rem",
                      color: "#80868b",
                      marginLeft: "auto",
                    }}
                  >
                    hoặc{" "}
                    <span
                      style={{
                        color: "#1a73e8",
                        cursor: "pointer",
                        textDecoration: "underline",
                      }}
                    >
                      thêm "Câu trả lời khác"
                    </span>
                  </span>
                )}
              </div>

              <small
                style={{
                  display: "block",
                  marginTop: "1rem",
                  color: "#5f6368",
                  fontSize: "0.85rem",
                  paddingLeft: "2.5rem",
                }}
              >
                💡 Mẹo: Thêm 2-4 tùy chọn cho câu hỏi trắc nghiệm. Đáp án đúng
                sẽ được chọn ở bên dưới.
              </small>
            </div>
          ) : (
            // For other question types, show helpful message to select a supported type
            <div
              style={{
                textAlign: "center",
                padding: "2.5rem",
                color: "#5f6368",
                background: "#f8f9fa",
                borderRadius: "8px",
                border: "2px dashed #dadce0",
              }}
            >
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
                📝
              </div>
              <p style={{ margin: 0, fontSize: "1rem", fontWeight: "500" }}>
                Chọn loại câu hỏi phía trên
              </p>
              <p
                style={{
                  margin: "0.5rem 0 0 0",
                  fontSize: "0.9rem",
                  color: "#80868b",
                }}
              >
                Giao diện nhập liệu sẽ hiển thị sau khi chọn loại câu hỏi
              </p>
            </div>
          )}
        </div>

        {/* Correct Answer */}
        <div className="form-group">
          <label
            style={{
              fontWeight: "600",
              color: "#202124",
              fontSize: "1rem",
              display: "block",
              marginBottom: "1rem",
            }}
          >
            <span style={{ marginRight: "0.5rem" }}>✓</span>
            Đáp án đúng *
          </label>
          {supportsVisualEditor(formData.questionType) &&
          !showJsonView &&
          options.length > 0 ? (
            // Visual selector for correct answer - Google Form Style
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                padding: "1rem",
                background: "#fff",
                border: "1px solid #dadce0",
                borderRadius: "8px",
                boxShadow:
                  "0 1px 2px 0 rgba(60,64,67,0.3), 0 1px 3px 1px rgba(60,64,67,0.15)",
              }}
            >
              <div
                style={{
                  fontSize: "0.85rem",
                  color: "#5f6368",
                  marginBottom: "0.5rem",
                  fontWeight: "500",
                }}
              >
                Chọn đáp án đúng:
              </div>
              {options.map((option) => (
                <label
                  key={option.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    padding: "0.75rem 0.5rem",
                    border: "1px solid",
                    borderColor:
                      formData.correctAnswer === option.id
                        ? "#1a73e8"
                        : "transparent",
                    borderRadius: "4px",
                    cursor: "pointer",
                    background:
                      formData.correctAnswer === option.id
                        ? "#e8f0fe"
                        : "transparent",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    if (formData.correctAnswer !== option.id) {
                      e.currentTarget.style.background = "#f8f9fa";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (formData.correctAnswer !== option.id) {
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  <input
                    type="radio"
                    name="correctAnswer"
                    value={option.id}
                    checked={formData.correctAnswer === option.id}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        correctAnswer: e.target.value,
                      })
                    }
                    style={{
                      width: "18px",
                      height: "18px",
                      cursor: "pointer",
                      accentColor: "#1a73e8",
                    }}
                    required
                  />
                  <span
                    style={{
                      flex: 1,
                      fontSize: "1rem",
                      color: "#202124",
                      fontWeight:
                        formData.correctAnswer === option.id ? "500" : "normal",
                    }}
                  >
                    {option.text || (
                      <em style={{ color: "#80868b" }}>Tùy chọn trống</em>
                    )}
                  </span>
                  {formData.correctAnswer === option.id && (
                    <span
                      style={{
                        color: "#1a73e8",
                        fontWeight: "600",
                        fontSize: "0.9rem",
                      }}
                    >
                      ✓ Đúng
                    </span>
                  )}
                </label>
              ))}
            </div>
          ) : (
            // Original textarea for complex answers
            <>
              <textarea
                value={formData.correctAnswer}
                onChange={(e) =>
                  setFormData({ ...formData, correctAnswer: e.target.value })
                }
                placeholder='For MCQ: "A" | For Fill: {"1": "is", "2": "studying"} | For T/F: true/false'
                required
                rows={3}
                style={{ fontFamily: "monospace" }}
              />
              <small style={{ color: "#7f8c8d" }}>
                Can be string, boolean, or JSON object depending on question
                type
              </small>
            </>
          )}
        </div>

        {/* Explanation */}
        <div className="form-group">
          <label style={{ fontWeight: "600", color: "#2c3e50" }}>
            💡 Explanation
          </label>
          <textarea
            value={formData.explanation}
            onChange={(e) =>
              setFormData({ ...formData, explanation: e.target.value })
            }
            placeholder="Explain why this is the correct answer. This helps students learn from their mistakes..."
            rows={3}
            style={{
              padding: "0.75rem",
              fontSize: "1rem",
              border: "1px solid #ddd",
              borderRadius: "5px",
              fontFamily: "inherit",
            }}
          />
          <small
            style={{ color: "#7f8c8d", display: "block", marginTop: "0.25rem" }}
          >
            Optional - Help students understand the answer
          </small>
        </div>
      </div>

      {/* Media & Resources Section */}
      <div
        style={{
          background: "#fff",
          padding: "1.5rem",
          borderRadius: "8px",
          marginBottom: "1.5rem",
          border: "1px solid #ddd",
        }}
      >
        <h3
          style={{
            margin: "0 0 1rem 0",
            color: "#2c3e50",
            fontSize: "1.1rem",
            borderBottom: "2px solid #3498db",
            paddingBottom: "0.5rem",
          }}
        >
          🎵 Media & Resources
        </h3>

        {/* Media URLs */}
        {formData.questionType.includes("listening") && (
          <div className="form-group">
            <label style={{ fontWeight: "600", color: "#2c3e50" }}>
              🎧 Audio URL
            </label>
            <input
              type="text"
              value={formData.audioUrl}
              onChange={(e) =>
                setFormData({ ...formData, audioUrl: e.target.value })
              }
              placeholder="/audio/unit1/lesson1.mp3 or https://..."
              style={{
                padding: "0.75rem",
                fontSize: "1rem",
                border: "1px solid #ddd",
                borderRadius: "5px",
              }}
            />
            <small
              style={{
                color: "#7f8c8d",
                display: "block",
                marginTop: "0.25rem",
              }}
            >
              URL to the audio file for listening questions
            </small>
          </div>
        )}

        <div className="form-group">
          <label style={{ fontWeight: "600", color: "#2c3e50" }}>
            🖼️ Image URL
          </label>
          <input
            type="text"
            value={formData.imageUrl}
            onChange={(e) =>
              setFormData({ ...formData, imageUrl: e.target.value })
            }
            placeholder="/images/question1.jpg or https://..."
            style={{
              padding: "0.75rem",
              fontSize: "1rem",
              border: "1px solid #ddd",
              borderRadius: "5px",
            }}
          />
          <small
            style={{ color: "#7f8c8d", display: "block", marginTop: "0.25rem" }}
          >
            Optional - Add an image to help illustrate the question
          </small>
        </div>
      </div>

      {/* Settings Section */}
      <div
        style={{
          background: "#fff",
          padding: "1.5rem",
          borderRadius: "8px",
          marginBottom: "1.5rem",
          border: "1px solid #ddd",
        }}
      >
        <h3
          style={{
            margin: "0 0 1rem 0",
            color: "#2c3e50",
            fontSize: "1.1rem",
            borderBottom: "2px solid #3498db",
            paddingBottom: "0.5rem",
          }}
        >
          ⚙️ Question Settings
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1rem",
          }}
        >
          <div className="form-group">
            <label style={{ fontWeight: "600", color: "#2c3e50" }}>
              📊 Difficulty
            </label>
            <select
              value={formData.difficulty}
              onChange={(e) =>
                setFormData({ ...formData, difficulty: e.target.value })
              }
              style={{
                padding: "0.75rem",
                fontSize: "1rem",
                border: "1px solid #ddd",
                borderRadius: "5px",
              }}
            >
              <option value="">Select difficulty</option>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d === "easy"
                    ? "😊 Easy"
                    : d === "medium"
                    ? "😐 Medium"
                    : "😰 Hard"}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label style={{ fontWeight: "600", color: "#2c3e50" }}>
              ⭐ Points *
            </label>
            <input
              type="number"
              value={formData.points}
              onChange={(e) =>
                setFormData({ ...formData, points: e.target.value })
              }
              min="1"
              required
              style={{
                padding: "0.75rem",
                fontSize: "1rem",
                border: "1px solid #ddd",
                borderRadius: "5px",
              }}
            />
          </div>

          <div className="form-group">
            <label style={{ fontWeight: "600", color: "#2c3e50" }}>
              ⏱️ Time Limit (sec)
            </label>
            <input
              type="number"
              value={formData.timeLimit}
              onChange={(e) =>
                setFormData({ ...formData, timeLimit: e.target.value })
              }
              min="0"
              placeholder="Optional"
              style={{
                padding: "0.75rem",
                fontSize: "1rem",
                border: "1px solid #ddd",
                borderRadius: "5px",
              }}
            />
          </div>

          <div className="form-group">
            <label style={{ fontWeight: "600", color: "#2c3e50" }}>
              🔢 Order Number *
            </label>
            <input
              type="number"
              value={formData.orderNumber}
              onChange={(e) =>
                setFormData({ ...formData, orderNumber: e.target.value })
              }
              required
              min="1"
              style={{
                padding: "0.75rem",
                fontSize: "1rem",
                border: "1px solid #ddd",
                borderRadius: "5px",
              }}
            />
          </div>
        </div>

        {/* Categories */}
        <div className="form-group" style={{ marginTop: "1rem" }}>
          <label
            style={{
              fontWeight: "600",
              color: "#2c3e50",
              display: "block",
              marginBottom: "0.75rem",
            }}
          >
            🏷️ Categories (Optional)
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {categories.length === 0 ? (
              <p style={{ color: "#7f8c8d", fontSize: "0.95rem", margin: 0 }}>
                No categories available
              </p>
            ) : (
              categories.map((cat) => (
                <label
                  key={cat.categoryId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    padding: "0.5rem 1rem",
                    border: "2px solid",
                    borderColor: formData.categoryIds.includes(cat.categoryId)
                      ? "#3498db"
                      : "#ddd",
                    borderRadius: "20px",
                    cursor: "pointer",
                    background: formData.categoryIds.includes(cat.categoryId)
                      ? "#3498db"
                      : "white",
                    color: formData.categoryIds.includes(cat.categoryId)
                      ? "white"
                      : "#2c3e50",
                    transition: "all 0.2s",
                    fontWeight: formData.categoryIds.includes(cat.categoryId)
                      ? "600"
                      : "normal",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={formData.categoryIds.includes(cat.categoryId)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({
                          ...formData,
                          categoryIds: [
                            ...formData.categoryIds,
                            cat.categoryId,
                          ],
                        });
                      } else {
                        setFormData({
                          ...formData,
                          categoryIds: formData.categoryIds.filter(
                            (id) => id !== cat.categoryId
                          ),
                        });
                      }
                    }}
                    style={{ display: "none" }}
                  />
                  {cat.name}
                </label>
              ))
            )}
          </div>
          <small
            style={{ color: "#7f8c8d", display: "block", marginTop: "0.5rem" }}
          >
            Tag this question with relevant categories for better organization
          </small>
        </div>
      </div>

      {/* Actions */}
      <div
        className="form-actions"
        style={{
          marginTop: "2rem",
          display: "flex",
          gap: "1rem",
          justifyContent: "flex-end",
          padding: "1.5rem",
          background: "#f8f9fa",
          borderRadius: "8px",
          border: "1px solid #ddd",
        }}
      >
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          style={{
            padding: "0.75rem 2rem",
            fontSize: "1rem",
            fontWeight: "600",
            borderRadius: "8px",
          }}
        >
          ✕ Cancel
        </button>
        <button
          type="submit"
          className="btn btn-success"
          style={{
            padding: "0.75rem 2rem",
            fontSize: "1rem",
            fontWeight: "600",
            borderRadius: "8px",
            background: "#27ae60",
            border: "none",
          }}
        >
          {question ? "💾 Update Question" : "✨ Create Question"}
        </button>
      </div>
    </form>
  );
};

export default QuestionForm;
