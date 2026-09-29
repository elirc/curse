import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { sessionApi } from '../api';
import { useGame } from '../context/GameContext';
import GameBoard from '../components/game/GameBoard';
import ScorePanel from '../components/game/ScorePanel';
import QuestionModal from '../components/game/QuestionModal';
import HostControlPanel from '../components/game/HostControlPanel';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './GameBoardPage.css';

/**
 * Game Board Page
 * Main gameplay interface
 */
function GameBoardPage() {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const { state, actions } = useGame();

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [localAnswered, setLocalAnswered] = useState(new Set());

    useEffect(() => {
        loadSession();
    }, [sessionId]);

    const loadSession = async () => {
        try {
            setIsLoading(true);
            const response = await sessionApi.getById(sessionId);
            const session = response.data;

            actions.setSession(session);
            actions.setCurrentGame(session.game);
            actions.setPlayers(session.players);
            
            // Convert answered question IDs array to Set
            if (session.answeredQuestionIds) {
                setLocalAnswered(new Set(session.answeredQuestionIds));
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleQuestionSelect = (question) => {
        actions.selectQuestion(question);
    };

    const handleCloseQuestion = async () => {
        const question = state.selectedQuestion;
        if (question) {
            // Mark as answered locally
            setLocalAnswered(prev => new Set([...prev, question.id]));
            actions.markQuestionAnswered(question.id);
        }
        actions.clearQuestion();
    };

    const handleCorrectAnswer = async (playerId) => {
        const question = state.selectedQuestion;
        if (!question) return;

        try {
            await sessionApi.submitAnswer(sessionId, {
                playerId,
                questionId: question.id,
                isCorrect: true,
            });

            actions.updateScore(playerId, question.pointValue);
            handleCloseQuestion();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleIncorrectAnswer = async (playerId) => {
        const question = state.selectedQuestion;
        if (!question) return;

        try {
            await sessionApi.submitAnswer(sessionId, {
                playerId,
                questionId: question.id,
                isCorrect: false,
            });

            actions.updateScore(playerId, -question.pointValue);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleSkipQuestion = async () => {
        const question = state.selectedQuestion;
        if (!question) return;

        try {
            await sessionApi.skipQuestion(sessionId, question.id);
            handleCloseQuestion();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleEndGame = async () => {
        if (!confirm('End the game? Final scores will be shown.')) return;
        
        try {
            const result = await sessionApi.end(sessionId);
            // Show final scores
            actions.setPlayers(result.data.players);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleReturnHome = () => {
        actions.resetGame();
        navigate('/dashboard');
    };

    // Combine local answered with context answered
    const answeredQuestions = new Set([
        ...localAnswered,
        ...state.answeredQuestions,
    ]);

    if (isLoading) {
        return (
            <div className="game-loading">
                <LoadingSpinner message="Loading game..." />
            </div>
        );
    }

    if (error || !state.currentGame) {
        return (
            <div className="container">
                <div className="error-state">
                    <h2>Error Loading Game</h2>
                    <p>{error || 'Game not found'}</p>
                    <Link to="/dashboard" className="btn btn-primary">
                        Return to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    const isGameComplete = state.session?.status === 'COMPLETED';

    return (
        <div className="game-board-page">
            {isGameComplete ? (
                <div className="game-complete-overlay">
                    <div className="game-complete-modal animate-scaleIn">
                        <h2 className="complete-title">🎉 Game Over!</h2>
                        <div className="final-scores">
                            {state.players
                                .sort((a, b) => b.score - a.score)
                                .map((player, index) => (
                                    <div
                                        key={player.id}
                                        className={`final-score-row ${index === 0 ? 'winner' : ''}`}
                                    >
                                        <span className="rank">
                                            {index === 0 ? '👑' : `#${index + 1}`}
                                        </span>
                                        <span className="name">{player.name}</span>
                                        <span className="score">${player.score.toLocaleString()}</span>
                                    </div>
                                ))}
                        </div>
                        <button className="btn btn-gold btn-lg" onClick={handleReturnHome}>
                            Return to Dashboard
                        </button>
                    </div>
                </div>
            ) : (
                <>
                    <div className="game-layout">
                        <GameBoard
                            categories={state.currentGame.categories}
                            answeredQuestions={answeredQuestions}
                            onQuestionSelect={handleQuestionSelect}
                        />

                        <ScorePanel players={state.players} />
                    </div>

                    <HostControlPanel
                        players={state.players}
                        onEndGame={handleEndGame}
                    />

                    {state.selectedQuestion && (
                        <QuestionModal
                            question={state.selectedQuestion}
                            players={state.players}
                            onClose={handleCloseQuestion}
                            onCorrect={handleCorrectAnswer}
                            onIncorrect={handleIncorrectAnswer}
                            onSkip={handleSkipQuestion}
                        />
                    )}
                </>
            )}
        </div>
    );
}

export default GameBoardPage;
