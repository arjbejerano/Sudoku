import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function NumberPad() {
  const { makeMove, selectedCell, isPencilMode, theme } = useGame();

  const handleNumberClick = (number: number) => {
    if (selectedCell) {
      makeMove(selectedCell[0], selectedCell[1], number, isPencilMode);
    }
  };

  const handleEraseClick = () => {
    if (selectedCell) {
      makeMove(selectedCell[0], selectedCell[1], null, false);
    }
  };

  return (
    <div className={cn(
      'p-4 rounded-lg shadow-lg',
      theme === 'light' ? 'bg-white' : 'bg-gray-800'
    )}>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
          <Button
            key={number}
            variant="outline"
            size="lg"
            onClick={() => handleNumberClick(number)}
            disabled={!selectedCell}
            className={cn(
              'w-12 h-12 text-lg font-medium',
              !selectedCell && 'opacity-50 cursor-not-allowed'
            )}
          >
            {number}
          </Button>
        ))}
      </div>
      
      <Button
        variant="destructive"
        size="lg"
        onClick={handleEraseClick}
        disabled={!selectedCell}
        className={cn(
          'w-full',
          !selectedCell && 'opacity-50 cursor-not-allowed'
        )}
      >
        Erase
      </Button>
    </div>
  );
}