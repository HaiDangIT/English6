import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../Service/progress_service.dart';

class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  final ProgressService _progressService = ProgressService();

  List<dynamic> _history = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadHistory();
  }

  Future<void> _loadHistory() async {
    setState(() => _isLoading = true);

    final history = await _progressService.getLearningHistory();

    // If no history from API, use sample data
    if (history.isEmpty) {
      _history = _getSampleHistory();
    } else {
      _history = history;
    }

    setState(() => _isLoading = false);
  }

  List<Map<String, dynamic>> _getSampleHistory() {
    return [
      {
        'date': DateTime.now().subtract(const Duration(days: 0)),
        'activities': [
          {
            'type': 'lesson',
            'title': 'Unit 1 - Hello',
            'time': '10:30',
            'duration': 15,
          },
          {
            'type': 'vocabulary',
            'title': 'Học 20 từ vựng',
            'time': '10:45',
            'duration': 10,
          },
          {
            'type': 'listening',
            'title': 'Nghe - Greeting',
            'time': '11:00',
            'duration': 5,
          },
        ],
      },
      {
        'date': DateTime.now().subtract(const Duration(days: 1)),
        'activities': [
          {
            'type': 'lesson',
            'title': 'Unit 1 - Numbers',
            'time': '14:00',
            'duration': 20,
          },
          {
            'type': 'speaking',
            'title': 'Luyện nói số đếm',
            'time': '14:20',
            'duration': 8,
          },
        ],
      },
      {
        'date': DateTime.now().subtract(const Duration(days: 2)),
        'activities': [
          {
            'type': 'vocabulary',
            'title': 'Học 15 từ vựng',
            'time': '09:00',
            'duration': 12,
          },
          {
            'type': 'writing',
            'title': 'Viết câu đơn giản',
            'time': '09:15',
            'duration': 15,
          },
          {
            'type': 'review',
            'title': 'Ôn tập Unit 1',
            'time': '09:30',
            'duration': 10,
          },
        ],
      },
      {
        'date': DateTime.now().subtract(const Duration(days: 3)),
        'activities': [
          {
            'type': 'lesson',
            'title': 'Unit 2 - Family',
            'time': '16:00',
            'duration': 25,
          },
        ],
      },
      {
        'date': DateTime.now().subtract(const Duration(days: 5)),
        'activities': [
          {
            'type': 'listening',
            'title': 'Nghe - Family members',
            'time': '11:00',
            'duration': 8,
          },
          {
            'type': 'vocabulary',
            'title': 'Học 25 từ vựng',
            'time': '11:10',
            'duration': 15,
          },
        ],
      },
    ];
  }

  IconData _getActivityIcon(String type) {
    switch (type) {
      case 'lesson':
        return Icons.school;
      case 'vocabulary':
        return Icons.menu_book;
      case 'listening':
        return Icons.headphones;
      case 'speaking':
        return Icons.mic;
      case 'writing':
        return Icons.edit;
      case 'review':
        return Icons.refresh;
      default:
        return Icons.book;
    }
  }

  Color _getActivityColor(String type) {
    switch (type) {
      case 'lesson':
        return const Color(0xFF4A6FE8);
      case 'vocabulary':
        return const Color(0xFF66BB6A);
      case 'listening':
        return const Color(0xFF42A5F5);
      case 'speaking':
        return const Color(0xFFAB47BC);
      case 'writing':
        return const Color(0xFF26A69A);
      case 'review':
        return const Color(0xFFFF7043);
      default:
        return Colors.grey;
    }
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final yesterday = today.subtract(const Duration(days: 1));
    final dateOnly = DateTime(date.year, date.month, date.day);

    if (dateOnly == today) {
      return 'Hôm nay';
    } else if (dateOnly == yesterday) {
      return 'Hôm qua';
    } else {
      return '${date.day}/${date.month}/${date.year}';
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Lịch sử học tập',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _history.isEmpty
          ? _buildEmptyState()
          : RefreshIndicator(
              onRefresh: _loadHistory,
              child: ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: _history.length,
                itemBuilder: (context, index) {
                  return _buildDaySection(_history[index]);
                },
              ),
            ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.history, size: 64, color: Colors.grey[400]),
          const SizedBox(height: 16),
          Text(
            'Chưa có lịch sử học tập',
            style: GoogleFonts.poppins(
              fontSize: 18,
              fontWeight: FontWeight.w600,
              color: Colors.grey[600],
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Bắt đầu học để ghi lại tiến trình',
            style: GoogleFonts.poppins(fontSize: 14, color: Colors.grey[500]),
          ),
        ],
      ),
    );
  }

  Widget _buildDaySection(Map<String, dynamic> dayData) {
    final date = dayData['date'] as DateTime;
    final activities = dayData['activities'] as List;
    final totalMinutes = activities.fold<int>(
      0,
      (sum, a) => sum + (a['duration'] as int),
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Date header
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 12),
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: const Color(0xFF4A6FE8),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Text(
                  _formatDate(date),
                  style: GoogleFonts.poppins(
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                    fontSize: 13,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Text(
                '${activities.length} hoạt động • $totalMinutes phút',
                style: GoogleFonts.poppins(
                  fontSize: 12,
                  color: Colors.grey[600],
                ),
              ),
            ],
          ),
        ),

        // Activities
        Card(
          child: Column(
            children: List.generate(activities.length, (index) {
              final activity = activities[index];
              final isLast = index == activities.length - 1;

              return Column(
                children: [
                  ListTile(
                    leading: Container(
                      width: 44,
                      height: 44,
                      decoration: BoxDecoration(
                        color: _getActivityColor(
                          activity['type'],
                        ).withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Icon(
                        _getActivityIcon(activity['type']),
                        color: _getActivityColor(activity['type']),
                        size: 22,
                      ),
                    ),
                    title: Text(
                      activity['title'],
                      style: GoogleFonts.poppins(
                        fontWeight: FontWeight.w500,
                        fontSize: 14,
                      ),
                    ),
                    subtitle: Row(
                      children: [
                        Icon(
                          Icons.access_time,
                          size: 14,
                          color: Colors.grey[500],
                        ),
                        const SizedBox(width: 4),
                        Text(
                          activity['time'],
                          style: GoogleFonts.poppins(fontSize: 12),
                        ),
                        const SizedBox(width: 12),
                        Icon(Icons.timer, size: 14, color: Colors.grey[500]),
                        const SizedBox(width: 4),
                        Text(
                          '${activity['duration']} phút',
                          style: GoogleFonts.poppins(fontSize: 12),
                        ),
                      ],
                    ),
                    trailing: Icon(
                      Icons.chevron_right,
                      color: Colors.grey[400],
                    ),
                    onTap: () {
                      // TODO: Navigate to lesson detail
                    },
                  ),
                  if (!isLast) const Divider(height: 1),
                ],
              );
            }),
          ),
        ),
        const SizedBox(height: 8),
      ],
    );
  }
}
