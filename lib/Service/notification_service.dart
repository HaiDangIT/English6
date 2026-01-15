import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/timezone.dart' as tz;
import 'package:timezone/data/latest.dart' as tz_data;
import 'package:shared_preferences/shared_preferences.dart';

/// Service for managing local notifications
/// Includes daily study reminders at 9:00 AM
class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FlutterLocalNotificationsPlugin _notificationsPlugin =
      FlutterLocalNotificationsPlugin();

  static const String _reminderEnabledKey = 'daily_reminder_enabled';
  static const String _reminderHourKey = 'daily_reminder_hour';
  static const String _reminderMinuteKey = 'daily_reminder_minute';
  static const int _dailyReminderId = 1;

  /// Initialize the notification service
  Future<void> initialize() async {
    // Initialize timezone
    tz_data.initializeTimeZones();

    // Android settings
    const AndroidInitializationSettings androidSettings =
        AndroidInitializationSettings('@mipmap/ic_launcher');

    // iOS settings
    const DarwinInitializationSettings iosSettings =
        DarwinInitializationSettings(
          requestAlertPermission: true,
          requestBadgePermission: true,
          requestSoundPermission: true,
        );

    // Initialize settings
    const InitializationSettings initSettings = InitializationSettings(
      android: androidSettings,
      iOS: iosSettings,
    );

    await _notificationsPlugin.initialize(
      initSettings,
      onDidReceiveNotificationResponse: _onNotificationTapped,
    );

    // Request permissions
    await _requestPermissions();

    // Schedule default daily reminder if not set
    await _setupDefaultReminder();
  }

  Future<void> _requestPermissions() async {
    // Request Android permissions
    await _notificationsPlugin
        .resolvePlatformSpecificImplementation<
          AndroidFlutterLocalNotificationsPlugin
        >()
        ?.requestNotificationsPermission();

    // Request iOS permissions
    await _notificationsPlugin
        .resolvePlatformSpecificImplementation<
          IOSFlutterLocalNotificationsPlugin
        >()
        ?.requestPermissions(alert: true, badge: true, sound: true);
  }

  void _onNotificationTapped(NotificationResponse response) {
    // Handle notification tap - can navigate to specific screen
    // print('Notification tapped: ${response.payload}');
  }

  /// Setup default daily reminder at 9:00 AM if not configured
  Future<void> _setupDefaultReminder() async {
    final prefs = await SharedPreferences.getInstance();
    final isConfigured = prefs.containsKey(_reminderEnabledKey);

    if (!isConfigured) {
      // Enable by default at 9:00 AM
      await setDailyReminder(hour: 9, minute: 0, enabled: true);
    } else {
      // Re-schedule if enabled
      final enabled = prefs.getBool(_reminderEnabledKey) ?? false;
      if (enabled) {
        final hour = prefs.getInt(_reminderHourKey) ?? 9;
        final minute = prefs.getInt(_reminderMinuteKey) ?? 0;
        await scheduleDailyReminder(hour: hour, minute: minute);
      }
    }
  }

  /// Set daily reminder settings
  Future<void> setDailyReminder({
    required int hour,
    required int minute,
    required bool enabled,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_reminderEnabledKey, enabled);
    await prefs.setInt(_reminderHourKey, hour);
    await prefs.setInt(_reminderMinuteKey, minute);

    if (enabled) {
      await scheduleDailyReminder(hour: hour, minute: minute);
    } else {
      await cancelDailyReminder();
    }
  }

  /// Get current reminder settings
  Future<Map<String, dynamic>> getReminderSettings() async {
    final prefs = await SharedPreferences.getInstance();
    return {
      'enabled': prefs.getBool(_reminderEnabledKey) ?? false,
      'hour': prefs.getInt(_reminderHourKey) ?? 9,
      'minute': prefs.getInt(_reminderMinuteKey) ?? 0,
    };
  }

  /// Schedule daily reminder notification
  Future<void> scheduleDailyReminder({
    required int hour,
    required int minute,
  }) async {
    // Cancel existing reminder first
    await cancelDailyReminder();

    // Create notification details
    const AndroidNotificationDetails
    androidDetails = AndroidNotificationDetails(
      'daily_reminder_channel',
      'Daily Study Reminder',
      channelDescription: 'Nhắc nhở học tập hàng ngày',
      importance: Importance.high,
      priority: Priority.high,
      icon: '@mipmap/ic_launcher',
      styleInformation: BigTextStyleInformation(
        'Đã đến giờ học tiếng Anh rồi! 📚\nHãy dành ít phút để ôn tập và cải thiện kỹ năng của bạn nhé!',
        htmlFormatBigText: false,
        contentTitle: '🔔 Nhắc nhở học tập',
        htmlFormatContentTitle: false,
      ),
    );

    const DarwinNotificationDetails iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    const NotificationDetails notificationDetails = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    // Calculate next occurrence
    final now = tz.TZDateTime.now(tz.local);
    var scheduledDate = tz.TZDateTime(
      tz.local,
      now.year,
      now.month,
      now.day,
      hour,
      minute,
    );

    // If time has passed today, schedule for tomorrow
    if (scheduledDate.isBefore(now)) {
      scheduledDate = scheduledDate.add(const Duration(days: 1));
    }

    // Schedule the notification
    await _notificationsPlugin.zonedSchedule(
      _dailyReminderId,
      '🔔 Nhắc nhở học tập',
      'Đã đến giờ học tiếng Anh rồi! 📚 Hãy dành ít phút để ôn tập nhé!',
      scheduledDate,
      notificationDetails,
      androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
      matchDateTimeComponents: DateTimeComponents.time, // Repeat daily
      uiLocalNotificationDateInterpretation:
          UILocalNotificationDateInterpretation.absoluteTime,
    );
  }

  /// Cancel daily reminder
  Future<void> cancelDailyReminder() async {
    await _notificationsPlugin.cancel(_dailyReminderId);
  }

  /// Show immediate notification (for testing)
  Future<void> showTestNotification() async {
    const AndroidNotificationDetails androidDetails =
        AndroidNotificationDetails(
          'test_channel',
          'Test Notifications',
          channelDescription: 'Thông báo kiểm tra',
          importance: Importance.high,
          priority: Priority.high,
          icon: '@mipmap/ic_launcher',
        );

    const DarwinNotificationDetails iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    const NotificationDetails notificationDetails = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _notificationsPlugin.show(
      0,
      '🎉 Thông báo hoạt động!',
      'Tính năng nhắc nhở học tập đã được kích hoạt thành công.',
      notificationDetails,
    );
  }

  /// Check if notifications are enabled
  Future<bool> areNotificationsEnabled() async {
    final android = await _notificationsPlugin
        .resolvePlatformSpecificImplementation<
          AndroidFlutterLocalNotificationsPlugin
        >()
        ?.areNotificationsEnabled();
    return android ?? true;
  }

  /// Show immediate notification with custom title and body
  Future<void> showNotification({
    required String title,
    required String body,
    int? id,
  }) async {
    const AndroidNotificationDetails androidDetails =
        AndroidNotificationDetails(
          'attention_channel',
          'Screen Attention',
          channelDescription: 'Nhắc nhở tập trung học tập',
          importance: Importance.high,
          priority: Priority.high,
          icon: '@mipmap/ic_launcher',
        );

    const DarwinNotificationDetails iosDetails = DarwinNotificationDetails(
      presentAlert: true,
      presentBadge: true,
      presentSound: true,
    );

    const NotificationDetails notificationDetails = NotificationDetails(
      android: androidDetails,
      iOS: iosDetails,
    );

    await _notificationsPlugin.show(
      id ?? DateTime.now().millisecondsSinceEpoch % 100000,
      title,
      body,
      notificationDetails,
    );
  }
}
