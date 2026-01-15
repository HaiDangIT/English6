import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class GettingStartedScreen extends StatefulWidget {
  const GettingStartedScreen({super.key});

  @override
  State<GettingStartedScreen> createState() => _GettingStartedScreenState();
}

class _GettingStartedScreenState extends State<GettingStartedScreen> {
  // Mock data for the dialogue
  final List<Map<String, dynamic>> _dialogue = [
    {'role': 'Phong', 'text': 'Hi, Vy.', 'audio': 'audio_path_1'},
    {
      'role': 'Vy',
      'text': 'Hi, Phong. Are you ready?',
      'audio': 'audio_path_2',
    },
    {'role': 'Phong', 'text': 'Just a minute.', 'audio': 'audio_path_3'},
    {
      'role': 'Vy',
      'text': 'Oh, this is Duy, my new friend.',
      'audio': 'audio_path_4',
    },
    {
      'role': 'Phong',
      'text': 'Hi, Duy. Nice to meet you.',
      'audio': 'audio_path_5',
    },
    {
      'role': 'Duy',
      'text': 'Hi, Phong. I live near here, and we go to the same school!',
      'audio': 'audio_path_6',
    },
    {
      'role': 'Phong',
      'text': 'Good. Hmm, your school bag looks heavy.',
      'audio': 'audio_path_7',
    },
    {
      'role': 'Duy',
      'text': 'Yes! I have new books, and we have new subjects to study.',
      'audio': 'audio_path_8',
    },
    {
      'role': 'Phong',
      'text': 'And a new uniform, Duy! You look smart!',
      'audio': 'audio_path_9',
    },
    {
      'role': 'Duy',
      'text': 'Thanks, Phong. We always look smart in our uniforms.',
      'audio': 'audio_path_10',
    },
    {
      'role': 'Phong',
      'text': 'Let me put on my uniform. Then we can go.',
      'audio': 'audio_path_11',
    },
  ];

  // Mock data for True/False questions
  final List<Map<String, dynamic>> _questions = [
    {
      'id': 1,
      'question': 'Vy, Phong, and Duy go to the same school.',
      'answer': true,
    },
    {'id': 2, 'question': 'Duy is Phong\'s friend.', 'answer': false},
    {
      'id': 3,
      'question': 'Phong says Duy looks smart in his uniform.',
      'answer': true,
    },
    {'id': 4, 'question': 'They have new subjects to study.', 'answer': true},
    {
      'id': 5,
      'question': 'Phong is wearing a school uniform.',
      'answer': false,
    },
  ];

  // Mock data for Matching Game
  final List<Map<String, dynamic>> _matchingItems = [
    {
      'id': '1',
      'word': 'pencil sharpener',
      'icon': Icons.edit,
      'color': Colors.orange,
    },
    {
      'id': '2',
      'word': 'compass',
      'icon': Icons.architecture,
      'color': Colors.blue,
    },
    {
      'id': '3',
      'word': 'school bag',
      'icon': Icons.backpack,
      'color': Colors.yellow,
    },
    {
      'id': '4',
      'word': 'calculator',
      'icon': Icons.calculate,
      'color': Colors.grey,
    },
    {
      'id': '5',
      'word': 'rubber',
      'icon': Icons.delete_outline,
      'color': Colors.redAccent,
    },
    {
      'id': '6',
      'word': 'pencil case',
      'icon': Icons.cases_outlined,
      'color': Colors.purple,
    },
  ];

  // Mock data for Fill in Blanks
  final List<String> _fillBlanksWords = [
    'go',
    'subjects',
    'has',
    'wear',
    'uniforms',
  ];
  final List<Map<String, dynamic>> _fillBlanksQuestions = [
    {
      'id': 1,
      'text_pre': 'Students',
      'answer': 'wear',
      'text_post': 'their uniforms on Monday.',
    },
    {
      'id': 2,
      'text_pre': 'Vy',
      'answer': 'has',
      'text_post': 'a new friend, Duy.',
    },
    {
      'id': 3,
      'text_pre': '- Do Phong, Vy, and Duy',
      'answer': 'go',
      'text_post': 'to the same school?\n- Yes, they do.',
    },
    {
      'id': 4,
      'text_pre': 'Students always look smart in their',
      'answer': 'uniforms',
      'text_post': '.',
    },
    {
      'id': 5,
      'text_pre': '- What',
      'answer': 'subjects',
      'text_post':
          'do you like to study?\n- I like to study English and history.',
    },
  ];

  // Store user answers for T/F: {questionId: userChoice}
  final Map<int, bool?> _userAnswers = {};
  bool _isSubmitted = false;

  // Store matches: {itemId: word}
  final Map<String, String> _matches = {};
  bool _isMatchingSubmitted = false;

  // Store answers for Fill Blanks: {questionId: word}
  final Map<int, String> _fillBlanksAnswers = {};
  bool _isFillBlanksSubmitted = false;

  int _currentIndex = -1; // -1 means not playing

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 4,
      child: Scaffold(
        backgroundColor: const Color(0xFFF5F7FA),
        appBar: AppBar(
          title: Text(
            'Getting Started',
            style: GoogleFonts.outfit(
              fontWeight: FontWeight.bold,
              color: Colors.black87,
            ),
          ),
          backgroundColor: Colors.white,
          elevation: 0,
          leading: IconButton(
            icon: const Icon(Icons.arrow_back, color: Colors.black87),
            onPressed: () => Navigator.pop(context),
          ),
          bottom: TabBar(
            isScrollable: true,
            labelColor: const Color(0xFF2196F3),
            unselectedLabelColor: Colors.grey,
            indicatorColor: const Color(0xFF2196F3),
            labelStyle: GoogleFonts.outfit(fontWeight: FontWeight.bold),
            tabs: const [
              Tab(text: 'Dialogue'),
              Tab(text: 'T/F Quiz'),
              Tab(text: 'Matching'),
              Tab(text: 'Fill Blanks'),
            ],
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.translate, color: Colors.black87),
              onPressed: () {
                // Toggle translation
              },
            ),
          ],
        ),
        body: TabBarView(
          children: [
            // Tab 1: Conversation
            _buildConversationTab(),

            // Tab 2: True/False Exercise
            _buildExerciseTab(),

            // Tab 3: Matching Game
            _buildMatchingTab(),

            // Tab 4: Fill in Blanks
            _buildFillBlanksTab(),
          ],
        ),
      ),
    );
  }

  Widget _buildConversationTab() {
    return Column(
      children: [
        // Header Info
        Container(
          padding: const EdgeInsets.all(16),
          color: Colors.white,
          child: Row(
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFFE3F2FD),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Icon(Icons.headphones, color: Color(0xFF2196F3)),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'A Special Day',
                      style: GoogleFonts.outfit(
                        fontSize: 16,
                        fontWeight: FontWeight.bold,
                        color: Colors.black87,
                      ),
                    ),
                    Text(
                      'Listen and read the conversation',
                      style: GoogleFonts.outfit(
                        fontSize: 14,
                        color: Colors.grey,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),

        // Chat Area
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: _dialogue.length,
            itemBuilder: (context, index) {
              final item = _dialogue[index];

              return _buildChatBubble(
                role: item['role'],
                text: item['text'],
                isActive: index == _currentIndex,
                onTap: () {
                  setState(() {
                    _currentIndex = index;
                  });
                  // Play audio for this specific line
                },
              );
            },
          ),
        ),

        // Audio Controls
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 10,
                offset: const Offset(0, -4),
              ),
            ],
          ),
          child: Row(
            children: [
              IconButton(
                icon: const Icon(Icons.skip_previous),
                onPressed: () {},
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Container(
                  height: 48,
                  decoration: BoxDecoration(
                    color: const Color(0xFF2196F3),
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.play_arrow, color: Colors.white),
                      const SizedBox(width: 8),
                      Text(
                        'Play Audio',
                        style: GoogleFonts.outfit(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(width: 16),
              IconButton(icon: const Icon(Icons.skip_next), onPressed: () {}),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildExerciseTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Read the conversation again and tick (✓) T (True) or F (False).',
            style: GoogleFonts.outfit(
              fontSize: 16,
              fontWeight: FontWeight.w500,
              color: Colors.black87,
            ),
          ),
          const SizedBox(height: 20),

          ..._questions.map((q) {
            final int id = q['id'];
            final bool? userAnswer = _userAnswers[id];
            final bool correctAnswer = q['answer'];
            bool isCorrect = false;
            if (_isSubmitted && userAnswer != null) {
              isCorrect = userAnswer == correctAnswer;
            }

            return Container(
              margin: const EdgeInsets.only(bottom: 16),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(
                  color: _isSubmitted
                      ? (isCorrect ? Colors.green : Colors.red)
                      : Colors.grey.shade200,
                  width: _isSubmitted ? 2 : 1,
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.03),
                    blurRadius: 5,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '$id. ${q['question']}',
                    style: GoogleFonts.outfit(
                      fontSize: 16,
                      color: Colors.black87,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      _buildOption(id, true, 'True'),
                      const SizedBox(width: 16),
                      _buildOption(id, false, 'False'),
                    ],
                  ),
                  if (_isSubmitted)
                    Padding(
                      padding: const EdgeInsets.only(top: 8),
                      child: Text(
                        isCorrect
                            ? 'Correct!'
                            : 'Incorrect. Answer: ${correctAnswer ? "True" : "False"}',
                        style: GoogleFonts.outfit(
                          color: isCorrect ? Colors.green : Colors.red,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                ],
              ),
            );
          }),

          const SizedBox(height: 20),

          SizedBox(
            width: double.infinity,
            height: 50,
            child: ElevatedButton(
              onPressed: _isSubmitted
                  ? null
                  : () {
                      setState(() {
                        _isSubmitted = true;
                      });
                    },
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF2196F3),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: Text(
                'Check Answers',
                style: GoogleFonts.outfit(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            ),
          ),
          if (_isSubmitted)
            Padding(
              padding: const EdgeInsets.only(top: 16),
              child: SizedBox(
                width: double.infinity,
                height: 50,
                child: OutlinedButton(
                  onPressed: () {
                    setState(() {
                      _isSubmitted = false;
                      _userAnswers.clear();
                    });
                  },
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: Color(0xFF2196F3)),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: Text(
                    'Try Again',
                    style: GoogleFonts.outfit(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: const Color(0xFF2196F3),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildMatchingTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Match the words with the school things.',
            style: GoogleFonts.outfit(
              fontSize: 16,
              fontWeight: FontWeight.w500,
              color: Colors.black87,
            ),
          ),
          const SizedBox(height: 20),

          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Left Column: Drop Targets (Images)
              Expanded(
                child: Column(
                  children: _matchingItems.map((item) {
                    final isMatched = _matches.containsKey(item['id']);
                    final matchedWord = _matches[item['id']];
                    final isCorrect = matchedWord == item['word'];

                    return DragTarget<String>(
                      onWillAcceptWithDetails: (details) =>
                          true, // Accept all !_isMatchingSubmitted,
                      onAcceptWithDetails: (details) {
                        final data = details.data;
                        setState(() {
                          _matches[item['id'] as String] = data;
                        });
                      },
                      builder: (context, candidateData, rejectedData) {
                        return Container(
                          height: 80,
                          margin: const EdgeInsets.only(bottom: 16),
                          padding: const EdgeInsets.all(8),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: _isMatchingSubmitted
                                  ? (isCorrect ? Colors.green : Colors.red)
                                  : (candidateData.isNotEmpty
                                        ? const Color(0xFF2196F3)
                                        : Colors.grey.shade200),
                              width: 2,
                            ),
                          ),
                          child: Row(
                            children: [
                              Container(
                                width: 60,
                                height: 60,
                                decoration: BoxDecoration(
                                  color: (item['color'] as Color).withValues(
                                    alpha: 0.1,
                                  ),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Icon(
                                  item['icon'] as IconData,
                                  color: item['color'] as Color,
                                  size: 32,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: isMatched
                                    ? Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 12,
                                          vertical: 8,
                                        ),
                                        decoration: BoxDecoration(
                                          color: const Color(0xFFE3F2FD),
                                          borderRadius: BorderRadius.circular(
                                            8,
                                          ),
                                          border: Border.all(
                                            color: const Color(0xFF2196F3),
                                          ),
                                        ),
                                        child: Row(
                                          mainAxisAlignment:
                                              MainAxisAlignment.spaceBetween,
                                          children: [
                                            Expanded(
                                              child: Text(
                                                matchedWord!,
                                                style: GoogleFonts.outfit(
                                                  fontWeight: FontWeight.bold,
                                                  color: const Color(
                                                    0xFF1565C0,
                                                  ),
                                                ),
                                                overflow: TextOverflow.ellipsis,
                                              ),
                                            ),
                                            if (!_isMatchingSubmitted)
                                              GestureDetector(
                                                onTap: () {
                                                  setState(() {
                                                    _matches.remove(item['id']);
                                                  });
                                                },
                                                child: const Icon(
                                                  Icons.close,
                                                  size: 16,
                                                  color: Colors.grey,
                                                ),
                                              ),
                                          ],
                                        ),
                                      )
                                    : Text(
                                        'Drop here',
                                        style: GoogleFonts.outfit(
                                          color: Colors.grey.shade400,
                                          fontStyle: FontStyle.italic,
                                        ),
                                      ),
                              ),
                            ],
                          ),
                        );
                      },
                    );
                  }).toList(),
                ),
              ),

              const SizedBox(width: 20),

              // Right Column: Draggable Words
              Expanded(
                child: Column(
                  children: _matchingItems.map((item) {
                    final word = item['word'] as String;
                    final isUsed = _matches.containsValue(word);

                    if (isUsed) {
                      return Container(
                        height: 50,
                        margin: const EdgeInsets.only(bottom: 16),
                        decoration: BoxDecoration(
                          color: Colors.grey.shade100,
                          borderRadius: BorderRadius.circular(8),
                        ),
                      );
                    }

                    return Draggable<String>(
                      data: word,
                      feedback: Material(
                        color: Colors.transparent,
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 16,
                            vertical: 12,
                          ),
                          decoration: BoxDecoration(
                            color: const Color(0xFF2196F3),
                            borderRadius: BorderRadius.circular(8),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.2),
                                blurRadius: 10,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: Text(
                            word,
                            style: GoogleFonts.outfit(
                              color: Colors.white,
                              fontWeight: FontWeight.bold,
                              fontSize: 16,
                            ),
                          ),
                        ),
                      ),
                      childWhenDragging: Container(
                        height: 50,
                        margin: const EdgeInsets.only(bottom: 16),
                        decoration: BoxDecoration(
                          color: Colors.grey.shade100,
                          borderRadius: BorderRadius.circular(8),
                        ),
                      ),
                      child: Container(
                        height: 50,
                        margin: const EdgeInsets.only(bottom: 16),
                        padding: const EdgeInsets.symmetric(horizontal: 12),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: Colors.grey.shade300),
                          boxShadow: [
                            BoxShadow(
                              color: Colors.black.withValues(alpha: 0.05),
                              blurRadius: 4,
                              offset: const Offset(0, 2),
                            ),
                          ],
                        ),
                        child: Center(
                          child: Text(
                            word,
                            style: GoogleFonts.outfit(
                              fontWeight: FontWeight.w600,
                              color: Colors.black87,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ),
                      ),
                    );
                  }).toList()..shuffle(), // Shuffle words
                ),
              ),
            ],
          ),

          const SizedBox(height: 20),

          SizedBox(
            width: double.infinity,
            height: 50,
            child: ElevatedButton(
              onPressed: _isMatchingSubmitted
                  ? null
                  : () {
                      setState(() {
                        _isMatchingSubmitted = true;
                      });
                    },
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF2196F3),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: Text(
                'Check Answers',
                style: GoogleFonts.outfit(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            ),
          ),

          if (_isMatchingSubmitted)
            Padding(
              padding: const EdgeInsets.only(top: 16),
              child: SizedBox(
                width: double.infinity,
                height: 50,
                child: OutlinedButton(
                  onPressed: () {
                    setState(() {
                      _isMatchingSubmitted = false;
                      _matches.clear();
                    });
                  },
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: Color(0xFF2196F3)),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: Text(
                    'Try Again',
                    style: GoogleFonts.outfit(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: const Color(0xFF2196F3),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildFillBlanksTab() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Write ONE word from the box in each gap.',
            style: GoogleFonts.outfit(
              fontSize: 16,
              fontWeight: FontWeight.w500,
              color: Colors.black87,
            ),
          ),
          const SizedBox(height: 20),

          // Word Bank
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: const Color(0xFFE3F2FD),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: const Color(0xFFBBDEFB)),
            ),
            child: Wrap(
              spacing: 12,
              runSpacing: 12,
              alignment: WrapAlignment.center,
              children: _fillBlanksWords.map((word) {
                // Check if word is already used
                final isUsed = _fillBlanksAnswers.containsValue(word);

                return Draggable<String>(
                  data: word,
                  feedback: Material(
                    color: Colors.transparent,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 16,
                        vertical: 8,
                      ),
                      decoration: BoxDecoration(
                        color: const Color(0xFF2196F3),
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.2),
                            blurRadius: 8,
                            offset: const Offset(0, 4),
                          ),
                        ],
                      ),
                      child: Text(
                        word,
                        style: GoogleFonts.outfit(
                          color: Colors.white,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                  childWhenDragging: Opacity(
                    opacity: 0.5,
                    child: Chip(
                      label: Text(
                        word,
                        style: GoogleFonts.outfit(color: Colors.black87),
                      ),
                      backgroundColor: Colors.white,
                    ),
                  ),
                  child: Chip(
                    label: Text(
                      word,
                      style: GoogleFonts.outfit(
                        color: isUsed ? Colors.grey : Colors.black87,
                        fontWeight: isUsed
                            ? FontWeight.normal
                            : FontWeight.bold,
                      ),
                    ),
                    backgroundColor: isUsed
                        ? Colors.grey.shade200
                        : Colors.white,
                    side: BorderSide(
                      color: isUsed
                          ? Colors.grey.shade300
                          : const Color(0xFF2196F3),
                    ),
                  ),
                );
              }).toList(),
            ),
          ),

          const SizedBox(height: 24),

          // Sentences
          ..._fillBlanksQuestions.map((q) {
            final int id = q['id'];
            final String? userAnswer = _fillBlanksAnswers[id];
            final bool isCorrect = userAnswer == q['answer'];

            return Container(
              margin: const EdgeInsets.only(bottom: 20),
              child: Wrap(
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Text(
                    '$id. ${q['text_pre']} ',
                    style: GoogleFonts.outfit(fontSize: 16, height: 1.5),
                  ),
                  DragTarget<String>(
                    onWillAcceptWithDetails: (details) =>
                        true, // Accept all !_isFillBlanksSubmitted,
                    onAcceptWithDetails: (details) {
                      final data = details.data;
                      setState(() {
                        _fillBlanksAnswers[id] = data;
                      });
                    },
                    builder: (context, candidateData, rejectedData) {
                      return GestureDetector(
                        onTap: !_isFillBlanksSubmitted && userAnswer != null
                            ? () {
                                setState(() {
                                  _fillBlanksAnswers.remove(id);
                                });
                              }
                            : null,
                        child: Container(
                          constraints: const BoxConstraints(minWidth: 80),
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            border: Border(
                              bottom: BorderSide(
                                color: _isFillBlanksSubmitted
                                    ? (isCorrect ? Colors.green : Colors.red)
                                    : (candidateData.isNotEmpty
                                          ? const Color(0xFF2196F3)
                                          : Colors.black54),
                                width: 2,
                              ),
                            ),
                            color: candidateData.isNotEmpty
                                ? const Color(0xFFE3F2FD)
                                : Colors.transparent,
                          ),
                          child: Text(
                            userAnswer ?? '',
                            textAlign: TextAlign.center,
                            style: GoogleFonts.outfit(
                              fontSize: 16,
                              fontWeight: FontWeight.bold,
                              color: _isFillBlanksSubmitted
                                  ? (isCorrect ? Colors.green : Colors.red)
                                  : const Color(0xFF1565C0),
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                  Text(
                    ' ${q['text_post']}',
                    style: GoogleFonts.outfit(fontSize: 16, height: 1.5),
                  ),
                ],
              ),
            );
          }),

          const SizedBox(height: 20),

          SizedBox(
            width: double.infinity,
            height: 50,
            child: ElevatedButton(
              onPressed: _isFillBlanksSubmitted
                  ? null
                  : () {
                      setState(() {
                        _isFillBlanksSubmitted = true;
                      });
                    },
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF2196F3),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: Text(
                'Check Answers',
                style: GoogleFonts.outfit(
                  fontSize: 16,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
            ),
          ),

          if (_isFillBlanksSubmitted)
            Padding(
              padding: const EdgeInsets.only(top: 16),
              child: SizedBox(
                width: double.infinity,
                height: 50,
                child: OutlinedButton(
                  onPressed: () {
                    setState(() {
                      _isFillBlanksSubmitted = false;
                      _fillBlanksAnswers.clear();
                    });
                  },
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: Color(0xFF2196F3)),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                  child: Text(
                    'Try Again',
                    style: GoogleFonts.outfit(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: const Color(0xFF2196F3),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildOption(int questionId, bool value, String label) {
    final isSelected = _userAnswers[questionId] == value;

    return Expanded(
      child: GestureDetector(
        onTap: _isSubmitted
            ? null
            : () {
                setState(() {
                  _userAnswers[questionId] = value;
                });
              },
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            color: isSelected ? const Color(0xFFE3F2FD) : Colors.grey.shade50,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(
              color: isSelected
                  ? const Color(0xFF2196F3)
                  : Colors.grey.shade300,
            ),
          ),
          child: Center(
            child: Text(
              label,
              style: GoogleFonts.outfit(
                color: isSelected ? const Color(0xFF1565C0) : Colors.black54,
                fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildChatBubble({
    required String role,
    required String text,
    required bool isActive,
    required VoidCallback onTap,
  }) {
    Color bubbleColor;
    Color textColor;
    CrossAxisAlignment alignment;

    if (role == 'Phong') {
      bubbleColor = const Color(0xFFE3F2FD); // Blue tint
      textColor = const Color(0xFF1565C0);
      alignment = CrossAxisAlignment.start;
    } else if (role == 'Vy') {
      bubbleColor = const Color(0xFFFCE4EC); // Pink tint
      textColor = const Color(0xFFC2185B);
      alignment = CrossAxisAlignment.end;
    } else {
      bubbleColor = const Color(0xFFE8F5E9); // Green tint
      textColor = const Color(0xFF2E7D32);
      alignment = CrossAxisAlignment.center;
    }

    if (isActive) {
      bubbleColor = const Color(0xFFFFF9C4); // Highlight color
      textColor = Colors.black87;
    }

    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 16),
        child: Column(
          crossAxisAlignment: alignment,
          children: [
            Text(
              role,
              style: GoogleFonts.outfit(
                fontSize: 12,
                fontWeight: FontWeight.bold,
                color: Colors.grey,
              ),
            ),
            const SizedBox(height: 4),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: bubbleColor,
                borderRadius: BorderRadius.only(
                  topLeft: const Radius.circular(16),
                  topRight: const Radius.circular(16),
                  bottomLeft: role == 'Phong'
                      ? Radius.zero
                      : const Radius.circular(16),
                  bottomRight: role == 'Vy'
                      ? Radius.zero
                      : const Radius.circular(16),
                ),
                border: isActive
                    ? Border.all(color: const Color(0xFFFFC107), width: 2)
                    : null,
              ),
              child: Text(
                text,
                style: GoogleFonts.outfit(
                  fontSize: 16,
                  color: textColor,
                  height: 1.4,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
