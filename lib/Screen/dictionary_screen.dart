import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../Service/dictionary_service.dart';
import '../Service/tts_service.dart';

class DictionaryScreen extends StatefulWidget {
  const DictionaryScreen({super.key});

  @override
  State<DictionaryScreen> createState() => _DictionaryScreenState();
}

class _DictionaryScreenState extends State<DictionaryScreen>
    with SingleTickerProviderStateMixin {
  final DictionaryService _dictionaryService = DictionaryService();
  final TtsService _ttsService = TtsService();
  final TextEditingController _searchController = TextEditingController();

  late TabController _tabController;

  List<dynamic> _searchResults = [];
  List<dynamic> _savedWords = [];
  Map<String, dynamic>? _lookupResult;
  bool _isSearching = false;
  bool _isLoadingSaved = true;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _ttsService.initialize();
    _loadSavedWords();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _loadSavedWords() async {
    setState(() => _isLoadingSaved = true);

    // Load from API
    final saved = await _dictionaryService.getSavedVocabulary();

    // Also load from local storage
    final localSaved = await _dictionaryService.getLocallySavedWords();

    // Merge both lists, avoid duplicates
    final allSaved = <Map<String, dynamic>>[];
    final wordSet = <String>{};

    for (var item in saved) {
      final word = item['word'] ?? item['english'] ?? '';
      if (word.isNotEmpty && !wordSet.contains(word)) {
        wordSet.add(word);
        allSaved.add(item);
      }
    }

    for (var item in localSaved) {
      final word = item['word'] ?? '';
      if (word.isNotEmpty && !wordSet.contains(word)) {
        wordSet.add(word);
        allSaved.add({
          'word': word,
          'english': word,
          'vietnamese': item['meaning'] ?? '',
          'meaning': item['meaning'] ?? '',
          'phonetic': item['phonetic'] ?? '',
          'pronunciation': item['phonetic'] ?? '',
          'isLocal': true,
        });
      }
    }

    setState(() {
      _savedWords = allSaved;
      _isLoadingSaved = false;
    });
  }

  Future<void> _performSearch(String query) async {
    if (query.isEmpty) {
      setState(() {
        _searchResults = [];
        _lookupResult = null;
      });
      return;
    }

    setState(() => _isSearching = true);

    // Try local vocabulary search first
    final results = await _dictionaryService.searchVocabulary(query);

    // Also lookup in free dictionary API
    final lookup = await _dictionaryService.lookupWord(query);

    setState(() {
      _searchResults = results;
      _lookupResult = lookup;
      _isSearching = false;
    });
  }

  Future<void> _speakWord(String word) async {
    await _ttsService.speak(word);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(
          'Từ điển',
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
        bottom: TabBar(
          controller: _tabController,
          labelStyle: GoogleFonts.poppins(fontWeight: FontWeight.w600),
          tabs: const [
            Tab(text: 'Tra cứu', icon: Icon(Icons.search)),
            Tab(text: 'Đã lưu', icon: Icon(Icons.bookmark)),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [_buildSearchTab(), _buildSavedTab()],
      ),
    );
  }

  Widget _buildSearchTab() {
    return Column(
      children: [
        // Search bar
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Theme.of(context).scaffoldBackgroundColor,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 8,
                offset: const Offset(0, 2),
              ),
            ],
          ),
          child: TextField(
            controller: _searchController,
            decoration: InputDecoration(
              hintText: 'Nhập từ cần tra...',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: _searchController.text.isNotEmpty
                  ? IconButton(
                      icon: const Icon(Icons.clear),
                      onPressed: () {
                        _searchController.clear();
                        _performSearch('');
                      },
                    )
                  : null,
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
                borderSide: BorderSide.none,
              ),
              filled: true,
            ),
            onChanged: (value) => _performSearch(value),
            onSubmitted: (value) => _performSearch(value),
          ),
        ),

        // Results
        Expanded(
          child: _isSearching
              ? const Center(child: CircularProgressIndicator())
              : _buildSearchResults(),
        ),
      ],
    );
  }

  Widget _buildSearchResults() {
    if (_searchController.text.isEmpty) {
      return _buildEmptyState(
        icon: Icons.search,
        title: 'Tra từ điển',
        subtitle: 'Nhập từ tiếng Anh để tìm nghĩa và cách phát âm',
      );
    }

    if (_lookupResult == null && _searchResults.isEmpty) {
      return _buildEmptyState(
        icon: Icons.search_off,
        title: 'Không tìm thấy',
        subtitle: 'Thử tìm với từ khóa khác',
      );
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Dictionary API result
          if (_lookupResult != null) _buildDictionaryResult(),

          // Local vocabulary results
          if (_searchResults.isNotEmpty) ...[
            const SizedBox(height: 24),
            Text(
              'Từ vựng trong khóa học',
              style: GoogleFonts.poppins(
                fontSize: 16,
                fontWeight: FontWeight.bold,
                color: const Color(0xFF1E3A8A),
              ),
            ),
            const SizedBox(height: 12),
            ..._searchResults.map((vocab) => _buildVocabCard(vocab)),
          ],
        ],
      ),
    );
  }

  Widget _buildDictionaryResult() {
    final word = _lookupResult!['word'] ?? '';
    final phonetic = _lookupResult!['phonetic'] ?? '';
    final meanings = _lookupResult!['meanings'] as List? ?? [];

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        word,
                        style: GoogleFonts.poppins(
                          fontSize: 24,
                          fontWeight: FontWeight.bold,
                          color: const Color(0xFF1E3A8A),
                        ),
                      ),
                      if (phonetic.isNotEmpty)
                        Text(
                          phonetic,
                          style: GoogleFonts.poppins(
                            fontSize: 16,
                            color: Colors.grey[600],
                            fontStyle: FontStyle.italic,
                          ),
                        ),
                    ],
                  ),
                ),
                IconButton(
                  onPressed: () => _speakWord(word),
                  icon: const Icon(Icons.volume_up, size: 28),
                  color: const Color(0xFF4A6FE8),
                ),
                IconButton(
                  onPressed: () async {
                    // Toggle favorite for the word
                    String meaningText = '';
                    if (meanings.isNotEmpty) {
                      final defs = meanings[0]['definitions'] as List?;
                      if (defs != null && defs.isNotEmpty) {
                        meaningText = defs[0]['definition'] ?? '';
                      }
                    }
                    await _dictionaryService.saveVocabularyByWord(
                      word,
                      phonetic,
                      meaningText,
                    );
                    // Reload saved words list
                    await _loadSavedWords();
                    if (!mounted) return;
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Đã thêm vào từ yêu thích')),
                    );
                  },
                  icon: const Icon(Icons.star_border, size: 28),
                  color: Colors.orange,
                ),
              ],
            ),
            const Divider(height: 24),
            ...meanings.map((meaning) => _buildMeaning(meaning)),
          ],
        ),
      ),
    );
  }

  Widget _buildMeaning(Map<String, dynamic> meaning) {
    final partOfSpeech = meaning['partOfSpeech'] ?? '';
    final definitions = meaning['definitions'] as List? ?? [];

    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
            decoration: BoxDecoration(
              color: const Color(0xFF4A6FE8).withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(4),
            ),
            child: Text(
              partOfSpeech,
              style: GoogleFonts.poppins(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: const Color(0xFF4A6FE8),
              ),
            ),
          ),
          const SizedBox(height: 8),
          ...definitions.take(3).map((def) {
            final definition = def['definition'] ?? '';
            final example = def['example'] ?? '';
            return Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('• ', style: GoogleFonts.poppins(fontSize: 14)),
                      Expanded(
                        child: Text(
                          definition,
                          style: GoogleFonts.poppins(fontSize: 14),
                        ),
                      ),
                    ],
                  ),
                  if (example.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(left: 16, top: 4),
                      child: Text(
                        '"$example"',
                        style: GoogleFonts.poppins(
                          fontSize: 13,
                          fontStyle: FontStyle.italic,
                          color: Colors.grey[600],
                        ),
                      ),
                    ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }

  Widget _buildVocabCard(dynamic vocab) {
    final word = vocab['word'] ?? vocab['english'] ?? '';
    final meaning = vocab['meaning'] ?? vocab['vietnamese'] ?? '';
    final phonetic = vocab['phonetic'] ?? vocab['pronunciation'] ?? '';

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        title: Text(
          word,
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (phonetic.isNotEmpty)
              Text(
                phonetic,
                style: GoogleFonts.poppins(
                  fontSize: 12,
                  fontStyle: FontStyle.italic,
                  color: Colors.grey[500],
                ),
              ),
            Text(meaning, style: GoogleFonts.poppins(fontSize: 14)),
          ],
        ),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            IconButton(
              icon: const Icon(Icons.volume_up),
              onPressed: () => _speakWord(word),
              color: const Color(0xFF4A6FE8),
            ),
            IconButton(
              icon: const Icon(Icons.bookmark_border),
              onPressed: () async {
                final id = vocab['vocabularyId'] ?? vocab['id'];
                if (id != null) {
                  await _dictionaryService.saveVocabulary(id);
                  if (!mounted) return;
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Đã lưu vào từ điển cá nhân')),
                  );
                  _loadSavedWords();
                }
              },
              color: Colors.grey,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSavedTab() {
    if (_isLoadingSaved) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_savedWords.isEmpty) {
      return _buildEmptyState(
        icon: Icons.bookmark_border,
        title: 'Chưa có từ nào',
        subtitle: 'Lưu từ vựng để ôn tập sau',
      );
    }

    return RefreshIndicator(
      onRefresh: _loadSavedWords,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _savedWords.length,
        itemBuilder: (context, index) {
          final vocab = _savedWords[index];
          return _buildSavedWordCard(vocab);
        },
      ),
    );
  }

  Widget _buildSavedWordCard(dynamic vocab) {
    final word = vocab['word'] ?? vocab['english'] ?? '';
    final meaning = vocab['meaning'] ?? vocab['vietnamese'] ?? '';
    final isLocal = vocab['isLocal'] == true;

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: ListTile(
        title: Text(
          word,
          style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
        ),
        subtitle: Text(meaning),
        trailing: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            IconButton(
              icon: const Icon(Icons.volume_up),
              onPressed: () => _speakWord(word),
              color: const Color(0xFF4A6FE8),
            ),
            IconButton(
              icon: const Icon(Icons.bookmark, color: Color(0xFF4A6FE8)),
              onPressed: () async {
                if (isLocal) {
                  // Remove from local storage
                  await _dictionaryService.removeFromLocalStorage(word);
                } else {
                  final id = vocab['vocabularyId'] ?? vocab['id'];
                  if (id != null) {
                    await _dictionaryService.unsaveVocabulary(id);
                  }
                  // Also remove from local if exists
                  await _dictionaryService.removeFromLocalStorage(word);
                }
                if (!mounted) return;
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Đã xóa khỏi từ điển cá nhân')),
                );
                _loadSavedWords();
              },
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEmptyState({
    required IconData icon,
    required String title,
    required String subtitle,
  }) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 64, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(
              title,
              style: GoogleFonts.poppins(
                fontSize: 18,
                fontWeight: FontWeight.w600,
                color: Colors.grey[600],
              ),
            ),
            const SizedBox(height: 8),
            Text(
              subtitle,
              style: GoogleFonts.poppins(fontSize: 14, color: Colors.grey[500]),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}
