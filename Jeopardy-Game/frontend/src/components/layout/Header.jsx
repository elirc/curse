import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

/**
 * Header Component
 * Main navigation header with user menu
 */
function Header() {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [showMenu, setShowMenu] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
        setShowMenu(false);
    };

    return (
        <header className="header">
            <div className="header-container">
                <Link to={isAuthenticated ? '/dashboard' : '/'} className="logo">
                    <span className="logo-icon">🎯</span>
                    <span className="logo-text">Jeopardy!</span>
                </Link>

                <nav className="nav-links">
                    {isAuthenticated ? (
                        <>
                            <Link to="/dashboard" className="nav-link">Dashboard</Link>
                            <Link to="/games" className="nav-link">My Games</Link>
                            <Link to="/games/public" className="nav-link">Browse</Link>
                            <Link to="/friends" className="nav-link">Friends</Link>
                        </>
                    ) : (
                        <>
                            <Link to="/games/public" className="nav-link">Browse Games</Link>
                        </>
                    )}
                </nav>

                <div className="header-actions">
                    {isAuthenticated ? (
                        <div className="user-menu-container">
                            <button
                                className="user-menu-trigger"
                                onClick={() => setShowMenu(!showMenu)}
                            >
                                <span className="user-avatar">
                                    {user?.avatarUrl ? (
                                        <img src={user.avatarUrl} alt={user.username} />
                                    ) : (
                                        user?.username?.charAt(0).toUpperCase()
                                    )}
                                </span>
                                <span className="user-name">@{user?.username}</span>
                                <span className="dropdown-arrow">▼</span>
                            </button>

                            {showMenu && (
                                <>
                                    <div
                                        className="menu-backdrop"
                                        onClick={() => setShowMenu(false)}
                                    />
                                    <div className="user-menu">
                                        <div className="menu-header">
                                            <span className="menu-email">{user?.email}</span>
                                        </div>
                                        <Link
                                            to="/games/new"
                                            className="menu-item"
                                            onClick={() => setShowMenu(false)}
                                        >
                                            ➕ Create Game
                                        </Link>
                                        <Link
                                            to="/games/shared"
                                            className="menu-item"
                                            onClick={() => setShowMenu(false)}
                                        >
                                            📥 Shared With Me
                                        </Link>
                                        <div className="menu-divider" />
                                        <button className="menu-item logout" onClick={handleLogout}>
                                            🚪 Logout
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-outline btn-sm">
                                Sign In
                            </Link>
                            <Link to="/register" className="btn btn-gold btn-sm">
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Header;
