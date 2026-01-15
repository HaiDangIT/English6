import 'dart:convert';
import 'package:http/http.dart' as http;
import 'api_config.dart';
import 'auth_service.dart';

class UnitService {
  static String get baseUrl => ApiConfig.baseUrl;
  final AuthService _authService = AuthService();

  // Singleton pattern
  static final UnitService _instance = UnitService._internal();
  factory UnitService() => _instance;
  UnitService._internal();

  // Get all units
  Future<List<dynamic>> getAllUnits() async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/courses/units'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      throw Exception('Failed to load units');
    } catch (e) {
      // print('Error fetching units: $e');
      return [];
    }
  }

  // Get units by Book ID
  Future<List<dynamic>> getUnitsByBookId(int bookId) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/courses/books/$bookId/units'),
        headers: headers,
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true) {
          return data['data'];
        }
      }
      throw Exception('Failed to load units for book $bookId');
    } catch (e) {
      // print('Error fetching units for book $bookId: $e');
      return [];
    }
  }

  // Get unit details by ID
  Future<Map<String, dynamic>?> getUnitById(int unitId) async {
    try {
      final token = await _authService.getToken();
      final headers = token != null
          ? ApiConfig.headersWithToken(token)
          : ApiConfig.defaultHeaders;

      final response = await http.get(
        Uri.parse('$baseUrl/courses/units/$unitId'),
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
      // print('Error fetching unit details: $e');
      return null;
    }
  }
}
