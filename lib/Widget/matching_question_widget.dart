import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class MatchingQuestionWidget extends StatefulWidget {
  final String questionText;
  final List<dynamic> columnA;
  final List<dynamic> columnB;
  final Color themeColor;
  final dynamic correctAnswer; // Map of correct matches
  final VoidCallback? onCorrect;
  final Map<String, dynamic>? initialAnswers;

  const MatchingQuestionWidget({
    super.key,
    required this.questionText,
    required this.columnA,
    required this.columnB,
    required this.themeColor,
    this.correctAnswer,
    this.onCorrect,
    this.initialAnswers,
  });

  @override
  State<MatchingQuestionWidget> createState() => _MatchingQuestionWidgetState();
}

class _MatchingQuestionWidgetState extends State<MatchingQuestionWidget> {
  final Map<String, String> _userMatches = {}; // Maps from columnA ID to columnB ID
  bool _showResult = false;
  final Map<String, bool> _correctness = {};

  @override
  void initState() {
    super.initState();
    if (widget.initialAnswers != null) {
      widget.initialAnswers!.forEach((key, value) {
        if (value is String) {
          _userMatches[key] = value;
        }
      });

      if (_userMatches.isNotEmpty) {
        WidgetsBinding.instance.addPostFrameCallback((_) {
          _checkAnswers();
        });
      }
    }
  }

  Map<String, dynamic>? get _correctAnswerMap {
    if (widget.correctAnswer is String) {
      try {
        return jsonDecode(widget.correctAnswer);
      } catch (e) {
        return null;
      }
    } else if (widget.correctAnswer is Map) {
      return widget.correctAnswer as Map<String, dynamic>;
    }
    return null;
  }

  void _matchItems(String idA, String idB) {
    setState(() {
      _userMatches[idA] = idB;
    });
  }

  void _checkAnswers() {
    setState(() {
      _showResult = true;
      _correctness.clear();

      if (_correctAnswerMap != null) {
        for (var entry in _userMatches.entries) {
          final idA = entry.key;
          final userSelectedB = entry.value;
          final correctB = _correctAnswerMap![idA]?.toString();
          _correctness[idA] = userSelectedB == correctB;
        }
      }
    });

    if (_allCorrect) {
      widget.onCorrect?.call();
    }
  }

  bool get _allCorrect {
    return _correctness.isNotEmpty &&
        _correctness.length == widget.columnA.length &&
        _correctness.values.every((correct) => correct == true);
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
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
        SizedBox(height: 20),

        // Matching layout with dropdowns
        ...widget.columnA.map((itemA) {
          final idA = itemA['id'] ?? '';
          final textA = itemA['text'] ?? '';
          final selectedB = _userMatches[idA];
          final isCorrect = _correctness[idA];

          return Container(
            margin: EdgeInsets.only(bottom: 16),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Column A item
                Expanded(
                  flex: 2,
                  child: Container(
                    padding: EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: widget.themeColor.withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: widget.themeColor.withValues(alpha: 0.3),
                        width: 2,
                      ),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 28,
                          height: 28,
                          decoration: BoxDecoration(
                            color: widget.themeColor,
                            shape: BoxShape.circle,
                          ),
                          alignment: Alignment.center,
                          child: Text(
                            idA,
                            style: GoogleFonts.poppins(
                              fontSize: 14,
                              fontWeight: FontWeight.bold,
                              color: Colors.white,
                            ),
                          ),
                        ),
                        SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            textA,
                            style: GoogleFonts.poppins(
                              fontSize: 14,
                              color: Colors.black87,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),

                SizedBox(width: 12),

                // Arrow or status icon
                Container(
                  width: 40,
                  alignment: Alignment.center,
                  child: Icon(
                    _showResult && isCorrect != null
                        ? (isCorrect ? Icons.check_circle : Icons.cancel)
                        : Icons.arrow_forward,
                    color: _showResult && isCorrect != null
                        ? (isCorrect ? Colors.green : Colors.red)
                        : Colors.grey[400],
                    size: 24,
                  ),
                ),

                SizedBox(width: 12),

                // Column B dropdown
                Expanded(
                  flex: 2,
                  child: DropdownButtonFormField<String>(
                    initialValue: selectedB,
                    decoration: InputDecoration(
                      filled: true,
                      fillColor: _showResult && isCorrect != null
                          ? (isCorrect ? Colors.green[50] : Colors.red[50])
                          : Colors.white,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(
                          color: _showResult && isCorrect != null
                              ? (isCorrect ? Colors.green : Colors.red)
                              : Colors.grey[300]!,
                          width: 2,
                        ),
                      ),
                      enabledBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(12),
                        borderSide: BorderSide(
                          color: Colors.grey[300]!,
                          width: 2,
                        ),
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
                        horizontal: 12,
                        vertical: 12,
                      ),
                    ),
                    hint: Text(
                      'Select match',
                      style: GoogleFonts.poppins(
                        fontSize: 12,
                        color: Colors.grey[500],
                      ),
                    ),
                    isExpanded: true,
                    items: widget.columnB.map<DropdownMenuItem<String>>((
                      itemB,
                    ) {
                      final idB = itemB['id'] ?? '';
                      final textB = itemB['text'] ?? '';
                      return DropdownMenuItem<String>(
                        value: idB,
                        child: Row(
                          children: [
                            Container(
                              width: 24,
                              height: 24,
                              decoration: BoxDecoration(
                                color: Colors.grey[300],
                                shape: BoxShape.circle,
                              ),
                              alignment: Alignment.center,
                              child: Text(
                                idB,
                                style: GoogleFonts.poppins(
                                  fontSize: 12,
                                  fontWeight: FontWeight.bold,
                                  color: Colors.black87,
                                ),
                              ),
                            ),
                            SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                textB,
                                style: GoogleFonts.poppins(
                                  fontSize: 13,
                                  color: Colors.black87,
                                ),
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                          ],
                        ),
                      );
                    }).toList(),
                    onChanged: _showResult
                        ? null
                        : (String? newValue) {
                            if (newValue != null) {
                              _matchItems(idA, newValue);
                            }
                          },
                  ),
                ),
              ],
            ),
          );
        }),

        SizedBox(height: 16),

        // Instruction hint
        if (!_showResult)
          Container(
            padding: EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: Colors.blue[50],
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: Colors.blue[200]!),
            ),
            child: Row(
              children: [
                Icon(Icons.info_outline, color: Colors.blue[700], size: 20),
                SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Select the correct match for each item from the dropdown',
                    style: GoogleFonts.poppins(
                      fontSize: 12,
                      color: Colors.blue[700],
                    ),
                  ),
                ),
              ],
            ),
          ),

        // Check button
        if (!_showResult && _userMatches.length == widget.columnA.length) ...[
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
                'Check Matches',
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
                        ? 'Chính xác! Tất cả các cặp đều đúng.'
                        : 'Một số cặp ghép chưa đúng. Hãy kiểm tra lại các icon.',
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
}
