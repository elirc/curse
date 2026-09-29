import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gameApi } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './GameManagementPage.css';

/**
 * Game Management Page
 * List and manage all games
 */
function GameManagementPage() {
    const [games, setGames] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadGames();
    }, []);

    const loadGames = async () => {
        try {
            setIsLoading(true);
            const response = await gameApi.getAll();
            setGames(response.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteGame = async (gameId) => {
        if (!confirm('Are you sure you want to delete this game?')) return;

        try {
            await gameApi.delete(gameId);
            setGames(games.filter(g => g.id !== gameId));
        } catch (err) {
            setError(err.message);
        }
    };

    if (isLoading) {
        return (
            <div className="container">
                <LoadingSpinner message="Loading games..." />
            </div>
        );
    }

    return (
        <div className="container">
            <div className="management-page animate-fadeIn">
                <header className="page-header">
                    <div className="header-row">
                        <div>
                            <h1 className="page-title">Manage Games</h1>
                            <p className="page-subtitle">Create, edit, and organize your games</p>
                        </div>
                        <Link to="/manage/new" className="btn btn-gold">
                            + Create New Game
                        </Link>
                    </div>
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
                        <Link to="/manage/new" className="btn btn-gold btn-lg">
                            Create Your First Game
                        </Link>
                    </div>
                ) : (
                    <div className="games-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Categories</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {games.map((game) => (
                                    <tr key={game.id}>
                                        <td>
                                            <strong>{game.title}</strong>
                                            {game.description && (
                                                <span className="game-description">{game.description}</span>
                                            )}
                                        </td>
                                        <td>{game._count?.categories || 0}</td>
                                        <td>{new Date(game.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <div className="action-buttons">
                                                <Link
                                                    to={`/manage/${game.id}`}
                                                    className="btn btn-sm btn-outline"
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    className="btn btn-sm btn-outline danger"
                                                    onClick={() => handleDeleteGame(game.id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default GameManagementPage;
