import { useState, useEffect } from 'react';
import { gameApi } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import GameCard from '../components/game/GameCard';
import './PublicGamesPage.css';

/**
 * Public Games Page
 * Browse publicly available games
 */
function PublicGamesPage() {
    const [games, setGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadGames();
    }, []);

    const loadGames = async () => {
        try {
            setIsLoading(true);
            const response = await gameApi.getPublicGames();
            setGames(response.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="container">
                <LoadingSpinner message="Loading public games..." />
            </div>
        );
    }

    return (
        <div className="container">
            <div className="public-games-page animate-fadeIn">
                <header className="page-header">
                    <h1 className="page-title">Public Games</h1>
                    <p className="page-subtitle">Games shared by the community</p>
                </header>

                {error && (
                    <div className="error-banner">
                        {error}
                        <button onClick={() => setError(null)}>Dismiss</button>
                    </div>
                )}

                {games.length === 0 ? (
                    <div className="empty-state">
                        <h2>No Public Games</h2>
                        <p>Be the first to share a game with the community!</p>
                    </div>
                ) : (
                    <div className="games-grid">
                        {games.map((game) => (
                            <GameCard key={game.id} game={game} showOwner />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default PublicGamesPage;

