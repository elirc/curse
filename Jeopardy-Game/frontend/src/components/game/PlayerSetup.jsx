import { useState } from 'react';
import './PlayerSetup.css';

/**
 * Player Setup Component
 * Add and manage players before starting a game
 */
function PlayerSetup({ players, onAddPlayer, onRemovePlayer }) {
    const [newPlayerName, setNewPlayerName] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (newPlayerName.trim()) {
            onAddPlayer(newPlayerName.trim());
            setNewPlayerName('');
        }
    };

    return (
        <div className="player-setup">
            <h2 className="section-title">Players</h2>

            <form onSubmit={handleSubmit} className="add-player-form">
                <input
                    type="text"
                    className="input"
                    value={newPlayerName}
                    onChange={(e) => setNewPlayerName(e.target.value)}
                    placeholder="Enter player name"
                    maxLength={50}
                />
                <button type="submit" className="btn btn-primary" disabled={!newPlayerName.trim()}>
                    Add Player
                </button>
            </form>

            {players.length === 0 ? (
                <p className="text-muted text-center">No players added yet</p>
            ) : (
                <ul className="player-list">
                    {players.map((player, index) => (
                        <li key={player.id} className="player-item">
                            <div className="player-info">
                                <span className="player-number">{index + 1}</span>
                                <span className="player-name">{player.name}</span>
                            </div>
                            <button
                                className="btn-remove"
                                onClick={() => onRemovePlayer(player.id)}
                                aria-label={`Remove ${player.name}`}
                            >
                                ✕
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <p className="player-count">
                {players.length} player{players.length !== 1 ? 's' : ''} added
            </p>
        </div>
    );
}

export default PlayerSetup;
