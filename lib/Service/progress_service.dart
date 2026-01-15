import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_config.dart';
import 'auth_service.dart';

class ProgressService {
  static String get baseUrl => ApiConfig.baseUrl;
  final AuthService _authService = AuthService();

  // Singleton pattern
  static final ProgressService _instance = ProgressService._internal();
  factory ProgressService() => _instance;
  ProgressService._internal();

  /// Get overall progress overview
  Future<Map<String, dynamic>?> getProgressOverview() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.get(
        Uri.parse('$baseUrl/progress/overview'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  /// Get all lesson progress
  Future<List<dynamic>> getAllLessonProgress() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return [];

      final response = await http.get(
        Uri.parse('$baseUrl/progress/lessons'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'] ?? [];
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  /// Get specific lesson progress
  Future<Map<String, dynamic>?> getLessonProgress(int lessonId) async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.get(
        Uri.parse('$baseUrl/progress/lessons/$lessonId'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  /// Get all question progress
  Future<List<dynamic>> getAllQuestionProgress() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return [];

      final response = await http.get(
        Uri.parse('$baseUrl/progress/questions'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'] ?? [];
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  /// Get progress by unit ID
  Future<Map<String, dynamic>> getUnitProgress(int unitId) async {
    try {
      final token = await _authService.getToken();
      if (token == null) {
        return {'completedLessons': 0, 'totalLessons': 0, 'percentage': 0};
      }

      final response = await http.get(
        Uri.parse('$baseUrl/progress/units/$unitId'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'] ??
              {'completedLessons': 0, 'totalLessons': 0, 'percentage': 0};
        }
      }
      return {'completedLessons': 0, 'totalLessons': 0, 'percentage': 0};
    } catch (e) {
      return {'completedLessons': 0, 'totalLessons': 0, 'percentage': 0};
    }
  }

  /// Update lesson progress
  Future<bool> updateLessonProgress(
    int lessonId, {
    bool completed = false,
    int? score,
  }) async {
    try {
      final token = await _authService.getToken();
      if (token == null) return false;

      final body = <String, dynamic>{'completed': completed};
      if (score != null) {
        body['score'] = score;
      }

      final response = await http.put(
        Uri.parse('$baseUrl/lessons/$lessonId/progress'),
        headers: ApiConfig.headersWithToken(token),
        body: jsonEncode(body),
      );

      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }

  /// Get learning history
  Future<List<dynamic>> getLearningHistory() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return [];

      final response = await http.get(
        Uri.parse('$baseUrl/progress/history'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'] ?? [];
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  /// Get achievements
  Future<List<dynamic>> getAchievements() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return [];

      final response = await http.get(
        Uri.parse('$baseUrl/progress/achievements'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'] ?? [];
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  /// Get learning statistics
  Future<Map<String, dynamic>> getStatistics() async {
    try {
      final token = await _authService.getToken();
      if (token == null) {
        return _getDefaultStats();
      }

      final response = await http.get(
        Uri.parse('$baseUrl/progress/statistics'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'] ?? _getDefaultStats();
        }
      }
      return _getDefaultStats();
    } catch (e) {
      return _getDefaultStats();
    }
  }

  Map<String, dynamic> _getDefaultStats() {
    return {
      'totalUnits': 0,
      'completedUnits': 0,
      'totalLessons': 0,
      'completedLessons': 0,
      'totalVocabulary': 0,
      'learnedVocabulary': 0,
      'listeningCompleted': 0,
      'speakingCompleted': 0,
      'writingCompleted': 0,
      'reviewCompleted': 0,
    };
  }
}
