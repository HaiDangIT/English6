import 'dart:async';
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'notification_service.dart';

/// Service to track screen attention and send reminders when user leaves the app
class ScreenAttentionService with WidgetsBindingObserver {
  // Singleton pattern
  static final ScreenAttentionService _instance =
      ScreenAttentionService._internal();
  factory ScreenAttentionService() => _instance;
  ScreenAttentionService._internal();

  // Settings keys
  static const String _enabledKey = 'screen_attention_enabled';
  static const String _thresholdKey = 'screen_attention_threshold';

  // State
  bool _isEnabled = true;
  int _thresholdSeconds = 30;
  DateTime? _backgroundTime;
  Timer? _checkTimer;
  bool _isInitialized = false;

  // Notification messages in Vietnamese
  final List<String> _reminderMessages = [
    "Đừng quên tiếp tục học nhé! 📚",
    "Bài học đang chờ bạn đấy! ✨",
    "Hãy quay lại và hoàn thành bài học! 💪",
    "Tiếp tục học để đạt mục tiêu nhé! 🎯",
  ];

  /// Initialize the service
  Future<void> initialize() async {
    if (_isInitialized) return;

    await _loadSettings();
    WidgetsBinding.instance.addObserver(this);
    _isInitialized = true;
  }

  /// Dispose the service
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _checkTimer?.cancel();
    _isInitialized = false;
  }

  /// Load settings from SharedPreferences
  Future<void> _loadSettings() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      _isEnabled = prefs.getBool(_enabledKey) ?? true;
      _thresholdSeconds = prefs.getInt(_thresholdKey) ?? 30;
    } catch (e) {
      // Use defaults if loading fails
    }
  }

  /// Save settings to SharedPreferences
  Future<void> _saveSettings() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(_enabledKey, _isEnabled);
      await prefs.setInt(_thresholdKey, _thresholdSeconds);
    } catch (e) {
      // Ignore save errors
    }
  }

  /// Get whether the feature is enabled
  bool get isEnabled => _isEnabled;

  /// Get the threshold in seconds
  int get thresholdSeconds => _thresholdSeconds;

  /// Set whether the feature is enabled
  Future<void> setEnabled(bool value) async {
    _isEnabled = value;
    await _saveSettings();
    if (!value) {
      _checkTimer?.cancel();
      _backgroundTime = null;
    }
  }

  /// Set the threshold in seconds (10-120)
  Future<void> setThreshold(int seconds) async {
    _thresholdSeconds = seconds.clamp(10, 120);
    await _saveSettings();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (!_isEnabled) return;

    switch (state) {
      case AppLifecycleState.paused:
      case AppLifecycleState.inactive:
        _onAppBackground();
        break;
      case AppLifecycleState.resumed:
        _onAppForeground();
        break;
      case AppLifecycleState.detached:
      case AppLifecycleState.hidden:
        // App is being closed, cancel timer
        _checkTimer?.cancel();
        break;
    }
  }

  void _onAppBackground() {
    _backgroundTime = DateTime.now();
    _startCheckTimer();
  }

  void _onAppForeground() {
    _checkTimer?.cancel();
    _backgroundTime = null;
  }

  void _startCheckTimer() {
    _checkTimer?.cancel();
    _checkTimer = Timer.periodic(const Duration(seconds: 5), (timer) {
      _checkAndNotify();
    });
  }

  void _checkAndNotify() {
    if (_backgroundTime == null || !_isEnabled) return;

    final elapsed = DateTime.now().difference(_backgroundTime!).inSeconds;
    if (elapsed >= _thresholdSeconds) {
      _sendReminder();
      _backgroundTime = DateTime.now(); // Reset to avoid spam
    }
  }

  Future<void> _sendReminder() async {
    final randomIndex = DateTime.now().millisecond % _reminderMessages.length;
    final message = _reminderMessages[randomIndex];

    await NotificationService().showNotification(
      title: 'EnglishMaster',
      body: message,
    );
  }
}
