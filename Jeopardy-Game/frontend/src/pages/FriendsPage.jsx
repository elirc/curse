import { useState, useEffect } from 'react';
import { friendApi, userApi } from '../api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import './FriendsPage.css';

/**
 * Friends Page
 * Manage friends and friend requests
 */
function FriendsPage() {
    const [friends, setFriends] = useState([]);
    const [requests, setRequests] = useState({ received: [], sent: [] });
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery.length >= 2) {
                searchUsers();
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const loadData = async () => {
        try {
            setIsLoading(true);
            const [friendsRes, requestsRes] = await Promise.all([
                friendApi.getFriends(),
                friendApi.getRequests(),
            ]);
            setFriends(friendsRes.data || []);
            setRequests(requestsRes.data || { received: [], sent: [] });
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const searchUsers = async () => {
        try {
            setIsSearching(true);
            const response = await userApi.search(searchQuery);
            setSearchResults(response.data || []);
        } catch (err) {
            console.error('Search error:', err);
        } finally {
            setIsSearching(false);
        }
    };

    const handleSendRequest = async (userId) => {
        try {
            await friendApi.sendRequest(userId);
            setSuccessMessage('Friend request sent!');
            setSearchQuery('');
            setSearchResults([]);
            loadData();
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleAcceptRequest = async (requestId) => {
        try {
            await friendApi.acceptRequest(requestId);
            setSuccessMessage('Friend request accepted!');
            loadData();
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeclineRequest = async (requestId) => {
        try {
            await friendApi.declineRequest(requestId);
            loadData();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleRemoveFriend = async (friendId) => {
        if (!confirm('Remove this friend? They will lose access to your shared games.')) {
            return;
        }
        try {
            await friendApi.removeFriend(friendId);
            loadData();
        } catch (err) {
            setError(err.message);
        }
    };

    const isFriend = (userId) => friends.some((f) => f.id === userId);
    const hasPendingRequest = (userId) =>
        requests.sent.some((r) => r.receiver.id === userId) ||
        requests.received.some((r) => r.sender.id === userId);

    if (isLoading) {
        return (
            <div className="container">
                <LoadingSpinner message="Loading friends..." />
            </div>
        );
    }

    return (
        <div className="container">
            <div className="friends-page animate-fadeIn">
                <header className="page-header">
                    <h1 className="page-title">Friends</h1>
                    <p className="page-subtitle">Manage your friends and share games</p>
                </header>

                {error && (
                    <div className="error-banner">
                        {error}
                        <button onClick={() => setError(null)}>Dismiss</button>
                    </div>
                )}

                {successMessage && (
                    <div className="success-banner">
                        {successMessage}
                    </div>
                )}

                {/* Search Section */}
                <section className="search-section">
                    <h2 className="section-title">Add Friends</h2>
                    <div className="search-box">
                        <input
                            type="text"
                            className="input"
                            placeholder="Search users by username..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {isSearching && <span className="search-loading">Searching...</span>}
                    </div>

                    {searchResults.length > 0 && (
                        <div className="search-results">
                            {searchResults.map((user) => (
                                <div key={user.id} className="user-card">
                                    <div className="user-avatar">
                                        {user.avatarUrl ? (
                                            <img src={user.avatarUrl} alt={user.username} />
                                        ) : (
                                            <span>{user.username.charAt(0).toUpperCase()}</span>
                                        )}
                                    </div>
                                    <span className="user-name">@{user.username}</span>
                                    {isFriend(user.id) ? (
                                        <span className="badge badge-success">Friend</span>
                                    ) : hasPendingRequest(user.id) ? (
                                        <span className="badge badge-pending">Pending</span>
                                    ) : (
                                        <button
                                            className="btn btn-sm btn-gold"
                                            onClick={() => handleSendRequest(user.id)}
                                        >
                                            Add Friend
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Pending Requests */}
                {requests.received.length > 0 && (
                    <section className="requests-section">
                        <h2 className="section-title">
                            Friend Requests
                            <span className="badge badge-count">{requests.received.length}</span>
                        </h2>
                        <div className="requests-list">
                            {requests.received.map((request) => (
                                <div key={request.id} className="request-card">
                                    <div className="user-avatar">
                                        {request.sender.avatarUrl ? (
                                            <img src={request.sender.avatarUrl} alt={request.sender.username} />
                                        ) : (
                                            <span>{request.sender.username.charAt(0).toUpperCase()}</span>
                                        )}
                                    </div>
                                    <span className="user-name">@{request.sender.username}</span>
                                    <div className="request-actions">
                                        <button
                                            className="btn btn-sm btn-gold"
                                            onClick={() => handleAcceptRequest(request.id)}
                                        >
                                            Accept
                                        </button>
                                        <button
                                            className="btn btn-sm btn-outline"
                                            onClick={() => handleDeclineRequest(request.id)}
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Friends List */}
                <section className="friends-section">
                    <h2 className="section-title">
                        Your Friends
                        <span className="badge badge-count">{friends.length}</span>
                    </h2>

                    {friends.length === 0 ? (
                        <div className="empty-state">
                            <p>You haven't added any friends yet.</p>
                            <p className="text-muted">Search for users above to get started!</p>
                        </div>
                    ) : (
                        <div className="friends-grid">
                            {friends.map((friend) => (
                                <div key={friend.id} className="friend-card">
                                    <div className="user-avatar large">
                                        {friend.avatarUrl ? (
                                            <img src={friend.avatarUrl} alt={friend.username} />
                                        ) : (
                                            <span>{friend.username.charAt(0).toUpperCase()}</span>
                                        )}
                                    </div>
                                    <span className="user-name">@{friend.username}</span>
                                    <button
                                        className="btn btn-sm btn-outline danger"
                                        onClick={() => handleRemoveFriend(friend.id)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default FriendsPage;

