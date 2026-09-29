import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { gameApi, sessionApi } from '../api';
import { useGame } from '../context/GameContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './GameSetupPage.css';

/**
 * Game Setup Page
 * Add players before starting the game
 */
function GameSetupPage() {
    const { gameId } = useParams();
    const navigate = useNavigate();
    const { actions } = useGame();

    const [game, setGame] = useState(null);
    const [session, setSession] = useState(null);
    const [players, setPlayers] = useState([]);
    const [newPlayerName, setNewPlayerName] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isStarting, setIsStarting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadGame();
    }, [gameId]);

    const loadGame = async () => {
        try {
            setIsLoading(true);
            const response = await gameApi.getById(gameId);
            setGame(response.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddPlayer = async () => {
        const name = newPlayerName.trim();
        if (!name) return;

        try {
            // Create session if not exists
            if (!session) {
                const sessionResponse = await sessionApi.create(gameId);
                setSession(sessionResponse.data);
                
                const playerResponse = await sessionApi.addPlayer(
                    sessionResponse.data.id,
                    { name }
                );
                setPlayers([playerResponse.data]);
            } else {
                const playerResponse = await sessionApi.addPlayer(session.id, { name });
                setPlayers([...players, playerResponse.data]);
            }
            
            setNewPlayerName('');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleRemovePlayer = async (playerId) => {
        try {
            await sessionApi.removePlayer(session.id, playerId);
            setPlayers(players.filter((p) => p.id !== playerId));
        } catch (err) {
            setError(err.message);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleAddPlayer();
        }
    };

    const handleStartGame = async () => {
        if (players.length < 1) {
            setError('Add at least one player to start');
            return;
        }

        try {
            setIsStarting(true);

            // Start the session
            await sessionApi.start(session.id);

            // Update context
            actions.setCurrentGame(game);
            actions.setSession(session);
            actions.setPlayers(players);

            // Navigate to game board
            navigate(`/play/${session.id}`);
        } catch (err) {
            setError(err.message);
            setIsStarting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="container">
                <LoadingSpinner message="Loading game..." />
            </div>
        );
    }

    if (!game) {
        return (
            <div className="container">
                <div className="error-state">
                    <h2>Game Not Found</h2>
                    <p>The requested game could not be found.</p>
                    <Link to="/dashboard" className="btn btn-primary">
                        Go to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container">
            <div className="setup-page animate-fadeIn">
                <header className="page-header">
                    <h1 className="page-title">{game.title}</h1>
                    <p className="page-subtitle">Add players to begin</p>
                </header>

                {error && (
                    <div className="error-banner">
                        {error}
                        <button onClick={() => setError(null)}>×</button>
                    </div>
                )}

                <div className="setup-content">
                    {/* Add Player Form */}
                    <div className="add-player-section">
                        <h2>Add Players</h2>
                        <div className="add-player-form">
                            <input
                                type="text"
                                className="input"
                                placeholder="Enter player name"
                                value={newPlayerName}
                                onChange={(e) => setNewPlayerName(e.target.value)}
                                onKeyPress={handleKeyPress}
                                maxLength={20}
                            />
                            <button
                                className="btn btn-gold"
                                onClick={handleAddPlayer}
                                disabled={!newPlayerName.trim()}
                            >
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Players List */}
                    <div className="players-section">
                        <h2>Players ({players.length})</h2>
                        {players.length === 0 ? (
                            <div className="empty-players">
                                <p>No players added yet</p>
                            </div>
                        ) : (
                            <div className="players-list">
                                {players.map((player, index) => (
                                    <div
                                        key={player.id}
                                        className="player-card"
                                        style={{ borderLeftColor: player.color }}
                                    >
                                        <span className="player-number">{index + 1}</span>
                                        <span className="player-name">{player.name}</span>
                                        <button
                                            className="remove-btn"
                                            onClick={() => handleRemovePlayer(player.id)}
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Start Button */}
                    <div className="setup-actions">
                        <Link to="/dashboard" className="btn btn-outline">
                            Cancel
                        </Link>
                        <button
                            className="btn btn-gold btn-lg"
                            onClick={handleStartGame}
                            disabled={players.length === 0 || isStarting}
                        >
                            {isStarting ? 'Starting...' : `Start Game (${players.length} players)`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default GameSetupPage;
