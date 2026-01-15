import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_config.dart';
import 'auth_service.dart';

class LessonService {
  static String get baseUrl => ApiConfig.baseUrl;
  final AuthService _authService = AuthService();

  // Singleton pattern
  static final LessonService _instance = LessonService._internal();
  factory LessonService() => _instance;
  LessonService._internal();

  // Get lessons by Unit ID
  Future<List<dynamic>> getLessonsByUnit(int unitId) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/lessons/unit/$unitId'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      throw Exception('Failed to load lessons');
    } catch (e) {
      // print('Error fetching lessons: $e');
      return [];
    }
  }

  // Get lesson details by ID
  Future<Map<String, dynamic>?> getLessonById(int lessonId) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/lessons/$lessonId'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return null;
    } catch (e) {
      // print('Error fetching lesson details: $e');
      return null;
    }
  }

  // Update lesson progress
  Future<Map<String, dynamic>?> updateLessonProgress(
    int lessonId,
    double percent,
  ) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.post(
        Uri.parse('$baseUrl/progress/lessons/$lessonId'),
        headers: headers,
        body: jsonEncode({'completedPercent': percent}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return null;
    } catch (e) {
      // print('Error updating lesson progress: $e');
      return null;
    }
  }

  // Update question progress
  Future<Map<String, dynamic>?> updateQuestionProgress(
    int questionId,
    bool isCorrect, {
    String? userAnswerJson,
  }) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final body = {
        'isCorrect': isCorrect,
        if (userAnswerJson != null) 'userAnswerJson': userAnswerJson,
      };

      final response = await http.post(
        Uri.parse('$baseUrl/progress/questions/$questionId'),
        headers: headers,
        body: jsonEncode(body),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return null;
    } catch (e) {
      // print('Error updating question progress: $e');
      return null;
    }
  }

  // Get unit progress
  Future<Map<String, dynamic>> getUnitProgress(int unitId) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/progress/unit/$unitId'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return {};
    } catch (e) {
      // print('Error fetching unit progress: $e');
      return {};
    }
  }

  // Get all lesson progress
  Future<List<dynamic>> getAllLessonProgress() async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/progress/lessons'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return [];
    } catch (e) {
      // print('Error fetching lesson progress: $e');
      return [];
    }
  }

  // Get all question progress
  Future<List<dynamic>> getAllQuestionProgress() async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/progress/questions'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return [];
    } catch (e) {
      // print('Error fetching question progress: $e');
      return [];
    }
  }

  // Get overall progress
  Future<Map<String, dynamic>> getOverallProgress() async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/progress/overview'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return {};
    } catch (e) {
      // print('Error fetching overall progress: $e');
      return {};
    }
  }
}
