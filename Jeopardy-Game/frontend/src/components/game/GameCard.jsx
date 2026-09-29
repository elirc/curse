import { Link } from 'react-router-dom';
import './GameCard.css';

/**
 * Game Card Component
 * Displays a game in a card format
 */
function GameCard({ game, showEdit, showOwner, onDelete }) {
    const categoryCount = game._count?.categories || game.categories?.length || 0;

    return (
        <div className="game-card">
            <div className="game-card-header">
                <h3 className="game-card-title">{game.title}</h3>
                {game.isPublic && <span className="public-badge">Public</span>}
            </div>

            {game.description && (
                <p className="game-card-description">{game.description}</p>
            )}

            <div className="game-card-meta">
                <span className="meta-item">
                    📋 {categoryCount} categories
                </span>
                {showOwner && game.owner && (
                    <span className="meta-item">
                        👤 @{game.owner.username}
                    </span>
                )}
                {game.canEdit !== undefined && (
                    <span className={`meta-item ${game.canEdit ? 'can-edit' : 'view-only'}`}>
                        {game.canEdit ? '✏️ Can Edit' : '👁️ View Only'}
                    </span>
                )}
            </div>

            <div className="game-card-actions">
                <Link to={`/setup/${game.id}`} className="btn btn-gold btn-sm">
                    Play
                </Link>
                {showEdit && (
                    <Link to={`/games/${game.id}/edit`} className="btn btn-outline btn-sm">
                        Edit
                    </Link>
                )}
                {onDelete && (
                    <button
                        className="btn btn-outline btn-sm danger"
                        onClick={onDelete}
                    >
                        Delete
                    </button>
                )}
            </div>
        </div>
    );
}

export default GameCard;
