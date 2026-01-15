import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../Service/theme_service.dart';
import '../Service/screen_attention_service.dart';
import '../Service/tts_service.dart';
import 'privacy_policy_screen.dart';
import 'terms_of_service_screen.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  final ThemeService _themeService = ThemeService();
  final ScreenAttentionService _attentionService = ScreenAttentionService();
  final TtsService _ttsService = TtsService();

  bool _isDarkMode = false;
  bool _isAttentionEnabled = true;
  int _attentionThreshold = 30;
  double _ttsRate = 0.5;
  String _ttsLanguage = 'en-US';
  bool _dailyReminderEnabled = true;
  TimeOfDay _reminderTime = const TimeOfDay(hour: 20, minute: 0);

  @override
  void initState() {
    super.initState();
    _loadSettings();
  }

  Future<void> _loadSettings() async {
    await _themeService.initialize();
    await _attentionService.initialize();
    await _ttsService.initialize();

    setState(() {
      _isDarkMode = _themeService.isDarkMode;
      _isAttentionEnabled = _attentionService.isEnabled;
      _attentionThreshold = _attentionService.thresholdSeconds;
    });
  }

  Future<void> _showTimePicker() async {
    final TimeOfDay? picked = await showTimePicker(
      context: context,
      initialTime: _reminderTime,
      helpText: 'Chọn giờ nhắc nhở',
      cancelText: 'Hủy',
      confirmText: 'Xác nhận',
    );
    if (picked != null && picked != _reminderTime) {
      setState(() {
        _reminderTime = picked;
      });
      // TODO: Save reminder time to preferences
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Đã đặt nhắc nhở lúc ${_formatTime(_reminderTime)}'),
            duration: const Duration(seconds: 2),
          ),
        );
      }
    }
  }

  String _formatTime(TimeOfDay time) {
    final hour = time.hour.toString().padLeft(2, '0');
    final minute = time.minute.toString().padLeft(2, '0');
    return '$hour:$minute';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Cài đặt',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 16),

            // Theme Settings Section
            _buildSectionHeader('Giao diện', Icons.palette),
            _buildThemeSettings(),

            const SizedBox(height: 24),

            // Attention Settings Section
            _buildSectionHeader('Cài đặt tập trung', Icons.remove_red_eye),
            _buildAttentionSettings(),

            const SizedBox(height: 24),

            // Audio Settings Section
            _buildSectionHeader('Âm thanh & Phát âm', Icons.volume_up),
            _buildAudioSettings(),

            const SizedBox(height: 24),

            // Notification Settings Section
            _buildSectionHeader('Thông báo', Icons.notifications),
            _buildNotificationSettings(),

            const SizedBox(height: 24),

            // About Section
            _buildSectionHeader('Thông tin', Icons.info),
            _buildAboutSection(),

            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  Widget _buildSectionHeader(String title, IconData icon) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Row(
        children: [
          Icon(icon, color: const Color(0xFF4A6FE8), size: 24),
          const SizedBox(width: 12),
          Text(
            title,
            style: GoogleFonts.poppins(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: const Color(0xFF1E3A8A),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildThemeSettings() {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        children: [
          SwitchListTile(
            secondary: Icon(
              _isDarkMode ? Icons.dark_mode : Icons.light_mode,
              color: const Color(0xFF4A6FE8),
            ),
            title: Text(
              'Chế độ tối',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            subtitle: Text(
              _isDarkMode ? 'Đang bật' : 'Đang tắt',
              style: GoogleFonts.poppins(fontSize: 12),
            ),
            value: _isDarkMode,
            onChanged: (value) async {
              await _themeService.setThemeMode(
                value ? ThemeMode.dark : ThemeMode.light,
              );
              setState(() {
                _isDarkMode = value;
              });
              if (mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(
                      value ? 'Đã bật chế độ tối' : 'Đã bật chế độ sáng',
                    ),
                    duration: const Duration(seconds: 1),
                  ),
                );
              }
            },
          ),
        ],
      ),
    );
  }

  Widget _buildAttentionSettings() {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        children: [
          SwitchListTile(
            secondary: const Icon(Icons.visibility, color: Color(0xFF9C27B0)),
            title: Text(
              'Bật nhắc nhở',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            subtitle: Text(
              'Nhắc khi rời màn hình',
              style: GoogleFonts.poppins(fontSize: 12),
            ),
            value: _isAttentionEnabled,
            onChanged: (value) async {
              await _attentionService.setEnabled(value);
              setState(() {
                _isAttentionEnabled = value;
              });
            },
          ),
          if (_isAttentionEnabled) ...[
            const Divider(height: 1),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Thời gian chờ',
                        style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
                      ),
                      Text(
                        '$_attentionThreshold giây',
                        style: GoogleFonts.poppins(
                          fontWeight: FontWeight.bold,
                          color: const Color(0xFF4A6FE8),
                        ),
                      ),
                    ],
                  ),
                  Slider(
                    value: _attentionThreshold.toDouble(),
                    min: 10,
                    max: 120,
                    divisions: 22,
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
                      Text('10s', style: GoogleFonts.poppins(fontSize: 12)),
                      Text('120s', style: GoogleFonts.poppins(fontSize: 12)),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildAudioSettings() {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        children: [
          ListTile(
            leading: const Icon(
              Icons.record_voice_over,
              color: Color(0xFF4A6FE8),
            ),
            title: Text(
              'Ngôn ngữ phát âm',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            subtitle: Text(
              _ttsLanguage,
              style: GoogleFonts.poppins(fontSize: 12),
            ),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => _showLanguageDialog(),
          ),
          const Divider(height: 1),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Tốc độ đọc',
                      style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
                    ),
                    Text(
                      '${(_ttsRate * 100).round()}%',
                      style: GoogleFonts.poppins(
                        fontWeight: FontWeight.bold,
                        color: const Color(0xFF4A6FE8),
                      ),
                    ),
                  ],
                ),
                Slider(
                  value: _ttsRate,
                  min: 0.1,
                  max: 1.0,
                  divisions: 9,
                  onChanged: (value) async {
                    await _ttsService.setRate(value);
                    setState(() {
                      _ttsRate = value;
                    });
                  },
                ),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('Chậm', style: GoogleFonts.poppins(fontSize: 12)),
                    Text('Nhanh', style: GoogleFonts.poppins(fontSize: 12)),
                  ],
                ),
              ],
            ),
          ),
          const Divider(height: 1),
          ListTile(
            leading: const Icon(Icons.play_circle, color: Color(0xFF4A6FE8)),
            title: Text(
              'Kiểm tra phát âm',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            subtitle: Text(
              'Nghe thử giọng đọc',
              style: GoogleFonts.poppins(fontSize: 12),
            ),
            trailing: const Icon(Icons.chevron_right),
            onTap: () async {
              await _ttsService.speak(
                'Hello! Welcome to English Master. Let\'s learn English together!',
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildNotificationSettings() {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        children: [
          SwitchListTile(
            secondary: const Icon(
              Icons.notifications_active,
              color: Color(0xFF4A6FE8),
            ),
            title: Text(
              'Nhắc nhở học tập',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            subtitle: Text(
              'Nhắc học mỗi ngày',
              style: GoogleFonts.poppins(fontSize: 12),
            ),
            value: _dailyReminderEnabled,
            onChanged: (value) {
              setState(() {
                _dailyReminderEnabled = value;
              });
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(value ? 'Đã bật nhắc nhở' : 'Đã tắt nhắc nhở'),
                  duration: const Duration(seconds: 1),
                ),
              );
            },
          ),
          const Divider(height: 1),
          ListTile(
            leading: const Icon(Icons.access_time, color: Color(0xFF4A6FE8)),
            title: Text(
              'Giờ nhắc nhở',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            subtitle: Text(
              _formatTime(_reminderTime),
              style: GoogleFonts.poppins(fontSize: 12),
            ),
            trailing: const Icon(Icons.chevron_right),
            onTap: _showTimePicker,
          ),
        ],
      ),
    );
  }

  Widget _buildAboutSection() {
    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        children: [
          ListTile(
            leading: const Icon(Icons.info_outline, color: Color(0xFF4A6FE8)),
            title: Text(
              'Phiên bản',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            subtitle: Text('1.0.0', style: GoogleFonts.poppins(fontSize: 12)),
          ),
          const Divider(height: 1),
          ListTile(
            leading: const Icon(Icons.privacy_tip, color: Color(0xFF4A6FE8)),
            title: Text(
              'Chính sách bảo mật',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            trailing: const Icon(Icons.chevron_right),
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const PrivacyPolicyScreen(),
                ),
              );
            },
          ),
          const Divider(height: 1),
          ListTile(
            leading: const Icon(Icons.description, color: Color(0xFF4A6FE8)),
            title: Text(
              'Điều khoản sử dụng',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            trailing: const Icon(Icons.chevron_right),
            onTap: () {
              Navigator.push(
                context,
                MaterialPageRoute(
                  builder: (context) => const TermsOfServiceScreen(),
                ),
              );
            },
          ),
          const Divider(height: 1),
          ListTile(
            leading: const Icon(Icons.help_outline, color: Color(0xFF4A6FE8)),
            title: Text(
              'Trợ giúp & Hỗ trợ',
              style: GoogleFonts.poppins(fontWeight: FontWeight.w500),
            ),
            trailing: const Icon(Icons.chevron_right),
            onTap: () {
              // TODO: Navigate to help
            },
          ),
        ],
      ),
    );
  }

  void _showLanguageDialog() {
    final languages = [
      {'code': 'en-US', 'name': 'English (US)'},
      {'code': 'en-GB', 'name': 'English (UK)'},
      {'code': 'en-AU', 'name': 'English (Australia)'},
    ];

    showDialog(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(
          'Chọn ngôn ngữ phát âm',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: languages.map((lang) {
            final isSelected = _ttsLanguage == lang['code'];
            return ListTile(
              title: Text(lang['name']!),
              leading: Icon(
                isSelected
                    ? Icons.radio_button_checked
                    : Icons.radio_button_off,
                color: isSelected ? const Color(0xFF4A6FE8) : Colors.grey,
              ),
              onTap: () async {
                final code = lang['code']!;
                final navigator = Navigator.of(dialogContext);
                await _ttsService.setLanguage(code);
                setState(() {
                  _ttsLanguage = code;
                });
                navigator.pop();
              },
            );
          }).toList(),
        ),
      ),
    );
  }
}
