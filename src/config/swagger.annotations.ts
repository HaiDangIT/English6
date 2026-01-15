/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Register a new user
 *     description: Create a new user account with email, password, and full name
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Validation error or email already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Login user
 *     description: Authenticate user and return JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     tags:
 *       - Authentication
 *     summary: Get current user profile
 *     description: Retrieve the authenticated user's profile information
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *   put:
 *     tags:
 *       - Authentication
 *     summary: Update user profile
 *     description: Update the authenticated user's profile information
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: Nguyen Van B
 *               email:
 *                 type: string
 *                 format: email
 *                 example: newmail@example.com
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: Change user password
 *     description: Change the authenticated user's password
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 example: oldpassword123
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *                 example: newpassword123
 *     responses:
 *       200:
 *         description: Password changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Password changed successfully
 *       401:
 *         description: Unauthorized or incorrect current password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */

/**
 * @swagger
 * /api/courses/grades:
 *   get:
 *     tags:
 *       - Courses
 *     summary: Get all grades
 *     description: Retrieve a list of all available grades
 *     responses:
 *       200:
 *         description: List of grades
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Grade'
 */

/**
 * @swagger
 * /api/courses/grades/{gradeId}:
 *   get:
 *     tags:
 *       - Courses
 *     summary: Get grade by ID
 *     description: Retrieve a specific grade by its ID
 *     parameters:
 *       - in: path
 *         name: gradeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Grade ID
 *     responses:
 *       200:
 *         description: Grade details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Grade'
 *       404:
 *         description: Grade not found
 */

/**
 * @swagger
 * /api/courses/grades/{gradeId}/books:
 *   get:
 *     tags:
 *       - Courses
 *     summary: Get books by grade
 *     description: Retrieve all books for a specific grade
 *     parameters:
 *       - in: path
 *         name: gradeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Grade ID
 *     responses:
 *       200:
 *         description: List of books
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Book'
 */

/**
 * @swagger
 * /api/courses/books/{bookId}:
 *   get:
 *     tags:
 *       - Courses
 *     summary: Get book by ID
 *     description: Retrieve a specific book with its details
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Book ID
 *     responses:
 *       200:
 *         description: Book details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Book'
 *       404:
 *         description: Book not found
 */

/**
 * @swagger
 * /api/courses/books/{bookId}/units:
 *   get:
 *     tags:
 *       - Courses
 *     summary: Get units by book
 *     description: Retrieve all units for a specific book
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Book ID
 *     responses:
 *       200:
 *         description: List of units
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Unit'
 */

/**
 * @swagger
 * /api/courses/units/{unitId}:
 *   get:
 *     tags:
 *       - Courses
 *     summary: Get unit by ID
 *     description: Retrieve a specific unit with its details
 *     parameters:
 *       - in: path
 *         name: unitId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Unit ID
 *     responses:
 *       200:
 *         description: Unit details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Unit'
 *       404:
 *         description: Unit not found
 */

/**
 * @swagger
 * /api/courses/units/{unitId}/lessons:
 *   get:
 *     tags:
 *       - Courses
 *     summary: Get lessons by unit
 *     description: Retrieve all lessons for a specific unit
 *     parameters:
 *       - in: path
 *         name: unitId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Unit ID
 *     responses:
 *       200:
 *         description: List of lessons
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Lesson'
 */

/**
 * @swagger
 * /api/lessons/{lessonId}:
 *   get:
 *     tags:
 *       - Lessons
 *     summary: Get lesson by ID
 *     description: Retrieve a specific lesson with its details
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Lesson ID
 *     responses:
 *       200:
 *         description: Lesson details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Lesson'
 *       404:
 *         description: Lesson not found
 */

/**
 * @swagger
 * /api/lessons/{lessonId}/listening:
 *   get:
 *     tags:
 *       - Lessons
 *     summary: Get listening content
 *     description: Retrieve listening content (audio and transcript) for a lesson
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Lesson ID
 *     responses:
 *       200:
 *         description: Listening content
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 listeningId:
 *                   type: integer
 *                 lessonId:
 *                   type: integer
 *                 audioUrl:
 *                   type: string
 *                 transcriptText:
 *                   type: string
 *       401:
 *         description: Unauthorized - DO_LISTENING claim required
 *       404:
 *         description: Listening content not found
 */

/**
 * @swagger
 * /api/lessons/{lessonId}/progress:
 *   put:
 *     tags:
 *       - Lessons
 *     summary: Update lesson progress
 *     description: Update the user's progress for a specific lesson
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Lesson ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - completedPercent
 *             properties:
 *               completedPercent:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100
 *                 example: 75.5
 *     responses:
 *       200:
 *         description: Progress updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Progress'
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/questions/lesson/{lessonId}:
 *   get:
 *     tags:
 *       - Questions
 *     summary: Get questions by lesson
 *     description: Retrieve all questions for a specific lesson
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Lesson ID
 *     responses:
 *       200:
 *         description: List of questions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Question'
 *       401:
 *         description: Unauthorized - DO_LESSON claim required
 */

/**
 * @swagger
 * /api/questions/submit:
 *   post:
 *     tags:
 *       - Questions
 *     summary: Submit answer
 *     description: Submit an answer for a question and get automatic grading
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SubmitAnswerRequest'
 *     responses:
 *       200:
 *         description: Answer submitted and graded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubmitAnswerResponse'
 *       401:
 *         description: Unauthorized - DO_LESSON claim required
 *       404:
 *         description: Question not found
 */

/**
 * @swagger
 * /api/questions/{questionId}/result:
 *   get:
 *     tags:
 *       - Questions
 *     summary: Get question result
 *     description: Retrieve the user's answer and result for a specific question
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Question ID
 *     responses:
 *       200:
 *         description: Question result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 questionId:
 *                   type: integer
 *                 userAnswer:
 *                   type: object
 *                 isCorrect:
 *                   type: boolean
 *                 score:
 *                   type: number
 *       404:
 *         description: Result not found
 */

/**
 * @swagger
 * /api/progress/overview:
 *   get:
 *     tags:
 *       - Progress
 *     summary: Get overall progress
 *     description: Retrieve the user's overall learning progress statistics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Overall progress statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalLessons:
 *                   type: integer
 *                 completedLessons:
 *                   type: integer
 *                 totalQuestions:
 *                   type: integer
 *                 answeredQuestions:
 *                   type: integer
 *                 averageScore:
 *                   type: number
 *       401:
 *         description: Unauthorized - VIEW_PROGRESS claim required
 */

/**
 * @swagger
 * /api/progress/lessons:
 *   get:
 *     tags:
 *       - Progress
 *     summary: Get all lesson progress
 *     description: Retrieve progress for all lessons the user has started
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of lesson progress
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Progress'
 *       401:
 *         description: Unauthorized - VIEW_PROGRESS claim required
 */

/**
 * @swagger
 * /api/progress/lessons/{lessonId}:
 *   get:
 *     tags:
 *       - Progress
 *     summary: Get lesson progress
 *     description: Retrieve progress for a specific lesson
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Lesson ID
 *     responses:
 *       200:
 *         description: Lesson progress
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Progress'
 *       404:
 *         description: Progress not found
 */

/**
 * @swagger
 * /health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Health check
 *     description: Check if the API is running
 *     responses:
 *       200:
 *         description: API is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: OK
 *                 message:
 *                   type: string
 *                   example: English Learning Platform API is running
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 environment:
 *                   type: string
 *                   example: development
 */

/**
 * @swagger
 * /api/achievements:
 *   get:
 *     tags:
 *       - Achievements
 *     summary: Get all achievements
 *     description: Retrieve a list of all available achievements
 *     responses:
 *       200:
 *         description: List of achievements
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Achievement'
 *   post:
 *     tags:
 *       - Achievements
 *     summary: Create achievement
 *     description: Create a new achievement (Admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               iconUrl:
 *                 type: string
 *               requirement:
 *                 type: object
 *     responses:
 *       201:
 *         description: Achievement created
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/achievements/{achievementId}:
 *   get:
 *     tags:
 *       - Achievements
 *     summary: Get achievement by ID
 *     parameters:
 *       - in: path
 *         name: achievementId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Achievement details
 *       404:
 *         description: Achievement not found
 *   put:
 *     tags:
 *       - Achievements
 *     summary: Update achievement
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: achievementId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               iconUrl:
 *                 type: string
 *               requirement:
 *                 type: object
 *     responses:
 *       200:
 *         description: Achievement updated
 *   delete:
 *     tags:
 *       - Achievements
 *     summary: Delete achievement
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: achievementId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Achievement deleted
 */

/**
 * @swagger
 * /api/achievements/user/{userId}:
 *   get:
 *     tags:
 *       - Achievements
 *     summary: Get user achievements
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User achievements list
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UserAchievement'
 */

/**
 * @swagger
 * /api/achievements/award:
 *   post:
 *     tags:
 *       - Achievements
 *     summary: Award achievement to user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - achievementId
 *             properties:
 *               userId:
 *                 type: string
 *               achievementId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Achievement awarded
 */

/**
 * @swagger
 * /api/srs:
 *   get:
 *     tags:
 *       - SRS
 *     summary: Get all SRS items for user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of SRS items
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UserSrsItem'
 *   post:
 *     tags:
 *       - SRS
 *     summary: Create SRS item
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contentId
 *               - contentType
 *             properties:
 *               contentId:
 *                 type: string
 *               contentType:
 *                 type: string
 *                 enum: [vocabulary, grammar]
 *     responses:
 *       201:
 *         description: SRS item created
 */

/**
 * @swagger
 * /api/srs/due:
 *   get:
 *     tags:
 *       - SRS
 *     summary: Get items due for review
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Items due for review
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/UserSrsItem'
 */

/**
 * @swagger
 * /api/srs/statistics:
 *   get:
 *     tags:
 *       - SRS
 *     summary: Get SRS statistics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: SRS statistics
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SrsStatistics'
 */

/**
 * @swagger
 * /api/srs/{id}/review:
 *   post:
 *     tags:
 *       - SRS
 *     summary: Submit review result
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - quality
 *             properties:
 *               quality:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 5
 *                 description: Review quality (0-5)
 *     responses:
 *       200:
 *         description: Review recorded
 */

/**
 * @swagger
 * /api/roles:
 *   get:
 *     tags:
 *       - Roles
 *     summary: Get all roles
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of roles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Role'
 *   post:
 *     tags:
 *       - Roles
 *     summary: Create role
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Role created
 */

/**
 * @swagger
 * /api/roles/{roleId}:
 *   get:
 *     tags:
 *       - Roles
 *     summary: Get role by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Role details
 *       404:
 *         description: Role not found
 */

/**
 * @swagger
 * /api/roles/{roleId}/claims:
 *   get:
 *     tags:
 *       - Roles
 *     summary: Get role claims
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of claims for the role
 */

/**
 * @swagger
 * /api/roles/{roleId}/claims/{claimId}:
 *   post:
 *     tags:
 *       - Roles
 *     summary: Assign claim to role
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: claimId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Claim assigned
 *   delete:
 *     tags:
 *       - Roles
 *     summary: Remove claim from role
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: claimId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Claim removed
 */

/**
 * @swagger
 * /api/claims:
 *   get:
 *     tags:
 *       - Roles
 *     summary: Get all claims
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of claims
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Claim'
 *   post:
 *     tags:
 *       - Roles
 *     summary: Create claim
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *             properties:
 *               code:
 *                 type: string
 *     responses:
 *       201:
 *         description: Claim created
 */

/**
 * @swagger
 * /api/listening:
 *   get:
 *     tags:
 *       - Listening
 *     summary: Get all listening content
 *     responses:
 *       200:
 *         description: List of listening content
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/ListeningContent'
 *   post:
 *     tags:
 *       - Listening
 *     summary: Create listening content
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - lessonId
 *               - audioUrl
 *             properties:
 *               lessonId:
 *                 type: integer
 *               audioUrl:
 *                 type: string
 *               transcriptText:
 *                 type: string
 *     responses:
 *       201:
 *         description: Listening content created
 */

/**
 * @swagger
 * /api/listening/{listeningId}:
 *   get:
 *     tags:
 *       - Listening
 *     summary: Get listening content by ID
 *     parameters:
 *       - in: path
 *         name: listeningId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Listening content details
 *       404:
 *         description: Content not found
 *   put:
 *     tags:
 *       - Listening
 *     summary: Update listening content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listeningId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               audioUrl:
 *                 type: string
 *               transcriptText:
 *                 type: string
 *     responses:
 *       200:
 *         description: Listening content updated
 *   delete:
 *     tags:
 *       - Listening
 *     summary: Delete listening content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listeningId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Listening content deleted
 */

/**
 * @swagger
 * /api/listening/lesson/{lessonId}:
 *   get:
 *     tags:
 *       - Listening
 *     summary: Get listening content by lesson ID
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Listening content for the lesson
 */

// ============================================
// READING CONTENT ROUTES
// ============================================

/**
 * @swagger
 * /api/readings:
 *   get:
 *     tags:
 *       - Reading
 *     summary: Get all reading content
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of reading content
 *   post:
 *     tags:
 *       - Reading
 *     summary: Create reading content
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - lessonId
 *               - title
 *               - content
 *             properties:
 *               lessonId:
 *                 type: integer
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *               topic:
 *                 type: string
 *               difficulty:
 *                 type: string
 *                 enum: [easy, medium, hard]
 *               wordCount:
 *                 type: integer
 *               estimatedTime:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Reading content created
 */

/**
 * @swagger
 * /api/readings/{readingId}:
 *   get:
 *     tags:
 *       - Reading
 *     summary: Get reading content by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: readingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reading content details
 *   put:
 *     tags:
 *       - Reading
 *     summary: Update reading content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: readingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reading content updated
 *   delete:
 *     tags:
 *       - Reading
 *     summary: Delete reading content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: readingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reading content deleted
 */

/**
 * @swagger
 * /api/readings/lesson/{lessonId}:
 *   get:
 *     tags:
 *       - Reading
 *     summary: Get reading content by lesson ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Reading content for the lesson
 */

// ============================================
// WRITING CONTENT ROUTES
// ============================================

/**
 * @swagger
 * /api/writings:
 *   get:
 *     tags:
 *       - Writing
 *     summary: Get all writing content
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of writing content
 *   post:
 *     tags:
 *       - Writing
 *     summary: Create writing content
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - lessonId
 *               - title
 *               - prompt
 *             properties:
 *               lessonId:
 *                 type: integer
 *               title:
 *                 type: string
 *               prompt:
 *                 type: string
 *               guidelines:
 *                 type: string
 *               sampleAnswer:
 *                 type: string
 *               wordLimit:
 *                 type: integer
 *               timeLimit:
 *                 type: integer
 *               difficulty:
 *                 type: string
 *                 enum: [easy, medium, hard]
 *     responses:
 *       201:
 *         description: Writing content created
 */

/**
 * @swagger
 * /api/writings/{writingId}:
 *   get:
 *     tags:
 *       - Writing
 *     summary: Get writing content by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: writingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Writing content details
 *   put:
 *     tags:
 *       - Writing
 *     summary: Update writing content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: writingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Writing content updated
 *   delete:
 *     tags:
 *       - Writing
 *     summary: Delete writing content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: writingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Writing content deleted
 */

/**
 * @swagger
 * /api/writings/lesson/{lessonId}:
 *   get:
 *     tags:
 *       - Writing
 *     summary: Get writing content by lesson ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Writing content for the lesson
 */

// ============================================
// SPEAKING CONTENT ROUTES
// ============================================

/**
 * @swagger
 * /api/speakings:
 *   get:
 *     tags:
 *       - Speaking
 *     summary: Get all speaking content
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of speaking content
 *   post:
 *     tags:
 *       - Speaking
 *     summary: Create speaking content
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - lessonId
 *               - title
 *               - prompt
 *             properties:
 *               lessonId:
 *                 type: integer
 *               title:
 *                 type: string
 *               prompt:
 *                 type: string
 *               sampleText:
 *                 type: string
 *               sampleAudio:
 *                 type: string
 *               vocabulary:
 *                 type: string
 *               tips:
 *                 type: string
 *               difficulty:
 *                 type: string
 *                 enum: [easy, medium, hard]
 *     responses:
 *       201:
 *         description: Speaking content created
 */

/**
 * @swagger
 * /api/speakings/{speakingId}:
 *   get:
 *     tags:
 *       - Speaking
 *     summary: Get speaking content by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: speakingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Speaking content details
 *   put:
 *     tags:
 *       - Speaking
 *     summary: Update speaking content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: speakingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Speaking content updated
 *   delete:
 *     tags:
 *       - Speaking
 *     summary: Delete speaking content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: speakingId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Speaking content deleted
 */

/**
 * @swagger
 * /api/speakings/lesson/{lessonId}:
 *   get:
 *     tags:
 *       - Speaking
 *     summary: Get speaking content by lesson ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Speaking content for the lesson
 */

// ============================================
// GRAMMAR CONTENT ROUTES
// ============================================

/**
 * @swagger
 * /api/grammars:
 *   get:
 *     tags:
 *       - Grammar
 *     summary: Get all grammar content
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of grammar content
 *   post:
 *     tags:
 *       - Grammar
 *     summary: Create grammar content
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - lessonId
 *               - title
 *               - explanation
 *               - examples
 *             properties:
 *               lessonId:
 *                 type: integer
 *               title:
 *                 type: string
 *               explanation:
 *                 type: string
 *               formula:
 *                 type: string
 *               rules:
 *                 type: string
 *               examples:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Grammar content created
 */

/**
 * @swagger
 * /api/grammars/{grammarId}:
 *   get:
 *     tags:
 *       - Grammar
 *     summary: Get grammar content by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: grammarId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Grammar content details
 *   put:
 *     tags:
 *       - Grammar
 *     summary: Update grammar content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: grammarId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Grammar content updated
 *   delete:
 *     tags:
 *       - Grammar
 *     summary: Delete grammar content
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: grammarId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Grammar content deleted
 */

/**
 * @swagger
 * /api/grammars/lesson/{lessonId}:
 *   get:
 *     tags:
 *       - Grammar
 *     summary: Get grammar content by lesson ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Grammar content for the lesson
 */

// ============================================
// VOCABULARY ROUTES
// ============================================

/**
 * @swagger
 * /api/vocabularies:
 *   get:
 *     tags:
 *       - Vocabulary
 *     summary: Get all vocabularies
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of vocabularies
 *   post:
 *     tags:
 *       - Vocabulary
 *     summary: Create vocabulary
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - word
 *               - meaning
 *             properties:
 *               word:
 *                 type: string
 *               phonetic:
 *                 type: string
 *               partOfSpeech:
 *                 type: string
 *               meaning:
 *                 type: string
 *               englishDef:
 *                 type: string
 *               example:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *               audioUrl:
 *                 type: string
 *               level:
 *                 type: string
 *                 enum: [A1, A2, B1, B2, C1, C2]
 *               lessonId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Vocabulary created
 */

/**
 * @swagger
 * /api/vocabularies/{vocabularyId}:
 *   get:
 *     tags:
 *       - Vocabulary
 *     summary: Get vocabulary by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vocabularyId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Vocabulary details
 *   put:
 *     tags:
 *       - Vocabulary
 *     summary: Update vocabulary
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vocabularyId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Vocabulary updated
 *   delete:
 *     tags:
 *       - Vocabulary
 *     summary: Delete vocabulary
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vocabularyId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Vocabulary deleted
 */

/**
 * @swagger
 * /api/vocabularies/lesson/{lessonId}:
 *   get:
 *     tags:
 *       - Vocabulary
 *     summary: Get vocabularies by lesson ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: lessonId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Vocabularies for the lesson
 */

/**
 * @swagger
 * /api/vocabularies/search:
 *   get:
 *     tags:
 *       - Vocabulary
 *     summary: Search vocabularies
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search query
 *     responses:
 *       200:
 *         description: Search results
 */

// ============================================
// GAMIFICATION ROUTES
// ============================================

/**
 * @swagger
 * /api/gamification/stats:
 *   get:
 *     tags:
 *       - Gamification
 *     summary: Get user gamification stats
 *     description: Get XP, level, streak, and rank information
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User gamification stats
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 xp:
 *                   type: integer
 *                 level:
 *                   type: integer
 *                 streakCount:
 *                   type: integer
 *                 rank:
 *                   type: integer
 */

/**
 * @swagger
 * /api/gamification/xp/lesson:
 *   post:
 *     tags:
 *       - Gamification
 *     summary: Add XP for completing a lesson
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - lessonId
 *             properties:
 *               lessonId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: XP added successfully
 */

/**
 * @swagger
 * /api/gamification/xp/question:
 *   post:
 *     tags:
 *       - Gamification
 *     summary: Add XP for answering a question
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - questionId
 *               - isCorrect
 *             properties:
 *               questionId:
 *                 type: integer
 *               isCorrect:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: XP added successfully
 */

/**
 * @swagger
 * /api/gamification/streak:
 *   get:
 *     tags:
 *       - Gamification
 *     summary: Get user's current streak
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current streak information
 *   post:
 *     tags:
 *       - Gamification
 *     summary: Update user's streak
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Streak updated successfully
 */

/**
 * @swagger
 * /api/gamification/leaderboard:
 *   get:
 *     tags:
 *       - Gamification
 *     summary: Get leaderboard
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Leaderboard data
 */

/**
 * @swagger
 * /api/gamification/weekly-activity:
 *   get:
 *     tags:
 *       - Gamification
 *     summary: Get weekly activity
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Weekly activity data
 */

// ============================================
// CATEGORY ROUTES
// ============================================

/**
 * @swagger
 * /api/categories:
 *   get:
 *     tags:
 *       - Category
 *     summary: Get all categories
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of categories
 *   post:
 *     tags:
 *       - Category
 *     summary: Create category
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Category created
 */

/**
 * @swagger
 * /api/categories/{categoryId}:
 *   get:
 *     tags:
 *       - Category
 *     summary: Get category by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Category details
 *   put:
 *     tags:
 *       - Category
 *     summary: Update category
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Category updated
 *   delete:
 *     tags:
 *       - Category
 *     summary: Delete category
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Category deleted
 */

// ============================================
// UPLOAD ROUTES
// ============================================

/**
 * @swagger
 * /api/upload/audio:
 *   post:
 *     tags:
 *       - Upload
 *     summary: Upload audio file
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Audio uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 filename:
 *                   type: string
 */

/**
 * @swagger
 * /api/upload/image:
 *   post:
 *     tags:
 *       - Upload
 *     summary: Upload image file
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                 filename:
 *                   type: string
 */

export {};
