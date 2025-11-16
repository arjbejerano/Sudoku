import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { GameState, GameMove, SudokuPuzzle, Difficulty, CellValue, PencilMarks } from '@/lib/sudoku';
import { SudokuGenerator } from '@/lib/sudoku';

interface GameContextType {
  gameState: GameState;
  currentPuzzle: SudokuPuzzle | null;
  selectedCell: [number, number] | null;
  isPencilMode: boolean;
  showErrors: boolean;
  theme: 'light' | 'dark';
  hintsUsed: number;
  maxHints: number;
  
  // Actions
  startNewGame: (difficulty: Difficulty) => void;
  selectCell: (row: number, col: number) => void;
  makeMove: (row: number, col: number, value: CellValue, isPencil?: boolean) => void;
  togglePencilMode: () => void;
  toggleShowErrors: () => void;
  toggleTheme: () => void;
  undo: () => void;
  redo: () => void;
  getHint: () => void;
  retryLevel: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

type GameAction =
  | { type: 'START_NEW_GAME'; puzzle: SudokuPuzzle }
  | { type: 'SELECT_CELL'; row: number; col: number }
  | { type: 'MAKE_MOVE'; move: GameMove; isCorrect: boolean }
  | { type: 'TOGGLE_PENCIL_MODE' }
  | { type: 'TOGGLE_SHOW_ERRORS' }
  | { type: 'TOGGLE_THEME' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'USE_HINT'; row: number; col: number; value: number }
  | { type: 'UPDATE_TIMER'; elapsedTime: number }
  | { type: 'RETRY_LEVEL' };

interface GameReducerState {
  gameState: GameState;
  currentPuzzle: SudokuPuzzle | null;
  selectedCell: [number, number] | null;
  isPencilMode: boolean;
  showErrors: boolean;
  theme: 'light' | 'dark';
  hintsUsed: number;
  maxHints: number;
}

const createInitialGameState = (): GameState => ({
  grid: Array(9).fill(null).map(() => Array(9).fill(null)),
  pencilMarks: Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set<number>())),
  lives: 3,
  isComplete: false,
  startTime: Date.now(),
  elapsedTime: 0,
  moves: [],
  currentMoveIndex: -1,
});

const initialState: GameReducerState = {
  gameState: createInitialGameState(),
  currentPuzzle: null,
  selectedCell: null,
  isPencilMode: false,
  showErrors: true,
  theme: 'light',
  hintsUsed: 0,
  maxHints: 3,
};

function gameReducer(state: GameReducerState, action: GameAction): GameReducerState {
  switch (action.type) {
    case 'START_NEW_GAME': {
      const newGameState: GameState = {
        grid: action.puzzle.puzzle.map(row => [...row]),
        pencilMarks: Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set<number>())),
        lives: 3,
        isComplete: false,
        startTime: Date.now(),
        elapsedTime: 0,
        moves: [],
        currentMoveIndex: -1,
      };

      return {
        ...state,
        gameState: newGameState,
        currentPuzzle: action.puzzle,
        selectedCell: null,
        hintsUsed: 0,
      };
    }

    case 'SELECT_CELL':
      return {
        ...state,
        selectedCell: [action.row, action.col],
      };

    case 'MAKE_MOVE': {
      const newGameState = { ...state.gameState };
      
      // Update grid
      newGameState.grid = newGameState.grid.map(row => [...row]);
      newGameState.grid[action.move.row][action.move.col] = action.move.newValue;
      
      // Update pencil marks
      newGameState.pencilMarks = newGameState.pencilMarks.map(row => 
        row.map(cell => new Set(cell))
      );
      newGameState.pencilMarks[action.move.row][action.move.col] = new Set(action.move.newPencilMarks);
      
      // Update moves history
      const newMoves = newGameState.moves.slice(0, newGameState.currentMoveIndex + 1);
      newMoves.push(action.move);
      newGameState.moves = newMoves;
      newGameState.currentMoveIndex = newMoves.length - 1;
      
      // Update lives if incorrect move (and not pencil mode)
      if (!action.isCorrect && !action.move.isPencilMove && action.move.newValue !== null) {
        newGameState.lives = Math.max(0, newGameState.lives - 1);
      }
      
      // Check if game is complete
      if (state.currentPuzzle) {
        newGameState.isComplete = SudokuGenerator.isGridComplete(newGameState.grid, state.currentPuzzle.solution);
      }

      return {
        ...state,
        gameState: newGameState,
      };
    }

    case 'TOGGLE_PENCIL_MODE':
      return {
        ...state,
        isPencilMode: !state.isPencilMode,
      };

    case 'TOGGLE_SHOW_ERRORS':
      return {
        ...state,
        showErrors: !state.showErrors,
      };

    case 'TOGGLE_THEME':
      return {
        ...state,
        theme: state.theme === 'light' ? 'dark' : 'light',
      };

    case 'UNDO': {
      if (state.gameState.currentMoveIndex < 0) return state;
      
      const newGameState = { ...state.gameState };
      const moveToUndo = newGameState.moves[newGameState.currentMoveIndex];
      
      // Revert grid
      newGameState.grid = newGameState.grid.map(row => [...row]);
      newGameState.grid[moveToUndo.row][moveToUndo.col] = moveToUndo.previousValue;
      
      // Revert pencil marks
      newGameState.pencilMarks = newGameState.pencilMarks.map(row => 
        row.map(cell => new Set(cell))
      );
      newGameState.pencilMarks[moveToUndo.row][moveToUndo.col] = new Set(moveToUndo.previousPencilMarks);
      
      newGameState.currentMoveIndex--;
      
      return {
        ...state,
        gameState: newGameState,
      };
    }

    case 'REDO': {
      if (state.gameState.currentMoveIndex >= state.gameState.moves.length - 1) return state;
      
      const newGameState = { ...state.gameState };
      const moveToRedo = newGameState.moves[newGameState.currentMoveIndex + 1];
      
      // Apply grid change
      newGameState.grid = newGameState.grid.map(row => [...row]);
      newGameState.grid[moveToRedo.row][moveToRedo.col] = moveToRedo.newValue;
      
      // Apply pencil marks change
      newGameState.pencilMarks = newGameState.pencilMarks.map(row => 
        row.map(cell => new Set(cell))
      );
      newGameState.pencilMarks[moveToRedo.row][moveToRedo.col] = new Set(moveToRedo.newPencilMarks);
      
      newGameState.currentMoveIndex++;
      
      return {
        ...state,
        gameState: newGameState,
      };
    }

    case 'USE_HINT': {
      const newGameState = { ...state.gameState };
      
      // Create hint move
      const hintMove: GameMove = {
        row: action.row,
        col: action.col,
        previousValue: newGameState.grid[action.row][action.col],
        newValue: action.value,
        previousPencilMarks: new Set(newGameState.pencilMarks[action.row][action.col]),
        newPencilMarks: new Set(),
        isPencilMove: false,
      };
      
      // Update grid
      newGameState.grid = newGameState.grid.map(row => [...row]);
      newGameState.grid[action.row][action.col] = action.value;
      
      // Clear pencil marks for this cell
      newGameState.pencilMarks = newGameState.pencilMarks.map(row => 
        row.map(cell => new Set(cell))
      );
      newGameState.pencilMarks[action.row][action.col] = new Set();
      
      // Update moves history
      const newMoves = newGameState.moves.slice(0, newGameState.currentMoveIndex + 1);
      newMoves.push(hintMove);
      newGameState.moves = newMoves;
      newGameState.currentMoveIndex = newMoves.length - 1;
      
      // Check if game is complete
      if (state.currentPuzzle) {
        newGameState.isComplete = SudokuGenerator.isGridComplete(newGameState.grid, state.currentPuzzle.solution);
      }

      return {
        ...state,
        gameState: newGameState,
        hintsUsed: state.hintsUsed + 1,
      };
    }

    case 'UPDATE_TIMER': {
      return {
        ...state,
        gameState: {
          ...state.gameState,
          elapsedTime: action.elapsedTime,
        },
      };
    }

    case 'RETRY_LEVEL': {
      if (!state.currentPuzzle) return state;
      
      const newGameState: GameState = {
        grid: state.currentPuzzle.puzzle.map(row => [...row]),
        pencilMarks: Array(9).fill(null).map(() => Array(9).fill(null).map(() => new Set<number>())),
        lives: 3,
        isComplete: false,
        startTime: Date.now(),
        elapsedTime: 0,
        moves: [],
        currentMoveIndex: -1,
      };

      return {
        ...state,
        gameState: newGameState,
        selectedCell: null,
        hintsUsed: 0,
      };
    }

    default:
      return state;
  }
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Timer effect
  useEffect(() => {
    if (state.gameState.isComplete || state.gameState.lives === 0) return;

    const interval = setInterval(() => {
      const elapsedTime = Date.now() - state.gameState.startTime;
      dispatch({ type: 'UPDATE_TIMER', elapsedTime });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.gameState.startTime, state.gameState.isComplete, state.gameState.lives]);

  const startNewGame = useCallback((difficulty: Difficulty) => {
    const puzzle = SudokuGenerator.generatePuzzle(difficulty);
    dispatch({ type: 'START_NEW_GAME', puzzle });
  }, []);

  const selectCell = useCallback((row: number, col: number) => {
    dispatch({ type: 'SELECT_CELL', row, col });
  }, []);

  const makeMove = useCallback((row: number, col: number, value: CellValue, isPencil = false) => {
    if (!state.currentPuzzle) return;
    
    const currentValue = state.gameState.grid[row][col];
    const currentPencilMarks = new Set(state.gameState.pencilMarks[row][col]);
    
    let newPencilMarks = new Set(currentPencilMarks);
    let newValue = value;
    
    if (isPencil && value !== null) {
      // Pencil mode - toggle pencil mark
      if (currentPencilMarks.has(value)) {
        newPencilMarks.delete(value);
      } else {
        newPencilMarks.add(value);
      }
      newValue = currentValue; // Don't change the actual value
    } else if (!isPencil) {
      // Normal mode - clear pencil marks when placing a number
      newPencilMarks = new Set();
    }
    
    const move: GameMove = {
      row,
      col,
      previousValue: currentValue,
      newValue,
      previousPencilMarks: currentPencilMarks,
      newPencilMarks,
      isPencilMove: isPencil,
    };
    
    // Check if move is correct (only for non-pencil moves with actual values)
    const isCorrect = isPencil || value === null || value === state.currentPuzzle.solution[row][col];
    
    dispatch({ type: 'MAKE_MOVE', move, isCorrect });
  }, [state.currentPuzzle, state.gameState.grid, state.gameState.pencilMarks]);

  const togglePencilMode = useCallback(() => {
    dispatch({ type: 'TOGGLE_PENCIL_MODE' });
  }, []);

  const toggleShowErrors = useCallback(() => {
    dispatch({ type: 'TOGGLE_SHOW_ERRORS' });
  }, []);

  const toggleTheme = useCallback(() => {
    dispatch({ type: 'TOGGLE_THEME' });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const redo = useCallback(() => {
    dispatch({ type: 'REDO' });
  }, []);

  const getHint = useCallback(() => {
    if (!state.currentPuzzle || state.hintsUsed >= state.maxHints) return;
    
    const hint = SudokuGenerator.getHint(state.gameState.grid, state.currentPuzzle.solution);
    if (hint) {
      const [row, col, value] = hint;
      dispatch({ type: 'USE_HINT', row, col, value });
    }
  }, [state.currentPuzzle, state.gameState.grid, state.hintsUsed, state.maxHints]);

  const retryLevel = useCallback(() => {
    dispatch({ type: 'RETRY_LEVEL' });
  }, []);

  const contextValue: GameContextType = {
    gameState: state.gameState,
    currentPuzzle: state.currentPuzzle,
    selectedCell: state.selectedCell,
    isPencilMode: state.isPencilMode,
    showErrors: state.showErrors,
    theme: state.theme,
    hintsUsed: state.hintsUsed,
    maxHints: state.maxHints,
    startNewGame,
    selectCell,
    makeMove,
    togglePencilMode,
    toggleShowErrors,
    toggleTheme,
    undo,
    redo,
    getHint,
    retryLevel,
  };

  return (
    <GameContext.Provider value={contextValue}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}