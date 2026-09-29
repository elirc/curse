import './GameBoard.css';

/**
 * Game Board Component
 * Main Jeopardy game grid
 */
function GameBoard({ categories, answeredQuestions, onQuestionSelect }) {
    // Get all unique point values for rows
    const pointValues = [200, 400, 600, 800, 1000];

    const isQuestionAnswered = (questionId) => {
        return answeredQuestions.has(questionId);
    };

    const getQuestionByValue = (category, value) => {
        return category.questions?.find(q => q.pointValue === value);
    };

    return (
        <div className="game-board">
            {/* Category Headers */}
            <div className="board-row board-header">
                {categories.map((category) => (
                    <div key={category.id} className="board-cell category-cell">
                        <span className="category-name">{category.name}</span>
                    </div>
                ))}
            </div>

            {/* Question Grid */}
            {pointValues.map((value) => (
                <div key={value} className="board-row">
                    {categories.map((category) => {
                        const question = getQuestionByValue(category, value);
                        const isAnswered = question && isQuestionAnswered(question.id);

                        return (
                            <div
                                key={`${category.id}-${value}`}
                                className={`board-cell question-cell ${isAnswered ? 'answered' : ''}`}
                                onClick={() => {
                                    if (question && !isAnswered) {
                                        onQuestionSelect(question);
                                    }
                                }}
                            >
                                {question && !isAnswered && (
                                    <span className="point-value">${value}</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}

export default GameBoard;
