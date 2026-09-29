/**
 * ============================================
 * AUTHENTICATION SERVICE - THE "SECURITY GUARD"
 * ============================================
 *
 * This file handles ALL user authentication logic.
 * Think of it as the security guard who checks IDs at the door.
 *
 * WHAT THIS SERVICE DOES:
 * - User registration (create new accounts)
 * - User login (verify credentials)
 * - Google OAuth (social login)
 * - Password reset (forgot password flow)
 *
 * WHY A SEPARATE SERVICE?
 * - Keeps authentication logic organized in one place
 * - Can be reused by different controllers
 * - Easy to test independently
 * - Follows "separation of concerns" principle
 *
 * SECURITY PRINCIPLES USED:
 * - Never store plain text passwords (always hash them)
 * - Use secure tokens for sessions
 * - Validate all input data
 * - Don't reveal too much information in errors
 */

/**
 * IMPORT OUR TOOLS
 *
 * These are helper functions we wrote in other files.
 * They handle the "hard" security stuff so we don't have to here.
 */
const prisma = require('../config/database');  // Database access
const { hashPassword, comparePassword, generateResetToken } = require('../utils/password');  // Password security
const { generateToken } = require('../utils/jwt');  // Token creation

/**
 * REGISTER FUNCTION - Create a new user account
 *
 * This is what happens when someone clicks "Sign Up" on our website.
 * We need to be VERY careful here - we're creating permanent user accounts!
 *
 * STEPS WE TAKE:
 * 1. Validate that email/username aren't already taken
 * 2. Securely hash the password (never store plain text!)
 * 3. Save user to database
 * 4. Generate a login token (so they don't have to login again)
 * 5. Return user info + token
 *
 * WHY THESE VALIDATIONS?
 * - Email uniqueness: One email = one account (for password resets, etc.)
 * - Username uniqueness: Usernames must be unique for @ mentions, etc.
 *
 * WHY HASH PASSWORDS?
 * - If database gets hacked, passwords are still safe
 * - bcrypt adds "salt" to make rainbow table attacks impossible
 */
const register = async ({ email, username, password }) => {
    /**
     * STEP 1: CHECK FOR DUPLICATE EMAIL
     *
     * PROBLEM: Two people can't have the same email address
     * SOLUTION: Search database for existing email
     *
     * WHY? Email is used for password resets, notifications, etc.
     * We need to know it belongs to exactly one person.
     */
    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
        throw new Error('Email already registered');
    }

    /**
     * STEP 2: CHECK FOR DUPLICATE USERNAME
     *
     * PROBLEM: Usernames must be unique for identification
     * SOLUTION: Search database for existing username
     *
     * WHY? Usernames appear in URLs, friend lists, game credits, etc.
     * They need to be unique identifiers.
     */
    const existingUsername = await prisma.user.findUnique({ where: { username } });
    if (existingUsername) {
        throw new Error('Username already taken');
    }

    /**
     * STEP 3: SECURE THE PASSWORD
     *
     * PROBLEM: Storing plain text passwords is dangerous
     * SOLUTION: Hash the password using bcrypt
     *
     * hashPassword() does:
     * - Adds random "salt" to prevent rainbow table attacks
     * - Uses bcrypt algorithm (slow, secure)
     * - Returns a long, random-looking string
     *
     * EXAMPLE: "mypassword" → "$2b$10$8K1p/5w4c9d6f2g1h3j4k..."
     */
    const passwordHash = await hashPassword(password);

    /**
     * STEP 4: CREATE THE USER IN DATABASE
     *
     * PROBLEM: We need to save user permanently
     * SOLUTION: Insert new record into users table
     *
     * WHY SELECT SPECIFIC FIELDS?
     * - Security: Don't return password hash to frontend
     * - Performance: Only fetch what we need
     * - Privacy: avatarUrl, createdAt are safe to share
     */
    const user = await prisma.user.create({
        data: {
            email,
            username,
            passwordHash,  // The hashed password, not the original!
        },
        select: {  // Only return these safe fields
            id: true,
            email: true,
            username: true,
            avatarUrl: true,
            createdAt: true,
        },
    });

    /**
     * STEP 5: GENERATE LOGIN TOKEN
     *
     * PROBLEM: User just registered, they shouldn't have to login again
     * SOLUTION: Create a JWT token for immediate authentication
     *
     * generateToken() creates a secure token containing user info
     * Frontend will store this token and send it with future requests
     */
    const token = generateToken(user);

    /**
     * STEP 6: RETURN SUCCESS RESPONSE
     *
     * What we return to the frontend:
     * - user: Safe user information (no password!)
     * - token: JWT for authentication
     *
     * Frontend will:
     * - Store token in localStorage/cookies
     * - Redirect to dashboard
     * - Show "Welcome [username]!" message
     */
    return { user, token };
};

/**
 * LOGIN FUNCTION - Verify credentials and start session
 *
 * This runs when someone enters email/username + password and clicks "Login".
 * We need to be careful NOT to reveal too much information in errors.
 *
 * STEPS WE TAKE:
 * 1. Find user by email OR username (flexible login)
 * 2. Verify user exists and has a password (not OAuth-only)
 * 3. Compare provided password with stored hash
 * 4. Generate authentication token
 * 5. Return user info + token
 *
 * SECURITY NOTES:
 * - Always return same error message ("Invalid credentials")
 * - Never say "email not found" vs "wrong password"
 * - This prevents attackers from discovering valid emails
 */
const login = async ({ emailOrUsername, password }) => {
    /**
     * STEP 1: FIND USER BY EMAIL OR USERNAME
     *
     * PROBLEM: Users might login with email OR username
     * SOLUTION: Search for either one using Prisma's OR operator
     *
     * WHY FLEXIBLE LOGIN?
     * - Some people forget if they used email or username
     * - Better user experience
     * - Common in modern apps (GitHub, Twitter, etc.)
     *
     * PRISMA OR SYNTAX:
     * OR: [{ email: value }, { username: value }]
     * Means "find records where email=value OR username=value"
     */
    const user = await prisma.user.findFirst({
        where: {
            OR: [
                { email: emailOrUsername },     // Try email first
                { username: emailOrUsername },  // Then try username
            ],
        },
    });

    /**
     * STEP 2: VALIDATE USER EXISTS
     *
     * PROBLEM: What if email/username doesn't exist?
     * SOLUTION: Check if user was found AND has a password
     *
     * WHY CHECK passwordHash?
     * - OAuth users (Google login) might not have passwords
     * - We only want users who can login with passwords
     *
     * SECURITY: Same error for "user not found" and "no password"
     * Attackers can't tell if an email exists in our system.
     */
    if (!user || !user.passwordHash) {
        throw new Error('Invalid credentials');
    }

    /**
     * STEP 3: VERIFY PASSWORD
     *
     * PROBLEM: How do we check if password is correct?
     * SOLUTION: Use bcrypt to compare plain text with hash
     *
     * comparePassword() does:
     * - Extracts salt from the hash
     * - Hashes the provided password with same salt
     * - Compares the results
     *
     * WHY NOT user.password === input?
     * - Passwords are hashed, so we can't compare directly
     * - Hashing is one-way (can't "unhash" to get original)
     */
    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
        throw new Error('Invalid credentials');
    }

    /**
     * STEP 4: GENERATE AUTHENTICATION TOKEN
     *
     * PROBLEM: How does user stay logged in for future requests?
     * SOLUTION: Create a JWT token they can use in future API calls
     *
     * generateToken() creates a secure, signed token containing:
     * - User ID, email, username
     * - Expiration time (usually 24 hours)
     * - Digital signature (prevents tampering)
     */
    const token = generateToken(user);

    /**
     * STEP 5: RETURN SUCCESS RESPONSE
     *
     * Same pattern as register - return user info + token.
     * Frontend will store token and use it for authenticated requests.
     *
     * WHY NOT RETURN PASSWORD?
     * - Security: Never send sensitive data to frontend
     * - Privacy: Frontend doesn't need the password hash
     */
    return {
        user: {
            id: user.id,
            email: user.email,
            username: user.username,
            avatarUrl: user.avatarUrl,
        },
        token,
    };
};

/**
 * GOOGLE OAUTH FUNCTION - "Login with Google" feature
 *
 * This handles the "Continue with Google" button.
 * Google sends us user info, we either login existing user or create new one.
 *
 * GOOGLE OAUTH FLOW:
 * 1. User clicks "Login with Google"
 * 2. Redirected to Google, grants permission
 * 3. Google redirects back with authorization code
 * 4. Frontend exchanges code for user info (googleId, email, name)
 * 5. Frontend calls our API with this user info
 * 6. We handle login/register logic here
 *
 * WHY IS THIS COMPLEX?
 * - Need to handle existing users linking Google accounts
 * - Need to handle completely new users
 * - Need to generate unique usernames
 * - No password needed (Google handles authentication)
 */
const googleAuth = async ({ googleId, email, name, avatarUrl }) => {
    /**
     * STEP 1: CHECK IF GOOGLE ACCOUNT ALREADY LINKED
     *
     * PROBLEM: User might have logged in with Google before
     * SOLUTION: Search for existing user with this googleId
     *
     * WHY googleId?
     * - Unique identifier from Google (different from our user.id)
     * - Never changes for a Google account
     * - Secure way to identify returning Google users
     */
    let user = await prisma.user.findUnique({ where: { googleId } });

    if (!user) {
        /**
         * STEP 2: GOOGLE ID NOT FOUND - CHECK EMAIL
         *
         * PROBLEM: User might have registered with email/password first
         * SOLUTION: Look for existing account with same email
         *
         * WHY LINK ACCOUNTS?
         * - User can login with either email/password OR Google
         * - Prevents duplicate accounts
         * - Better user experience
         */
        user = await prisma.user.findUnique({ where: { email } });

        if (user) {
            /**
             * STEP 3A: EMAIL EXISTS - LINK GOOGLE ACCOUNT
             *
             * This user registered with email/password before.
             * Now they're logging in with Google for the first time.
             * We link their Google account to their existing account.
             */
            user = await prisma.user.update({
                where: { id: user.id },
                data: {
                    googleId,                                    // Link Google account
                    avatarUrl: avatarUrl || user.avatarUrl,     // Update avatar if Google has one
                },
            });
        } else {
            /**
             * STEP 3B: EMAIL DOESN'T EXIST - CREATE NEW USER
             *
             * Completely new user - first time using our app.
             * We need to create an account using Google info.
             */
            const username = await generateUniqueUsername(name || email.split('@')[0]);
            user = await prisma.user.create({
                data: {
                    email,
                    username,      // Generated from name or email
                    googleId,      // Link Google account
                    avatarUrl,     // Profile picture from Google
                },
            });
        }
    }

    /**
     * STEP 4: GENERATE TOKEN (SAME AS NORMAL LOGIN)
     *
     * Whether existing or new user, we generate a JWT token.
     * This allows them to make authenticated API calls.
     */
    const token = generateToken(user);

    /**
     * STEP 5: RETURN SUCCESS RESPONSE
     *
     * Same format as regular login - user info + token.
     * Frontend treats Google login exactly like email login.
     */
    return {
        user: {
            id: user.id,
            email: user.email,
            username: user.username,
            avatarUrl: user.avatarUrl,
        },
        token,
    };
};

/**
 * Request password reset
 */
const requestPasswordReset = async (email) => {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        // Don't reveal if email exists
        return { message: 'If this email exists, a reset link has been sent' };
    }

    // Invalidate existing reset tokens
    await prisma.passwordReset.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
    });

    // Create new reset token
    const token = generateResetToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.passwordReset.create({
        data: {
            userId: user.id,
            token,
            expiresAt,
        },
    });

    // In production, send email here
    console.log(`Password reset link: /reset-password?token=${token}`);

    return { message: 'If this email exists, a reset link has been sent', token }; // token returned for dev
};

/**
 * Reset password with token
 */
const resetPassword = async (token, newPassword) => {
    const reset = await prisma.passwordReset.findUnique({
        where: { token },
        include: { user: true },
    });

    if (!reset || reset.usedAt || reset.expiresAt < new Date()) {
        throw new Error('Invalid or expired reset token');
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.$transaction([
        prisma.user.update({
            where: { id: reset.userId },
            data: { passwordHash },
        }),
        prisma.passwordReset.update({
            where: { id: reset.id },
            data: { usedAt: new Date() },
        }),
    ]);

    return { message: 'Password reset successfully' };
};

/**
 * Generate unique username from name
 */
const generateUniqueUsername = async (baseName) => {
    const sanitized = baseName.toLowerCase().replace(/[^a-z0-9]/g, '');
    let username = sanitized;
    let counter = 1;

    while (await prisma.user.findUnique({ where: { username } })) {
        username = `${sanitized}${counter}`;
        counter++;
    }

    return username;
};

module.exports = {
    register,
    login,
    googleAuth,
    requestPasswordReset,
    resetPassword,
};

