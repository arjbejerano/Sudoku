import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { SudokuGenerator } from '@/lib/sudoku';
import { cn } from '@/lib/utils';

interface SudokuCellProps {
  row: number;
  col: number;
  value: number | null;
  pencilMarks: Set<number>;
  isSelected: boolean;
  isHighlighted: boolean;
  isConflicting: boolean;
  isGiven: boolean;
  isSameNumber: boolean;
}

function SudokuCell({
  row,
  col,
  value,
  pencilMarks,
  isSelected,
  isHighlighted,
  isConflicting,
  isGiven,
  isSameNumber,
}: SudokuCellProps) {
  const { selectCell, makeMove, isPencilMode, theme } = useGame();

  const handleClick = () => {
    selectCell(row, col);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key >= '1' && e.key <= '9') {
      const num = parseInt(e.key);
      makeMove(row, col, num, isPencilMode);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      makeMove(row, col, null, false);
    }
  };

  const cellClasses = cn(
    'w-12 h-12 border border-gray-300 flex items-center justify-center cursor-pointer transition-colors relative',
    'focus:outline-none focus:ring-2 focus:ring-blue-500',
    {
      // Theme-based styling
      'bg-white text-gray-900': theme === 'light',
      'bg-gray-800 text-white border-gray-600': theme === 'dark',
      
      // Selection and highlighting
      'bg-blue-100 dark:bg-blue-900': isSelected && theme === 'light',
      'bg-blue-800': isSelected && theme === 'dark',
      'bg-gray-100 dark:bg-gray-700': isHighlighted && !isSelected,
      'bg-yellow-100 dark:bg-yellow-900': isSameNumber && !isSelected && !isHighlighted,
      
      // Conflicts
      'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300': isConflicting,
      
      // Given numbers (pre-filled)
      'font-bold text-gray-900 dark:text-gray-100': isGiven,
      'font-normal text-blue-600 dark:text-blue-400': !isGiven && value !== null,
      
      // Grid borders
      'border-t-2 border-t-gray-800 dark:border-t-gray-300': row % 3 === 0,
      'border-l-2 border-l-gray-800 dark:border-l-gray-300': col % 3 === 0,
      'border-r-2 border-r-gray-800 dark:border-r-gray-300': col === 8,
      'border-b-2 border-b-gray-800 dark:border-b-gray-300': row === 8,
    }
  );

  return (
    <div
      className={cellClasses}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="gridcell"
      aria-label={`Cell ${row + 1}, ${col + 1}`}
    >
      {value !== null ? (
        <span className="text-lg font-medium">{value}</span>
      ) : pencilMarks.size > 0 ? (
        <div className="absolute inset-0 grid grid-cols-3 gap-0 p-0.5 text-xs">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <div
              key={num}
              className={cn(
                'flex items-center justify-center',
                pencilMarks.has(num) ? 'text-gray-500 dark:text-gray-400' : 'text-transparent'
              )}
            >
              {pencilMarks.has(num) ? num : ''}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SudokuGrid() {
  const { gameState, currentPuzzle, selectedCell, showErrors, theme } = useGame();

  if (!currentPuzzle) return null;

  const getConflictingCells = () => {
    if (!showErrors) return new Set<string>();
    
    const conflicts = new Set<string>();
    
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const value = gameState.grid[row][col];
        if (value !== null) {
          const cellConflicts = SudokuGenerator.getConflictingCells(gameState.grid, row, col);
          if (cellConflicts.length > 0) {
            conflicts.add(`${row}-${col}`);
            cellConflicts.forEach(([r, c]) => conflicts.add(`${r}-${c}`));
          }
        }
      }
    }
    
    return conflicts;
  };

  const conflictingCells = getConflictingCells();
  const selectedValue = selectedCell ? gameState.grid[selectedCell[0]][selectedCell[1]] : null;

  return (
    <div className={cn(
      'inline-block p-4 rounded-lg shadow-lg',
      theme === 'light' ? 'bg-gray-50' : 'bg-gray-900'
    )}>
      <div className="grid grid-cols-9 gap-0 border-2 border-gray-800 dark:border-gray-300">
        {gameState.grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const isSelected = selectedCell?.[0] === rowIndex && selectedCell?.[1] === colIndex;
            const isHighlighted = selectedCell && (
              selectedCell[0] === rowIndex || // Same row
              selectedCell[1] === colIndex || // Same column
              (Math.floor(selectedCell[0] / 3) === Math.floor(rowIndex / 3) && 
               Math.floor(selectedCell[1] / 3) === Math.floor(colIndex / 3)) // Same 3x3 box
            );
            const isConflicting = conflictingCells.has(`${rowIndex}-${colIndex}`);
            const isGiven = currentPuzzle.puzzle[rowIndex][colIndex] !== null;
            const isSameNumber = selectedValue !== null && cell === selectedValue && !isSelected;

            return (
              <SudokuCell
                key={`${rowIndex}-${colIndex}`}
                row={rowIndex}
                col={colIndex}
                value={cell}
                pencilMarks={gameState.pencilMarks[rowIndex][colIndex]}
                isSelected={isSelected}
                isHighlighted={isHighlighted}
                isConflicting={isConflicting}
                isGiven={isGiven}
                isSameNumber={isSameNumber}
              />
            );
          })
        )}
      </div>
    </div>
  );
}