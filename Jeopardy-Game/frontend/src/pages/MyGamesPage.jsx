import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gameApi } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import GameCard from '../components/game/GameCard';
import './MyGamesPage.css';

/**
 * My Games Page
 * List of user's own games
 */
function MyGamesPage() {
    const [games, setGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadGames();
    }, []);

    const loadGames = async () => {
        try {
            setIsLoading(true);
            const response = await gameApi.getMyGames();
            setGames(response.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (gameId) => {
        if (!confirm('Are you sure you want to delete this game?')) return;

        try {
            await gameApi.delete(gameId);
            setGames(games.filter((g) => g.id !== gameId));
        } catch (err) {
            setError(err.message);
        }
    };

    if (isLoading) {
        return (
            <div className="container">
                <LoadingSpinner message="Loading your games..." />
            </div>
        );
    }

    return (
        <div className="container">
            <div className="my-games-page animate-fadeIn">
                <header className="page-header">
                    <div>
                        <h1 className="page-title">My Games</h1>
                        <p className="page-subtitle">Games you've created</p>
                    </div>
                    <Link to="/games/new" className="btn btn-gold">
                        + Create Game
                    </Link>
                </header>

                {error && (
                    <div className="error-banner">
                        {error}
                        <button onClick={() => setError(null)}>Dismiss</button>
                    </div>
                )}

                {games.length === 0 ? (
                    <div className="empty-state">
                        <h2>No Games Yet</h2>
                        <p>Create your first Jeopardy game to get started!</p>
                        <Link to="/games/new" className="btn btn-gold btn-lg">
                            Create Game
                        </Link>
                    </div>
                ) : (
                    <div className="games-grid">
                        {games.map((game) => (
                            <GameCard
                                key={game.id}
                                game={game}
                                showEdit
                                onDelete={() => handleDelete(game.id)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyGamesPage;

