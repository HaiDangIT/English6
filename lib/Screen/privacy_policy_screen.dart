import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class PrivacyPolicyScreen extends StatelessWidget {
  const PrivacyPolicyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Chính sách bảo mật',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildSection(
              'Giới thiệu',
              'EnglishMaster cam kết bảo vệ quyền riêng tư của bạn. '
                  'Chính sách bảo mật này giải thích cách chúng tôi thu thập, '
                  'sử dụng và bảo vệ thông tin cá nhân của bạn khi sử dụng ứng dụng.',
            ),
            _buildSection(
              '1. Thông tin chúng tôi thu thập',
              '• Thông tin đăng ký: Họ tên, email, mật khẩu\n'
                  '• Dữ liệu học tập: Tiến độ học, điểm số, thời gian học\n'
                  '• Thông tin thiết bị: Loại thiết bị, hệ điều hành, phiên bản ứng dụng\n'
                  '• Nhật ký sử dụng: Các tính năng được sử dụng, thời gian truy cập',
            ),
            _buildSection(
              '2. Cách chúng tôi sử dụng thông tin',
              '• Cung cấp và duy trì dịch vụ học tập\n'
                  '• Theo dõi tiến độ học tập của bạn\n'
                  '• Cải thiện trải nghiệm người dùng\n'
                  '• Gửi thông báo nhắc nhở học tập (nếu bạn cho phép)\n'
                  '• Phân tích và cải thiện ứng dụng',
            ),
            _buildSection(
              '3. Bảo mật thông tin',
              'Chúng tôi áp dụng các biện pháp bảo mật tiêu chuẩn ngành để bảo vệ '
                  'thông tin cá nhân của bạn:\n\n'
                  '• Mã hóa dữ liệu truyền tải (SSL/TLS)\n'
                  '• Mã hóa mật khẩu (bcrypt)\n'
                  '• Xác thực token (JWT)\n'
                  '• Lưu trữ an toàn trên máy chủ bảo mật',
            ),
            _buildSection(
              '4. Chia sẻ thông tin',
              'Chúng tôi KHÔNG bán hoặc chia sẻ thông tin cá nhân của bạn với bên thứ ba, '
                  'trừ các trường hợp:\n\n'
                  '• Được sự đồng ý của bạn\n'
                  '• Tuân thủ yêu cầu pháp luật\n'
                  '• Bảo vệ quyền lợi hợp pháp của chúng tôi',
            ),
            _buildSection(
              '5. Quyền của bạn',
              '• Truy cập và xem thông tin cá nhân\n'
                  '• Chỉnh sửa thông tin không chính xác\n'
                  '• Xóa tài khoản và dữ liệu\n'
                  '• Từ chối nhận thông báo\n'
                  '• Xuất dữ liệu học tập',
            ),
            _buildSection(
              '6. Liên hệ',
              'Nếu bạn có câu hỏi về chính sách bảo mật, vui lòng liên hệ:\n\n'
                  'Email: support@englishmaster.app\n'
                  'Điện thoại: 1900-xxxx',
            ),
            const SizedBox(height: 16),
            Text(
              'Cập nhật lần cuối: 15/01/2026',
              style: GoogleFonts.poppins(
                fontSize: 12,
                color: Colors.grey[500],
                fontStyle: FontStyle.italic,
              ),
            ),
            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  Widget _buildSection(String title, String content) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: GoogleFonts.poppins(
              fontSize: 18,
              fontWeight: FontWeight.bold,
              color: const Color(0xFF1E3A8A),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            content,
            style: GoogleFonts.poppins(
              fontSize: 14,
              height: 1.6,
              color: Colors.grey[700],
            ),
          ),
        ],
      ),
    );
  }
}
