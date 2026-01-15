import 'package:speech_to_text/speech_to_text.dart' as stt;
import 'package:speech_to_text/speech_recognition_result.dart';

/// Service for Speech-to-Text functionality
class SttService {
  // Singleton pattern
  static final SttService _instance = SttService._internal();
  factory SttService() => _instance;
  SttService._internal();

  stt.SpeechToText? _speechToText;
  bool _isInitialized = false;
  bool _isListening = false;
  String _lastResult = '';

  // Callbacks
  Function(String)? onResult;
  Function(String)? onError;
  Function()? onListeningStarted;
  Function()? onListeningStopped;

  /// Initialize STT engine
  Future<bool> initialize() async {
    if (_isInitialized) return true;

    try {
      _speechToText = stt.SpeechToText();
      _isInitialized = await _speechToText!.initialize(
        onError: (error) {
          _isListening = false;
          onError?.call(error.errorMsg);
        },
        onStatus: (status) {
          if (status == 'done' || status == 'notListening') {
            _isListening = false;
            onListeningStopped?.call();
          }
        },
      );
      return _isInitialized;
    } catch (e) {
      _isInitialized = false;
      return false;
    }
  }

  /// Start listening
  Future<bool> startListening({
    String localeId = 'en_US',
    Function(String)? onResultCallback,
  }) async {
    if (!_isInitialized) {
      final success = await initialize();
      if (!success) return false;
    }

    if (_speechToText == null) return false;
    if (_isListening) return true;

    if (onResultCallback != null) {
      onResult = onResultCallback;
    }

    try {
      _isListening = true;
      onListeningStarted?.call();

      await _speechToText!.listen(
        onResult: (SpeechRecognitionResult result) {
          _lastResult = result.recognizedWords;
          onResult?.call(_lastResult);
        },
        localeId: localeId,
        listenOptions: stt.SpeechListenOptions(
          listenMode: stt.ListenMode.confirmation,
          cancelOnError: true,
          partialResults: true,
        ),
      );
      return true;
    } catch (e) {
      _isListening = false;
      return false;
    }
  }

  /// Stop listening
  Future<void> stopListening() async {
    if (_speechToText == null) return;

    try {
      await _speechToText!.stop();
      _isListening = false;
      onListeningStopped?.call();
    } catch (e) {
      _isListening = false;
    }
  }

  /// Cancel listening
  Future<void> cancelListening() async {
    if (_speechToText == null) return;

    try {
      await _speechToText!.cancel();
      _isListening = false;
      _lastResult = '';
      onListeningStopped?.call();
    } catch (e) {
      _isListening = false;
    }
  }

  /// Check if currently listening
  bool get isListening => _isListening;

  /// Check if available
  bool get isAvailable => _isInitialized;

  /// Get last recognized result
  String get lastResult => _lastResult;

  /// Get available locales
  Future<List<stt.LocaleName>> getLocales() async {
    if (!_isInitialized) await initialize();
    if (_speechToText == null) return [];

    try {
      return await _speechToText!.locales();
    } catch (e) {
      return [];
    }
  }

  /// Check if speech recognition is available on device
  Future<bool> hasPermission() async {
    if (!_isInitialized) await initialize();
    if (_speechToText == null) return false;

    try {
      return _speechToText!.hasPermission;
    } catch (e) {
      return false;
    }
  }

  /// Dispose STT engine
  void dispose() {
    _speechToText?.stop();
    _speechToText?.cancel();
    _speechToText = null;
    _isInitialized = false;
    _isListening = false;
    onResult = null;
    onError = null;
    onListeningStarted = null;
    onListeningStopped = null;
  }
}
