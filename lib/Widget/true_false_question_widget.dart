import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class TrueFalseQuestionWidget extends StatefulWidget {
  final String questionText;
  final String? statement;
  final String? passage;
  final Color themeColor;
  final dynamic correctAnswer; // Can be bool or string
  final VoidCallback? onCorrect;
  final bool? initialAnswer;

  const TrueFalseQuestionWidget({
    super.key,
    required this.questionText,
    this.statement,
    this.passage,
    required this.themeColor,
    this.correctAnswer,
    this.onCorrect,
    this.initialAnswer,
  });

  @override
  State<TrueFalseQuestionWidget> createState() =>
      _TrueFalseQuestionWidgetState();
}

class _TrueFalseQuestionWidgetState extends State<TrueFalseQuestionWidget> {
  bool? _selectedAnswer;
  bool _showResult = false;

  @override
  void initState() {
    super.initState();
    if (widget.initialAnswer != null) {
      _selectedAnswer = widget.initialAnswer;
      _showResult = true;
    }
  }

  void _selectAnswer(bool answer) {
    setState(() {
      _selectedAnswer = answer;
      _showResult = true;
    });

    if (_isCorrect()) {
      widget.onCorrect?.call();
    }
  }

  bool get _correctAnswerBool {
    if (widget.correctAnswer is bool) {
      return widget.correctAnswer as bool;
    }
    if (widget.correctAnswer is String) {
      return widget.correctAnswer.toString().toLowerCase() == 'true';
    }
    return false;
  }

  bool _isCorrect() {
    if (_selectedAnswer == null) return false;
    return _selectedAnswer == _correctAnswerBool;
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Passage if available
        if (widget.passage != null && widget.passage!.isNotEmpty) ...[
          Container(
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.grey[50],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.grey[200]!),
            ),
            child: Text(
              widget.passage!,
              style: GoogleFonts.poppins(
                fontSize: 14,
                color: Colors.black87,
                height: 1.6,
              ),
            ),
          ),
          SizedBox(height: 16),
        ],

        // Statement or question text
        Text(
          widget.statement ?? widget.questionText,
          style: GoogleFonts.poppins(
            fontSize: 16,
            fontWeight: FontWeight.w500,
            color: Colors.black87,
            height: 1.5,
          ),
        ),
        SizedBox(height: 20),

        // True/False buttons
        Row(
          children: [
            Expanded(
              child: _buildOptionButton(
                context: context,
                label: 'True',
                icon: Icons.check_circle_outline,
                isTrue: true,
              ),
            ),
            SizedBox(width: 12),
            Expanded(
              child: _buildOptionButton(
                context: context,
                label: 'False',
                icon: Icons.cancel_outlined,
                isTrue: false,
              ),
            ),
          ],
        ),

        // Result feedback
        if (_showResult && _selectedAnswer != null) ...[
          SizedBox(height: 16),
          Container(
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: _isCorrect() ? Colors.green[50] : Colors.orange[50],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: _isCorrect() ? Colors.green : Colors.orange,
              ),
            ),
            child: Row(
              children: [
                Icon(
                  _isCorrect() ? Icons.check_circle : Icons.info,
                  color: _isCorrect() ? Colors.green : Colors.orange,
                ),
                SizedBox(width: 12),
                Expanded(
                  child: Text(
                    _isCorrect()
                        ? 'Chính xác! Câu trả lời đúng.'
                        : 'Câu trả lời chưa đúng. Đáp án đúng là: ${_correctAnswerBool ? "True" : "False"}',
                    style: GoogleFonts.poppins(
                      fontSize: 14,
                      color: _isCorrect()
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

  Widget _buildOptionButton({
    required BuildContext context,
    required String label,
    required IconData icon,
    required bool isTrue,
  }) {
    final isSelected = _selectedAnswer == isTrue;
    final isCorrectOption = isTrue == _correctAnswerBool;

    Color getColor() {
      if (!_showResult) {
        return isTrue ? Colors.green : Colors.red;
      }

      if (isSelected) {
        return _isCorrect() ? Colors.green : Colors.red;
      }

      // Highlight correct answer even if not selected
      if (isCorrectOption) {
        return Colors.green;
      }

      return isTrue ? Colors.green : Colors.red;
    }

    final color = getColor();
    final opacity = _showResult && !isSelected && !isCorrectOption ? 0.3 : 1.0;

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: _showResult ? null : () => _selectAnswer(isTrue),
        borderRadius: BorderRadius.circular(12),
        child: Opacity(
          opacity: opacity,
          child: Container(
            padding: EdgeInsets.symmetric(vertical: 20),
            decoration: BoxDecoration(
              color: isSelected && _showResult
                  ? (_isCorrect() ? Colors.green[100] : Colors.red[100])
                  : color.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: isSelected && _showResult
                    ? (_isCorrect() ? Colors.green : Colors.red)
                    : (isSelected
                          ? color
                          : (_showResult && isCorrectOption
                                ? Colors.green
                                : color.withValues(alpha: 0.3))),
                width: isSelected || (_showResult && isCorrectOption) ? 3 : 2,
              ),
            ),
            child: Column(
              children: [
                Icon(
                  _showResult && (isSelected || isCorrectOption)
                      ? (isCorrectOption ? Icons.check_circle : Icons.cancel)
                      : icon,
                  color: color,
                  size: 40,
                ),
                SizedBox(height: 8),
                Text(
                  label,
                  style: GoogleFonts.poppins(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                    color: color,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
