import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import 'api_config.dart';
import 'auth_service.dart';

class DictionaryService {
  static String get baseUrl => ApiConfig.baseUrl;
  final AuthService _authService = AuthService();
  static const String _savedWordsKey = 'saved_vocabulary_words';

  // Singleton pattern
  static final DictionaryService _instance = DictionaryService._internal();
  factory DictionaryService() => _instance;
  DictionaryService._internal();

  /// Search vocabulary from API
  Future<List<dynamic>> searchVocabulary(String query) async {
    if (query.isEmpty) return [];

    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/vocabulary/search?q=${Uri.encodeComponent(query)}'),
        headers: headers,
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

  /// Get all vocabulary for a unit
  Future<List<dynamic>> getVocabularyByUnit(int unitId) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/vocabulary/unit/$unitId'),
        headers: headers,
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

  /// Get all vocabulary (paginated)
  Future<Map<String, dynamic>> getAllVocabulary({
    int page = 1,
    int limit = 20,
  }) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/vocabulary?page=$page&limit=$limit'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return {
            'vocabulary': data['data'] ?? [],
            'total': data['total'] ?? 0,
            'page': data['page'] ?? 1,
            'pages': data['pages'] ?? 1,
          };
        }
      }
      return {'vocabulary': [], 'total': 0, 'page': 1, 'pages': 1};
    } catch (e) {
      return {'vocabulary': [], 'total': 0, 'page': 1, 'pages': 1};
    }
  }

  /// Get saved/bookmarked vocabulary
  Future<List<dynamic>> getSavedVocabulary() async {
    try {
      final token = await _authService.getToken();
      if (token == null) return [];

      final response = await http.get(
        Uri.parse('$baseUrl/vocabulary/saved'),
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

  /// Save/bookmark a vocabulary word
  Future<bool> saveVocabulary(int vocabularyId) async {
    try {
      final token = await _authService.getToken();
      if (token == null) return false;

      final response = await http.post(
        Uri.parse('$baseUrl/vocabulary/$vocabularyId/save'),
        headers: ApiConfig.headersWithToken(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }

  /// Save vocabulary by word (for external dictionary results)
  /// Saves to API first, falls back to local storage if API fails
  Future<bool> saveVocabularyByWord(
    String word,
    String phonetic,
    String meaning,
  ) async {
    // Always save to local storage first for reliability
    await _saveToLocalStorage(word, phonetic, meaning);

    try {
      final token = await _authService.getToken();
      if (token == null) return true; // Already saved locally

      final response = await http.post(
        Uri.parse('$baseUrl/vocabulary/save-word'),
        headers: ApiConfig.headersWithToken(token),
        body: jsonEncode({
          'word': word,
          'phonetic': phonetic,
          'meaning': meaning,
        }),
      );

      return response.statusCode == 200 || response.statusCode == 201;
    } catch (e) {
      // API failed but we already saved locally
      return true;
    }
  }

  /// Save word to local storage
  Future<void> _saveToLocalStorage(
    String word,
    String phonetic,
    String meaning,
  ) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedWordsJson = prefs.getString(_savedWordsKey) ?? '[]';
      final savedWords = List<Map<String, dynamic>>.from(
        jsonDecode(savedWordsJson),
      );

      // Check if word already exists
      final existingIndex = savedWords.indexWhere((w) => w['word'] == word);
      if (existingIndex >= 0) {
        // Update existing
        savedWords[existingIndex] = {
          'word': word,
          'phonetic': phonetic,
          'meaning': meaning,
          'savedAt': DateTime.now().toIso8601String(),
        };
      } else {
        // Add new
        savedWords.add({
          'word': word,
          'phonetic': phonetic,
          'meaning': meaning,
          'savedAt': DateTime.now().toIso8601String(),
        });
      }

      await prefs.setString(_savedWordsKey, jsonEncode(savedWords));
    } catch (e) {
      // Ignore local storage errors
    }
  }

  /// Get locally saved words
  Future<List<Map<String, dynamic>>> getLocallySavedWords() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedWordsJson = prefs.getString(_savedWordsKey) ?? '[]';
      return List<Map<String, dynamic>>.from(jsonDecode(savedWordsJson));
    } catch (e) {
      return [];
    }
  }

  /// Remove word from local storage
  Future<bool> removeFromLocalStorage(String word) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedWordsJson = prefs.getString(_savedWordsKey) ?? '[]';
      final savedWords = List<Map<String, dynamic>>.from(
        jsonDecode(savedWordsJson),
      );

      savedWords.removeWhere((w) => w['word'] == word);
      await prefs.setString(_savedWordsKey, jsonEncode(savedWords));
      return true;
    } catch (e) {
      return false;
    }
  }

  /// Remove saved vocabulary
  Future<bool> unsaveVocabulary(int vocabularyId) async {
    try {
      final token = await _authService.getToken();
      if (token == null) return false;

      final response = await http.delete(
        Uri.parse('$baseUrl/vocabulary/$vocabularyId/save'),
        headers: ApiConfig.headersWithToken(token),
      );

      return response.statusCode == 200;
    } catch (e) {
      return false;
    }
  }

  /// Get vocabulary details
  Future<Map<String, dynamic>?> getVocabularyDetails(int vocabularyId) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/vocabulary/$vocabularyId'),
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
      return null;
    }
  }

  /// Lookup word from free dictionary API (fallback)
  Future<Map<String, dynamic>?> lookupWord(String word) async {
    if (word.isEmpty) return null;

    try {
      // Using Free Dictionary API as fallback
      final response = await http.get(
        Uri.parse(
          'https://api.dictionaryapi.dev/api/v2/entries/en/${Uri.encodeComponent(word)}',
        ),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data is List && data.isNotEmpty) {
          final entry = data[0];
          return {
            'word': entry['word'],
            'phonetic': entry['phonetic'] ?? '',
            'meanings': entry['meanings'] ?? [],
            'phonetics': entry['phonetics'] ?? [],
          };
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }
}
