import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../Service/progress_service.dart';
import '../Service/gamification_service.dart';

class ProgressScreen extends StatefulWidget {
  const ProgressScreen({super.key});

  @override
  State<ProgressScreen> createState() => _ProgressScreenState();
}

class _ProgressScreenState extends State<ProgressScreen> {
  final ProgressService _progressService = ProgressService();
  final GamificationService _gamificationService = GamificationService();

  // ignore: unused_field
  Map<String, dynamic>? _overview;
  Map<String, dynamic> _statistics = {};
  Map<String, dynamic>? _gamificationStats;
  List<Map<String, dynamic>> _weeklyActivity = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadProgress();
  }

  Future<void> _loadProgress() async {
    setState(() => _isLoading = true);

    final overview = await _progressService.getProgressOverview();
    final stats = await _progressService.getStatistics();
    final gamificationStats = await _gamificationService.getUserStats();
    final weeklyActivity = await _gamificationService.getWeeklyActivity();

    setState(() {
      _overview = overview;
      _statistics = stats;
      _gamificationStats = gamificationStats;
      _weeklyActivity = weeklyActivity;
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Tiến độ học tập',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _loadProgress,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildOverallProgress(),
                    const SizedBox(height: 24),
                    _buildStatisticsGrid(),
                    const SizedBox(height: 24),
                    _buildSkillsProgress(),
                    const SizedBox(height: 24),
                    _buildWeeklyGoal(),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _buildOverallProgress() {
    // Use lessons for "bài học" display - this matches the UI text
    final completedLessons = _statistics['completedLessons'] ?? 0;
    final totalLessons = _statistics['totalLessons'] ?? 0;
    final percentage = totalLessons > 0
        ? (completedLessons / totalLessons * 100).round()
        : 0;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Tiến độ tổng thể',
                        style: GoogleFonts.poppins(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          color: const Color(0xFF1E3A8A),
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Đã hoàn thành $completedLessons/$totalLessons bài học',
                        style: GoogleFonts.poppins(
                          fontSize: 14,
                          color: Colors.grey[600],
                        ),
                      ),
                    ],
                  ),
                ),
                SizedBox(
                  width: 80,
                  height: 80,
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      CircularProgressIndicator(
                        value: percentage / 100,
                        strokeWidth: 8,
                        backgroundColor: Colors.grey[200],
                        color: const Color(0xFF4A6FE8),
                      ),
                      Text(
                        '$percentage%',
                        style: GoogleFonts.poppins(
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          color: const Color(0xFF4A6FE8),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            LinearProgressIndicator(
              value: percentage / 100,
              backgroundColor: Colors.grey[200],
              color: const Color(0xFF4A6FE8),
              minHeight: 8,
              borderRadius: BorderRadius.circular(4),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatisticsGrid() {
    // Use gamification stats for streak and time
    final streak =
        _gamificationStats?['streakCount'] ?? _statistics['streak'] ?? 0;
    final totalMinutes =
        _statistics['totalMinutes'] ??
        (_gamificationStats != null
            ? (_statistics['completedLessons'] ?? 0) * 10
            : 0);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Thống kê',
          style: GoogleFonts.poppins(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: const Color(0xFF1E3A8A),
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _buildStatCard(
                icon: Icons.school,
                title: 'Bài học',
                value:
                    '${_statistics['completedLessons'] ?? 0}/${_statistics['totalLessons'] ?? 0}',
                color: const Color(0xFF4A6FE8),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildStatCard(
                icon: Icons.menu_book,
                title: 'Từ vựng',
                value: '${_statistics['learnedVocabulary'] ?? 0}',
                color: const Color(0xFF66BB6A),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _buildStatCard(
                icon: Icons.timer,
                title: 'Thời gian học',
                value: '$totalMinutes phút',
                color: const Color(0xFFFFA726),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: _buildStatCard(
                icon: Icons.local_fire_department,
                title: 'Chuỗi ngày',
                value: '$streak ngày',
                color: const Color(0xFFEF5350),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildStatCard({
    required IconData icon,
    required String title,
    required String value,
    required Color color,
  }) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, color: color, size: 28),
            const SizedBox(height: 8),
            Text(
              value,
              style: GoogleFonts.poppins(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: color,
              ),
            ),
            Text(
              title,
              style: GoogleFonts.poppins(fontSize: 12, color: Colors.grey[600]),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSkillsProgress() {
    final skills = [
      {
        'name': 'Nghe',
        'icon': Icons.headphones,
        'completed': _statistics['listeningCompleted'] ?? 0,
        'color': const Color(0xFF42A5F5),
      },
      {
        'name': 'Nói',
        'icon': Icons.mic,
        'completed': _statistics['speakingCompleted'] ?? 0,
        'color': const Color(0xFFAB47BC),
      },
      {
        'name': 'Viết',
        'icon': Icons.edit,
        'completed': _statistics['writingCompleted'] ?? 0,
        'color': const Color(0xFF26A69A),
      },
      {
        'name': 'Ôn tập',
        'icon': Icons.refresh,
        'completed': _statistics['reviewCompleted'] ?? 0,
        'color': const Color(0xFFFF7043),
      },
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Kỹ năng',
          style: GoogleFonts.poppins(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: const Color(0xFF1E3A8A),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: skills.map((skill) {
                final total = 10; // Assuming 10 lessons per skill
                final completed = skill['completed'] as int;
                final percentage = (completed / total * 100).clamp(0, 100);

                return Padding(
                  padding: const EdgeInsets.only(bottom: 16),
                  child: Row(
                    children: [
                      Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: (skill['color'] as Color).withValues(
                            alpha: 0.1,
                          ),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: Icon(
                          skill['icon'] as IconData,
                          color: skill['color'] as Color,
                          size: 20,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  skill['name'] as String,
                                  style: GoogleFonts.poppins(
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                                Text(
                                  '$completed/$total',
                                  style: GoogleFonts.poppins(
                                    fontSize: 12,
                                    color: Colors.grey[600],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            LinearProgressIndicator(
                              value: percentage / 100,
                              backgroundColor: Colors.grey[200],
                              color: skill['color'] as Color,
                              minHeight: 6,
                              borderRadius: BorderRadius.circular(3),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildWeeklyGoal() {
    // Use weekly activity from gamification API
    final dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

    // Build days completed from weekly activity data
    List<bool> daysCompleted = List.filled(7, false);
    for (var activity in _weeklyActivity) {
      final dayOfWeek = activity['dayOfWeek'] ?? 0;
      final isActive = activity['isActive'] ?? false;
      if (dayOfWeek >= 0 && dayOfWeek < 7) {
        daysCompleted[dayOfWeek] = isActive;
      }
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Mục tiêu tuần này',
          style: GoogleFonts.poppins(
            fontSize: 18,
            fontWeight: FontWeight.bold,
            color: const Color(0xFF1E3A8A),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: List.generate(7, (index) {
                    final isCompleted = daysCompleted[index];
                    // DateTime.weekday: 1=Mon, 7=Sun. Our dayNames: 0=Sun, 1=Mon...
                    final todayIndex =
                        DateTime.now().weekday % 7; // Convert to 0=Sun
                    final isToday = index == todayIndex;

                    return Column(
                      children: [
                        Text(
                          dayNames[index],
                          style: GoogleFonts.poppins(
                            fontSize: 12,
                            color: isToday
                                ? const Color(0xFF4A6FE8)
                                : Colors.grey[600],
                            fontWeight: isToday
                                ? FontWeight.bold
                                : FontWeight.normal,
                          ),
                        ),
                        const SizedBox(height: 8),
                        Container(
                          width: 36,
                          height: 36,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: isCompleted
                                ? const Color(0xFF4A6FE8)
                                : (isToday
                                      ? const Color(
                                          0xFF4A6FE8,
                                        ).withValues(alpha: 0.2)
                                      : Colors.grey[200]),
                            border: isToday
                                ? Border.all(
                                    color: const Color(0xFF4A6FE8),
                                    width: 2,
                                  )
                                : null,
                          ),
                          child: Icon(
                            isCompleted ? Icons.check : null,
                            color: Colors.white,
                            size: 20,
                          ),
                        ),
                      ],
                    );
                  }),
                ),
                const SizedBox(height: 16),
                Text(
                  'Đã học ${daysCompleted.where((d) => d).length}/7 ngày',
                  style: GoogleFonts.poppins(
                    fontSize: 14,
                    color: Colors.grey[600],
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
