import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../Model/lesson_section.dart';
import '../Service/lesson_service.dart';
import '../Widget/audio_player_widget.dart';
import '../Widget/multiple_choice_question_widget.dart';
import '../Widget/fill_in_blank_question_widget.dart';
import '../Widget/true_false_question_widget.dart';
import '../Widget/matching_question_widget.dart';

class LessonDetailScreen extends StatefulWidget {
  final int lessonId;
  final String title;
  final String description;
  final String type;
  final Color unitColor;

  const LessonDetailScreen({
    super.key,
    required this.lessonId,
    required this.title,
    required this.description,
    required this.type,
    required this.unitColor,
  });

  @override
  State<LessonDetailScreen> createState() => _LessonDetailScreenState();
}

class _LessonDetailScreenState extends State<LessonDetailScreen> {
  final LessonService _lessonService = LessonService();
  List<LessonSection> _sections = [];
  bool _isLoading = true;
  String? _errorMessage;
  final Set<int> _completedSections = {};

  bool _isQuestion(LessonSectionType type) {
    return type != LessonSectionType.listening &&
        type != LessonSectionType.dialogue &&
        type != LessonSectionType.vocabulary &&
        type != LessonSectionType.grammar &&
        type != LessonSectionType.pronunciation &&
        type != LessonSectionType.activity;
  }

  int get _totalQuestions {
    return _sections.where((s) => _isQuestion(s.type)).length;
  }

  bool get _isLessonCompleted {
    return _completedSections.length == _totalQuestions;
  }

  void _onSectionCompleted(int index) async {
    if (!_completedSections.contains(index)) {
      setState(() {
        _completedSections.add(index);
      });

      // Submit question progress to backend
      final section = _sections[index];
      if (section.questionId != null) {
        try {
          await _lessonService.updateQuestionProgress(
            section.questionId!,
            true, // Question is answered correctly
            userAnswerJson: section.initialAnswer != null
                ? jsonEncode(section.initialAnswer)
                : null,
          );

          // Update lesson progress based on completed sections
          final totalQuestions = _totalQuestions;
          final completedQuestions = _completedSections.length;
          final progressPercent = totalQuestions > 0
              ? (completedQuestions / totalQuestions * 100)
              : 0.0;
          await _lessonService.updateLessonProgress(
            widget.lessonId,
            progressPercent,
          );
        } catch (e) {
          // Silently handle error
        }
      }
    }
  }

  @override
  void initState() {
    super.initState();
    _fetchLessonDetails();
  }

  Future<void> _fetchLessonDetails() async {
    try {
      final responseData = await _lessonService.getLessonById(widget.lessonId);
      final progressData = await _lessonService.getAllQuestionProgress();

      if (responseData != null && responseData['lesson'] != null) {
        final lessonData = responseData['lesson'];
        final List<LessonSection> loadedSections = [];

        // Parse listening content
        if (lessonData['listeningContent'] != null) {
          final listeningList = lessonData['listeningContent'] as List;
          if (listeningList.isNotEmpty) {
            final listening = listeningList.first;
            loadedSections.add(
              LessonSection(
                title: 'Listening',
                type: LessonSectionType.listening,
                content: {
                  'audioUrl': listening['audioUrl'],
                  'transcript': listening['transcriptText'],
                },
              ),
            );
          }
        }

        // Parse reading content
        if (lessonData['readingContent'] != null) {
          final readingList = lessonData['readingContent'] as List;
          if (readingList.isNotEmpty) {
            final reading = readingList.first;
            loadedSections.add(
              LessonSection(
                title: reading['title'] ?? 'Reading',
                type: LessonSectionType.activity,
                content: {
                  'text': reading['content'],
                  'imageUrl': reading['imageUrl'],
                  'topic': reading['topic'],
                  'difficulty': reading['difficulty'],
                },
              ),
            );
          }
        }

        // Parse vocabularies
        if (lessonData['vocabularies'] != null) {
          final vocabList = lessonData['vocabularies'] as List;
          if (vocabList.isNotEmpty) {
            loadedSections.add(
              LessonSection(
                title: 'Vocabulary',
                type: LessonSectionType.vocabulary,
                content: vocabList,
              ),
            );
          }
        }

        // Parse grammar content
        if (lessonData['grammarContent'] != null) {
          final grammarList = lessonData['grammarContent'] as List;
          if (grammarList.isNotEmpty) {
            final grammar = grammarList.first;
            loadedSections.add(
              LessonSection(
                title: grammar['title'] ?? 'Grammar',
                type: LessonSectionType.grammar,
                content: {
                  'explanation': grammar['explanation'],
                  'formula': grammar['formula'],
                  'rules': grammar['rules'],
                  'examples': grammar['examples'],
                  'notes': grammar['notes'],
                },
              ),
            );
          }
        }

        // Parse speaking content
        if (lessonData['speakingContent'] != null) {
          final speakingList = lessonData['speakingContent'] as List;
          if (speakingList.isNotEmpty) {
            final speaking = speakingList.first;
            loadedSections.add(
              LessonSection(
                title: speaking['title'] ?? 'Speaking',
                type: LessonSectionType.dialogue,
                content: {
                  'context': speaking['context'],
                  'dialogue': speaking['dialogue'],
                  'expressions': speaking['expressions'],
                  'pronunciation': speaking['pronunciation'],
                  'tips': speaking['tips'],
                },
              ),
            );
          }
        }

        // Parse writing content
        if (lessonData['writingContent'] != null) {
          final writingList = lessonData['writingContent'] as List;
          if (writingList.isNotEmpty) {
            final writing = writingList.first;
            loadedSections.add(
              LessonSection(
                title: writing['title'] ?? 'Writing',
                type: LessonSectionType.activity,
                content: {
                  'topic': writing['topic'],
                  'instructions': writing['instructions'],
                  'outline': writing['outline'],
                  'sampleEssay': writing['sampleEssay'],
                  'tips': writing['tips'],
                },
              ),
            );
          }
        }

        // Parse questions as sections
        if (lessonData['questions'] != null) {
          final questions = lessonData['questions'] as List;
          for (var q in questions) {
            try {
              final content =
                  jsonDecode(q['contentJson']) as Map<String, dynamic>;
              // Add correctAnswer and questionText to content
              content['correctAnswer'] = q['correctAnswer'];
              content['questionText'] = q['questionText'];
              content['audioUrl'] = q['audioUrl'];
              dynamic initialAnswer;
              if (q['questionId'] != null) {
                final progress = progressData.firstWhere(
                  (p) => p['questionId'] == q['questionId'],
                  orElse: () => null,
                );
                if (progress != null && progress['userAnswerJson'] != null) {
                  try {
                    // Try to decode if it's a JSON string (for FillInBlank)
                    // or keep as string (for MultipleChoice)
                    final decoded = jsonDecode(progress['userAnswerJson']);
                    initialAnswer = decoded;
                  } catch (e) {
                    // If not valid JSON, treat as raw string
                    initialAnswer = progress['userAnswerJson'];
                  }
                }
              }

              final section = LessonSection(
                title: q['instruction'] ?? 'Bài tập',
                type: _mapQuestionTypeToSectionType(q['questionType']),
                content: content,
                questionId: q['questionId'],
                initialAnswer: initialAnswer,
              );

              loadedSections.add(section);

              // Check if completed
              if (q['questionId'] != null) {
                final progress = progressData.firstWhere(
                  (p) => p['questionId'] == q['questionId'],
                  orElse: () => null,
                );
                if (progress != null && progress['isCorrect'] == true) {
                  // We'll add this to completed sections after setting state
                  // Note: We need the index, which we don't have yet.
                  // So we'll handle this after loadedSections is populated.
                }
              }
            } catch (e) {
              // print('Error parsing question content: $e');
            }
          }
        }

        // If no sections loaded, show update message
        if (loadedSections.isEmpty) {
          loadedSections.add(
            LessonSection(
              title: 'Thông báo',
              type: LessonSectionType.activity,
              content: 'Nội dung đang được cập nhật...',
            ),
          );
        }

        setState(() {
          _sections = loadedSections;
          _isLoading = false;

          // Restore completed sections
          for (int i = 0; i < _sections.length; i++) {
            final section = _sections[i];
            if (section.questionId != null) {
              final progress = progressData.firstWhere(
                (p) => p['questionId'] == section.questionId,
                orElse: () => null,
              );
              if (progress != null && progress['isCorrect'] == true) {
                _completedSections.add(i);
              }
            }
          }
        });
      } else {
        setState(() {
          _errorMessage = 'Không tìm thấy nội dung bài học';
          _isLoading = false;
        });
      }
    } catch (e) {
      setState(() {
        _errorMessage = 'Lỗi tải bài học: $e';
        _isLoading = false;
      });
    }
  }

  LessonSectionType _mapQuestionTypeToSectionType(String type) {
    switch (type.toLowerCase()) {
      case 'dialogue':
        return LessonSectionType.dialogue;
      case 'vocabulary':
        return LessonSectionType.vocabulary;
      case 'grammar':
        return LessonSectionType.grammar;
      case 'pronunciation':
        return LessonSectionType.pronunciation;
      case 'reading':
        return LessonSectionType.reading;
      case 'speaking':
        return LessonSectionType.speaking;
      case 'listening':
        return LessonSectionType.listening;
      case 'writing':
        return LessonSectionType.writing;
      // Question types
      case 'multiple_choice':
        return LessonSectionType.multipleChoice;
      case 'fill_in_blank':
        return LessonSectionType.fillInBlank;
      case 'true_false':
        return LessonSectionType.trueFalse;
      case 'matching':
        return LessonSectionType.matching;
      case 'reading_comprehension':
        return LessonSectionType.readingComprehension;
      case 'listening_multiple_choice':
        return LessonSectionType.listeningMultipleChoice;
      case 'listening_fill_blank':
        return LessonSectionType.listeningFillBlank;
      case 'phonetics_pronunciation':
        return LessonSectionType.phoneticspronunciation;
      case 'phonetics_stress':
        return LessonSectionType.phoneticsStress;
      case 'sentence_transformation':
        return LessonSectionType.sentenceTransformation;
      case 'word_arrangement':
        return LessonSectionType.wordArrangement;
      default:
        return LessonSectionType.activity;
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey[50],
      appBar: AppBar(
        backgroundColor: widget.unitColor,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          widget.title,
          style: GoogleFonts.poppins(
            color: Colors.white,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      body: _isLoading
          ? Center(child: CircularProgressIndicator())
          : _errorMessage != null
          ? Center(child: Text(_errorMessage!))
          : SingleChildScrollView(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Header Section
                  Container(
                    width: double.infinity,
                    padding: EdgeInsets.all(20),
                    decoration: BoxDecoration(
                      color: widget.unitColor,
                      borderRadius: BorderRadius.only(
                        bottomLeft: Radius.circular(30),
                        bottomRight: Radius.circular(30),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          padding: EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 6,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.2),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text(
                            widget.type,
                            style: GoogleFonts.poppins(
                              color: Colors.white,
                              fontWeight: FontWeight.w600,
                              fontSize: 14,
                            ),
                          ),
                        ),
                        SizedBox(height: 12),
                        Text(
                          widget.description,
                          style: GoogleFonts.poppins(
                            color: Colors.white.withValues(alpha: 0.9),
                            fontSize: 16,
                          ),
                        ),
                        SizedBox(height: 20),
                      ],
                    ),
                  ),

                  // Sections List
                  Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      children: _sections
                          .asMap()
                          .entries
                          .map(
                            (entry) =>
                                _buildSection(context, entry.value, entry.key),
                          )
                          .toList(),
                    ),
                  ),
                ],
              ),
            ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _isLessonCompleted
            ? () async {
                // Save lesson progress
                await _lessonService.updateLessonProgress(widget.lessonId, 100);

                if (context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text('Chúc mừng! Bạn đã hoàn thành bài học.'),
                    ),
                  );
                  Navigator.pop(context, true);
                }
              }
            : null,
        backgroundColor: _isLessonCompleted ? widget.unitColor : Colors.grey,
        icon: Icon(_isLessonCompleted ? Icons.check_circle : Icons.lock),
        label: Text(
          _isLessonCompleted ? 'Bài tiếp theo' : 'Hoàn thành bài tập',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
      ),
    );
  }

  Widget _buildSection(BuildContext context, LessonSection section, int index) {
    return Container(
      margin: EdgeInsets.only(bottom: 20),
      width: double.infinity,
      padding: EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: Offset(0, 4),
          ),
        ],
        border: _completedSections.contains(index)
            ? Border.all(color: Colors.green, width: 2)
            : null,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  section.title,
                  style: GoogleFonts.poppins(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: widget.unitColor,
                  ),
                ),
              ),
              if (_completedSections.contains(index))
                Icon(Icons.check_circle, color: Colors.green),
            ],
          ),
          SizedBox(height: 16),
          _buildSectionContent(section, index),
        ],
      ),
    );
  }

  Widget _buildSectionContent(LessonSection section, int index) {
    // ignore: prefer_function_declarations_over_variables
    final onCorrect = () => _onSectionCompleted(index);

    switch (section.type) {
      case LessonSectionType.listening:
        return _buildListening(section.content);
      case LessonSectionType.dialogue:
        return _buildDialogue(section.content);
      case LessonSectionType.vocabulary:
        return _buildVocabulary(section.content);
      case LessonSectionType.grammar:
        return _buildGrammar(section.content);
      case LessonSectionType.pronunciation:
        return _buildPronunciation(section.content);
      case LessonSectionType.activity:
        // Check if it's reading content (has 'text' key)
        if (section.content is Map && section.content['text'] != null) {
          return _buildReading(section.content);
        }
        // Otherwise default text display
        return Text(
          section.content.toString(),
          style: GoogleFonts.poppins(color: Colors.grey[700]),
        );

      // Question types - Multiple Choice variants
      case LessonSectionType.multipleChoice:
      case LessonSectionType.readingComprehension:
      case LessonSectionType.listeningMultipleChoice:
      case LessonSectionType.phoneticspronunciation:
      case LessonSectionType.phoneticsStress:
        return _buildMultipleChoiceQuestion(
          section.content,
          onCorrect,
          section.initialAnswer,
        );

      // Fill in blank variants
      case LessonSectionType.fillInBlank:
      case LessonSectionType.listeningFillBlank:
      case LessonSectionType.sentenceTransformation:
      case LessonSectionType.wordArrangement:
        return _buildFillInBlankQuestion(
          section.content,
          onCorrect,
          section.initialAnswer,
        );

      // True/False
      case LessonSectionType.trueFalse:
        return _buildTrueFalseQuestion(
          section.content,
          onCorrect,
          section.initialAnswer,
        );

      // Matching
      case LessonSectionType.matching:
        return _buildMatchingQuestion(
          section.content,
          onCorrect,
          section.initialAnswer,
        );

      default:
        return Text(
          section.content.toString(),
          style: GoogleFonts.poppins(color: Colors.grey[700]),
        );
    }
  }

  Widget _buildMultipleChoiceQuestion(
    Map<String, dynamic> content,
    VoidCallback onCorrect,
    dynamic initialAnswer,
  ) {
    final options = content['options'] as List? ?? [];
    final passage = content['passage'] as String?;
    final correctAnswer = content['correctAnswer'] as String?;
    final questionText = content['questionText'] as String? ?? '';
    final audioUrl = content['audioUrl'] as String?;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (passage != null && passage.isNotEmpty) ...[
          Container(
            padding: EdgeInsets.all(16),
            margin: EdgeInsets.only(bottom: 16),
            decoration: BoxDecoration(
              color: Colors.grey[50],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.grey[200]!),
            ),
            child: Text(
              passage,
              style: GoogleFonts.poppins(
                fontSize: 14,
                color: Colors.black87,
                height: 1.6,
              ),
            ),
          ),
        ],
        MultipleChoiceQuestionWidget(
          questionText: questionText,
          options: options,
          themeColor: widget.unitColor,
          correctAnswer: correctAnswer,
          audioUrl: audioUrl,
          onCorrect: onCorrect,
          initialAnswer: initialAnswer as String?,
        ),
      ],
    );
  }

  Widget _buildFillInBlankQuestion(
    Map<String, dynamic> content,
    VoidCallback onCorrect,
    dynamic initialAnswer,
  ) {
    final blanks = content['blanks'] as List? ?? [];
    final questionText =
        content['sentence'] as String? ??
        content['questionText'] as String? ??
        '';
    final correctAnswer = content['correctAnswer'];
    final audioUrl = content['audioUrl'] as String?;

    return FillInBlankQuestionWidget(
      questionText: questionText,
      blanks: blanks,
      themeColor: widget.unitColor,
      correctAnswer: correctAnswer,
      audioUrl: audioUrl,
      onCorrect: onCorrect,
      initialAnswers: initialAnswer != null
          ? (initialAnswer is Map
                ? Map<String, dynamic>.from(initialAnswer)
                : null)
          : null,
    );
  }

  Widget _buildTrueFalseQuestion(
    Map<String, dynamic> content,
    VoidCallback onCorrect,
    dynamic initialAnswer,
  ) {
    final statement = content['statement'] as String?;
    final passage = content['passage'] as String?;
    final questionText = content['questionText'] as String? ?? statement ?? '';
    final correctAnswer = content['correctAnswer'];

    return TrueFalseQuestionWidget(
      questionText: questionText,
      statement: statement,
      passage: passage,
      themeColor: widget.unitColor,
      correctAnswer: correctAnswer,
      onCorrect: onCorrect,
      initialAnswer: initialAnswer as bool?,
    );
  }

  Widget _buildMatchingQuestion(
    Map<String, dynamic> content,
    VoidCallback onCorrect,
    dynamic initialAnswer,
  ) {
    final columnA = content['columnA'] as List? ?? [];
    final columnB = content['columnB'] as List? ?? [];
    final questionText = content['questionText'] as String? ?? '';
    final correctAnswer = content['correctAnswer'];

    return MatchingQuestionWidget(
      questionText: questionText,
      columnA: columnA,
      columnB: columnB,
      themeColor: widget.unitColor,
      correctAnswer: correctAnswer,
      onCorrect: onCorrect,
      initialAnswers: initialAnswer != null
          ? (initialAnswer is Map
                ? Map<String, dynamic>.from(initialAnswer)
                : null)
          : null,
    );
  }

  Widget _buildListening(Map<String, dynamic> content) {
    final audioUrl = content['audioUrl'] as String?;
    final imageUrl = content['imageUrl'] as String?;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Show image if available
        if (imageUrl != null && imageUrl.isNotEmpty) ...[
          Container(
            margin: EdgeInsets.only(bottom: 16),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Image.network(
                imageUrl,
                width: double.infinity,
                height: 180,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return SizedBox.shrink();
                },
              ),
            ),
          ),
        ],
        if (audioUrl != null && audioUrl.isNotEmpty) ...[
          AudioPlayerWidget(
            audioUrl: audioUrl,
            themeColor: widget.unitColor,
            showDuration: true,
          ),
        ] else ...[
          Container(
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.red.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              children: [
                Icon(Icons.error_outline, color: Colors.red, size: 40),
                SizedBox(width: 16),
                Expanded(
                  child: Text(
                    'Không có audio cho bài học này',
                    style: GoogleFonts.poppins(color: Colors.red[700]),
                  ),
                ),
              ],
            ),
          ),
        ],
        SizedBox(height: 16),
        if (content['transcript'] != null) ...[
          Text(
            'Transcript:',
            style: GoogleFonts.poppins(
              fontWeight: FontWeight.bold,
              fontSize: 14,
            ),
          ),
          SizedBox(height: 8),
          Container(
            padding: EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.grey[50],
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.grey[200]!),
            ),
            child: Text(
              content['transcript'],
              style: GoogleFonts.poppins(
                fontSize: 14,
                color: Colors.black87,
                height: 1.5,
              ),
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildDialogue(Map<String, dynamic> content) {
    final lines = content['lines'] as List;

    // Generate unique colors for each speaker
    final speakerColors = <String, Color>{};
    final colorPalette = [
      Color(0xFF4A6FE8), // Blue
      Color(0xFFE91E63), // Pink
      Color(0xFF4CAF50), // Green
      Color(0xFFFF9800), // Orange
      Color(0xFF9C27B0), // Purple
      Color(0xFF00BCD4), // Cyan
    ];
    int colorIndex = 0;

    for (var line in lines) {
      final speaker = line['speaker'] as String? ?? '';
      if (speaker.isNotEmpty && !speakerColors.containsKey(speaker)) {
        speakerColors[speaker] = colorPalette[colorIndex % colorPalette.length];
        colorIndex++;
      }
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: lines.map<Widget>((line) {
        final speaker = line['speaker'] as String? ?? '';
        final text = line['text'] as String? ?? '';
        final speakerColor = speakerColors[speaker] ?? widget.unitColor;

        return Container(
          margin: EdgeInsets.only(bottom: 16),
          padding: EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(12),
            border: Border(left: BorderSide(color: speakerColor, width: 4)),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 4,
                offset: Offset(0, 2),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Speaker name with colored badge
              Row(
                children: [
                  Container(
                    padding: EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: speakerColor,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      speaker,
                      style: GoogleFonts.poppins(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: Colors.white,
                      ),
                    ),
                  ),
                ],
              ),
              SizedBox(height: 10),
              // Dialogue text
              Text(
                text,
                style: GoogleFonts.poppins(
                  fontSize: 15,
                  color: Colors.black87,
                  height: 1.5,
                ),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _buildVocabulary(List<dynamic> vocabList) {
    return Column(
      children: vocabList.map<Widget>((vocab) {
        final hasImage =
            vocab['imageUrl'] != null &&
            vocab['imageUrl'].toString().isNotEmpty;

        return Container(
          margin: EdgeInsets.only(bottom: 12),
          padding: EdgeInsets.all(12),
          decoration: BoxDecoration(
            border: Border.all(color: Colors.grey[200]!),
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Show image if available
              if (hasImage)
                Container(
                  margin: EdgeInsets.only(bottom: 12),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: Image.network(
                      vocab['imageUrl'],
                      width: double.infinity,
                      height: 120,
                      fit: BoxFit.cover,
                      errorBuilder: (context, error, stackTrace) {
                        return SizedBox.shrink();
                      },
                    ),
                  ),
                ),
              Row(
                children: [
                  Container(
                    padding: EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: widget.unitColor.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Icon(
                      Icons.volume_up,
                      color: widget.unitColor,
                      size: 20,
                    ),
                  ),
                  SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          vocab['word'],
                          style: GoogleFonts.poppins(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: Colors.black87,
                          ),
                        ),
                        Text(
                          vocab['pronunciation'],
                          style: GoogleFonts.poppins(
                            fontSize: 12,
                            color: Colors.grey[500],
                            fontStyle: FontStyle.italic,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Flexible(
                    child: Text(
                      vocab['meaning'],
                      style: GoogleFonts.poppins(
                        fontSize: 14,
                        color: Colors.grey[700],
                      ),
                      textAlign: TextAlign.end,
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _buildGrammar(Map<String, dynamic> content) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          padding: EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: Colors.yellow[50],
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: Colors.yellow[200]!),
          ),
          child: Text(
            content['rule'],
            style: GoogleFonts.poppins(
              fontSize: 14,
              color: Colors.black87,
              height: 1.5,
            ),
          ),
        ),
        SizedBox(height: 16),
        Text(
          'Examples:',
          style: GoogleFonts.poppins(fontWeight: FontWeight.bold, fontSize: 14),
        ),
        SizedBox(height: 8),
        ...content['examples']
            .map<Widget>(
              (ex) => Padding(
                padding: const EdgeInsets.only(bottom: 4),
                child: Row(
                  children: [
                    Icon(Icons.arrow_right, color: widget.unitColor, size: 20),
                    Text(ex, style: GoogleFonts.poppins(fontSize: 14)),
                  ],
                ),
              ),
            )
            .toList(),
      ],
    );
  }

  Widget _buildReading(Map<String, dynamic> content) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (content['imageUrl'] != null &&
            content['imageUrl'].toString().isNotEmpty)
          Container(
            margin: EdgeInsets.only(bottom: 16),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(12),
              boxShadow: [
                BoxShadow(
                  color: Colors.black12,
                  blurRadius: 8,
                  offset: Offset(0, 2),
                ),
              ],
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Image.network(
                content['imageUrl'],
                width: double.infinity,
                height: 200,
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    height: 200,
                    color: Colors.grey[200],
                    child: Icon(
                      Icons.image_not_supported,
                      size: 50,
                      color: Colors.grey[400],
                    ),
                  );
                },
              ),
            ),
          ),
        if (content['topic'] != null || content['difficulty'] != null)
          Padding(
            padding: EdgeInsets.only(bottom: 12),
            child: Row(
              children: [
                if (content['topic'] != null)
                  Container(
                    padding: EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: widget.unitColor.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      content['topic'],
                      style: GoogleFonts.poppins(
                        fontSize: 12,
                        color: widget.unitColor,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                if (content['topic'] != null && content['difficulty'] != null)
                  SizedBox(width: 8),
                if (content['difficulty'] != null)
                  Container(
                    padding: EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                    decoration: BoxDecoration(
                      color: _getDifficultyColor(
                        content['difficulty'],
                      ).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      content['difficulty'].toString().toUpperCase(),
                      style: GoogleFonts.poppins(
                        fontSize: 12,
                        color: _getDifficultyColor(content['difficulty']),
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        Container(
          padding: EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.grey[50],
            borderRadius: BorderRadius.circular(12),
          ),
          child: Text(
            content['text'] ?? '',
            style: GoogleFonts.poppins(
              fontSize: 15,
              height: 1.6,
              color: Colors.black87,
            ),
          ),
        ),
      ],
    );
  }

  Color _getDifficultyColor(String difficulty) {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return Colors.green;
      case 'medium':
        return Colors.orange;
      case 'hard':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  Widget _buildPronunciation(Map<String, dynamic> content) {
    return Column(
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: (content['sounds'] as List).map<Widget>((sound) {
            return Container(
              padding: EdgeInsets.symmetric(horizontal: 24, vertical: 12),
              decoration: BoxDecoration(
                color: widget.unitColor,
                borderRadius: BorderRadius.circular(30),
              ),
              child: Text(
                sound,
                style: GoogleFonts.poppins(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            );
          }).toList(),
        ),
        SizedBox(height: 16),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: (content['words'] as List).map<Widget>((word) {
            return Chip(
              label: Text(word),
              backgroundColor: Colors.grey[100],
              labelStyle: GoogleFonts.poppins(color: Colors.black87),
            );
          }).toList(),
        ),
      ],
    );
  }
}
