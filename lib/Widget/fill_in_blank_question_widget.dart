import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'audio_player_widget.dart';

class FillInBlankQuestionWidget extends StatefulWidget {
  final String questionText;
  final List<dynamic> blanks;
  final Color themeColor;
  final String? audioUrl;
  final dynamic correctAnswer; // Can be Map or single value
  final VoidCallback? onCorrect;
  final Map<String, dynamic>? initialAnswers;

  const FillInBlankQuestionWidget({
    super.key,
    required this.questionText,
    required this.blanks,
    required this.themeColor,
    this.audioUrl,
    this.correctAnswer,
    this.onCorrect,
    this.initialAnswers,
  });

  @override
  State<FillInBlankQuestionWidget> createState() =>
      _FillInBlankQuestionWidgetState();
}

class _FillInBlankQuestionWidgetState extends State<FillInBlankQuestionWidget> {
  final Map<int, TextEditingController> _controllers = {};
  bool _showResult = false;
  final Map<int, bool> _correctness = {};

  @override
  void initState() {
    super.initState();
    for (int i = 0; i < widget.blanks.length; i++) {
      final blank = widget.blanks[i];
      final position = blank['position'] ?? (i + 1);

      String initialText = '';
      if (widget.initialAnswers != null) {
        initialText = widget.initialAnswers![position.toString()] ?? '';
      }

      _controllers[position] = TextEditingController(text: initialText);
    }

    if (widget.initialAnswers != null && widget.initialAnswers!.isNotEmpty) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        _checkAnswers();
      });
    }
  }

  @override
  void dispose() {
    for (final controller in _controllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  void _checkAnswers() {
    setState(() {
      _showResult = true;
      _correctness.clear();

      Map<String, dynamic>? correctAnswerMap;
      if (widget.correctAnswer is String) {
        try {
          correctAnswerMap = jsonDecode(widget.correctAnswer);
        } catch (e) {
          correctAnswerMap = null;
        }
      } else if (widget.correctAnswer is Map) {
        correctAnswerMap = widget.correctAnswer as Map<String, dynamic>;
      }

      if (correctAnswerMap != null) {
        for (var entry in _controllers.entries) {
          final position = entry.key;
          final controller = entry.value;
          final userAnswer = controller.text.trim().toLowerCase();

          // Get correct answer for this position
          final correctAnswerForPosition = correctAnswerMap[position.toString()]
              ?.toString()
              .toLowerCase();

          // Check against accepted answers if available
          final blank = widget.blanks.firstWhere(
            (b) => (b['position'] ?? 0) == position,
            orElse: () => {},
          );

          final acceptedAnswers = blank['acceptedAnswers'] as List?;
          if (acceptedAnswers != null) {
            _correctness[position] = acceptedAnswers.any(
              (answer) => answer.toString().toLowerCase() == userAnswer,
            );
          } else if (correctAnswerForPosition != null) {
            _correctness[position] = userAnswer == correctAnswerForPosition;
          }
        }
      }
    });

    if (_allCorrect) {
      widget.onCorrect?.call();
    }
  }

  bool get _allCorrect {
    return _correctness.values.every((correct) => correct == true);
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Audio player if available
        if (widget.audioUrl != null && widget.audioUrl!.isNotEmpty) ...[
          AudioPlayerWidget(
            audioUrl: widget.audioUrl!,
            themeColor: widget.themeColor,
          ),
          const SizedBox(height: 16),
        ],

        // Question with blanks
        _buildQuestionWithBlanks(widget.questionText),
        SizedBox(height: 20),

        // Input fields for each blank
        ...widget.blanks.asMap().entries.map((entry) {
          final index = entry.key;
          final blank = entry.value;
          final position = blank['position'] ?? (index + 1);
          final acceptedAnswers = blank['acceptedAnswers'] as List?;
          final hint = acceptedAnswers != null && acceptedAnswers.isNotEmpty
              ? 'e.g., ${acceptedAnswers[0]}'
              : 'Your answer';

          final controller = _controllers[position]!;
          final isCorrect = _correctness[position];

          return Container(
            margin: EdgeInsets.only(bottom: 12),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                Container(
                  width: 40,
                  height: 40,
                  decoration: BoxDecoration(
                    color: _showResult && isCorrect != null
                        ? (isCorrect ? Colors.green[100] : Colors.red[100])
                        : widget.themeColor.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                    border: _showResult && isCorrect != null
                        ? Border.all(
                            color: isCorrect ? Colors.green : Colors.red,
                            width: 2,
                          )
                        : null,
                  ),
                  alignment: Alignment.center,
                  child: _showResult && isCorrect != null
                      ? Icon(
                          isCorrect ? Icons.check : Icons.close,
                          color: isCorrect ? Colors.green : Colors.red,
                          size: 24,
                        )
                      : Text(
                          '$position',
                          style: GoogleFonts.poppins(
                            fontSize: 16,
                            fontWeight: FontWeight.bold,
                            color: widget.themeColor,
                          ),
                        ),
                ),
                SizedBox(width: 12),
                Expanded(
                  child: TextField(
                    controller: controller,
                    enabled: !_showResult,
                    decoration: InputDecoration(
                      hintText: hint,
                      hintStyle: GoogleFonts.poppins(
                        fontSize: 14,
                        color: Colors.grey[400],
                      ),
                      filled: true,
                      fillColor: _showResult && isCorrect != null
                          ? (isCorrect ? Colors.green[50] : Colors.red[50])
                          : Colors.grey[50],
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(
                          color: _showResult && isCorrect != null
                              ? (isCorrect ? Colors.green : Colors.red)
                              : Colors.grey[300]!,
                        ),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(color: Colors.grey[300]!),
                      ),
                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(
                          color: widget.themeColor,
                          width: 2,
                        ),
                      ),
                      disabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(
                          color: _showResult && isCorrect != null
                              ? (isCorrect ? Colors.green : Colors.red)
                              : Colors.grey[300]!,
                          width: 2,
                        ),
                      ),
                      contentPadding: EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 12,
                      ),
                    ),
                    style: GoogleFonts.poppins(
                      fontSize: 15,
                      color: Colors.black87,
                    ),
                  ),
                ),
              ],
            ),
          );
        }),

        // Check button
        if (!_showResult) ...[
          SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: _checkAnswers,
              style: ElevatedButton.styleFrom(
                backgroundColor: widget.themeColor,
                padding: EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: Text(
                'Check Answer',
                style: GoogleFonts.poppins(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: Colors.white,
                ),
              ),
            ),
          ),
        ],

        // Result feedback
        if (_showResult) ...[
          SizedBox(height: 16),
          Container(
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: _allCorrect ? Colors.green[50] : Colors.orange[50],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: _allCorrect ? Colors.green : Colors.orange,
              ),
            ),
            child: Row(
              children: [
                Icon(
                  _allCorrect ? Icons.check_circle : Icons.info,
                  color: _allCorrect ? Colors.green : Colors.orange,
                ),
                SizedBox(width: 12),
                Expanded(
                  child: Text(
                    _allCorrect
                        ? 'Chính xác! Tất cả câu trả lời đều đúng.'
                        : 'Một số câu trả lời chưa đúng. Hãy kiểm tra lại.',
                    style: GoogleFonts.poppins(
                      fontSize: 14,
                      color: _allCorrect
                          ? Colors.green[900]
                          : Colors.orange[900],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildQuestionWithBlanks(String text) {
    // Parse text and highlight blank positions like ___(1)___ ___(2)___
    final RegExp blankPattern = RegExp(r'___\((\d+)\)___');
    final List<InlineSpan> spans = [];
    int lastIndex = 0;

    for (final match in blankPattern.allMatches(text)) {
      // Add text before the blank
      if (match.start > lastIndex) {
        spans.add(
          TextSpan(
            text: text.substring(lastIndex, match.start),
            style: GoogleFonts.poppins(
              fontSize: 16,
              color: Colors.black87,
              height: 1.5,
            ),
          ),
        );
      }

      // Add the blank indicator
      final blankNumber = match.group(1);
      spans.add(
        WidgetSpan(
          child: Container(
            margin: EdgeInsets.symmetric(horizontal: 4),
            padding: EdgeInsets.symmetric(horizontal: 8, vertical: 2),
            decoration: BoxDecoration(
              color: widget.themeColor.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(4),
              border: Border.all(
                color: widget.themeColor.withValues(alpha: 0.4),
              ),
            ),
            child: Text(
              '($blankNumber)',
              style: GoogleFonts.poppins(
                fontSize: 14,
                fontWeight: FontWeight.bold,
                color: widget.themeColor,
              ),
            ),
          ),
        ),
      );

      lastIndex = match.end;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      spans.add(
        TextSpan(
          text: text.substring(lastIndex),
          style: GoogleFonts.poppins(
            fontSize: 16,
            color: Colors.black87,
            height: 1.5,
          ),
        ),
      );
    }

    return RichText(text: TextSpan(children: spans));
  }
}
