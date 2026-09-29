import './ScorePanel.css';

/**
 * Score Panel Component
 * Displays all player scores
 */
function ScorePanel({ players }) {
    // Sort players by display order
    const sortedPlayers = [...players].sort((a, b) => a.displayOrder - b.displayOrder);

    const formatScore = (score) => {
        const prefix = score < 0 ? '-$' : '$';
        return `${prefix}${Math.abs(score).toLocaleString()}`;
    };

    return (
        <div className="score-panel">
            {sortedPlayers.map((player) => (
                <div key={player.id} className="player-score-card">
                    <div className="player-name-label">{player.name}</div>
                    <div className={`player-score ${player.score < 0 ? 'negative' : ''}`}>
                        {formatScore(player.score)}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ScorePanel;
