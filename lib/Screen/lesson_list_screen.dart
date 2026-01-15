import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'lesson_detail_screen.dart';
import '../Service/lesson_service.dart';

class LessonListScreen extends StatefulWidget {
  final int unitId;
  final int unitNumber;
  final String unitTitle;
  final String unitDescription;
  final Color unitColor;

  const LessonListScreen({
    super.key,
    required this.unitId,
    required this.unitNumber,
    required this.unitTitle,
    required this.unitDescription,
    required this.unitColor,
  });

  @override
  State<LessonListScreen> createState() => _LessonListScreenState();
}

class _LessonListScreenState extends State<LessonListScreen> {
  final LessonService _lessonService = LessonService();
  List<dynamic> _lessons = [];
  Map<String, dynamic> _unitProgress = {};
  bool _isLoading = true;
  String? _errorMessage;

  @override
  void initState() {
    super.initState();
    _fetchLessons();
  }

  Future<void> _fetchLessons() async {
    try {
      final lessons = await _lessonService.getLessonsByUnit(widget.unitId);
      final progress = await _lessonService.getUnitProgress(widget.unitId);

      setState(() {
        _lessons = lessons;
        _unitProgress = progress;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _errorMessage = 'Không thể tải danh sách bài học';
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDarkMode = Theme.of(context).brightness == Brightness.dark;
    final backgroundColor = isDarkMode
        ? const Color(0xFF121212)
        : Colors.grey[50];

    return Scaffold(
      backgroundColor: backgroundColor,
      body: CustomScrollView(
        slivers: [
          // Custom App Bar with gradient
          SliverAppBar(
            expandedHeight: 200,
            floating: false,
            pinned: true,
            backgroundColor: widget.unitColor,
            leading: IconButton(
              icon: Icon(Icons.arrow_back, color: Colors.white),
              onPressed: () => Navigator.pop(context),
            ),
            flexibleSpace: FlexibleSpaceBar(
              background: Container(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [
                      widget.unitColor,
                      widget.unitColor.withValues(alpha: 0.7),
                    ],
                  ),
                ),
                child: SafeArea(
                  child: Padding(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          padding: EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 6,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.3),
                            borderRadius: BorderRadius.circular(20),
                          ),
                          child: Text(
                            'Unit ${widget.unitNumber}',
                            style: GoogleFonts.poppins(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: Colors.white,
                            ),
                          ),
                        ),
                        SizedBox(height: 12),
                        Text(
                          widget.unitTitle,
                          style: GoogleFonts.poppins(
                            fontSize: 28,
                            fontWeight: FontWeight.bold,
                            color: Colors.white,
                            height: 1.2,
                          ),
                        ),
                        SizedBox(height: 8),
                        Text(
                          widget.unitDescription,
                          style: GoogleFonts.poppins(
                            fontSize: 16,
                            color: Colors.white.withValues(alpha: 0.9),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),

          // Lessons List
          SliverPadding(
            padding: EdgeInsets.all(16),
            sliver: _isLoading
                ? SliverToBoxAdapter(
                    child: Center(child: CircularProgressIndicator()),
                  )
                : _errorMessage != null
                ? SliverToBoxAdapter(child: Center(child: Text(_errorMessage!)))
                : SliverList(
                    delegate: SliverChildBuilderDelegate((context, index) {
                      if (index == 0) {
                        return _buildProgressCard();
                      }

                      final lessonIndex = index - 1;
                      if (lessonIndex < _lessons.length) {
                        return _buildLessonCard(
                          context,
                          _lessons[lessonIndex],
                          lessonIndex,
                        );
                      }

                      return null;
                    }, childCount: _lessons.length + 1),
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildProgressCard() {
    final isDarkMode = Theme.of(context).brightness == Brightness.dark;
    final cardColor = isDarkMode ? const Color(0xFF1E1E1E) : Colors.white;
    final textColor = isDarkMode ? Colors.white : Colors.grey[800];
    final subtitleColor = isDarkMode ? Colors.grey[400] : Colors.grey[600];
    final progressBgColor = isDarkMode ? Colors.grey[700] : Colors.grey[200];

    final totalLessons = _lessons.length;
    final completedLessons = _unitProgress['completedLessons'] ?? 0;
    final percent = totalLessons > 0 ? completedLessons / totalLessons : 0.0;

    return Container(
      margin: EdgeInsets.only(bottom: 20),
      padding: EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: cardColor,
        gradient: isDarkMode
            ? null
            : LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [
                  widget.unitColor.withValues(alpha: 0.1),
                  widget.unitColor.withValues(alpha: 0.05),
                ],
              ),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: widget.unitColor.withValues(alpha: 0.3),
          width: 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.trending_up, color: widget.unitColor, size: 24),
              SizedBox(width: 8),
              Text(
                'Tiến độ học tập',
                style: GoogleFonts.poppins(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: textColor,
                ),
              ),
            ],
          ),
          SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '$completedLessons/$totalLessons bài học',
                      style: GoogleFonts.poppins(
                        fontSize: 14,
                        color: subtitleColor,
                      ),
                    ),
                    SizedBox(height: 8),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: percent,
                        backgroundColor: progressBgColor,
                        valueColor: AlwaysStoppedAnimation<Color>(
                          widget.unitColor,
                        ),
                        minHeight: 8,
                      ),
                    ),
                  ],
                ),
              ),
              SizedBox(width: 20),
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                decoration: BoxDecoration(
                  color: widget.unitColor,
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  '${(percent * 100).toInt()}%',
                  style: GoogleFonts.poppins(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildLessonCard(
    BuildContext context,
    Map<String, dynamic> lesson,
    int index,
  ) {
    final isDarkMode = Theme.of(context).brightness == Brightness.dark;
    final cardColor = isDarkMode ? const Color(0xFF1E1E1E) : Colors.white;
    final textColor = isDarkMode ? Colors.white : Colors.grey[800];
    final subtitleColor = isDarkMode ? Colors.grey[400] : Colors.grey[600];
    final lockedBgColor = isDarkMode ? Colors.grey[800] : Colors.grey[200];
    final lockedTextColor = isDarkMode ? Colors.grey[500] : Colors.grey[600];

    int lessonId = lesson['lessonId'];
    List<dynamic> progressList = _unitProgress['lessons'] ?? [];

    // Find progress for this lesson
    var lessonProgress = progressList.firstWhere(
      (p) => p['lessonId'] == lessonId,
      orElse: () => null,
    );

    bool isCompleted =
        lessonProgress != null && lessonProgress['completedPercent'] == 100;

    // Check if locked (previous lesson must be completed)
    // First lesson is always unlocked
    bool isLocked = false;
    if (index > 0) {
      int prevLessonId = _lessons[index - 1]['lessonId'];
      var prevProgress = progressList.firstWhere(
        (p) => p['lessonId'] == prevLessonId,
        orElse: () => null,
      );
      // Unlock if previous lesson is completed (100%) or has significant progress (>= 80%)
      if (prevProgress == null ||
          (prevProgress['completedPercent'] ?? 0) < 80) {
        isLocked = true;
      }
    }

    // Map lesson type to icon
    IconData getIcon(String type) {
      switch (type.toLowerCase()) {
        case 'listening':
          return Icons.headphones;
        case 'vocabulary':
          return Icons.book;
        case 'grammar':
          return Icons.edit_note;
        case 'speaking':
          return Icons.mic;
        case 'writing':
          return Icons.create;
        case 'reading':
          return Icons.menu_book;
        case 'getting started':
          return Icons.play_circle_outline;
        case 'communication':
          return Icons.chat_bubble_outline;
        case 'project':
          return Icons.assignment;
        case 'looking back':
          return Icons.refresh;
        default:
          return Icons.star_outline;
      }
    }

    return Container(
      margin: EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: isDarkMode ? 0.3 : 0.05),
            blurRadius: 10,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: isLocked ? null : () => _navigateToLesson(context, index),
          borderRadius: BorderRadius.circular(16),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                // Lesson Number
                Container(
                  width: 50,
                  height: 50,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: isLocked
                          ? [Colors.grey[400]!, Colors.grey[500]!]
                          : [
                              widget.unitColor,
                              widget.unitColor.withValues(alpha: 0.7),
                            ],
                    ),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Center(
                    child: isLocked
                        ? Icon(Icons.lock, color: Colors.white, size: 24)
                        : Icon(
                            getIcon(lesson['lessonType']),
                            color: Colors.white,
                            size: 24,
                          ),
                  ),
                ),

                SizedBox(width: 16),

                // Lesson Info
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: isLocked
                                  ? lockedBgColor
                                  : widget.unitColor.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              lesson['lessonType'],
                              style: GoogleFonts.poppins(
                                fontSize: 10,
                                fontWeight: FontWeight.w600,
                                color: isLocked
                                    ? lockedTextColor
                                    : widget.unitColor,
                              ),
                            ),
                          ),
                          SizedBox(width: 8),
                          Icon(
                            Icons.access_time,
                            size: 14,
                            color: subtitleColor,
                          ),
                          SizedBox(width: 4),
                          Text(
                            '20 phút', // Placeholder duration
                            style: GoogleFonts.poppins(
                              fontSize: 12,
                              color: subtitleColor,
                            ),
                          ),
                        ],
                      ),
                      SizedBox(height: 6),
                      Text(
                        lesson['title'],
                        style: GoogleFonts.poppins(
                          fontSize: 15,
                          fontWeight: FontWeight.bold,
                          color: isLocked ? lockedTextColor : textColor,
                        ),
                      ),
                    ],
                  ),
                ),

                // Status Icon
                if (isCompleted)
                  Icon(Icons.check_circle, color: Colors.green, size: 28)
                else
                  Icon(
                    isLocked ? Icons.lock_outline : Icons.play_circle_outline,
                    color: isLocked ? Colors.grey[400] : widget.unitColor,
                    size: 28,
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _navigateToLesson(BuildContext context, int index) async {
    if (index >= _lessons.length) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Bạn đã hoàn thành tất cả bài học trong Unit này!'),
        ),
      );
      return;
    }

    final lesson = _lessons[index];
    bool? shouldPlayNext = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => LessonDetailScreen(
          lessonId: lesson['lessonId'],
          title: lesson['title'],
          description: lesson['lessonType'],
          type: lesson['lessonType'],
          unitColor: widget.unitColor,
        ),
      ),
    );

    if (shouldPlayNext == true) {
      // Refresh progress
      await _fetchLessons();

      if (mounted) {
        // ignore: use_build_context_synchronously
        _navigateToLesson(context, index + 1);
      }
    }
  }
}
