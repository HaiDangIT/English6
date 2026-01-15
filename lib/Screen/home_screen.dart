import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'profile_screen.dart';
import 'unit_list_screen.dart';
import 'lesson_list_screen.dart';
import 'vocabulary_screen.dart';
import 'login_screen.dart';
import 'dictionary_screen.dart';
import 'progress_screen.dart';
import 'settings_screen.dart';
import 'leaderboard_screen.dart';

import '../Service/unit_service.dart';
import '../Service/lesson_service.dart';
import '../Service/auth_service.dart';
import '../Service/progress_service.dart';
import '../Service/gamification_service.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentBannerIndex = 0;
  final PageController _bannerController = PageController();
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();
  List<dynamic> _units = [];
  Map<int, int> _unitProgress = {}; // unitId -> percentage
  bool _isLoading = true;
  String _userEmail = 'student@example.com';
  String _userFullName = 'Học viên';
  Map<String, dynamic> _statistics = {};

  @override
  void initState() {
    super.initState();
    _fetchUnits();
    _loadUserData();
    _loadStatistics();
  }

  Future<void> _loadStatistics() async {
    try {
      final stats = await ProgressService().getStatistics();
      if (mounted) {
        setState(() {
          _statistics = stats;
        });
      }
    } catch (e) {
      // Handle error silently
    }
  }

  void _showSkillProgress(String skillName, int completed) {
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
            Icon(
              skillName == 'Nghe'
                  ? Icons.headphones
                  : skillName == 'Nói'
                  ? Icons.mic
                  : skillName == 'Viết'
                  ? Icons.edit
                  : Icons.star,
              size: 48,
              color: const Color(0xFF4A6FE8),
            ),
            const SizedBox(height: 16),
            Text(
              skillName,
              style: GoogleFonts.poppins(
                fontSize: 22,
                fontWeight: FontWeight.bold,
                color: const Color(0xFF1E3A8A),
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Đã hoàn thành: $completed bài',
              style: GoogleFonts.poppins(fontSize: 16, color: Colors.grey[600]),
            ),
            const SizedBox(height: 16),
            LinearProgressIndicator(
              value: completed / 10.0, // Assuming 10 lessons per skill
              backgroundColor: Colors.grey[200],
              color: const Color(0xFF4A6FE8),
              minHeight: 8,
              borderRadius: BorderRadius.circular(4),
            ),
            const SizedBox(height: 8),
            Text(
              '$completed/10 bài học',
              style: GoogleFonts.poppins(fontSize: 14, color: Colors.grey[500]),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {
                  Navigator.pop(context);
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (context) => UnitListScreen()),
                  );
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF4A6FE8),
                  padding: const EdgeInsets.symmetric(vertical: 14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: Text(
                  'Tiếp tục học',
                  style: GoogleFonts.poppins(
                    color: Colors.white,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }

  void _showDevelopingFeature(String featureName) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Row(
          children: [
            Icon(Icons.construction, color: Colors.orange, size: 28),
            const SizedBox(width: 8),
            Text(
              'Đang phát triển',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
            ),
          ],
        ),
        content: Text(
          'Tính năng "$featureName" đang được phát triển và sẽ sớm ra mắt trong các phiên bản tiếp theo.',
          style: GoogleFonts.poppins(fontSize: 14),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text(
              'Đóng',
              style: GoogleFonts.poppins(color: const Color(0xFF4A6FE8)),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _loadUserData() async {
    try {
      final userData = await AuthService().getUserData();
      if (userData != null && mounted) {
        setState(() {
          _userEmail = userData['email'] ?? 'student@example.com';
          _userFullName = userData['fullName'] ?? 'Học viên';
        });
      }
    } catch (e) {
      // print('Error loading user data: $e');
    }
  }

  Future<void> _fetchUnits() async {
    try {
      // Fetch units for Book 1 (Grade 6)
      final units = await UnitService().getUnitsByBookId(1);

      // Load progress for each unit using LessonService for consistency
      final lessonService = LessonService();
      Map<int, int> progressMap = {};

      for (var unit in units) {
        final unitId = unit['unitId'] ?? unit['id'];
        if (unitId != null) {
          final progress = await lessonService.getUnitProgress(unitId);
          // Calculate percentage from completedLessons / totalLessons
          final totalLessons = progress['totalLessons'] ?? 0;
          final completedLessons = progress['completedLessons'] ?? 0;
          final percentage = totalLessons > 0
              ? (completedLessons / totalLessons * 100).round()
              : (progress['percentage'] ?? 0);
          progressMap[unitId] = percentage;
        }
      }

      setState(() {
        _units = units;
        _unitProgress = progressMap;
        _isLoading = false;
      });
    } catch (e) {
      // print('Error loading units: $e');
      setState(() {
        _isLoading = false;
      });
    }
  }

  @override
  void dispose() {
    _bannerController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      key: _scaffoldKey,

      // Custom Drawer
      drawer: _buildCustomDrawer(),

      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.menu, color: Color(0xFF4A6FE8), size: 28),
          onPressed: () {
            _scaffoldKey.currentState?.openDrawer();
          },
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 16),
            child: GestureDetector(
              onTap: () {
                Navigator.push(
                  context,
                  PageRouteBuilder(
                    pageBuilder: (context, animation, secondaryAnimation) =>
                        ProfileScreen(),
                    transitionsBuilder:
                        (context, animation, secondaryAnimation, child) {
                          return FadeTransition(
                            opacity: animation,
                            child: child,
                          );
                        },
                    transitionDuration: Duration(milliseconds: 300),
                  ),
                );
              },
              child: CircleAvatar(
                radius: 20,
                backgroundColor: Color(0xFF6B8EF7),
                child: Icon(Icons.person, color: Colors.white),
              ),
            ),
          ),
        ],
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(height: 16),

            // Banner Carousel
            _buildBannerCarousel(),

            SizedBox(height: 16),

            // Dots Indicator
            _buildDotsIndicator(),

            SizedBox(height: 24),

            // Quick Access Grid (2 rows x 5 columns)
            _buildQuickAccessGrid(),

            SizedBox(height: 32),

            // Section Title "KHÓA HỌC"
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'KHÓA HỌC',
                    style: GoogleFonts.poppins(
                      fontSize: 18,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF4A6FE8),
                      letterSpacing: 1,
                    ),
                  ),
                  SizedBox(height: 4),
                  Container(
                    width: 80,
                    height: 3,
                    decoration: BoxDecoration(
                      color: Color(0xFF4A6FE8),
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ],
              ),
            ),

            SizedBox(height: 20),

            // Course Grid (2 columns)
            _buildCourseGrid(),

            SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  // Banner Carousel
  Widget _buildBannerCarousel() {
    final bannerImages = [
      'assets/images/image.png',
      'assets/images/image4.png',
      'assets/images/image5.png',
    ];

    return Container(
      margin: EdgeInsets.symmetric(horizontal: 16),
      height: 160,
      child: PageView.builder(
        controller: _bannerController,
        onPageChanged: (index) {
          setState(() {
            _currentBannerIndex = index;
          });
        },
        itemCount: bannerImages.length,
        itemBuilder: (context, index) {
          return Container(
            margin: EdgeInsets.symmetric(horizontal: 4),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(16),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.1),
                  blurRadius: 8,
                  offset: Offset(0, 4),
                ),
              ],
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: Image.asset(
                bannerImages[index],
                fit: BoxFit.cover,
                errorBuilder: (context, error, stackTrace) {
                  return Container(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                        colors: [Color(0xFF8BA5ED), Color(0xFF6B8EF7)],
                      ),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Center(
                      child: Text(
                        'Learn English',
                        style: GoogleFonts.poppins(
                          fontSize: 20,
                          fontWeight: FontWeight.w600,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
          );
        },
      ),
    );
  }

  // Dots Indicator
  Widget _buildDotsIndicator() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: List.generate(3, (index) {
        return Container(
          margin: EdgeInsets.symmetric(horizontal: 4),
          width: _currentBannerIndex == index ? 24 : 8,
          height: 8,
          decoration: BoxDecoration(
            color: _currentBannerIndex == index
                ? Color(0xFF4A6FE8)
                : Colors.grey[300],
            borderRadius: BorderRadius.circular(4),
          ),
        );
      }),
    );
  }

  // Quick Access Grid (2 rows x 5 columns)
  Widget _buildQuickAccessGrid() {
    final List<Map<String, dynamic>> quickItems = [
      {'icon': Icons.book, 'label': 'Từ vựng'},
      {'icon': Icons.headphones, 'label': 'Nghe'},
      {'icon': Icons.mic, 'label': 'Nói'},
      {'icon': Icons.edit, 'label': 'Viết'},
      {'icon': Icons.quiz, 'label': 'Quiz'},
      {'icon': Icons.search, 'label': 'Từ điển'},
      {'icon': Icons.games, 'label': 'Game'},
      {'icon': Icons.star, 'label': 'Ôn tập'},
      {'icon': Icons.assessment, 'label': 'Tiến độ'},
      {'icon': Icons.settings, 'label': 'Cài đặt'},
    ];

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: GridView.builder(
        shrinkWrap: true,
        physics: NeverScrollableScrollPhysics(),
        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 5,
          crossAxisSpacing: 12,
          mainAxisSpacing: 12,
          childAspectRatio: 1,
        ),
        itemCount: 10,
        itemBuilder: (context, index) {
          return GestureDetector(
            onTap: () {
              // Navigate based on index
              switch (index) {
                case 0: // Từ vựng
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (context) => VocabularyScreen()),
                  );
                  break;
                case 1: // Nghe
                  // Show listening statistics
                  _showSkillProgress(
                    'Nghe',
                    _statistics['listeningCompleted'] ?? 0,
                  );
                  break;
                case 2: // Nói
                  // Show speaking statistics
                  _showSkillProgress(
                    'Nói',
                    _statistics['speakingCompleted'] ?? 0,
                  );
                  break;
                case 3: // Viết
                  // Show writing statistics
                  _showSkillProgress(
                    'Viết',
                    _statistics['writingCompleted'] ?? 0,
                  );
                  break;
                case 4: // Quiz
                  Navigator.push(
                    context,
                    MaterialPageRoute(builder: (context) => UnitListScreen()),
                  );
                  break;
                case 5: // Từ điển
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => const DictionaryScreen(),
                    ),
                  );
                  break;
                case 7: // Ôn tập
                  // Show review statistics
                  _showSkillProgress(
                    'Ôn tập',
                    _statistics['reviewCompleted'] ?? 0,
                  );
                  break;
                case 8: // Tiến độ
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => const ProgressScreen(),
                    ),
                  );
                  break;
                case 9: // Cài đặt
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (context) => const SettingsScreen(),
                    ),
                  );
                  break;
                default:
                  _showDevelopingFeature(quickItems[index]['label']);
              }
            },
            child: Container(
              decoration: BoxDecoration(
                color: Colors.grey[200],
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    quickItems[index]['icon'],
                    color: Color(0xFF4A6FE8),
                    size: 24,
                  ),
                  SizedBox(height: 4),
                  Text(
                    quickItems[index]['label'],
                    style: GoogleFonts.poppins(
                      fontSize: 9,
                      color: Colors.grey[700],
                    ),
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  // Course Grid (2 columns)
  Widget _buildCourseGrid() {
    if (_isLoading) {
      return Center(child: CircularProgressIndicator());
    }

    if (_units.isEmpty) {
      return Center(child: Text('Chưa có khóa học nào'));
    }

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: GridView.builder(
        shrinkWrap: true,
        physics: NeverScrollableScrollPhysics(),
        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          crossAxisSpacing: 16,
          mainAxisSpacing: 16,
          childAspectRatio: 0.85,
        ),
        itemCount: _units.length,
        itemBuilder: (context, index) {
          return _buildCourseCard(index);
        },
      ),
    );
  }

  // Course Card
  Widget _buildCourseCard(int index) {
    final unit = _units[index];
    // Map data from API to UI
    final unitNumber = unit['orderNumber'] ?? (index + 1);
    final title = unit['title'] ?? 'Unit $unitNumber';
    // Use static colors/icons from UnitListScreen if available, or fallback
    final staticUnit = index < UnitListScreen.staticUnits.length
        ? UnitListScreen.staticUnits[index]
        : null;
    final unitColor = staticUnit?['color'] ?? Colors.blue;
    final unitIcon = staticUnit?['icon'] ?? Icons.book;

    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [unitColor, unitColor.withValues(alpha: 0.7)],
        ),
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: unitColor.withValues(alpha: 0.3),
            blurRadius: 8,
            offset: Offset(0, 4),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () {
            // Navigate to LessonListScreen with unit data
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (context) => LessonListScreen(
                  unitId: unit['unitId'],
                  unitNumber: unitNumber,
                  unitTitle: title,
                  unitDescription: title, // API doesn't have description yet
                  unitColor: unitColor,
                ),
              ),
            );
          },
          borderRadius: BorderRadius.circular(16),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Course Icon
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.3),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(unitIcon, color: Colors.white, size: 28),
                ),

                Spacer(),

                // Course Title
                Text(
                  'Unit $unitNumber',
                  style: GoogleFonts.poppins(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: Colors.white.withValues(alpha: 0.9),
                  ),
                ),

                SizedBox(height: 4),

                // Course Description
                Text(
                  title,
                  style: GoogleFonts.poppins(
                    fontSize: 15,
                    fontWeight: FontWeight.bold,
                    color: Colors.white,
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),

                SizedBox(height: 12),

                // Progress Section - now using real data from API
                _buildProgressSection(unit),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildProgressSection(dynamic unit) {
    final unitId = unit['unitId'] ?? unit['id'];
    final progress = _unitProgress[unitId] ?? 0;
    final progressFraction = (progress / 100.0).clamp(0.0, 1.0);

    return Row(
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Tiến độ',
                    style: GoogleFonts.poppins(
                      fontSize: 11,
                      color: Colors.white.withValues(alpha: 0.8),
                    ),
                  ),
                  Text(
                    '$progress%',
                    style: GoogleFonts.poppins(
                      fontSize: 12,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                ],
              ),
              SizedBox(height: 6),
              Container(
                height: 6,
                decoration: BoxDecoration(
                  color: Colors.white.withValues(alpha: 0.3),
                  borderRadius: BorderRadius.circular(3),
                ),
                child: FractionallySizedBox(
                  alignment: Alignment.centerLeft,
                  widthFactor: progressFraction,
                  child: Container(
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(3),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.white.withValues(alpha: 0.5),
                          blurRadius: 4,
                          spreadRadius: 1,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  // Custom Drawer - 2/3 width with white background
  Widget _buildCustomDrawer() {
    return Drawer(
      width: MediaQuery.of(context).size.width * 2 / 3,
      child: Container(
        color: Colors.white,
        child: SafeArea(
          child: Column(
            children: [
              // Drawer Header
              Container(
                width: double.infinity,
                padding: EdgeInsets.all(24),
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                    colors: [Color(0xFF6B8EF7), Color(0xFF4A6FE8)],
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CircleAvatar(
                      radius: 35,
                      backgroundColor: Colors.white,
                      child: Icon(
                        Icons.person,
                        size: 40,
                        color: Color(0xFF4A6FE8),
                      ),
                    ),
                    SizedBox(height: 12),
                    Text(
                      _userFullName,
                      style: GoogleFonts.poppins(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                        color: Colors.white,
                      ),
                    ),
                    Text(
                      _userEmail,
                      style: GoogleFonts.poppins(
                        fontSize: 13,
                        color: Colors.white.withValues(alpha: 0.9),
                      ),
                    ),
                  ],
                ),
              ),

              // Menu Items
              Expanded(
                child: ListView(
                  padding: EdgeInsets.zero,
                  children: [
                    _buildDrawerItem(
                      icon: Icons.home,
                      title: 'Trang chủ',
                      onTap: () {
                        Navigator.pop(context);
                      },
                    ),
                    _buildDrawerItem(
                      icon: Icons.book,
                      title: 'Khóa học của tôi',
                      onTap: () {
                        Navigator.pop(context);
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => UnitListScreen(),
                          ),
                        );
                      },
                    ),
                    _buildDrawerItem(
                      icon: Icons.star,
                      title: 'Yêu thích',
                      onTap: () {
                        Navigator.pop(context);
                        _showDevelopingFeature('Yêu thích');
                      },
                    ),
                    _buildDrawerItem(
                      icon: Icons.history,
                      title: 'Lịch sử học tập',
                      onTap: () {
                        Navigator.pop(context);
                        _showDevelopingFeature('Lịch sử học tập');
                      },
                    ),
                    _buildDrawerItem(
                      icon: Icons.leaderboard,
                      title: 'Bảng xếp hạng',
                      onTap: () {
                        Navigator.pop(context);
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => const LeaderboardScreen(),
                          ),
                        );
                      },
                    ),
                    _buildDrawerItem(
                      icon: Icons.emoji_events,
                      title: 'Thành tích',
                      onTap: () {
                        Navigator.pop(context);
                        _showAchievementsDialog();
                      },
                    ),
                    Divider(height: 1),
                    _buildDrawerItem(
                      icon: Icons.settings,
                      title: 'Cài đặt',
                      onTap: () {
                        Navigator.pop(context);
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => const SettingsScreen(),
                          ),
                        );
                      },
                    ),
                    _buildDrawerItem(
                      icon: Icons.help_outline,
                      title: 'Trợ giúp',
                      onTap: () {
                        Navigator.pop(context);
                        _showDevelopingFeature('Trợ giúp');
                      },
                    ),
                    _buildDrawerItem(
                      icon: Icons.info_outline,
                      title: 'Về chúng tôi',
                      onTap: () {
                        Navigator.pop(context);
                        _showDevelopingFeature('Về chúng tôi');
                      },
                    ),
                  ],
                ),
              ),

              // Logout Button
              Padding(
                padding: const EdgeInsets.all(16),
                child: SizedBox(
                  width: double.infinity,
                  child: OutlinedButton.icon(
                    onPressed: () async {
                      Navigator.pop(context); // Close drawer first

                      // Show confirmation dialog
                      final confirm = await showDialog<bool>(
                        context: context,
                        builder: (context) => AlertDialog(
                          title: Text('Xác nhận đăng xuất'),
                          content: Text('Bạn có chắc muốn đăng xuất?'),
                          actions: [
                            TextButton(
                              onPressed: () => Navigator.pop(context, false),
                              child: Text('Hủy'),
                            ),
                            ElevatedButton(
                              onPressed: () => Navigator.pop(context, true),
                              // ignore: sort_child_properties_last
                              child: Text('Đăng xuất'),
                              style: ElevatedButton.styleFrom(
                                backgroundColor: Colors.red,
                              ),
                            ),
                          ],
                        ),
                      );

                      if (confirm == true) {
                        final authService = AuthService();
                        await authService.logout();

                        // ignore: use_build_context_synchronously
                        // Navigate to LoginScreen and clear all routes
                        // ignore: use_build_context_synchronously
                        Navigator.of(context).pushAndRemoveUntil(
                          MaterialPageRoute(
                            builder: (context) => LoginScreen(),
                          ),
                          (route) => false,
                        );
                      }
                    },
                    icon: Icon(Icons.logout, color: Colors.red),
                    label: Text(
                      'Đăng xuất',
                      style: GoogleFonts.poppins(
                        color: Colors.red,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    style: OutlinedButton.styleFrom(
                      side: BorderSide(color: Colors.red),
                      padding: EdgeInsets.symmetric(vertical: 12),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  // Drawer Item
  Widget _buildDrawerItem({
    required IconData icon,
    required String title,
    required VoidCallback onTap,
  }) {
    return ListTile(
      leading: Icon(icon, color: Color(0xFF4A6FE8), size: 24),
      title: Text(
        title,
        style: GoogleFonts.poppins(
          fontSize: 15,
          fontWeight: FontWeight.w500,
          color: Colors.grey[800],
        ),
      ),
      onTap: onTap,
      contentPadding: EdgeInsets.symmetric(horizontal: 24, vertical: 4),
    );
  }

  void _showAchievementsDialog() async {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => const Center(child: CircularProgressIndicator()),
    );

    try {
      final gamificationService = GamificationService();
      final allAchievements = await gamificationService.getAllAchievements();
      final userAchievements = await gamificationService.getUserAchievements();

      final earnedIds = <int>{};
      for (var ua in userAchievements) {
        earnedIds.add(ua['achievementId'] ?? ua['achievement']?['id'] ?? 0);
      }

      if (!mounted) return;
      Navigator.pop(context); // Close loading

      if (!mounted) return;
      showModalBottomSheet(
        context: context,
        isScrollControlled: true,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
        ),
        builder: (context) => DraggableScrollableSheet(
          initialChildSize: 0.7,
          maxChildSize: 0.9,
          minChildSize: 0.5,
          expand: false,
          builder: (context, scrollController) => Container(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: Colors.grey[300],
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    const Icon(
                      Icons.emoji_events,
                      color: Color(0xFFFFD700),
                      size: 28,
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'Thành tích của bạn',
                      style: GoogleFonts.poppins(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        color: const Color(0xFF1E3A8A),
                      ),
                    ),
                    const Spacer(),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: const Color(0xFF4A6FE8).withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(
                        '${earnedIds.length}/${allAchievements.length}',
                        style: GoogleFonts.poppins(
                          fontWeight: FontWeight.bold,
                          color: const Color(0xFF4A6FE8),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Expanded(
                  child: ListView.builder(
                    controller: scrollController,
                    itemCount: allAchievements.length,
                    itemBuilder: (context, index) {
                      final achievement = allAchievements[index];
                      final isEarned = earnedIds.contains(achievement['id']);

                      return Container(
                        margin: const EdgeInsets.only(bottom: 12),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: isEarned
                              ? const Color(0xFFFFF9E6)
                              : Colors.grey[100],
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(
                            color: isEarned
                                ? const Color(0xFFFFD700)
                                : Colors.grey[300]!,
                            width: isEarned ? 2 : 1,
                          ),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 50,
                              height: 50,
                              decoration: BoxDecoration(
                                color: isEarned
                                    ? const Color(0xFFFFD700)
                                    : Colors.grey[400],
                                shape: BoxShape.circle,
                              ),
                              child: Center(
                                child: Text(
                                  achievement['icon'] ?? '🏆',
                                  style: const TextStyle(fontSize: 24),
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    achievement['name'] ?? '',
                                    style: GoogleFonts.poppins(
                                      fontWeight: FontWeight.bold,
                                      fontSize: 14,
                                      color: isEarned
                                          ? const Color(0xFF1E3A8A)
                                          : Colors.grey[600],
                                    ),
                                  ),
                                  Text(
                                    achievement['description'] ?? '',
                                    style: GoogleFonts.poppins(
                                      fontSize: 12,
                                      color: Colors.grey[600],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            if (isEarned)
                              const Icon(
                                Icons.check_circle,
                                color: Color(0xFF22C55E),
                                size: 24,
                              ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    } catch (e) {
      if (!mounted) return;
      Navigator.pop(context); // Close loading
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Lỗi tải thành tích: $e')));
    }
  }
}
