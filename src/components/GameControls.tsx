import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Heart, 
  Clock, 
  Lightbulb, 
  Undo2, 
  Redo2, 
  Edit3, 
  Eye, 
  EyeOff, 
  Sun, 
  Moon 
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function GameControls() {
  const {
    gameState,
    isPencilMode,
    showErrors,
    theme,
    hintsUsed,
    maxHints,
    togglePencilMode,
    toggleShowErrors,
    toggleTheme,
    undo,
    redo,
    getHint,
  } = useGame();

  const formatTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const canUndo = gameState.currentMoveIndex >= 0;
  const canRedo = gameState.currentMoveIndex < gameState.moves.length - 1;
  const canUseHint = hintsUsed < maxHints && !gameState.isComplete && gameState.lives > 0;

  return (
    <div className={cn(
      'p-4 rounded-lg shadow-lg space-y-4',
      theme === 'light' ? 'bg-white' : 'bg-gray-800'
    )}>
      {/* Game Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Heart className="w-5 h-5 text-red-500" />
          <span className="font-medium">Lives: {gameState.lives}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Clock className="w-5 h-5 text-blue-500" />
          <span className="font-mono">{formatTime(gameState.elapsedTime)}</span>
        </div>
      </div>

      {/* Action Buttons Row 1 */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant={isPencilMode ? "default" : "outline"}
          size="sm"
          onClick={togglePencilMode}
          className="flex items-center space-x-1"
        >
          <Edit3 className="w-4 h-4" />
          <span>Pencil</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={getHint}
          disabled={!canUseHint}
          className="flex items-center space-x-1"
        >
          <Lightbulb className="w-4 h-4" />
          <span>Hint ({hintsUsed}/{maxHints})</span>
        </Button>
      </div>

      {/* Action Buttons Row 2 */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={undo}
          disabled={!canUndo}
          className="flex items-center space-x-1"
        >
          <Undo2 className="w-4 h-4" />
          <span>Undo</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={redo}
          disabled={!canRedo}
          className="flex items-center space-x-1"
        >
          <Redo2 className="w-4 h-4" />
          <span>Redo</span>
        </Button>
      </div>

      {/* Settings Row */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleShowErrors}
          className="flex items-center space-x-1"
        >
          {showErrors ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          <span>Errors</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={toggleTheme}
          className="flex items-center space-x-1"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          <span>Theme</span>
        </Button>
      </div>

      {/* Game State Indicators */}
      <div className="flex flex-wrap gap-2">
        {isPencilMode && (
          <Badge variant="secondary" className="flex items-center space-x-1">
            <Edit3 className="w-3 h-3" />
            <span>Pencil Mode</span>
          </Badge>
        )}
        
        {gameState.isComplete && (
          <Badge variant="default" className="bg-green-500 text-white">
            Completed!
          </Badge>
        )}
        
        {gameState.lives === 0 && (
          <Badge variant="destructive">
            Game Over
          </Badge>
        )}
      </div>
    </div>
  );
}