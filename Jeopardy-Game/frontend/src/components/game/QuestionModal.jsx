import { useState, useEffect } from 'react';
import './QuestionModal.css';

/**
 * Question Modal Component
 * Displays the clue, shows the answer after a delay, and handles answer judging
 * 
 * LEARNING NOTES:
 * ---------------
 * This component demonstrates several key React patterns:
 * 
 * 1. CONTROLLED COMPONENT STATE: We use useState to track:
 *    - showAnswer: Whether the answer is visible (starts false, becomes true after delay)
 *    - selectedPlayer: Which player buzzed in (null until someone is selected)
 *    - answerRevealed: Tracks if answer was revealed via delay OR manual reveal
 * 
 * 2. useEffect WITH CLEANUP: We use useEffect to set a timer that auto-reveals
 *    the answer after 3 seconds. The cleanup function (return statement) clears
 *    the timer if the component unmounts before the timer fires. This prevents
 *    memory leaks and errors from updating state on unmounted components.
 * 
 * 3. CONDITIONAL RENDERING: We show different UI elements based on state:
 *    - Answer always shows after delay (answerRevealed)
 *    - Player buttons always available until question is complete
 *    - Correct/Incorrect buttons only appear when a player is selected
 */
function QuestionModal({ question, players, onClose, onCorrect, onIncorrect, onSkip }) {
    // Track if the answer text should be visible
    const [answerRevealed, setAnswerRevealed] = useState(false);
    // Track which player has buzzed in (null = no one yet)
    const [selectedPlayer, setSelectedPlayer] = useState(null);
    // Track players who answered incorrectly (they can't buzz in again)
    const [incorrectPlayers, setIncorrectPlayers] = useState([]);

    /**
     * useEffect Hook - Auto-reveal answer after delay
     * 
     * WHY WE USE THIS:
     * - We want the answer to appear automatically after 3 seconds
     * - useEffect runs after the component renders
     * - The empty dependency array [] means this only runs once when mounted
     * 
     * THE CLEANUP PATTERN:
     * - setTimeout returns a timer ID
     * - If the user closes the modal before 3 seconds, we need to cancel the timer
     * - The return function is called when the component unmounts
     * - clearTimeout prevents the timer from firing after unmount
     */
    useEffect(() => {
        const timer = setTimeout(() => {
            setAnswerRevealed(true);
        }, 3000); // 3 second delay - enough time to read the question

        // Cleanup function - runs when component unmounts
        return () => clearTimeout(timer);
    }, []); // Empty deps = only run on mount

    /**
     * Handler for when a player answers correctly
     * 
     * PATTERN: Event handler that calls parent callback
     * - We validate that a player is selected before calling the callback
     * - onCorrect is passed from the parent component (GameBoardPage)
     * - This demonstrates "lifting state up" - the parent manages scoring
     */
    const handleCorrect = () => {
        if (selectedPlayer) {
            onCorrect(selectedPlayer);
        }
    };

    /**
     * Handler for when a player answers incorrectly
     * 
     * GAME LOGIC:
     * - The player loses points (handled by parent via onIncorrect)
     * - We add them to incorrectPlayers so they can't buzz in again
     * - We clear selectedPlayer so another player can try
     * - This allows the game to continue with remaining players
     */
    const handleIncorrect = () => {
        if (selectedPlayer) {
            onIncorrect(selectedPlayer);
            // Track that this player already tried and failed
            setIncorrectPlayers([...incorrectPlayers, selectedPlayer]);
            // Deselect so another player can buzz in
            setSelectedPlayer(null);
        }
    };

    /**
     * Handler to manually reveal the answer early
     * Simple state toggle - demonstrates basic event handling
     */
    const handleRevealEarly = () => {
        setAnswerRevealed(true);
    };

    /**
     * Handler to skip/close the question
     * Uses optional chaining pattern - onSkip?.() would also work
     */
    const handleSkipAndClose = () => {
        if (onSkip) {
            onSkip();
        } else {
            onClose();
        }
    };

    /**
     * Filter out players who already answered incorrectly
     * 
     * PATTERN: Derived state via filtering
     * - We don't store this in useState because it's computed from other state
     * - Array.filter creates a new array with only matching elements
     * - Using .includes() to check if a player ID is in the incorrectPlayers array
     */
    const availablePlayers = players.filter(
        (player) => !incorrectPlayers.includes(player.id)
    );

    /**
     * Check if all players have answered incorrectly
     * If true, we should show a "No Winner" state
     */
    const allPlayersExhausted = availablePlayers.length === 0;

    return (
        <div className="modal-overlay" onClick={handleSkipAndClose}>
            {/* stopPropagation prevents clicks inside modal from closing it */}
            <div className="question-modal animate-scaleIn" onClick={(e) => e.stopPropagation()}>
                {/* Point Value Header */}
                <div className="modal-header">
                    <span className="modal-points">${question.pointValue}</span>
                    {question.isDailyDouble && (
                        <span className="daily-double-badge">DAILY DOUBLE!</span>
                    )}
                    <button className="modal-close-btn" onClick={handleSkipAndClose}>×</button>
                </div>

                {/* Clue Text - Always visible */}
                <div className="clue-container">
                    <p className="clue-text">{question.clueText}</p>
                </div>

                {/* Answer Section - Shows after delay or manual reveal */}
                {answerRevealed ? (
                    <div className="answer-container animate-fadeIn">
                        <p className="answer-label">Answer:</p>
                        <p className="answer-text">{question.answer}</p>
                    </div>
                ) : (
                    <div className="answer-countdown">
                        <button 
                            className="btn btn-outline btn-sm"
                            onClick={handleRevealEarly}
                        >
                            👁 Reveal Answer Early
                        </button>
                    </div>
                )}

                {/* Player Selection - Available until question is closed */}
                {!allPlayersExhausted && (
                    <div className="player-selection">
                        <p className="selection-label">Who buzzed in?</p>
                        <div className="player-buttons">
                            {availablePlayers.map((player) => (
                                <button
                                    key={player.id}
                                    className={`player-btn ${selectedPlayer === player.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedPlayer(player.id)}
                                    style={{ borderColor: player.color }}
                                >
                                    {player.name}
                                </button>
                            ))}
                        </div>
                        {incorrectPlayers.length > 0 && (
                            <p className="eliminated-notice">
                                {incorrectPlayers.length} player(s) already tried
                            </p>
                        )}
                    </div>
                )}

                {/* All Players Failed Notice */}
                {allPlayersExhausted && (
                    <div className="no-winner-notice">
                        <p>❌ No one got it right!</p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="modal-actions">
                    {/* Show Correct/Incorrect when a player is selected */}
                    {selectedPlayer && (
                        <>
                            <button className="btn btn-correct" onClick={handleCorrect}>
                                ✓ Correct
                            </button>
                            <button className="btn btn-incorrect" onClick={handleIncorrect}>
                                ✗ Incorrect
                            </button>
                        </>
                    )}
                    
                    {/* Skip/Close button - always available */}
                    <button className="btn btn-gold" onClick={handleSkipAndClose}>
                        {allPlayersExhausted ? 'Continue (No Winner)' : 'Skip Question'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default QuestionModal;
