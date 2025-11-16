export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type CellValue = number | null;
export type Grid = CellValue[][];
export type PencilMarks = Set<number>[][];

export interface SudokuPuzzle {
  puzzle: Grid;
  solution: Grid;
  difficulty: Difficulty;
}

export interface GameState {
  grid: Grid;
  pencilMarks: PencilMarks;
  lives: number;
  isComplete: boolean;
  startTime: number;
  elapsedTime: number;
  moves: GameMove[];
  currentMoveIndex: number;
}

export interface GameMove {
  row: number;
  col: number;
  previousValue: CellValue;
  newValue: CellValue;
  previousPencilMarks: Set<number>;
  newPencilMarks: Set<number>;
  isPencilMove: boolean;
}

export class SudokuGenerator {
  private static readonly EMPTY_GRID: Grid = Array(9).fill(null).map(() => Array(9).fill(null));

  static generatePuzzle(difficulty: Difficulty): SudokuPuzzle {
    const solution = this.generateCompleteSolution();
    const puzzle = this.createPuzzle(solution, difficulty);
    
    return {
      puzzle,
      solution,
      difficulty
    };
  }

  private static generateCompleteSolution(): Grid {
    const grid: Grid = Array(9).fill(null).map(() => Array(9).fill(null));
    this.fillGrid(grid);
    return grid;
  }

  private static fillGrid(grid: Grid): boolean {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === null) {
          const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
          
          for (const num of numbers) {
            if (this.isValidMove(grid, row, col, num)) {
              grid[row][col] = num;
              
              if (this.fillGrid(grid)) {
                return true;
              }
              
              grid[row][col] = null;
            }
          }
          
          return false;
        }
      }
    }
    return true;
  }

  private static createPuzzle(solution: Grid, difficulty: Difficulty): Grid {
    const puzzle = solution.map(row => [...row]);
    const cellsToRemove = this.getCellsToRemove(difficulty);
    
    // Create a more sophisticated removal strategy
    const attempts = Math.min(cellsToRemove * 2, 81); // Try more cells than needed
    let removedCount = 0;
    const removedCells = new Set<string>();
    
    // Ensure good distribution across all 9 3x3 boxes
    const boxTargets = this.calculateBoxTargets(cellsToRemove);
    const boxCounts = Array(9).fill(0);
    
    // First pass: try to meet box targets with random selection
    for (let attempt = 0; attempt < attempts && removedCount < cellsToRemove; attempt++) {
      const row = Math.floor(Math.random() * 9);
      const col = Math.floor(Math.random() * 9);
      const cellKey = `${row}-${col}`;
      
      if (removedCells.has(cellKey)) continue;
      
      const boxIndex = Math.floor(row / 3) * 3 + Math.floor(col / 3);
      
      // Check if this box still needs more removals
      if (boxCounts[boxIndex] < boxTargets[boxIndex]) {
        // Test if removing this cell still leaves a valid puzzle
        const originalValue = puzzle[row][col];
        puzzle[row][col] = null;
        
        // For now, we'll assume it's valid (proper validation would require solving)
        // In a production game, you'd want to verify the puzzle still has a unique solution
        removedCells.add(cellKey);
        boxCounts[boxIndex]++;
        removedCount++;
      } else {
        // Restore the value if we can't remove it
        // (This line is actually not needed since we didn't remove it yet)
      }
    }
    
    // Second pass: fill remaining quota with any valid cells
    const allPositions = [];
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (!removedCells.has(`${row}-${col}`)) {
          allPositions.push([row, col]);
        }
      }
    }
    
    this.shuffleArray(allPositions);
    
    for (const [row, col] of allPositions) {
      if (removedCount >= cellsToRemove) break;
      
      puzzle[row][col] = null;
      removedCount++;
    }
    
    return puzzle;
  }
  
  private static calculateBoxTargets(totalToRemove: number): number[] {
    // Distribute removals across 9 boxes as evenly as possible
    const basePerBox = Math.floor(totalToRemove / 9);
    const remainder = totalToRemove % 9;
    
    const targets = Array(9).fill(basePerBox);
    
    // Distribute remainder randomly
    const boxIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    this.shuffleArray(boxIndices);
    
    for (let i = 0; i < remainder; i++) {
      targets[boxIndices[i]]++;
    }
    
    return targets;
  }

  private static getCellsToRemove(difficulty: Difficulty): number {
    switch (difficulty) {
      case 'Easy': return 40;
      case 'Medium': return 50;
      case 'Hard': return 60;
      case 'Expert': return 70;
      default: return 40;
    }
  }

  private static shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  static isValidMove(grid: Grid, row: number, col: number, num: number): boolean {
    // Check row
    for (let c = 0; c < 9; c++) {
      if (c !== col && grid[row][c] === num) {
        return false;
      }
    }

    // Check column
    for (let r = 0; r < 9; r++) {
      if (r !== row && grid[r][col] === num) {
        return false;
      }
    }

    // Check 3x3 box
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    
    for (let r = boxRow; r < boxRow + 3; r++) {
      for (let c = boxCol; c < boxCol + 3; c++) {
        if ((r !== row || c !== col) && grid[r][c] === num) {
          return false;
        }
      }
    }

    return true;
  }

  static getConflictingCells(grid: Grid, row: number, col: number): [number, number][] {
    const conflicts: [number, number][] = [];
    const value = grid[row][col];
    
    if (value === null) return conflicts;

    // Check row conflicts
    for (let c = 0; c < 9; c++) {
      if (c !== col && grid[row][c] === value) {
        conflicts.push([row, c]);
      }
    }

    // Check column conflicts
    for (let r = 0; r < 9; r++) {
      if (r !== row && grid[r][col] === value) {
        conflicts.push([r, col]);
      }
    }

    // Check 3x3 box conflicts
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    
    for (let r = boxRow; r < boxRow + 3; r++) {
      for (let c = boxCol; c < boxCol + 3; c++) {
        if ((r !== row || c !== col) && grid[r][c] === value) {
          conflicts.push([r, c]);
        }
      }
    }

    return conflicts;
  }

  static isGridComplete(grid: Grid, solution: Grid): boolean {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] !== solution[row][col]) {
          return false;
        }
      }
    }
    return true;
  }

  static getHint(grid: Grid, solution: Grid): [number, number, number] | null {
    const emptyCells: [number, number][] = [];
    
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === null) {
          emptyCells.push([row, col]);
        }
      }
    }
    
    if (emptyCells.length === 0) return null;
    
    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const [row, col] = randomCell;
    
    return [row, col, solution[row][col]!];
  }
}