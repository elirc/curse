import { createContext, useContext, useReducer } from 'react';

/**
 * Game Context
 * Global state management for the Jeopardy game
 */

// Initial state
const initialState = {
    // Current game data (from API)
    currentGame: null,

    // Active session data
    session: null,

    // Players in the current session
    players: [],

    // Current round: 'jeopardy' | 'double_jeopardy' | 'final_jeopardy'
    currentRound: 'jeopardy',

    // Currently selected/displayed question
    selectedQuestion: null,

    // Set of answered question IDs
    answeredQuestions: new Set(),

    // Player whose turn it is (for Daily Double, etc.)
    activePlayerId: null,

    // Loading states
    isLoading: false,
    error: null,
};

// Action types
const ActionTypes = {
    SET_LOADING: 'SET_LOADING',
    SET_ERROR: 'SET_ERROR',
    SET_CURRENT_GAME: 'SET_CURRENT_GAME',
    SET_SESSION: 'SET_SESSION',
    SET_PLAYERS: 'SET_PLAYERS',
    ADD_PLAYER: 'ADD_PLAYER',
    UPDATE_PLAYER: 'UPDATE_PLAYER',
    REMOVE_PLAYER: 'REMOVE_PLAYER',
    SET_CURRENT_ROUND: 'SET_CURRENT_ROUND',
    SELECT_QUESTION: 'SELECT_QUESTION',
    CLEAR_QUESTION: 'CLEAR_QUESTION',
    MARK_QUESTION_ANSWERED: 'MARK_QUESTION_ANSWERED',
    SET_ACTIVE_PLAYER: 'SET_ACTIVE_PLAYER',
    UPDATE_SCORE: 'UPDATE_SCORE',
    RESET_GAME: 'RESET_GAME',
};

// Reducer
function gameReducer(state, action) {
    switch (action.type) {
        case ActionTypes.SET_LOADING:
            return { ...state, isLoading: action.payload };

        case ActionTypes.SET_ERROR:
            return { ...state, error: action.payload, isLoading: false };

        case ActionTypes.SET_CURRENT_GAME:
            return { ...state, currentGame: action.payload };

        case ActionTypes.SET_SESSION:
            return {
                ...state,
                session: action.payload,
                answeredQuestions: new Set(),
            };

        case ActionTypes.SET_PLAYERS:
            return { ...state, players: action.payload };

        case ActionTypes.ADD_PLAYER:
            return { ...state, players: [...state.players, action.payload] };

        case ActionTypes.UPDATE_PLAYER:
            return {
                ...state,
                players: state.players.map(p =>
                    p.id === action.payload.id ? { ...p, ...action.payload } : p
                ),
            };

        case ActionTypes.REMOVE_PLAYER:
            return {
                ...state,
                players: state.players.filter(p => p.id !== action.payload),
            };

        case ActionTypes.SET_CURRENT_ROUND:
            return { ...state, currentRound: action.payload };

        case ActionTypes.SELECT_QUESTION:
            return { ...state, selectedQuestion: action.payload };

        case ActionTypes.CLEAR_QUESTION:
            return { ...state, selectedQuestion: null };

        case ActionTypes.MARK_QUESTION_ANSWERED:
            return {
                ...state,
                answeredQuestions: new Set([...state.answeredQuestions, action.payload]),
            };

        case ActionTypes.SET_ACTIVE_PLAYER:
            return { ...state, activePlayerId: action.payload };

        case ActionTypes.UPDATE_SCORE:
            return {
                ...state,
                players: state.players.map(p =>
                    p.id === action.payload.playerId
                        ? { ...p, score: p.score + action.payload.points }
                        : p
                ),
            };

        case ActionTypes.RESET_GAME:
            return { ...initialState };

        default:
            return state;
    }
}

// Create context
const GameContext = createContext(null);

// Provider component
export function GameProvider({ children }) {
    const [state, dispatch] = useReducer(gameReducer, initialState);

    // Action creators
    const actions = {
        setLoading: (isLoading) =>
            dispatch({ type: ActionTypes.SET_LOADING, payload: isLoading }),

        setError: (error) =>
            dispatch({ type: ActionTypes.SET_ERROR, payload: error }),

        setCurrentGame: (game) =>
            dispatch({ type: ActionTypes.SET_CURRENT_GAME, payload: game }),

        setSession: (session) =>
            dispatch({ type: ActionTypes.SET_SESSION, payload: session }),

        setPlayers: (players) =>
            dispatch({ type: ActionTypes.SET_PLAYERS, payload: players }),

        addPlayer: (player) =>
            dispatch({ type: ActionTypes.ADD_PLAYER, payload: player }),

        updatePlayer: (player) =>
            dispatch({ type: ActionTypes.UPDATE_PLAYER, payload: player }),

        removePlayer: (playerId) =>
            dispatch({ type: ActionTypes.REMOVE_PLAYER, payload: playerId }),

        setCurrentRound: (round) =>
            dispatch({ type: ActionTypes.SET_CURRENT_ROUND, payload: round }),

        selectQuestion: (question) =>
            dispatch({ type: ActionTypes.SELECT_QUESTION, payload: question }),

        clearQuestion: () =>
            dispatch({ type: ActionTypes.CLEAR_QUESTION }),

        markQuestionAnswered: (questionId) =>
            dispatch({ type: ActionTypes.MARK_QUESTION_ANSWERED, payload: questionId }),

        setActivePlayer: (playerId) =>
            dispatch({ type: ActionTypes.SET_ACTIVE_PLAYER, payload: playerId }),

        updateScore: (playerId, points) =>
            dispatch({ type: ActionTypes.UPDATE_SCORE, payload: { playerId, points } }),

        resetGame: () =>
            dispatch({ type: ActionTypes.RESET_GAME }),
    };

    return (
        <GameContext.Provider value={{ state, actions }}>
            {children}
        </GameContext.Provider>
    );
}

// Custom hook to use game context
export function useGame() {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
}

export default GameContext;
