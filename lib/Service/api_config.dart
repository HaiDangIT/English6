import 'package:flutter_dotenv/flutter_dotenv.dart';

// API Configuration
// Đọc cấu hình từ file .env

class ApiConfig {
  // Base URL từ file .env
  static String get baseUrl {
    return dotenv.env['API_BASE_URL'] ?? 'http://10.0.2.2:3000/api';
  }

  // Environment từ .env
  static String get environment {
    return dotenv.env['ENVIRONMENT'] ?? 'development';
  }

  // Kiểm tra có phải môi trường development không
  static bool get isDevelopment => environment == 'development';

  // Timeout cho các request (giây)
  static int get requestTimeout {
    final timeoutStr = dotenv.env['API_TIMEOUT'];
    return timeoutStr != null ? int.tryParse(timeoutStr) ?? 30 : 30;
  }

  // API Endpoints
  static const String authLogin = '/auth/login';
  static const String authRegister = '/auth/register';
  static const String authProfile = '/auth/profile';
  static const String authChangePassword = '/auth/change-password';

  // Headers mặc định
  static Map<String, String> get defaultHeaders => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  // Headers với token
  static Map<String, String> headersWithToken(String token) => {
    ...defaultHeaders,
    'Authorization': 'Bearer $token',
  };
}

// Hướng dẫn sử dụng:
// 
// 1. Cập nhật file .env với API_BASE_URL của bạn
//    - Emulator: http://10.0.2.2:3000/api
//    - Real device: http://YOUR_COMPUTER_IP:3000/api (cùng WiFi network)
//    - Production: https://api.yourdomain.com/api
// 
// 2. Ví dụ file .env:
//    API_BASE_URL=http://192.168.100.89:3000/api
//    ENVIRONMENT=development
//    API_TIMEOUT=30
// 
// 3. Thay đổi ENVIRONMENT=production khi deploy
// 
// 4. Không commit file .env vào git (đã có trong .gitignore)
//    Sử dụng .env.example làm template
