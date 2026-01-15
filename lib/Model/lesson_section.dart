/// Enum representing different types of lesson sections
enum LessonSectionType {
  // Content types
  listening,
  dialogue,
  vocabulary,
  grammar,
  pronunciation,
  activity,
  reading,
  speaking,
  writing,

  // Question types
  multipleChoice,
  fillInBlank,
  trueFalse,
  matching,
  readingComprehension,
  listeningMultipleChoice,
  listeningFillBlank,
  phoneticspronunciation,
  phoneticsStress,
  sentenceTransformation,
  wordArrangement,
}

/// Model class representing a section within a lesson
class LessonSection {
  final String title;
  final LessonSectionType type;
  final dynamic content;
  final int? questionId;
  final dynamic initialAnswer;

  LessonSection({
    required this.title,
    required this.type,
    required this.content,
    this.questionId,
    this.initialAnswer,
  });

  /// Creates a copy of this LessonSection with some fields updated
  LessonSection copyWith({
    String? title,
    LessonSectionType? type,
    dynamic content,
    int? questionId,
    dynamic initialAnswer,
  }) {
    return LessonSection(
      title: title ?? this.title,
      type: type ?? this.type,
      content: content ?? this.content,
      questionId: questionId ?? this.questionId,
      initialAnswer: initialAnswer ?? this.initialAnswer,
    );
  }

  @override
  String toString() {
    return 'LessonSection(title: $title, type: $type, questionId: $questionId)';
  }
}
