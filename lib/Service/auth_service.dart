import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'api_config.dart';

class AuthService {
  // Sử dụng ApiConfig để quản lý URL
  static String get baseUrl => ApiConfig.baseUrl;

  // Singleton pattern
  static final AuthService _instance = AuthService._internal();
  factory AuthService() => _instance;
  AuthService._internal();

  // Lưu token vào local storage
  Future<void> saveToken(String token) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('auth_token', token);
    // print('AuthService - Token saved: ${token.substring(0, 20)}...');
  }

  // Lưu thông tin user vào local storage
  Future<void> saveUserData(Map<String, dynamic> userData) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('user_data', jsonEncode(userData));
  }

  // Lấy token từ local storage
  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('auth_token');
    // print('AuthService - getToken called, result: ${token != null ? "Found" : "NULL"}');
    return token;
  }

  // Lấy thông tin user từ local storage
  Future<Map<String, dynamic>?> getUserData() async {
    final prefs = await SharedPreferences.getInstance();
    final userDataString = prefs.getString('user_data');
    if (userDataString != null) {
      return jsonDecode(userDataString);
    }
    return null;
  }

  // Xóa token và user data (logout)
  Future<void> clearAuthData() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('auth_token');
    await prefs.remove('user_data');
  }

  // Kiểm tra xem user đã đăng nhập chưa
  Future<bool> isLoggedIn() async {
    final token = await getToken();
    return token != null && token.isNotEmpty;
  }

  // Đăng nhập
  // POST /api/auth/login
  // Request: { "email": "student@example.com", "password": "password123" }
  // Response: { user: {..., roles: [...], claims: [...]}, token: "jwt_token" }
  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': password}),
      );

      if (response.statusCode == 200) {
        final responseBody = jsonDecode(response.body);
        // print('Login response: ${responseBody.keys}');

        // Backend returns nested: { success, data: { user, token } }
        final data = responseBody['data'];
        // print('Nested data: ${data?.keys}');

        // Lưu token from nested data
        if (data != null && data['token'] != null) {
          // print('Saving token...');
          await saveToken(data['token']);
        }

        // Lưu thông tin user from nested data
        if (data != null && data['user'] != null) {
          await saveUserData(data['user']);
        }

        return {
          'success': true,
          'message': 'Đăng nhập thành công',
          'data': data,
          'user': data['user'],
          'token': data['token'],
        };
      } else {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message': error['message'] ?? 'Email hoặc mật khẩu không đúng',
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Lỗi kết nối: ${e.toString()}'};
    }
  }

  // Đăng ký
  // POST /api/auth/register
  // Request: { "email": "student@example.com", "password": "password123", "fullName": "Nguyễn Văn A" }
  // Response: { user: {...}, token: "jwt_token" }
  Future<Map<String, dynamic>> register({
    required String fullName,
    required String email,
    required String password,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/register'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'fullName': fullName,
          'email': email,
          'password': password,
        }),
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        final data = jsonDecode(response.body);

        // Lưu token (auto-login sau khi đăng ký)
        if (data['token'] != null) {
          await saveToken(data['token']);
        }

        // Lưu thông tin user
        if (data['user'] != null) {
          await saveUserData(data['user']);
        }

        return {
          'success': true,
          'message': 'Đăng ký thành công',
          'data': data,
          'user': data['user'],
          'token': data['token'],
        };
      } else {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message':
              error['message'] ??
              'Đăng ký thất bại. Email có thể đã được sử dụng.',
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Lỗi kết nối: ${e.toString()}'};
    }
  }

  // Lấy thông tin profile
  // GET /api/auth/profile
  // Headers: Authorization: Bearer <token>
  // Response: { userId, email, fullName, roles, claims, createdAt }
  Future<Map<String, dynamic>> getProfile() async {
    try {
      final token = await getToken();

      if (token == null) {
        return {'success': false, 'message': 'Chưa đăng nhập'};
      }

      final response = await http.get(
        Uri.parse('$baseUrl/auth/profile'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
      );

      if (response.statusCode == 200) {
        final responseBody = jsonDecode(response.body);

        // Handle both nested {data: {...}} and direct response
        Map<String, dynamic>? userData;
        if (responseBody is Map) {
          if (responseBody['data'] != null) {
            userData = responseBody['data'];
          } else if (responseBody['user'] != null) {
            userData = responseBody['user'];
          } else {
            // Direct user object
            userData = responseBody as Map<String, dynamic>;
          }
        }

        if (userData != null) {
          // Cập nhật user data local
          await saveUserData(userData);
          return {'success': true, 'user': userData};
        }

        return {'success': false, 'message': 'Dữ liệu profile không hợp lệ'};
      } else if (response.statusCode == 401) {
        // Token hết hạn hoặc không hợp lệ
        await clearAuthData();
        return {
          'success': false,
          'message': 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        };
      } else {
        return {'success': false, 'message': 'Không thể lấy thông tin profile'};
      }
    } catch (e) {
      return {'success': false, 'message': 'Lỗi kết nối: ${e.toString()}'};
    }
  }

  // Cập nhật profile
  // PUT /api/auth/profile
  // Request: { "fullName": "Nguyễn Văn B", "email": "newmail@example.com" }
  Future<Map<String, dynamic>> updateProfile({
    required String fullName,
    required String email,
  }) async {
    try {
      final token = await getToken();

      if (token == null) {
        return {'success': false, 'message': 'Chưa đăng nhập'};
      }

      final response = await http.put(
        Uri.parse('$baseUrl/auth/profile'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
        body: jsonEncode({'fullName': fullName, 'email': email}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);

        // Cập nhật user data local
        await saveUserData(data);

        return {
          'success': true,
          'message': 'Cập nhật thông tin thành công',
          'data': data,
        };
      } else if (response.statusCode == 401) {
        await clearAuthData();
        return {'success': false, 'message': 'Phiên đăng nhập đã hết hạn'};
      } else {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message': error['message'] ?? 'Cập nhật thất bại',
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Lỗi kết nối: ${e.toString()}'};
    }
  }

  // Đổi mật khẩu
  // POST /api/auth/change-password
  // Request: { "currentPassword": "old_password", "newPassword": "new_password" }
  Future<Map<String, dynamic>> changePassword({
    required String currentPassword,
    required String newPassword,
  }) async {
    try {
      final token = await getToken();

      if (token == null) {
        return {'success': false, 'message': 'Chưa đăng nhập'};
      }

      final response = await http.post(
        Uri.parse('$baseUrl/auth/change-password'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
        body: jsonEncode({
          'currentPassword': currentPassword,
          'newPassword': newPassword,
        }),
      );

      if (response.statusCode == 200) {
        return {'success': true, 'message': 'Đổi mật khẩu thành công'};
      } else if (response.statusCode == 401) {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message': error['message'] ?? 'Mật khẩu hiện tại không đúng',
        };
      } else {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message': error['message'] ?? 'Đổi mật khẩu thất bại',
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Lỗi kết nối: ${e.toString()}'};
    }
  }

  // ============================================
  // OTP METHODS
  // ============================================

  // Request OTP
  // POST /api/auth/request-otp
  // Request: { "email": "student@example.com" }
  Future<Map<String, dynamic>> requestOTP({required String email}) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/request-otp'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return {
          'success': true,
          'message': data['message'] ?? 'Mã OTP đã được gửi đến email của bạn',
        };
      } else {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message': error['message'] ?? 'Không thể gửi OTP',
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Lỗi kết nối: ${e.toString()}'};
    }
  }

  // Verify OTP
  // POST /api/auth/verify-otp
  // Request: { "email": "student@example.com", "otp": "123456" }
  Future<Map<String, dynamic>> verifyOTP({
    required String email,
    required String otp,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/verify-otp'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'otp': otp}),
      );

      if (response.statusCode == 200) {
        return {'success': true, 'message': 'Xác thực OTP thành công'};
      } else {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message': error['message'] ?? 'Mã OTP không hợp lệ hoặc đã hết hạn',
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Lỗi kết nối: ${e.toString()}'};
    }
  }

  // Login with OTP
  // POST /api/auth/login-otp
  // Request: { "email": "student@example.com", "password": "password123", "otp": "123456" }
  Future<Map<String, dynamic>> loginWithOTP({
    required String email,
    required String password,
    required String otp,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/auth/login-otp'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': password, 'otp': otp}),
      );

      if (response.statusCode == 200) {
        final responseBody = jsonDecode(response.body);
        final data = responseBody['data'];

        // Save token and user data
        if (data != null && data['token'] != null) {
          await saveToken(data['token']);
        }

        if (data != null && data['user'] != null) {
          await saveUserData(data['user']);
        }

        return {
          'success': true,
          'message': 'Đăng nhập thành công',
          'data': data,
          'user': data['user'],
          'token': data['token'],
        };
      } else {
        final error = jsonDecode(response.body);
        return {
          'success': false,
          'message': error['message'] ?? 'Đăng nhập thất bại',
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Lỗi kết nối: ${e.toString()}'};
    }
  }

  // Đăng xuất
  Future<Map<String, dynamic>> logout() async {
    try {
      // Xóa token và user data local
      await clearAuthData();

      return {'success': true, 'message': 'Đăng xuất thành công'};
    } catch (e) {
      return {
        'success': false,
        'message': 'Lỗi khi đăng xuất: ${e.toString()}',
      };
    }
  }
}
