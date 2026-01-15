import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../Service/auth_service.dart';
import '../Service/progress_service.dart';
import '../Service/screen_attention_service.dart';
import 'login_screen.dart';
import 'progress_screen.dart';
import 'achievements_screen.dart';
import 'dictionary_screen.dart';
import 'history_screen.dart';
import 'settings_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final AuthService _authService = AuthService();
  final ProgressService _progressService = ProgressService();
  final ScreenAttentionService _attentionService = ScreenAttentionService();

  Map<String, dynamic>? _userProfile;
  Map<String, dynamic> _statistics = {};
  bool _isLoading = true;
  bool _isAttentionEnabled = true;
  int _attentionThreshold = 30;

  @override
  void initState() {
    super.initState();
    _loadUserProfile();
    _loadStatistics();
    _loadAttentionSettings();
  }

  Future<void> _loadAttentionSettings() async {
    await _attentionService.initialize();
    setState(() {
      _isAttentionEnabled = _attentionService.isEnabled;
      _attentionThreshold = _attentionService.thresholdSeconds;
    });
  }

  Future<void> _loadStatistics() async {
    final stats = await _progressService.getStatistics();
    setState(() {
      _statistics = stats;
    });
  }

  Future<void> _loadUserProfile() async {
    setState(() {
      _isLoading = true;
    });

    // First try to get from API
    final result = await _authService.getProfile();

    if (result['success'] && result['user'] != null) {
      setState(() {
        _userProfile = result['user'];
        _isLoading = false;
      });
    } else {
      // Fallback to local data
      final localData = await _authService.getUserData();
      if (localData != null &&
          (localData['email'] != null || localData['fullName'] != null)) {
        setState(() {
          _userProfile = localData;
          _isLoading = false;
        });
      } else {
        // If local data is empty, try to get token and decode it
        final token = await _authService.getToken();
        if (token != null) {
          // Token exists, so user is logged in - use placeholder but indicate logged in
          setState(() {
            _userProfile = {
              'fullName': 'Học viên',
              'email': 'Đã đăng nhập',
              'roles': ['STUDENT'],
            };
            _isLoading = false;
          });
        } else {
          setState(() {
            _userProfile = null;
            _isLoading = false;
          });
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: Color(0xFF4A6FE8)),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Hồ sơ',
          style: GoogleFonts.poppins(
            color: Color(0xFF1E3A8A),
            fontWeight: FontWeight.w600,
          ),
        ),
        actions: [
          IconButton(
            icon: Icon(Icons.edit, color: Color(0xFF4A6FE8)),
            onPressed: () {
              // TODO: Navigate to edit profile
              ScaffoldMessenger.of(
                context,
              ).showSnackBar(SnackBar(content: Text('Chỉnh sửa hồ sơ')));
            },
          ),
        ],
      ),
      body: _isLoading
          ? Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              child: Column(
                children: [
                  // Profile Header
                  _buildProfileHeader(),

                  SizedBox(height: 24),

                  // Stats Cards
                  _buildStatsCards(),

                  SizedBox(height: 24),

                  // Menu Items
                  _buildMenuSection(),

                  SizedBox(height: 24),
                ],
              ),
            ),
    );
  }

  // Profile Header
  Widget _buildProfileHeader() {
    return Container(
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
        children: [
          // Avatar
          Container(
            width: 100,
            height: 100,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: Colors.white,
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.2),
                  blurRadius: 10,
                  offset: Offset(0, 5),
                ),
              ],
            ),
            child: Icon(Icons.person, size: 50, color: Color(0xFF4A6FE8)),
          ),

          SizedBox(height: 16),

          // Name
          Text(
            _userProfile?['fullName'] ?? 'Học viên',
            style: GoogleFonts.poppins(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: Colors.white,
            ),
          ),

          SizedBox(height: 4),

          // Email
          Text(
            _userProfile?['email'] ?? 'email@example.com',
            style: GoogleFonts.poppins(
              fontSize: 14,
              color: Colors.white.withValues(alpha: 0.9),
            ),
          ),

          SizedBox(height: 8),

          // Role Badge
          Container(
            padding: EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            decoration: BoxDecoration(
              color: Colors.white.withValues(alpha: 0.2),
              borderRadius: BorderRadius.circular(20),
            ),
            child: Text(
              _userProfile?['roles']?.join(', ') ?? 'STUDENT',
              style: GoogleFonts.poppins(
                fontSize: 12,
                color: Colors.white,
                fontWeight: FontWeight.w600,
              ),
            ),
          ),
        ],
      ),
    );
  }

  // Stats Cards
  Widget _buildStatsCards() {
    final totalCourses = _statistics['totalUnits'] ?? 12;
    final achievements = _statistics['achievements'] ?? 0;
    final vocabulary = _statistics['learnedVocabulary'] ?? 0;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Row(
        children: [
          Expanded(
            child: _buildStatCard(
              icon: Icons.school,
              title: 'Khóa học',
              value: '$totalCourses',
              color: Color(0xFF4A6FE8),
            ),
          ),
          SizedBox(width: 12),
          Expanded(
            child: _buildStatCard(
              icon: Icons.star,
              title: 'Thành tựu',
              value: '$achievements',
              color: Color(0xFFFFA726),
            ),
          ),
          SizedBox(width: 12),
          Expanded(
            child: _buildStatCard(
              icon: Icons.book,
              title: 'Từ vựng',
              value: '$vocabulary',
              color: Color(0xFF66BB6A),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStatCard({
    required IconData icon,
    required String title,
    required String value,
    required Color color,
  }) {
    return Container(
      padding: EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: color.withValues(alpha: 0.3), width: 1),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 32),
          SizedBox(height: 8),
          Text(
            value,
            style: GoogleFonts.poppins(
              fontSize: 20,
              fontWeight: FontWeight.bold,
              color: color,
            ),
          ),
          SizedBox(height: 4),
          Text(
            title,
            style: GoogleFonts.poppins(fontSize: 12, color: Colors.grey[700]),
          ),
        ],
      ),
    );
  }

  // Menu Section
  Widget _buildMenuSection() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Text(
            'Chức năng',
            style: GoogleFonts.poppins(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: Color(0xFF1E3A8A),
            ),
          ),
        ),
        SizedBox(height: 12),
        _buildMenuItem(
          icon: Icons.timeline,
          title: 'Tiến độ học tập',
          subtitle: 'Xem chi tiết quá trình học',
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (context) => const ProgressScreen()),
            );
          },
        ),
        _buildMenuItem(
          icon: Icons.emoji_events,
          title: 'Thành tựu',
          subtitle: 'Huy chương và giải thưởng',
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (context) => const AchievementsScreen(),
              ),
            );
          },
        ),
        _buildMenuItem(
          icon: Icons.menu_book,
          title: 'Từ điển cá nhân',
          subtitle: 'Từ vựng đã lưu',
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (context) => const DictionaryScreen()),
            );
          },
        ),
        _buildMenuItem(
          icon: Icons.history,
          title: 'Lịch sử học tập',
          subtitle: 'Xem lại các bài đã học',
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (context) => const HistoryScreen()),
            );
          },
        ),
        _buildMenuItem(
          icon: Icons.settings,
          title: 'Cài đặt',
          subtitle: 'Tùy chỉnh tài khoản',
          onTap: () {
            Navigator.push(
              context,
              MaterialPageRoute(builder: (context) => const SettingsScreen()),
            );
          },
        ),

        // Screen Attention Settings Section
        SizedBox(height: 16),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Text(
            'Cài Đặt Tập Trung',
            style: GoogleFonts.poppins(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: Color(0xFF9C27B0),
            ),
          ),
        ),
        SizedBox(height: 8),
        _buildAttentionSettings(),

        SizedBox(height: 12),
        SizedBox(height: 12),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: () async {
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
                  final result = await _authService.logout();
                  // ignore: use_build_context_synchronously
                  if (result['success']) {
                    // Navigate to LoginScreen
                    // ignore: use_build_context_synchronously
                    Navigator.of(context).pushAndRemoveUntil(
                      MaterialPageRoute(builder: (context) => LoginScreen()),
                      (route) => false,
                    );
                  }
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
                padding: EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildMenuItem({
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
  }) {
    return ListTile(
      leading: Container(
        width: 48,
        height: 48,
        decoration: BoxDecoration(
          color: Color(0xFF4A6FE8).withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Icon(icon, color: Color(0xFF4A6FE8), size: 24),
      ),
      title: Text(
        title,
        style: GoogleFonts.poppins(
          fontSize: 15,
          fontWeight: FontWeight.w600,
          color: Colors.grey[800],
        ),
      ),
      subtitle: Text(
        subtitle,
        style: GoogleFonts.poppins(fontSize: 12, color: Colors.grey[600]),
      ),
      trailing: Icon(Icons.chevron_right, color: Colors.grey[400]),
      onTap: onTap,
    );
  }

  // Screen Attention Settings Widget
  Widget _buildAttentionSettings() {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      color: Color(0xFF9C27B0).withValues(alpha: 0.05),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.remove_red_eye, color: Color(0xFF9C27B0)),
                SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'Nhắc nhở khi rời màn hình',
                    style: GoogleFonts.poppins(
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF9C27B0),
                    ),
                  ),
                ),
                Switch(
                  value: _isAttentionEnabled,
                  activeTrackColor: Color(0xFF9C27B0),
                  onChanged: (value) async {
                    await _attentionService.setEnabled(value);
                    setState(() {
                      _isAttentionEnabled = value;
                    });
                    if (!mounted) return;
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(
                          value ? 'Đã bật nhắc nhở' : 'Đã tắt nhắc nhở',
                        ),
                        duration: Duration(seconds: 1),
                      ),
                    );
                  },
                ),
              ],
            ),
            if (_isAttentionEnabled) ...[
              SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Thời gian: $_attentionThreshold giây',
                    style: GoogleFonts.poppins(fontSize: 14),
                  ),
                ],
              ),
              Slider(
                value: _attentionThreshold.toDouble(),
                min: 10,
                max: 120,
                divisions: 22,
                activeColor: Color(0xFF9C27B0),
                onChanged: (value) async {
                  final intValue = value.round();
                  await _attentionService.setThreshold(intValue);
                  setState(() {
                    _attentionThreshold = intValue;
                  });
                },
              ),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    '10s',
                    style: GoogleFonts.poppins(
                      fontSize: 12,
                      color: Colors.grey,
                    ),
                  ),
                  Text(
                    '120s',
                    style: GoogleFonts.poppins(
                      fontSize: 12,
                      color: Colors.grey,
                    ),
                  ),
                ],
              ),
              SizedBox(height: 8),
              Container(
                padding: EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Color(0xFF9C27B0).withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  children: [
                    Icon(
                      Icons.info_outline,
                      color: Color(0xFF9C27B0),
                      size: 20,
                    ),
                    SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'App sẽ nhắc bạn quay lại học sau $_attentionThreshold giây',
                        style: GoogleFonts.poppins(
                          fontSize: 12,
                          color: Color(0xFF9C27B0),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
