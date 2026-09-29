import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { gameApi } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import GameCard from '../components/game/GameCard';
import './DashboardPage.css';

/**
 * Dashboard Page
 * User's main hub after login
 */
function DashboardPage() {
    const { user } = useAuth();
    const [myGames, setMyGames] = useState([]);
    const [sharedGames, setSharedGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadGames();
    }, []);

    const loadGames = async () => {
        try {
            setIsLoading(true);
            const [myResponse, sharedResponse] = await Promise.all([
                gameApi.getMyGames(),
                gameApi.getSharedGames(),
            ]);
            setMyGames(myResponse.data || []);
            setSharedGames(sharedResponse.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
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
            <div className="dashboard-page animate-fadeIn">
                {/* Welcome Section */}
                <header className="dashboard-header">
                    <div className="welcome-section">
                        <h1 className="welcome-title">
                            Welcome back, <span className="text-gold">{user?.username}</span>!
                        </h1>
                        <p className="welcome-subtitle">Ready to play some Jeopardy?</p>
                    </div>
                    <div className="header-actions">
                        <Link to="/games/new" className="btn btn-gold">
                            + Create Game
                        </Link>
                    </div>
                </header>

                {error && (
                    <div className="error-banner">
                        {error}
                        <button onClick={() => setError(null)}>Dismiss</button>
                    </div>
                )}

                {/* Quick Actions */}
                <section className="quick-actions">
                    <Link to="/games/public" className="action-card">
                        <span className="action-icon">🌍</span>
                        <span className="action-label">Browse Public Games</span>
                    </Link>
                    <Link to="/friends" className="action-card">
                        <span className="action-icon">👥</span>
                        <span className="action-label">Manage Friends</span>
                    </Link>
                </section>

                {/* My Games */}
                <section className="games-section">
                    <div className="section-header">
                        <h2 className="section-title">My Games</h2>
                        <Link to="/games" className="section-link">View all →</Link>
                    </div>

                    {myGames.length === 0 ? (
                        <div className="empty-state">
                            <p>You haven't created any games yet.</p>
                            <Link to="/games/new" className="btn btn-outline">
                                Create your first game
                            </Link>
                        </div>
                    ) : (
                        <div className="games-grid">
                            {myGames.slice(0, 4).map((game) => (
                                <GameCard key={game.id} game={game} showEdit />
                            ))}
                        </div>
                    )}
                </section>

                {/* Shared With Me */}
                <section className="games-section">
                    <div className="section-header">
                        <h2 className="section-title">Shared With Me</h2>
                        <Link to="/games/shared" className="section-link">View all →</Link>
                    </div>

                    {sharedGames.length === 0 ? (
                        <div className="empty-state">
                            <p>No games have been shared with you yet.</p>
                            <Link to="/friends" className="btn btn-outline">
                                Add friends to get started
                            </Link>
                        </div>
                    ) : (
                        <div className="games-grid">
                            {sharedGames.slice(0, 4).map((game) => (
                                <GameCard key={game.id} game={game} showOwner />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default DashboardPage;

