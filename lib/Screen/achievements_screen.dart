import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../Service/progress_service.dart';

class AchievementsScreen extends StatefulWidget {
  const AchievementsScreen({super.key});

  @override
  State<AchievementsScreen> createState() => _AchievementsScreenState();
}

class _AchievementsScreenState extends State<AchievementsScreen> {
  final ProgressService _progressService = ProgressService();

  bool _isLoading = false;
  // ignore: unused_field
  List<dynamic> _achievements = [];

  // Predefined achievements list
  final List<Map<String, dynamic>> _allAchievements = [
    {
      'id': 1,
      'title': 'Khởi đầu',
      'description': 'Hoàn thành bài học đầu tiên',
      'icon': Icons.flag,
      'color': const Color(0xFF4CAF50),
      'requirement': 1,
      'type': 'lessons',
    },
    {
      'id': 2,
      'title': 'Chăm chỉ',
      'description': 'Hoàn thành 10 bài học',
      'icon': Icons.school,
      'color': const Color(0xFF2196F3),
      'requirement': 10,
      'type': 'lessons',
    },
    {
      'id': 3,
      'title': 'Siêu sao',
      'description': 'Hoàn thành 50 bài học',
      'icon': Icons.star,
      'color': const Color(0xFFFFEB3B),
      'requirement': 50,
      'type': 'lessons',
    },
    {
      'id': 4,
      'title': 'Từ vựng vàng',
      'description': 'Học 100 từ vựng',
      'icon': Icons.menu_book,
      'color': const Color(0xFFFF9800),
      'requirement': 100,
      'type': 'vocabulary',
    },
    {
      'id': 5,
      'title': 'Bậc thầy từ vựng',
      'description': 'Học 500 từ vựng',
      'icon': Icons.auto_stories,
      'color': const Color(0xFF9C27B0),
      'requirement': 500,
      'type': 'vocabulary',
    },
    {
      'id': 6,
      'title': 'Thính giác tốt',
      'description': 'Hoàn thành 10 bài nghe',
      'icon': Icons.headphones,
      'color': const Color(0xFF00BCD4),
      'requirement': 10,
      'type': 'listening',
    },
    {
      'id': 7,
      'title': 'Diễn giả',
      'description': 'Hoàn thành 10 bài nói',
      'icon': Icons.mic,
      'color': const Color(0xFFE91E63),
      'requirement': 10,
      'type': 'speaking',
    },
    {
      'id': 8,
      'title': 'Nhà văn',
      'description': 'Hoàn thành 10 bài viết',
      'icon': Icons.edit_note,
      'color': const Color(0xFF795548),
      'requirement': 10,
      'type': 'writing',
    },
    {
      'id': 9,
      'title': 'Kiên trì',
      'description': 'Học liên tục 7 ngày',
      'icon': Icons.local_fire_department,
      'color': const Color(0xFFF44336),
      'requirement': 7,
      'type': 'streak',
    },
    {
      'id': 10,
      'title': 'Không thể dừng',
      'description': 'Học liên tục 30 ngày',
      'icon': Icons.whatshot,
      'color': const Color(0xFFFF5722),
      'requirement': 30,
      'type': 'streak',
    },
    {
      'id': 11,
      'title': 'Hoàn thành Unit',
      'description': 'Hoàn thành 1 Unit',
      'icon': Icons.check_circle,
      'color': const Color(0xFF4A6FE8),
      'requirement': 1,
      'type': 'units',
    },
    {
      'id': 12,
      'title': 'Học hỏi không ngừng',
      'description': 'Hoàn thành tất cả Units',
      'icon': Icons.emoji_events,
      'color': const Color(0xFFFFD700),
      'requirement': 12,
      'type': 'units',
    },
  ];

  @override
  void initState() {
    super.initState();
    _loadAchievements();
  }

  Future<void> _loadAchievements() async {
    setState(() => _isLoading = true);

    final achievements = await _progressService.getAchievements();
    final stats = await _progressService.getStatistics();

    // Check which achievements are unlocked based on stats
    for (var achievement in _allAchievements) {
      int progress = 0;
      switch (achievement['type']) {
        case 'lessons':
          progress = stats['completedLessons'] ?? 0;
          break;
        case 'vocabulary':
          progress = stats['learnedVocabulary'] ?? 0;
          break;
        case 'listening':
          progress = stats['listeningCompleted'] ?? 0;
          break;
        case 'speaking':
          progress = stats['speakingCompleted'] ?? 0;
          break;
        case 'writing':
          progress = stats['writingCompleted'] ?? 0;
          break;
        case 'streak':
          progress = stats['streak'] ?? 0;
          break;
        case 'units':
          progress = stats['completedUnits'] ?? 0;
          break;
      }
      achievement['progress'] = progress;
      achievement['unlocked'] = progress >= (achievement['requirement'] as int);
    }

    setState(() {
      _achievements = achievements;
      _isLoading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final unlockedCount = _allAchievements
        .where((a) => a['unlocked'] == true)
        .length;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Thành tựu',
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
              onRefresh: _loadAchievements,
              child: SingleChildScrollView(
                physics: const AlwaysScrollableScrollPhysics(),
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Summary card
                    _buildSummaryCard(unlockedCount),
                    const SizedBox(height: 24),

                    // Achievements grid
                    Text(
                      'Tất cả thành tựu',
                      style: GoogleFonts.poppins(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: const Color(0xFF1E3A8A),
                      ),
                    ),
                    const SizedBox(height: 12),
                    GridView.builder(
                      shrinkWrap: true,
                      physics: const NeverScrollableScrollPhysics(),
                      gridDelegate:
                          const SliverGridDelegateWithFixedCrossAxisCount(
                            crossAxisCount: 2,
                            crossAxisSpacing: 12,
                            mainAxisSpacing: 12,
                            childAspectRatio: 0.85,
                          ),
                      itemCount: _allAchievements.length,
                      itemBuilder: (context, index) {
                        return _buildAchievementCard(_allAchievements[index]);
                      },
                    ),
                  ],
                ),
              ),
            ),
    );
  }

  Widget _buildSummaryCard(int unlockedCount) {
    return Card(
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            colors: [Color(0xFF4A6FE8), Color(0xFF6B8EF7)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          children: [
            const Icon(Icons.emoji_events, color: Colors.white, size: 48),
            const SizedBox(height: 12),
            Text(
              '$unlockedCount / ${_allAchievements.length}',
              style: GoogleFonts.poppins(
                fontSize: 28,
                fontWeight: FontWeight.bold,
                color: Colors.white,
              ),
            ),
            Text(
              'Thành tựu đã mở khóa',
              style: GoogleFonts.poppins(
                fontSize: 14,
                color: Colors.white.withValues(alpha: 0.9),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAchievementCard(Map<String, dynamic> achievement) {
    final isUnlocked = achievement['unlocked'] == true;
    final progress = achievement['progress'] as int;
    final requirement = achievement['requirement'] as int;
    final percentage = (progress / requirement * 100).clamp(0, 100);

    return Card(
      child: InkWell(
        onTap: () => _showAchievementDetail(achievement),
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                width: 56,
                height: 56,
                decoration: BoxDecoration(
                  color: isUnlocked
                      ? (achievement['color'] as Color).withValues(alpha: 0.2)
                      : Colors.grey[200],
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  achievement['icon'] as IconData,
                  color: isUnlocked
                      ? achievement['color'] as Color
                      : Colors.grey,
                  size: 28,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                achievement['title'],
                style: GoogleFonts.poppins(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: isUnlocked ? const Color(0xFF1E3A8A) : Colors.grey,
                ),
                textAlign: TextAlign.center,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 4),
              Text(
                '$progress / $requirement',
                style: GoogleFonts.poppins(
                  fontSize: 12,
                  color: isUnlocked
                      ? achievement['color'] as Color
                      : Colors.grey[500],
                  fontWeight: FontWeight.w500,
                ),
              ),
              const SizedBox(height: 8),
              LinearProgressIndicator(
                value: percentage / 100,
                backgroundColor: Colors.grey[200],
                color: isUnlocked ? achievement['color'] as Color : Colors.grey,
                minHeight: 4,
                borderRadius: BorderRadius.circular(2),
              ),
              if (isUnlocked) ...[
                const SizedBox(height: 4),
                const Icon(
                  Icons.check_circle,
                  color: Color(0xFF4CAF50),
                  size: 16,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  void _showAchievementDetail(Map<String, dynamic> achievement) {
    final isUnlocked = achievement['unlocked'] == true;

    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) => Container(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 80,
              height: 80,
              decoration: BoxDecoration(
                color: isUnlocked
                    ? (achievement['color'] as Color).withValues(alpha: 0.2)
                    : Colors.grey[200],
                shape: BoxShape.circle,
              ),
              child: Icon(
                achievement['icon'] as IconData,
                color: isUnlocked ? achievement['color'] as Color : Colors.grey,
                size: 40,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              achievement['title'],
              style: GoogleFonts.poppins(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: const Color(0xFF1E3A8A),
              ),
            ),
            const SizedBox(height: 8),
            Text(
              achievement['description'],
              style: GoogleFonts.poppins(fontSize: 14, color: Colors.grey[600]),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              decoration: BoxDecoration(
                color: isUnlocked ? const Color(0xFF4CAF50) : Colors.grey,
                borderRadius: BorderRadius.circular(20),
              ),
              child: Text(
                isUnlocked ? '✓ Đã mở khóa' : '🔒 Chưa mở khóa',
                style: GoogleFonts.poppins(
                  color: Colors.white,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }
}
