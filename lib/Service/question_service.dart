import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_config.dart';
import 'auth_service.dart';

class QuestionService {
  final String baseUrl = ApiConfig.baseUrl;
  final AuthService _authService = AuthService();

  // Submit answer to a question
  Future<Map<String, dynamic>> submitAnswer({
    required int questionId,
    required dynamic userAnswer,
  }) async {
    try {
      final token = await _authService.getToken();

      if (token == null) {
        return {'success': false, 'message': 'Please login to submit answers'};
      }

      final headers = ApiConfig.headersWithToken(token);

      final response = await http.post(
        Uri.parse('$baseUrl/questions/submit'),
        headers: headers,
        body: jsonEncode({'questionId': questionId, 'userAnswer': userAnswer}),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data;
      } else if (response.statusCode == 401) {
        return {
          'success': false,
          'message': 'Session expired. Please login again.',
        };
      } else {
        return {
          'success': false,
          'message': 'Failed to submit answer: ${response.statusCode}',
        };
      }
    } catch (e) {
      return {'success': false, 'message': 'Error submitting answer: $e'};
    }
  }

  // Get user's answer for a specific question
  Future<Map<String, dynamic>?> getUserAnswer(int questionId) async {
    try {
      final token = await _authService.getToken();

      if (token == null) {
        return null;
      }

      final headers = ApiConfig.headersWithToken(token);

      final response = await http.get(
        Uri.parse('$baseUrl/questions/$questionId/result'),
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
      // print('Error getting user answer: $e');
      return null;
    }
  }

  // Get all questions for a lesson
  Future<List<dynamic>> getQuestionsByLesson(int lessonId) async {
    try {
      final token = await _authService.getToken();

      if (token == null) {
        return [];
      }

      final headers = ApiConfig.headersWithToken(token);

      final response = await http.get(
        Uri.parse('$baseUrl/questions/lesson/$lessonId'),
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
      // print('Error getting questions: $e');
      return [];
    }
  }
}
