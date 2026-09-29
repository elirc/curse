import { useState, useEffect } from 'react';
import { gameApi } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import GameCard from '../components/game/GameCard';
import './SharedGamesPage.css';

/**
 * Shared Games Page
 * Games shared with the current user
 */
function SharedGamesPage() {
    const [games, setGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadGames();
    }, []);

    const loadGames = async () => {
        try {
            setIsLoading(true);
            const response = await gameApi.getSharedGames();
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
                <LoadingSpinner message="Loading shared games..." />
            </div>
        );
    }

    return (
        <div className="container">
            <div className="shared-games-page animate-fadeIn">
                <header className="page-header">
                    <h1 className="page-title">Shared With Me</h1>
                    <p className="page-subtitle">Games your friends have shared with you</p>
                </header>

                {error && (
                    <div className="error-banner">
                        {error}
                        <button onClick={() => setError(null)}>Dismiss</button>
                    </div>
                )}

                {games.length === 0 ? (
                    <div className="empty-state">
                        <h2>No Shared Games</h2>
                        <p>When friends share games with you, they'll appear here.</p>
                    </div>
                ) : (
                    <div className="games-grid">
                        {games.map((game) => (
                            <GameCard
                                key={game.id}
                                game={game}
                                showOwner
                                showEdit={game.canEdit}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default SharedGamesPage;

