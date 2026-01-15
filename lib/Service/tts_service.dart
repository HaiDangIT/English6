import 'package:flutter_tts/flutter_tts.dart';

/// Service for Text-to-Speech functionality
class TtsService {
  // Singleton pattern
  static final TtsService _instance = TtsService._internal();
  factory TtsService() => _instance;
  TtsService._internal();

  FlutterTts? _flutterTts;
  bool _isInitialized = false;
  bool _isSpeaking = false;

  // Settings
  double _volume = 1.0;
  double _pitch = 1.0;
  double _rate = 0.5;
  String _language = 'en-US';

  /// Initialize TTS engine
  Future<void> initialize() async {
    if (_isInitialized) return;

    try {
      _flutterTts = FlutterTts();

      await _flutterTts!.setLanguage(_language);
      await _flutterTts!.setVolume(_volume);
      await _flutterTts!.setPitch(_pitch);
      await _flutterTts!.setSpeechRate(_rate);

      // Set handlers
      _flutterTts!.setStartHandler(() {
        _isSpeaking = true;
      });

      _flutterTts!.setCompletionHandler(() {
        _isSpeaking = false;
      });

      _flutterTts!.setErrorHandler((msg) {
        _isSpeaking = false;
      });

      _flutterTts!.setCancelHandler(() {
        _isSpeaking = false;
      });

      _isInitialized = true;
    } catch (e) {
      _isInitialized = false;
    }
  }

  /// Speak the given text
  Future<void> speak(String text) async {
    if (!_isInitialized) await initialize();
    if (_flutterTts == null || text.isEmpty) return;

    try {
      // Stop any current speech first
      if (_isSpeaking) {
        await stop();
      }
      await _flutterTts!.speak(text);
    } catch (e) {
      // Handle error silently
    }
  }

  /// Stop speaking
  Future<void> stop() async {
    if (_flutterTts == null) return;
    try {
      await _flutterTts!.stop();
      _isSpeaking = false;
    } catch (e) {
      // Handle error silently
    }
  }

  /// Check if currently speaking
  bool get isSpeaking => _isSpeaking;

  /// Set language (e.g., 'en-US', 'en-GB', 'vi-VN')
  Future<void> setLanguage(String language) async {
    _language = language;
    if (_flutterTts != null) {
      await _flutterTts!.setLanguage(language);
    }
  }

  /// Set volume (0.0 to 1.0)
  Future<void> setVolume(double volume) async {
    _volume = volume.clamp(0.0, 1.0);
    if (_flutterTts != null) {
      await _flutterTts!.setVolume(_volume);
    }
  }

  /// Set pitch (0.5 to 2.0)
  Future<void> setPitch(double pitch) async {
    _pitch = pitch.clamp(0.5, 2.0);
    if (_flutterTts != null) {
      await _flutterTts!.setPitch(_pitch);
    }
  }

  /// Set speech rate (0.0 to 1.0)
  Future<void> setRate(double rate) async {
    _rate = rate.clamp(0.0, 1.0);
    if (_flutterTts != null) {
      await _flutterTts!.setSpeechRate(_rate);
    }
  }

  /// Get available languages
  Future<List<dynamic>> getLanguages() async {
    if (!_isInitialized) await initialize();
    if (_flutterTts == null) return [];

    try {
      final languages = await _flutterTts!.getLanguages;
      return languages ?? [];
    } catch (e) {
      return [];
    }
  }

  /// Get available voices
  Future<List<dynamic>> getVoices() async {
    if (!_isInitialized) await initialize();
    if (_flutterTts == null) return [];

    try {
      final voices = await _flutterTts!.getVoices;
      return voices ?? [];
    } catch (e) {
      return [];
    }
  }

  /// Dispose TTS engine
  void dispose() {
    _flutterTts?.stop();
    _flutterTts = null;
    _isInitialized = false;
    _isSpeaking = false;
  }
}
