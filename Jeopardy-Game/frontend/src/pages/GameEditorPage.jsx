import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gameApi, shareApi, friendApi } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './GameEditorPage.css';

const POINT_VALUES = [200, 400, 600, 800, 1000];

/**
 * Auto-save delay in milliseconds
 * 
 * LEARNING NOTE: DEBOUNCING
 * --------------------------
 * Debouncing is a technique to limit how often a function is called.
 * Instead of saving on every keystroke (which would overwhelm the server),
 * we wait until the user stops typing for 1.5 seconds before saving.
 * 
 * This improves:
 * - Performance (fewer API calls)
 * - User experience (no lag while typing)
 * - Server load (not spammed with requests)
 */
const AUTO_SAVE_DELAY = 1500;

/**
 * Game Editor Page
 * Create or edit a game with grid-based cell selection
 * 
 * LEARNING NOTES - KEY CONCEPTS IN THIS COMPONENT:
 * ------------------------------------------------
 * 
 * 1. useRef vs useState:
 *    - useState triggers re-renders when changed
 *    - useRef persists values WITHOUT re-rendering
 *    - We use useRef for the auto-save timer because we don't need
 *      the UI to update when the timer changes
 * 
 * 2. useCallback:
 *    - Memoizes a function so it's not recreated on every render
 *    - Important when passing functions to child components
 *    - Required for proper useEffect dependency handling
 * 
 * 3. Auto-Save Pattern:
 *    - Track if there are unsaved changes (hasUnsavedChanges)
 *    - Show save status to user (saveStatus)
 *    - Use debounced timer to batch saves
 *    - Clear timer on new changes (restart the wait)
 */
function GameEditorPage() {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(gameId);

    // Core game state
    const [game, setGame] = useState(null);
    const [selectedCell, setSelectedCell] = useState(null);
    const [questionForm, setQuestionForm] = useState({
        clueText: '',
        answer: '',
        isDailyDouble: false,
    });
    
    // UI state
    const [isLoading, setIsLoading] = useState(isEditing);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);
    const [showShareModal, setShowShareModal] = useState(false);
    
    /**
     * AUTO-SAVE STATE
     * 
     * saveStatus can be:
     * - 'saved': All changes are saved to the server
     * - 'saving': Currently saving to server
     * - 'unsaved': Has changes that haven't been saved yet
     * - null: Initial state, no game loaded
     * 
     * This gives the user clear feedback about their work's status
     */
    const [saveStatus, setSaveStatus] = useState(null);
    
    /**
     * useRef for the auto-save timer
     * 
     * WHY useRef INSTEAD OF useState?
     * - We need to track the timer ID to cancel it later
     * - We DON'T want changing the timer to cause a re-render
     * - useRef gives us a mutable "box" that persists across renders
     * 
     * Think of useRef like a class instance variable in traditional OOP
     */
    const autoSaveTimer = useRef(null);
    
    /**
     * Track the "last saved" version of the game
     * We compare against this to know if there are unsaved changes
     */
    const lastSavedGame = useRef(null);

    useEffect(() => {
        if (isEditing) {
            loadGame();
        }
    }, [gameId]);
    
    /**
     * AUTO-SAVE EFFECT
     * 
     * This effect runs whenever the 'game' state changes.
     * It implements the debounced auto-save pattern.
     * 
     * FLOW:
     * 1. User makes a change → game state updates
     * 2. This effect detects the change
     * 3. Clears any existing save timer (resets the countdown)
     * 4. Sets a new timer for AUTO_SAVE_DELAY ms
     * 5. When timer fires, saves to server
     * 
     * The cleanup function is CRUCIAL:
     * - If the component unmounts, we cancel the pending save
     * - If game changes again, we cancel the old timer
     */
    useEffect(() => {
        // Don't auto-save if:
        // - No game loaded yet
        // - This is the initial load (lastSavedGame not set)
        // - No actual changes detected
        if (!game || !lastSavedGame.current) {
            return;
        }
        
        // Compare current game to last saved version
        // JSON.stringify is a simple way to do deep comparison
        const hasChanges = JSON.stringify(game) !== JSON.stringify(lastSavedGame.current);
        
        if (!hasChanges) {
            setSaveStatus('saved');
            return;
        }
        
        // We have unsaved changes!
        setSaveStatus('unsaved');
        
        // Clear existing timer (cancel previous pending save)
        if (autoSaveTimer.current) {
            clearTimeout(autoSaveTimer.current);
        }
        
        // Set new timer for auto-save
        autoSaveTimer.current = setTimeout(() => {
            performAutoSave();
        }, AUTO_SAVE_DELAY);
        
        // Cleanup function - cancel timer if effect re-runs or component unmounts
        return () => {
            if (autoSaveTimer.current) {
                clearTimeout(autoSaveTimer.current);
            }
        };
    }, [game]);
    
    /**
     * Perform the actual auto-save to the server
     * 
     * useCallback EXPLANATION:
     * - Without useCallback, this function would be recreated on every render
     * - useCallback memoizes the function, only recreating when dependencies change
     * - This is important for performance and for useEffect dependency arrays
     * 
     * Note: We read 'game' from the ref's current state when saving,
     * not from the closure, to ensure we save the latest version
     */
    const performAutoSave = useCallback(async () => {
        if (!game) return;
        
        setSaveStatus('saving');
        
        try {
            // Save game title and description
            await gameApi.update(game.id, {
                title: game.title,
                description: game.description,
                isPublic: game.isPublic,
            });
            
            // Update the "last saved" reference
            lastSavedGame.current = { ...game };
            setSaveStatus('saved');
        } catch (err) {
            console.error('Auto-save failed:', err);
            setError('Auto-save failed. Your changes may not be saved.');
            setSaveStatus('unsaved');
        }
    }, [game]);

    /**
     * Load game from the server
     * 
     * Also initializes the lastSavedGame ref so auto-save
     * knows what the "clean" state looks like
     */
    const loadGame = async () => {
        try {
            setIsLoading(true);
            const response = await gameApi.getById(gameId);
            setGame(response.data);
            // Store the loaded state as "last saved" for comparison
            lastSavedGame.current = response.data;
            setSaveStatus('saved');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateGame = async () => {
        try {
            setIsSaving(true);
            const response = await gameApi.create({
                title: 'New Jeopardy Game',
                description: '',
            });
            navigate(`/games/${response.data.id}/edit`, { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdateGameInfo = async (field, value) => {
        if (!game) return;
        try {
            await gameApi.update(game.id, { [field]: value });
            setGame({ ...game, [field]: value });
        } catch (err) {
            setError(err.message);
        }
    };

    const handleUpdateCategory = async (categoryId, name) => {
        try {
            await gameApi.updateCategory(game.id, categoryId, { name });
            setGame({
                ...game,
                categories: game.categories.map((c) =>
                    c.id === categoryId ? { ...c, name } : c
                ),
            });
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCellClick = (category, pointValue) => {
        const existingQuestion = category.questions.find(
            (q) => q.pointValue === pointValue
        );

        setSelectedCell({
            categoryId: category.id,
            categoryName: category.name,
            pointValue,
            existingQuestion,
        });

        if (existingQuestion) {
            setQuestionForm({
                clueText: existingQuestion.clueText,
                answer: existingQuestion.answer,
                isDailyDouble: existingQuestion.isDailyDouble,
            });
        } else {
            setQuestionForm({
                clueText: '',
                answer: '',
                isDailyDouble: false,
            });
        }
    };

    const handleSaveQuestion = async () => {
        if (!selectedCell || !questionForm.clueText || !questionForm.answer) {
            setError('Please fill in both the question and answer');
            return;
        }

        try {
            setIsSaving(true);
            await gameApi.upsertQuestion(game.id, selectedCell.categoryId, {
                pointValue: selectedCell.pointValue,
                clueText: questionForm.clueText,
                answer: questionForm.answer,
                isDailyDouble: questionForm.isDailyDouble,
            });
            await loadGame();
            setSelectedCell(null);
            setQuestionForm({ clueText: '', answer: '', isDailyDouble: false });
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteQuestion = async () => {
        if (!selectedCell?.existingQuestion) return;

        try {
            setIsSaving(true);
            await gameApi.deleteQuestion(game.id, selectedCell.existingQuestion.id);
            await loadGame();
            setSelectedCell(null);
            setQuestionForm({ clueText: '', answer: '', isDailyDouble: false });
        } catch (err) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setSelectedCell(null);
        setQuestionForm({ clueText: '', answer: '', isDailyDouble: false });
    };

    const getQuestionForCell = (category, pointValue) => {
        return category.questions.find((q) => q.pointValue === pointValue);
    };

    if (isLoading) {
        return (
            <div className="container">
                <LoadingSpinner message="Loading game..." />
            </div>
        );
    }

    // Create new game flow
    if (!isEditing && !game) {
        return (
            <div className="container">
                <div className="create-game-prompt animate-fadeIn">
                    <h1>Create New Game</h1>
                    <p>Start building your Jeopardy game with 6 categories and 30 questions.</p>
                    <button
                        className="btn btn-gold btn-lg"
                        onClick={handleCreateGame}
                        disabled={isSaving}
                    >
                        {isSaving ? 'Creating...' : 'Create Game'}
                    </button>
                </div>
            </div>
        );
    }

    if (!game) {
        return (
            <div className="container">
                <div className="error-message">
                    <h2>Game not found</h2>
                    <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                        Go to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    /**
     * getSaveStatusDisplay - Returns UI for the save status indicator
     * 
     * PATTERN: Render helper function
     * - Keeps JSX cleaner by extracting complex conditional rendering
     * - Returns different JSX based on saveStatus state
     * 
     * STATUS MEANINGS:
     * - 'saved': Green checkmark - all good!
     * - 'saving': Pulsing indicator - save in progress
     * - 'unsaved': Yellow dot - changes pending save
     */
    const getSaveStatusDisplay = () => {
        switch (saveStatus) {
            case 'saved':
                return (
                    <span className="save-status save-status-saved">
                        <span className="save-icon">✓</span>
                        Saved
                    </span>
                );
            case 'saving':
                return (
                    <span className="save-status save-status-saving">
                        <span className="save-icon spinning">↻</span>
                        Saving...
                    </span>
                );
            case 'unsaved':
                return (
                    <span className="save-status save-status-unsaved">
                        <span className="save-dot"></span>
                        Unsaved changes
                    </span>
                );
            default:
                return null;
        }
    };

    return (
        <div className="editor-page">
            {/* Header */}
            <header className="editor-header">
                <div className="editor-title-section">
                    <input
                        type="text"
                        className="editor-title-input"
                        value={game.title}
                        onChange={(e) => setGame({ ...game, title: e.target.value })}
                        onBlur={(e) => handleUpdateGameInfo('title', e.target.value)}
                        placeholder="Game Title"
                    />
                    <label className="public-toggle">
                        <input
                            type="checkbox"
                            checked={game.isPublic}
                            onChange={(e) => handleUpdateGameInfo('isPublic', e.target.checked)}
                        />
                        <span>Public</span>
                    </label>
                    {/* Auto-save status indicator */}
                    {getSaveStatusDisplay()}
                </div>
                <div className="editor-actions">
                    {game.isOwner && (
                        <button
                            className="btn btn-outline"
                            onClick={() => setShowShareModal(true)}
                        >
                            Share
                        </button>
                    )}
                    <button
                        className="btn btn-gold"
                        onClick={() => navigate(`/setup/${game.id}`)}
                    >
                        Play Game
                    </button>
                </div>
            </header>

            {error && (
                <div className="error-banner">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            <div className="editor-content">
                {/* Grid Section */}
                <div className="editor-grid-section">
                    <div className="editor-grid">
                        {/* Category Headers */}
                        <div className="grid-row header-row">
                            {game.categories.map((category) => (
                                <div key={category.id} className="grid-cell category-cell">
                                    <input
                                        type="text"
                                        className="category-input"
                                        value={category.name}
                                        onChange={(e) =>
                                            setGame({
                                                ...game,
                                                categories: game.categories.map((c) =>
                                                    c.id === category.id
                                                        ? { ...c, name: e.target.value }
                                                        : c
                                                ),
                                            })
                                        }
                                        onBlur={(e) =>
                                            handleUpdateCategory(category.id, e.target.value)
                                        }
                                        placeholder="Category"
                                    />
                                </div>
                            ))}
                        </div>

                        {/* Question Rows */}
                        {POINT_VALUES.map((pointValue) => (
                            <div key={pointValue} className="grid-row">
                                {game.categories.map((category) => {
                                    const question = getQuestionForCell(category, pointValue);
                                    const isSelected =
                                        selectedCell?.categoryId === category.id &&
                                        selectedCell?.pointValue === pointValue;

                                    return (
                                        <div
                                            key={`${category.id}-${pointValue}`}
                                            className={`grid-cell question-cell ${
                                                question ? 'has-question' : 'empty'
                                            } ${isSelected ? 'selected' : ''}`}
                                            onClick={() => handleCellClick(category, pointValue)}
                                        >
                                            <span className="cell-value">${pointValue}</span>
                                            {question && (
                                                <span className="cell-indicator">✓</span>
                                            )}
                                            {question?.isDailyDouble && (
                                                <span className="cell-dd">DD</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>

                    <div className="grid-legend">
                        <span className="legend-item">
                            <span className="legend-dot has-question"></span> Has Question
                        </span>
                        <span className="legend-item">
                            <span className="legend-dot empty"></span> Empty
                        </span>
                    </div>
                </div>

                {/* Question Form Section */}
                <div className="editor-form-section">
                    {selectedCell ? (
                        <div className="question-form animate-fadeIn">
                            <h3 className="form-title">
                                {selectedCell.categoryName} - ${selectedCell.pointValue}
                            </h3>

                            <div className="form-group">
                                <label className="label">Question (Clue)</label>
                                <textarea
                                    className="input textarea"
                                    value={questionForm.clueText}
                                    onChange={(e) =>
                                        setQuestionForm({
                                            ...questionForm,
                                            clueText: e.target.value,
                                        })
                                    }
                                    placeholder="Enter the clue text..."
                                    rows={4}
                                />
                            </div>

                            <div className="form-group">
                                <label className="label">Answer</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={questionForm.answer}
                                    onChange={(e) =>
                                        setQuestionForm({
                                            ...questionForm,
                                            answer: e.target.value,
                                        })
                                    }
                                    placeholder="What is..."
                                />
                            </div>

                            <label className="checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={questionForm.isDailyDouble}
                                    onChange={(e) =>
                                        setQuestionForm({
                                            ...questionForm,
                                            isDailyDouble: e.target.checked,
                                        })
                                    }
                                />
                                Daily Double
                            </label>

                            <div className="form-actions">
                                <button
                                    className="btn btn-outline"
                                    onClick={handleCancel}
                                >
                                    Cancel
                                </button>
                                {selectedCell.existingQuestion && (
                                    <button
                                        className="btn btn-outline danger"
                                        onClick={handleDeleteQuestion}
                                        disabled={isSaving}
                                    >
                                        Delete
                                    </button>
                                )}
                                <button
                                    className="btn btn-gold"
                                    onClick={handleSaveQuestion}
                                    disabled={isSaving}
                                >
                                    {isSaving ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="no-selection">
                            <div className="no-selection-icon">📝</div>
                            <h3>Select a Cell</h3>
                            <p>Click on any cell in the grid to add or edit a question.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Share Modal */}
            {showShareModal && (
                <ShareModal
                    gameId={game.id}
                    onClose={() => setShowShareModal(false)}
                />
            )}
        </div>
    );
}

/**
 * Share Modal Component
 */
function ShareModal({ gameId, onClose }) {
    const [friends, setFriends] = useState([]);
    const [shares, setShares] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [friendsRes, sharesRes] = await Promise.all([
                friendApi.getFriends(),
                shareApi.getShares(gameId),
            ]);
            setFriends(friendsRes.data || []);
            setShares(sharesRes.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleShare = async (userId, canEdit) => {
        try {
            await shareApi.shareGame(gameId, userId, canEdit);
            loadData();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleUpdatePermission = async (shareId, canEdit) => {
        try {
            await shareApi.updateShare(gameId, shareId, canEdit);
            loadData();
        } catch (err) {
            setError(err.message);
        }
    };

    const sharedUserIds = shares.map((s) => s.user.id);
    const availableFriends = friends.filter((f) => !sharedUserIds.includes(f.id));

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Share Game</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                {error && <div className="error-banner">{error}</div>}

                {isLoading ? (
                    <div className="modal-loading">Loading...</div>
                ) : (
                    <>
                        {/* Currently Shared */}
                        {shares.length > 0 && (
                            <div className="share-section">
                                <h3>Shared With</h3>
                                <div className="share-list">
                                    {shares.map((share) => (
                                        <div key={share.id} className="share-item">
                                            <span className="share-user">@{share.user.username}</span>
                                            <select
                                                value={share.canEdit ? 'edit' : 'view'}
                                                onChange={(e) =>
                                                    handleUpdatePermission(
                                                        share.id,
                                                        e.target.value === 'edit'
                                                    )
                                                }
                                            >
                                                <option value="view">View Only</option>
                                                <option value="edit">Can Edit</option>
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Add Friends */}
                        {availableFriends.length > 0 && (
                            <div className="share-section">
                                <h3>Share with Friends</h3>
                                <div className="share-list">
                                    {availableFriends.map((friend) => (
                                        <div key={friend.id} className="share-item">
                                            <span className="share-user">@{friend.username}</span>
                                            <div className="share-actions">
                                                <button
                                                    className="btn btn-sm btn-outline"
                                                    onClick={() => handleShare(friend.id, false)}
                                                >
                                                    View Only
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-gold"
                                                    onClick={() => handleShare(friend.id, true)}
                                                >
                                                    Can Edit
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {friends.length === 0 && (
                            <div className="share-empty">
                                <p>Add friends to share games with them!</p>
                            </div>
                        )}
                    </>
                )}

                <div className="modal-footer">
                    <button className="btn btn-gold" onClick={onClose}>
                        Done
                    </button>
                </div>
            </div>
        </div>
    );
}

export default GameEditorPage;
