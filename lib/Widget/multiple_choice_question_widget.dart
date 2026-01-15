import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'audio_player_widget.dart';

class MultipleChoiceQuestionWidget extends StatefulWidget {
  final String questionText;
  final List<dynamic> options;
  final Color themeColor;
  final String? audioUrl;
  final String? correctAnswer;
  final VoidCallback? onCorrect;
  final String? initialAnswer;

  const MultipleChoiceQuestionWidget({
    super.key,
    required this.questionText,
    required this.options,
    required this.themeColor,
    this.audioUrl,
    this.correctAnswer,
    this.onCorrect,
    this.initialAnswer,
  });

  @override
  State<MultipleChoiceQuestionWidget> createState() =>
      _MultipleChoiceQuestionWidgetState();
}

class _MultipleChoiceQuestionWidgetState
    extends State<MultipleChoiceQuestionWidget> {
  String? _selectedAnswer;
  bool _showResult = false;

  @override
  void initState() {
    super.initState();
    if (widget.initialAnswer != null) {
      _selectedAnswer = widget.initialAnswer;
      _showResult = true;
    }
  }

  void _selectAnswer(String optionId) {
    setState(() {
      _selectedAnswer = optionId;
      _showResult = true;
    });

    if (_isCorrect(optionId)) {
      widget.onCorrect?.call();
    }
  }

  bool _isCorrect(String optionId) {
    return optionId == widget.correctAnswer;
  }

  Color _getOptionColor(String optionId) {
    if (!_showResult || _selectedAnswer != optionId) {
      return Colors.white;
    }
    return _isCorrect(optionId) ? Colors.green[50]! : Colors.red[50]!;
  }

  Color _getBorderColor(String optionId) {
    if (!_showResult) {
      return _selectedAnswer == optionId
          ? widget.themeColor
          : Colors.grey[300]!;
    }

    if (_selectedAnswer == optionId) {
      return _isCorrect(optionId) ? Colors.green : Colors.red;
    }

    // Show correct answer in green even if not selected
    if (widget.correctAnswer == optionId) {
      return Colors.green;
    }

    return Colors.grey[300]!;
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

        // Question text
        if (widget.questionText.isNotEmpty)
          Text(
            widget.questionText,
            style: GoogleFonts.poppins(
              fontSize: 16,
              fontWeight: FontWeight.w500,
              color: Colors.black87,
              height: 1.5,
            ),
          ),
        SizedBox(height: 16),

        // Options
        ...widget.options.asMap().entries.map((entry) {
          final option = entry.value;
          final optionId = option['id'] ?? '';

          return Container(
            margin: EdgeInsets.only(bottom: 12),
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                onTap: _showResult ? null : () => _selectAnswer(optionId),
                borderRadius: BorderRadius.circular(12),
                child: Container(
                  padding: EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: _getOptionColor(optionId),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: _getBorderColor(optionId),
                      width: 2,
                    ),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 32,
                        height: 32,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: _showResult && _selectedAnswer == optionId
                              ? (_isCorrect(optionId)
                                    ? Colors.green
                                    : Colors.red)
                              : (_selectedAnswer == optionId
                                    ? widget.themeColor
                                    : Colors.transparent),
                          border: Border.all(
                            color: _showResult && _selectedAnswer == optionId
                                ? (_isCorrect(optionId)
                                      ? Colors.green
                                      : Colors.red)
                                : widget.themeColor,
                            width: 2,
                          ),
                        ),
                        alignment: Alignment.center,
                        child:
                            _showResult &&
                                (_selectedAnswer == optionId ||
                                    widget.correctAnswer == optionId)
                            ? Icon(
                                _isCorrect(optionId)
                                    ? Icons.check
                                    : (widget.correctAnswer == optionId
                                          ? Icons.check
                                          : Icons.close),
                                color: Colors.white,
                                size: 20,
                              )
                            : Text(
                                optionId,
                                style: GoogleFonts.poppins(
                                  fontSize: 14,
                                  fontWeight: FontWeight.bold,
                                  color: _selectedAnswer == optionId
                                      ? Colors.white
                                      : widget.themeColor,
                                ),
                              ),
                      ),
                      SizedBox(width: 16),
                      Expanded(child: _buildOptionContent(option)),
                    ],
                  ),
                ),
              ),
            ),
          );
        }),

        // Result feedback
        if (_showResult && _selectedAnswer != null) ...[
          SizedBox(height: 16),
          Container(
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: _isCorrect(_selectedAnswer!)
                  ? Colors.green[50]
                  : Colors.orange[50],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: _isCorrect(_selectedAnswer!)
                    ? Colors.green
                    : Colors.orange,
              ),
            ),
            child: Row(
              children: [
                Icon(
                  _isCorrect(_selectedAnswer!)
                      ? Icons.check_circle
                      : Icons.info,
                  color: _isCorrect(_selectedAnswer!)
                      ? Colors.green
                      : Colors.orange,
                ),
                SizedBox(width: 12),
                Expanded(
                  child: Text(
                    _isCorrect(_selectedAnswer!)
                        ? 'Chính xác! Câu trả lời đúng.'
                        : 'Câu trả lời chưa đúng. Đáp án đúng là: ${widget.correctAnswer}',
                    style: GoogleFonts.poppins(
                      fontSize: 14,
                      color: _isCorrect(_selectedAnswer!)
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

  Widget _buildOptionContent(Map<String, dynamic> option) {
    final optionText = option['text'] as String?;
    final word = option['word'] as String?;
    final underlined = option['underlined'] as String?;

    if (optionText != null && optionText.isNotEmpty) {
      return Text(
        optionText,
        style: GoogleFonts.poppins(fontSize: 15, color: Colors.black87),
      );
    }

    if (word != null && word.isNotEmpty) {
      if (underlined != null && underlined.isNotEmpty) {
        final index = word.indexOf(underlined);
        if (index != -1) {
          return RichText(
            text: TextSpan(
              style: GoogleFonts.poppins(fontSize: 15, color: Colors.black87),
              children: [
                TextSpan(text: word.substring(0, index)),
                TextSpan(
                  text: underlined,
                  style: TextStyle(
                    decoration: TextDecoration.underline,
                    fontWeight: FontWeight.bold,
                    decorationColor: widget.themeColor,
                    decorationThickness: 2,
                  ),
                ),
                TextSpan(text: word.substring(index + underlined.length)),
              ],
            ),
          );
        }
      }
      return Text(
        word,
        style: GoogleFonts.poppins(fontSize: 15, color: Colors.black87),
      );
    }

    return SizedBox.shrink();
  }
}
