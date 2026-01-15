import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_config.dart';
import 'auth_service.dart';

class GamificationService {
  static String get baseUrl => ApiConfig.baseUrl;
  final AuthService _authService = AuthService();

  // Singleton pattern
  static final GamificationService _instance = GamificationService._internal();
  factory GamificationService() => _instance;
  GamificationService._internal();

  // ============================================
  // USER STATS & XP
  // ============================================

  /// Get user's gamification stats (XP, level, streak, rank)
  Future<Map<String, dynamic>?> getUserStats() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.get(
        Uri.parse('$baseUrl/gamification/stats'),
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

  /// Add XP for completing a lesson
  Future<Map<String, dynamic>?> addXpForLesson({bool completed = true}) async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.post(
        Uri.parse('$baseUrl/gamification/xp/lesson'),
        headers: ApiConfig.headersWithToken(token),
        body: jsonEncode({'lessonCompleted': completed}),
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

  /// Add XP for answering a question
  Future<Map<String, dynamic>?> addXpForQuestion(bool isCorrect) async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.post(
        Uri.parse('$baseUrl/gamification/xp/question'),
        headers: ApiConfig.headersWithToken(token),
        body: jsonEncode({'isCorrect': isCorrect}),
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

  // ============================================
  // STREAK
  // ============================================

  /// Get current streak
  Future<Map<String, dynamic>?> getStreak() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.get(
        Uri.parse('$baseUrl/gamification/streak'),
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

  /// Update streak (call when user starts studying)
  Future<Map<String, dynamic>?> updateStreak() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.post(
        Uri.parse('$baseUrl/gamification/streak'),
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

  // ============================================
  // WEEKLY ACTIVITY
  // ============================================

  /// Get weekly activity data
  Future<List<Map<String, dynamic>>> getWeeklyActivity() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return [];

      final response = await http.get(
        Uri.parse('$baseUrl/gamification/weekly'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return List<Map<String, dynamic>>.from(data['data'] ?? []);
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  // ============================================
  // ACHIEVEMENTS
  // ============================================

  /// Get all available achievements
  Future<List<Map<String, dynamic>>> getAllAchievements() async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/gamification/achievements'),
        headers: ApiConfig.defaultHeaders,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return List<Map<String, dynamic>>.from(data['data'] ?? []);
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  /// Get current user's achievements
  Future<List<Map<String, dynamic>>> getUserAchievements() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return [];

      final response = await http.get(
        Uri.parse('$baseUrl/gamification/achievements/me'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return List<Map<String, dynamic>>.from(data['data'] ?? []);
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  /// Check and award new achievements
  Future<Map<String, dynamic>?> checkAchievements() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.post(
        Uri.parse('$baseUrl/gamification/achievements/check'),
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

  // ============================================
  // LEADERBOARD
  // ============================================

  /// Get leaderboard
  Future<List<Map<String, dynamic>>> getLeaderboard({
    String type = 'weekly',
  }) async {
    try {
      final response = await http.get(
        Uri.parse('$baseUrl/gamification/leaderboard?type=$type'),
        headers: ApiConfig.defaultHeaders,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return List<Map<String, dynamic>>.from(data['data'] ?? []);
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  /// Get current user's rank
  Future<int?> getUserRank() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return null;

      final response = await http.get(
        Uri.parse('$baseUrl/gamification/rank'),
        headers: ApiConfig.headersWithToken(token),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data']['rank'];
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }
}
