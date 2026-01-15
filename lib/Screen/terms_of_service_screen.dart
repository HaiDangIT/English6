import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class TermsOfServiceScreen extends StatelessWidget {
  const TermsOfServiceScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Điều khoản sử dụng',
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
              'Chào mừng đến với EnglishMaster',
              'Bằng việc sử dụng ứng dụng EnglishMaster, bạn đồng ý tuân thủ '
                  'các điều khoản và điều kiện sau đây. Vui lòng đọc kỹ trước khi sử dụng.',
            ),
            _buildSection(
              '1. Chấp nhận điều khoản',
              'Khi đăng ký và sử dụng ứng dụng, bạn xác nhận rằng:\n\n'
                  '• Bạn đã đọc và hiểu các điều khoản này\n'
                  '• Bạn đủ 13 tuổi trở lên hoặc có sự đồng ý của phụ huynh\n'
                  '• Thông tin đăng ký của bạn là chính xác',
            ),
            _buildSection(
              '2. Tài khoản người dùng',
              '• Bạn chịu trách nhiệm bảo mật tài khoản và mật khẩu\n'
                  '• Không chia sẻ tài khoản với người khác\n'
                  '• Thông báo ngay khi phát hiện truy cập trái phép\n'
                  '• Một người chỉ được sở hữu một tài khoản',
            ),
            _buildSection(
              '3. Quy tắc sử dụng',
              'Khi sử dụng EnglishMaster, bạn cam kết:\n\n'
                  '• Không vi phạm pháp luật Việt Nam\n'
                  '• Không gian lận hoặc sử dụng các công cụ tự động\n'
                  '• Không sao chép, phân phối nội dung học tập\n'
                  '• Tôn trọng quyền sở hữu trí tuệ\n'
                  '• Không can thiệp vào hoạt động của ứng dụng',
            ),
            _buildSection(
              '4. Nội dung học tập',
              '• Tất cả nội dung bài học thuộc quyền sở hữu của EnglishMaster\n'
                  '• Bạn được cấp quyền sử dụng cho mục đích học tập cá nhân\n'
                  '• Không được phép sao chép, phân phối thương mại\n'
                  '• Nội dung có thể được cập nhật mà không cần thông báo trước',
            ),
            _buildSection(
              '5. Dịch vụ và thanh toán',
              '• EnglishMaster cung cấp cả phiên bản miễn phí và trả phí\n'
                  '• Các tính năng premium yêu cầu đăng ký gói trả phí\n'
                  '• Giá cả có thể thay đổi với thông báo trước 30 ngày\n'
                  '• Hoàn tiền theo chính sách cụ thể của từng gói',
            ),
            _buildSection(
              '6. Giới hạn trách nhiệm',
              'EnglishMaster cung cấp dịch vụ "nguyên trạng". Chúng tôi không đảm bảo:\n\n'
                  '• Dịch vụ hoạt động liên tục không gián đoạn\n'
                  '• Kết quả học tập cụ thể\n'
                  '• Tính chính xác tuyệt đối của mọi nội dung',
            ),
            _buildSection(
              '7. Chấm dứt',
              '• Bạn có thể xóa tài khoản bất cứ lúc nào\n'
                  '• Chúng tôi có quyền khóa tài khoản vi phạm điều khoản\n'
                  '• Dữ liệu sẽ được xóa sau 30 ngày kể từ khi chấm dứt',
            ),
            _buildSection(
              '8. Thay đổi điều khoản',
              'Chúng tôi có thể cập nhật điều khoản này. Thay đổi quan trọng sẽ được '
                  'thông báo qua email hoặc thông báo trong ứng dụng.',
            ),
            _buildSection(
              '9. Liên hệ',
              'Mọi thắc mắc về điều khoản sử dụng, vui lòng liên hệ:\n\n'
                  'Email: legal@englishmaster.app\n'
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
