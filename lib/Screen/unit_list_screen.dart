import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'lesson_list_screen.dart';

import '../Service/unit_service.dart';
import '../Service/lesson_service.dart';

class UnitListScreen extends StatefulWidget {
  const UnitListScreen({super.key});

  // Static list for fallback colors/icons
  static final List<Map<String, dynamic>> staticUnits = [
    {
      'unitNumber': 1,
      'title': 'My new school',
      'description': 'Trường học mới của tôi',
      'color': Color(0xFF6B8EF7),
      'icon': Icons.school,
    },
    {
      'unitNumber': 2,
      'title': 'My house',
      'description': 'Ngôi nhà của tôi',
      'color': Color(0xFF4CAF50),
      'icon': Icons.home,
    },
    {
      'unitNumber': 3,
      'title': 'My friends',
      'description': 'Bạn bè của tôi',
      'color': Color(0xFFFF9800),
      'icon': Icons.people,
    },
    {
      'unitNumber': 4,
      'title': 'My neighbourhood',
      'description': 'Khu phố của tôi',
      'color': Color(0xFF9C27B0),
      'icon': Icons.location_city,
    },
    {
      'unitNumber': 5,
      'title': 'Natural wonders of the world',
      'description': 'Kỳ quan thiên nhiên thế giới',
      'color': Color(0xFF00BCD4),
      'icon': Icons.landscape,
    },
    {
      'unitNumber': 6,
      'title': 'Our Tet holiday',
      'description': 'Tết của chúng ta',
      'color': Color(0xFFE91E63),
      'icon': Icons.celebration,
    },
    {
      'unitNumber': 7,
      'title': 'Television',
      'description': 'Truyền hình',
      'color': Color(0xFF3F51B5),
      'icon': Icons.tv,
    },
    {
      'unitNumber': 8,
      'title': 'Sports and games',
      'description': 'Thể thao và trò chơi',
      'color': Color(0xFFFF5722),
      'icon': Icons.sports_soccer,
    },
    {
      'unitNumber': 9,
      'title': 'Cities of the world',
      'description': 'Các thành phố trên thế giới',
      'color': Color(0xFF607D8B),
      'icon': Icons.public,
    },
    {
      'unitNumber': 10,
      'title': 'Our houses in the future',
      'description': 'Ngôi nhà tương lai',
      'color': Color(0xFF795548),
      'icon': Icons.home_work,
    },
    {
      'unitNumber': 11,
      'title': 'Our greener world',
      'description': 'Thế giới xanh hơn',
      'color': Color(0xFF8BC34A),
      'icon': Icons.eco,
    },
    {
      'unitNumber': 12,
      'title': 'Robots',
      'description': 'Người máy',
      'color': Color(0xFF009688),
      'icon': Icons.smart_toy,
    },
  ];

  @override
  State<UnitListScreen> createState() => _UnitListScreenState();
}

class _UnitListScreenState extends State<UnitListScreen> {
  List<dynamic> _units = [];
  Map<int, Map<String, dynamic>> _unitProgress = {};
  bool _isLoading = true;
  final LessonService _lessonService = LessonService();

  @override
  void initState() {
    super.initState();
    _fetchUnits();
  }

  Future<void> _fetchUnits() async {
    try {
      // Fetch units for Book 1 (Grade 6)
      final units = await UnitService().getUnitsByBookId(1);

      // Fetch progress for each unit
      Map<int, Map<String, dynamic>> progressMap = {};
      for (var unit in units) {
        final unitId = unit['unitId'];
        if (unitId != null) {
          final progress = await _lessonService.getUnitProgress(unitId);
          progressMap[unitId] = progress;
        }
      }

      setState(() {
        _units = units;
        _unitProgress = progressMap;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDarkMode = Theme.of(context).brightness == Brightness.dark;
    final backgroundColor = isDarkMode
        ? const Color(0xFF0F0F1A)
        : Colors.grey[50];
    final cardColor = isDarkMode ? const Color(0xFF1A1A2E) : Colors.white;
    final textColor = isDarkMode ? Colors.white : const Color(0xFF4A6FE8);
    final subtitleColor = isDarkMode ? Colors.grey[400] : Colors.grey[600];

    return Scaffold(
      backgroundColor: backgroundColor,
      appBar: AppBar(
        backgroundColor: cardColor,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: textColor),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Ôn tập theo Unit',
          style: GoogleFonts.poppins(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            color: textColor,
          ),
        ),
        centerTitle: true,
      ),
      body: Column(
        children: [
          // Header Section
          Container(
            width: double.infinity,
            padding: EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: cardColor,
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.05),
                  blurRadius: 10,
                  offset: Offset(0, 2),
                ),
              ],
            ),
            child: Column(
              children: [
                Container(
                  padding: EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [Color(0xFF6B8EF7), Color(0xFF4A6FE8)],
                    ),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Row(
                    children: [
                      Icon(Icons.menu_book, color: Colors.white, size: 40),
                      SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Tiếng Anh 6',
                              style: GoogleFonts.poppins(
                                fontSize: 22,
                                fontWeight: FontWeight.bold,
                                color: Colors.white,
                              ),
                            ),
                            Text(
                              '12 Units - Theo SGK',
                              style: GoogleFonts.poppins(
                                fontSize: 14,
                                color: Colors.white.withValues(alpha: 0.9),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Units List
          Expanded(
            child: _isLoading
                ? Center(child: CircularProgressIndicator())
                : _units.isEmpty
                ? Center(
                    child: Text(
                      'Chưa có unit nào',
                      style: TextStyle(color: subtitleColor),
                    ),
                  )
                : ListView.builder(
                    padding: EdgeInsets.all(16),
                    itemCount: _units.length,
                    itemBuilder: (context, index) {
                      return _buildUnitCard(context, index);
                    },
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildUnitCard(BuildContext context, int index) {
    final isDarkMode = Theme.of(context).brightness == Brightness.dark;
    final cardColor = isDarkMode ? const Color(0xFF1A1A2E) : Colors.white;
    final titleColor = isDarkMode ? Colors.white : Colors.grey[800];
    final subtitleColor = isDarkMode ? Colors.grey[400] : Colors.grey[600];
    final progressBgColor = isDarkMode ? Colors.grey[700] : Colors.grey[200];

    final unit = _units[index];
    // Map data from API to UI
    final unitId = unit['unitId'];
    final unitNumber = unit['orderNumber'] ?? (index + 1);
    final title = unit['title'] ?? 'Unit $unitNumber';
    // Use static colors/icons from staticUnits if available, or fallback
    final staticUnit = index < UnitListScreen.staticUnits.length
        ? UnitListScreen.staticUnits[index]
        : null;
    final unitColor = staticUnit?['color'] ?? Colors.blue;
    final unitIcon = staticUnit?['icon'] ?? Icons.book;
    final description = title; // API doesn't have description yet

    // Get progress from API
    final progress = _unitProgress[unitId] ?? {};
    final totalLessons = progress['totalLessons'] ?? 0;
    final completedLessons = progress['completedLessons'] ?? 0;
    final progressPercent = totalLessons > 0
        ? (completedLessons / totalLessons * 100).round()
        : 0;

    return Container(
      margin: EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: cardColor,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: unitColor.withValues(alpha: isDarkMode ? 0.3 : 0.15),
            blurRadius: 10,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (context) => LessonListScreen(
                  unitId: unit['unitId'],
                  unitNumber: unitNumber,
                  unitTitle: title,
                  unitDescription: description,
                  unitColor: unitColor,
                ),
              ),
            );
          },
          borderRadius: BorderRadius.circular(16),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                // Unit Icon
                Container(
                  width: 60,
                  height: 60,
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [unitColor, unitColor.withValues(alpha: 0.7)],
                    ),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(unitIcon, color: Colors.white, size: 30),
                ),

                SizedBox(width: 16),

                // Unit Info
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            'Unit $unitNumber',
                            style: GoogleFonts.poppins(
                              fontSize: 12,
                              fontWeight: FontWeight.w600,
                              color: unitColor,
                            ),
                          ),
                          // Progress Badge
                          Container(
                            padding: EdgeInsets.symmetric(
                              horizontal: 8,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: unitColor.withValues(alpha: 0.15),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Text(
                              '$progressPercent%',
                              style: GoogleFonts.poppins(
                                fontSize: 11,
                                fontWeight: FontWeight.bold,
                                color: unitColor,
                              ),
                            ),
                          ),
                        ],
                      ),
                      SizedBox(height: 4),
                      Text(
                        title,
                        style: GoogleFonts.poppins(
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                          color: titleColor,
                        ),
                      ),
                      SizedBox(height: 2),
                      Text(
                        description,
                        style: GoogleFonts.poppins(
                          fontSize: 13,
                          color: subtitleColor,
                        ),
                      ),
                      SizedBox(height: 8),
                      // Progress Bar
                      ClipRRect(
                        borderRadius: BorderRadius.circular(4),
                        child: LinearProgressIndicator(
                          value: progressPercent / 100,
                          backgroundColor: progressBgColor,
                          valueColor: AlwaysStoppedAnimation<Color>(unitColor),
                          minHeight: 6,
                        ),
                      ),
                    ],
                  ),
                ),

                SizedBox(width: 12),

                // Arrow Icon
                Icon(
                  Icons.arrow_forward_ios,
                  color: isDarkMode ? Colors.grey[500] : Colors.grey[400],
                  size: 20,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
