export type SudokuGrid = ReadonlyArray<ReadonlyArray<number>>;

export class Sudoku {
  private constructor(
    private readonly _puzzle: SudokuGrid,
    private readonly _solution: SudokuGrid,
  ) {}

  static create(puzzle: number[][], solution: number[][]): Sudoku {
    Sudoku.assertGridShape(puzzle, "puzzle", true);
    Sudoku.assertGridShape(solution, "solution", false);
    Sudoku.assertSolutionInvariants(solution);
    Sudoku.assertPuzzleConsistentWithSolution(puzzle, solution);
    return new Sudoku(Sudoku.freeze(puzzle), Sudoku.freeze(solution));
  }

  get puzzle(): SudokuGrid {
    return this._puzzle;
  }

  get solution(): SudokuGrid {
    return this._solution;
  }

  private static assertGridShape(
    grid: number[][],
    name: "puzzle" | "solution",
    allowZero: boolean,
  ): void {
    if (!Array.isArray(grid) || grid.length !== 9) {
      throw new Error(`Sudoku ${name} must have 9 rows.`);
    }
    const min = allowZero ? 0 : 1;
    for (const row of grid) {
      if (!Array.isArray(row) || row.length !== 9) {
        throw new Error(`Sudoku ${name} must have 9 columns per row.`);
      }
      for (const cell of row) {
        if (!Number.isInteger(cell) || cell < min || cell > 9) {
          throw new Error(
            `Sudoku ${name} cells must be integers in [${min}, 9].`,
          );
        }
      }
    }
  }

  private static assertSolutionInvariants(solution: number[][]): void {
    const isValidGroup = (group: number[]): boolean => {
      const seen = new Set<number>();
      for (const value of group) {
        if (value < 1 || value > 9 || seen.has(value)) return false;
        seen.add(value);
      }
      return seen.size === 9;
    };

    for (let i = 0; i < 9; i++) {
      const row = solution[i];
      const column = solution.map((r) => r[i]);
      if (!isValidGroup(row)) {
        throw new Error("Sudoku solution row invariant violated.");
      }
      if (!isValidGroup(column)) {
        throw new Error("Sudoku solution column invariant violated.");
      }
    }

    for (let boxRow = 0; boxRow < 3; boxRow++) {
      for (let boxCol = 0; boxCol < 3; boxCol++) {
        const box: number[] = [];
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            box.push(solution[boxRow * 3 + r][boxCol * 3 + c]);
          }
        }
        if (!isValidGroup(box)) {
          throw new Error("Sudoku solution box invariant violated.");
        }
      }
    }
  }

  private static assertPuzzleConsistentWithSolution(
    puzzle: number[][],
    solution: number[][],
  ): void {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const cell = puzzle[r][c];
        if (cell !== 0 && cell !== solution[r][c]) {
          throw new Error("Sudoku puzzle inconsistent with solution.");
        }
      }
    }
  }

  private static freeze(grid: number[][]): SudokuGrid {
    return Object.freeze(grid.map((row) => Object.freeze([...row]))) as SudokuGrid;
  }
}
