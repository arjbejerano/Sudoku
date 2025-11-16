import React, { useEffect } from 'react';
import { GameProvider, useGame } from '@/contexts/GameContext';
import { SudokuGrid } from '@/components/SudokuGrid';
import { NumberPad } from '@/components/NumberPad';
import { GameControls } from '@/components/GameControls';
import { DifficultySelect, GameOverScreen } from '@/components/GameScreens';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Difficulty } from '@/lib/sudoku';
import { cn } from '@/lib/utils';

function GameContent() {
  const { currentPuzzle, startNewGame, theme } = useGame();

  useEffect(() => {
    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleSelectDifficulty = (difficulty: Difficulty) => {
    startNewGame(difficulty);
  };

  if (!currentPuzzle) {
    return (
      <div className={cn(
        'min-h-screen flex items-center justify-center p-4',
        theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'
      )}>
        <DifficultySelect onSelectDifficulty={handleSelectDifficulty} />
      </div>
    );
  }

  return (
    <div className={cn(
      'min-h-screen p-4',
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'
    )}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <Card className={cn(
          'mb-6',
          theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''
        )}>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">
              Sudoku Game
            </CardTitle>
            <p className="text-muted-foreground">
              Difficulty: <span className="font-medium">{currentPuzzle.difficulty}</span>
            </p>
          </CardHeader>
        </Card>

        {/* Game Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Game Controls */}
          <div className="space-y-4">
            <GameControls />
          </div>

          {/* Center Column - Sudoku Grid */}
          <div className="flex justify-center">
            <SudokuGrid />
          </div>

          {/* Right Column - Number Pad */}
          <div className="space-y-4">
            <NumberPad />
            
            {/* New Game Button */}
            <Card className={theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}>
              <CardContent className="p-4">
                <button
                  onClick={() => window.location.reload()}
                  className={cn(
                    'w-full py-2 px-4 rounded-md font-medium transition-colors',
                    'border border-gray-300 dark:border-gray-600',
                    'hover:bg-gray-100 dark:hover:bg-gray-700',
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  )}
                >
                  New Game
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Game Over Screen */}
      <GameOverScreen />
    </div>
  );
}

export default function SudokuGame() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}