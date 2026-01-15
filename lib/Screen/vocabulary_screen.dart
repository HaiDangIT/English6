import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:http/http.dart' as http;
import '../Service/auth_service.dart';
import '../Service/tts_service.dart';
import '../Service/unit_service.dart';
import '../Service/api_config.dart';
import '../Service/dictionary_service.dart';

class VocabularyScreen extends StatefulWidget {
  const VocabularyScreen({super.key});

  @override
  State<VocabularyScreen> createState() => _VocabularyScreenState();
}

class _VocabularyScreenState extends State<VocabularyScreen> {
  final TextEditingController _searchController = TextEditingController();
  final AuthService _authService = AuthService();
  final TtsService _ttsService = TtsService();
  final UnitService _unitService = UnitService();
  final DictionaryService _dictionaryService = DictionaryService();

  // ignore: unused_field
  bool _isSearching = false;
  bool _isLoading = true;
  bool _showFavorites = false;
  String? _errorMessage;
  List<Map<String, dynamic>> _vocabularies = [];
  List<Map<String, dynamic>> _filteredVocabularies = [];
  List<dynamic> _favoriteVocabularies = [];
  String _selectedFilter = 'Tất cả';
  int _selectedUnitId = 0; // 0 = All units
  List<dynamic> _units = [];

  @override
  void initState() {
    super.initState();
    _ttsService.initialize();
    _fetchUnits();
    _fetchVocabularies();
    _loadFavorites();
  }

  Future<void> _loadFavorites() async {
    final favorites = await _dictionaryService.getSavedVocabulary();
    setState(() {
      _favoriteVocabularies = favorites;
    });
  }

  Future<void> _toggleFavorite(Map<String, dynamic> vocab) async {
    final id = vocab['vocabularyId'] ?? vocab['id'];
    if (id == null) return;

    final isFavorite = _favoriteVocabularies.any(
      (f) => (f['vocabularyId'] ?? f['id']) == id,
    );

    bool success;
    if (isFavorite) {
      success = await _dictionaryService.unsaveVocabulary(id);
    } else {
      success = await _dictionaryService.saveVocabulary(id);
    }

    if (success) {
      await _loadFavorites();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              isFavorite ? 'Đã xóa khỏi yêu thích' : 'Đã thêm vào yêu thích',
            ),
            duration: Duration(seconds: 1),
          ),
        );
      }
    }
  }

  Future<void> _fetchUnits() async {
    try {
      final units = await _unitService.getUnitsByBookId(1);
      setState(() {
        _units = units;
      });
    } catch (e) {
      // Handle error silently
    }
  }

  Future<void> _fetchVocabularies() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final token = await _authService.getToken();
      // print('VocabularyScreen - Token: ${token != null ? "Found" : "NULL"}');

      if (token == null || token.isEmpty) {
        setState(() {
          _errorMessage = 'Vui lòng đăng nhập để xem từ vựng';
          _isLoading = false;
        });
        return;
      }

      // print('Fetching vocabularies from API...');
      final response = await http.get(
        Uri.parse('${ApiConfig.baseUrl}/vocabularies'),
        headers: {
          'Authorization': 'Bearer $token',
          'Content-Type': 'application/json',
        },
      );

      // print('Response status: ${response.statusCode}');

      if (response.statusCode == 200) {
        final Map<String, dynamic> responseData = jsonDecode(response.body);
        final List<dynamic> data = responseData['data'] ?? [];
        // print('Loaded ${data.length} vocabularies');
        setState(() {
          _vocabularies = data.cast<Map<String, dynamic>>();
          _filteredVocabularies = _vocabularies;
          _isLoading = false;
        });
      } else if (response.statusCode == 401) {
        setState(() {
          _errorMessage = 'Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.';
          _isLoading = false;
        });
      } else {
        setState(() {
          _errorMessage = 'Failed to load vocabularies';
          _isLoading = false;
        });
      }
    } catch (e) {
      setState(() {
        _errorMessage = 'Error: $e';
        _isLoading = false;
      });
    }
  }

  void _filterVocabularies(String filter) {
    setState(() {
      _selectedFilter = filter;
      _applyFilters();
    });
  }

  void _filterByUnit(int unitId) {
    setState(() {
      _selectedUnitId = unitId;
      _applyFilters();
    });
  }

  void _applyFilters() {
    List<Map<String, dynamic>> result = _vocabularies;

    // Filter by unit
    if (_selectedUnitId > 0) {
      result = result
          .where(
            (vocab) =>
                vocab['unitId'] == _selectedUnitId ||
                vocab['unit_id'] == _selectedUnitId,
          )
          .toList();
    }

    // Filter by part of speech
    if (_selectedFilter != 'Tất cả') {
      final filterMap = {
        'Danh từ': 'noun',
        'Động từ': 'verb',
        'Tính từ': 'adjective',
        'Trạng từ': 'adverb',
      };
      final filterValue = filterMap[_selectedFilter];
      result = result
          .where((vocab) => vocab['part_of_speech'] == filterValue)
          .toList();
    }

    _filteredVocabularies = result;
  }

  Future<void> _speakWord(String word) async {
    await _ttsService.speak(word);
  }

  void _searchVocabularies(String query) {
    setState(() {
      if (query.isEmpty) {
        _applyFilters();
      } else {
        _filteredVocabularies = _vocabularies
            .where(
              (vocab) =>
                  vocab['word']?.toString().toLowerCase().contains(
                    query.toLowerCase(),
                  ) ??
                  false,
            )
            .toList();
      }
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey[50],
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: Color(0xFF4A6FE8)),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Từ vựng',
          style: GoogleFonts.poppins(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            color: Color(0xFF4A6FE8),
          ),
        ),
        centerTitle: true,
        actions: [
          IconButton(
            icon: Icon(Icons.refresh, color: Color(0xFF4A6FE8)),
            onPressed: _fetchVocabularies,
          ),
        ],
      ),
      body: Column(
        children: [
          // Search Bar Section
          _buildSearchSection(),

          // Content Section
          Expanded(
            child: _isLoading
                ? Center(child: CircularProgressIndicator())
                : _errorMessage != null
                ? Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.error_outline,
                          size: 64,
                          color: Colors.red[300],
                        ),
                        SizedBox(height: 16),
                        Text(
                          _errorMessage!,
                          style: GoogleFonts.poppins(color: Colors.red),
                        ),
                        SizedBox(height: 16),
                        ElevatedButton(
                          onPressed: _fetchVocabularies,
                          child: Text('Thử lại'),
                        ),
                      ],
                    ),
                  )
                : _buildVocabularyList(),
          ),
        ],
      ),
    );
  }

  // Search Bar Section
  Widget _buildSearchSection() {
    return Container(
      padding: EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        children: [
          // Search Input
          Container(
            decoration: BoxDecoration(
              color: Colors.grey[100],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(
                color: _searchController.text.isNotEmpty
                    ? Color(0xFF4A6FE8)
                    : Colors.transparent,
                width: 2,
              ),
            ),
            child: TextField(
              controller: _searchController,
              onChanged: (value) {
                setState(() {
                  _isSearching = value.isNotEmpty;
                });
                _searchVocabularies(value);
              },
              decoration: InputDecoration(
                hintText: 'Tìm kiếm từ vựng...',
                hintStyle: GoogleFonts.poppins(
                  color: Colors.grey[400],
                  fontSize: 15,
                ),
                prefixIcon: Icon(
                  Icons.search,
                  color: Color(0xFF4A6FE8),
                  size: 24,
                ),
                suffixIcon: _searchController.text.isNotEmpty
                    ? IconButton(
                        icon: Icon(Icons.clear, color: Colors.grey[400]),
                        onPressed: () {
                          _searchController.clear();
                          setState(() {
                            _isSearching = false;
                          });
                          _searchVocabularies('');
                        },
                      )
                    : null,
                border: InputBorder.none,
                contentPadding: EdgeInsets.symmetric(
                  horizontal: 16,
                  vertical: 14,
                ),
              ),
              style: GoogleFonts.poppins(fontSize: 15, color: Colors.grey[800]),
            ),
          ),

          SizedBox(height: 12),

          // Unit Filter Dropdown
          if (_units.isNotEmpty) ...[
            Container(
              width: double.infinity,
              padding: EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<int>(
                  value: _selectedUnitId,
                  isExpanded: true,
                  icon: Icon(
                    Icons.keyboard_arrow_down,
                    color: Color(0xFF4A6FE8),
                  ),
                  items: [
                    DropdownMenuItem<int>(
                      value: 0,
                      child: Text('Tất cả Unit', style: GoogleFonts.poppins()),
                    ),
                    ..._units.map((unit) {
                      final unitId = unit['unitId'] ?? unit['id'];
                      final unitNumber = unit['orderNumber'] ?? 1;
                      final title = unit['title'] ?? 'Unit $unitNumber';
                      return DropdownMenuItem<int>(
                        value: unitId as int,
                        child: Text(
                          'Unit $unitNumber - $title',
                          style: GoogleFonts.poppins(),
                          overflow: TextOverflow.ellipsis,
                        ),
                      );
                    }),
                  ],
                  onChanged: (value) {
                    if (value != null) {
                      _filterByUnit(value);
                    }
                  },
                ),
              ),
            ),
            SizedBox(height: 12),
          ],

          // Quick Filter Chips
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildFavoriteChip(),
                SizedBox(width: 8),
                _buildFilterChip(
                  'Tất cả',
                  _selectedFilter == 'Tất cả' && !_showFavorites,
                ),
                SizedBox(width: 8),
                _buildFilterChip(
                  'Danh từ',
                  _selectedFilter == 'Danh từ' && !_showFavorites,
                ),
                SizedBox(width: 8),
                _buildFilterChip(
                  'Động từ',
                  _selectedFilter == 'Động từ' && !_showFavorites,
                ),
                SizedBox(width: 8),
                _buildFilterChip(
                  'Tính từ',
                  _selectedFilter == 'Tính từ' && !_showFavorites,
                ),
                SizedBox(width: 8),
                _buildFilterChip(
                  'Trạng từ',
                  _selectedFilter == 'Trạng từ' && !_showFavorites,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildFavoriteChip() {
    return GestureDetector(
      onTap: () {
        setState(() {
          _showFavorites = !_showFavorites;
          if (!_showFavorites) {
            _applyFilters();
          }
        });
      },
      child: Container(
        padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: _showFavorites ? Colors.pink : Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: _showFavorites ? Colors.pink : Colors.grey[300]!,
            width: 1,
          ),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              _showFavorites ? Icons.favorite : Icons.favorite_border,
              size: 16,
              color: _showFavorites ? Colors.white : Colors.pink,
            ),
            SizedBox(width: 4),
            Text(
              'Yêu thích (${_favoriteVocabularies.length})',
              style: GoogleFonts.poppins(
                fontSize: 13,
                color: _showFavorites ? Colors.white : Colors.grey[700],
                fontWeight: _showFavorites
                    ? FontWeight.w600
                    : FontWeight.normal,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterChip(String label, bool isSelected) {
    return GestureDetector(
      onTap: () {
        setState(() {
          _showFavorites = false;
        });
        _filterVocabularies(label);
      },
      child: Container(
        padding: EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? Color(0xFF4A6FE8) : Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? Color(0xFF4A6FE8) : Colors.grey[300]!,
            width: 1,
          ),
        ),
        child: Text(
          label,
          style: GoogleFonts.poppins(
            fontSize: 13,
            fontWeight: FontWeight.w500,
            color: isSelected ? Colors.white : Colors.grey[700],
          ),
        ),
      ),
    );
  }

  // Vocabulary List
  Widget _buildVocabularyList() {
    // Show favorites if enabled
    if (_showFavorites) {
      return _buildFavoritesList();
    }

    if (_filteredVocabularies.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.search_off, size: 64, color: Colors.grey[300]),
            SizedBox(height: 16),
            Text(
              'Không tìm thấy từ vựng',
              style: GoogleFonts.poppins(fontSize: 16, color: Colors.grey[500]),
            ),
          ],
        ),
      );
    }

    return ListView(
      padding: EdgeInsets.all(16),
      children: [
        Text(
          '${_filteredVocabularies.length} từ vựng',
          style: GoogleFonts.poppins(
            fontSize: 16,
            fontWeight: FontWeight.bold,
            color: Colors.grey[800],
          ),
        ),
        SizedBox(height: 12),
        ..._filteredVocabularies.map((vocab) => _buildWordCard(vocab)),
      ],
    );
  }

  Widget _buildFavoritesList() {
    if (_favoriteVocabularies.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.favorite_border, size: 64, color: Colors.pink[200]),
            SizedBox(height: 16),
            Text(
              'Chưa có từ vựng yêu thích',
              style: GoogleFonts.poppins(fontSize: 16, color: Colors.grey[500]),
            ),
            SizedBox(height: 8),
            Text(
              'Nhấn vào icon trái tim để lưu từ',
              style: GoogleFonts.poppins(fontSize: 14, color: Colors.grey[400]),
            ),
          ],
        ),
      );
    }

    return ListView(
      padding: EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Icon(Icons.favorite, color: Colors.pink, size: 20),
            SizedBox(width: 8),
            Text(
              '${_favoriteVocabularies.length} từ yêu thích',
              style: GoogleFonts.poppins(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: Colors.grey[800],
              ),
            ),
          ],
        ),
        SizedBox(height: 12),
        ..._favoriteVocabularies.map(
          (vocab) => _buildWordCard(
            vocab is Map<String, dynamic>
                ? vocab
                : Map<String, dynamic>.from(vocab),
          ),
        ),
      ],
    );
  }

  String _getPartOfSpeechVi(String? partOfSpeech) {
    const map = {
      'noun': 'Danh từ',
      'verb': 'Động từ',
      'adjective': 'Tính từ',
      'adverb': 'Trạng từ',
      'pronoun': 'Đại từ',
      'preposition': 'Giới từ',
      'conjunction': 'Liên từ',
      'interjection': 'Thán từ',
    };
    return map[partOfSpeech] ?? partOfSpeech ?? 'N/A';
  }

  // Word Card
  Widget _buildWordCard(Map<String, dynamic> vocab) {
    return Container(
      margin: EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 10,
            offset: Offset(0, 2),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: () {
            _showWordDetail(vocab);
          },
          borderRadius: BorderRadius.circular(16),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Word Header
                Row(
                  children: [
                    // Word & Phonetic
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            vocab['word'] ?? 'N/A',
                            style: GoogleFonts.poppins(
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF4A6FE8),
                            ),
                          ),
                          SizedBox(height: 2),
                          Text(
                            vocab['phonetic'] ?? '',
                            style: GoogleFonts.poppins(
                              fontSize: 14,
                              color: Colors.grey[600],
                              fontStyle: FontStyle.italic,
                            ),
                          ),
                        ],
                      ),
                    ),

                    // Pronunciation Button
                    Container(
                      width: 48,
                      height: 48,
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                          colors: [Color(0xFF6B8EF7), Color(0xFF4A6FE8)],
                        ),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Material(
                        color: Colors.transparent,
                        child: InkWell(
                          onTap: () {
                            _speakWord(vocab['word'] ?? '');
                          },
                          borderRadius: BorderRadius.circular(12),
                          child: Icon(
                            Icons.volume_up,
                            color: Colors.white,
                            size: 24,
                          ),
                        ),
                      ),
                    ),
                    SizedBox(width: 8),
                    // Favorite Button
                    GestureDetector(
                      onTap: () => _toggleFavorite(vocab),
                      child: Container(
                        width: 48,
                        height: 48,
                        decoration: BoxDecoration(
                          color:
                              _favoriteVocabularies.any(
                                (f) =>
                                    (f['vocabularyId'] ?? f['id']) ==
                                    (vocab['vocabularyId'] ?? vocab['id']),
                              )
                              ? Colors.pink[50]
                              : Colors.grey[100],
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Icon(
                          _favoriteVocabularies.any(
                                (f) =>
                                    (f['vocabularyId'] ?? f['id']) ==
                                    (vocab['vocabularyId'] ?? vocab['id']),
                              )
                              ? Icons.favorite
                              : Icons.favorite_border,
                          color: Colors.pink,
                          size: 24,
                        ),
                      ),
                    ),
                  ],
                ),

                SizedBox(height: 12),

                // Word Type
                Container(
                  padding: EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: Color(0xFF4A6FE8).withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    '${vocab['part_of_speech'] ?? 'N/A'} - ${_getPartOfSpeechVi(vocab['part_of_speech'])}',
                    style: GoogleFonts.poppins(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: Color(0xFF4A6FE8),
                    ),
                  ),
                ),

                SizedBox(height: 12),

                // Meaning
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(Icons.translate, size: 18, color: Colors.grey[600]),
                    SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        vocab['meaning'] ?? 'N/A',
                        style: GoogleFonts.poppins(
                          fontSize: 15,
                          color: Colors.grey[800],
                          height: 1.4,
                        ),
                      ),
                    ),
                  ],
                ),

                if (vocab['example'] != null &&
                    vocab['example'].toString().isNotEmpty) ...[
                  SizedBox(height: 12),
                  // Example
                  Container(
                    padding: EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: Colors.grey[50],
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: Colors.grey[200]!, width: 1),
                    ),
                    child: Text(
                      vocab['example'],
                      style: GoogleFonts.poppins(
                        fontSize: 13,
                        color: Colors.grey[700],
                        fontStyle: FontStyle.italic,
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  // Show Word Detail Dialog
  void _showWordDetail(Map<String, dynamic> vocab) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: Row(
          children: [
            Expanded(
              child: Text(
                vocab['word'] ?? 'N/A',
                style: GoogleFonts.poppins(
                  fontSize: 22,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF4A6FE8),
                ),
              ),
            ),
            IconButton(
              icon: Icon(Icons.volume_up, color: Color(0xFF4A6FE8)),
              onPressed: () {
                _speakWord(vocab['word'] ?? '');
              },
            ),
          ],
        ),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                vocab['phonetic'] ?? '',
                style: GoogleFonts.poppins(
                  fontSize: 14,
                  color: Colors.grey[600],
                  fontStyle: FontStyle.italic,
                ),
              ),
              SizedBox(height: 16),
              Text(
                'Loại từ: ${_getPartOfSpeechVi(vocab['part_of_speech'])}',
                style: GoogleFonts.poppins(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
              SizedBox(height: 8),
              Text(
                'Nghĩa: ${vocab['meaning'] ?? 'N/A'}',
                style: GoogleFonts.poppins(fontSize: 14),
              ),
              if (vocab['english_def'] != null) ...[
                SizedBox(height: 8),
                Text(
                  'English: ${vocab['english_def']}',
                  style: GoogleFonts.poppins(
                    fontSize: 13,
                    color: Colors.grey[700],
                  ),
                ),
              ],
              if (vocab['example'] != null &&
                  vocab['example'].toString().isNotEmpty) ...[
                SizedBox(height: 16),
                Text(
                  'Ví dụ:',
                  style: GoogleFonts.poppins(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                SizedBox(height: 8),
                Text(
                  vocab['example'],
                  style: GoogleFonts.poppins(
                    fontSize: 13,
                    fontStyle: FontStyle.italic,
                  ),
                ),
              ],
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Đóng'),
          ),
        ],
      ),
    );
  }
}
