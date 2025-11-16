import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Difficulty } from '@/lib/sudoku';
import { Trophy, Clock, Heart, RotateCcw } from 'lucide-react';

interface DifficultySelectProps {
  onSelectDifficulty: (difficulty: Difficulty) => void;
}

export function DifficultySelect({ onSelectDifficulty }: DifficultySelectProps) {
  const { theme } = useGame();

  const difficulties: { level: Difficulty; description: string; color: string }[] = [
    { level: 'Easy', description: '40 empty cells', color: 'bg-green-500' },
    { level: 'Medium', description: '50 empty cells', color: 'bg-yellow-500' },
    { level: 'Hard', description: '60 empty cells', color: 'bg-orange-500' },
    { level: 'Expert', description: '70 empty cells', color: 'bg-red-500' },
  ];

  return (
    <Card className={theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}>
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center space-x-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          <span>Choose Difficulty</span>
        </CardTitle>
        <CardDescription>
          Select your preferred challenge level
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {difficulties.map(({ level, description, color }) => (
          <Button
            key={level}
            variant="outline"
            size="lg"
            onClick={() => onSelectDifficulty(level)}
            className="w-full justify-between h-auto p-4"
          >
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${color}`} />
              <div className="text-left">
                <div className="font-medium">{level}</div>
                <div className="text-sm text-muted-foreground">{description}</div>
              </div>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}

export function GameOverScreen() {
  const { gameState, currentPuzzle, retryLevel, theme } = useGame();

  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const isComplete = gameState.isComplete;
  const isFailed = gameState.lives === 0;

  if (!isComplete && !isFailed) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className={`w-96 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : ''}`}>
        <CardHeader className="text-center">
          <CardTitle className={`flex items-center justify-center space-x-2 ${
            isComplete ? 'text-green-600' : 'text-red-600'
          }`}>
            {isComplete ? (
              <>
                <Trophy className="w-6 h-6" />
                <span>Congratulations!</span>
              </>
            ) : (
              <>
                <Heart className="w-6 h-6" />
                <span>Level Failed</span>
              </>
            )}
          </CardTitle>
          <CardDescription>
            {isComplete 
              ? 'You successfully completed the puzzle!' 
              : 'You ran out of lives. Better luck next time!'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Game Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Time</span>
              </div>
              <div className="font-mono text-lg">{formatTime(gameState.elapsedTime)}</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center space-x-1 text-sm text-muted-foreground">
                <Heart className="w-4 h-4" />
                <span>Lives Left</span>
              </div>
              <div className="text-lg font-medium">{gameState.lives}</div>
            </div>
          </div>

          {currentPuzzle && (
            <div className="text-center">
              <Badge variant="outline" className="text-sm">
                {currentPuzzle.difficulty} Level
              </Badge>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2">
            <Button
              onClick={retryLevel}
              className="w-full flex items-center space-x-2"
              variant={isComplete ? "outline" : "default"}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Level</span>
            </Button>
            
            <Button
              onClick={() => window.location.reload()}
              variant="outline"
              className="w-full"
            >
              New Game
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}