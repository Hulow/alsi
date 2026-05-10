import { Sudoku } from "@/modules/sudoku/domain/sudoku";
import type { SudokuGenerator } from "@/modules/sudoku/domain/sudoku-generator.port";

const DEFAULT_EMPTY_CELLS = 45;

export class RandomSudokuGenerator implements SudokuGenerator {
  constructor(
    private readonly emptyCells: number = DEFAULT_EMPTY_CELLS,
    private readonly random: () => number = Math.random,
  ) {
    if (!Number.isInteger(emptyCells) || emptyCells < 0 || emptyCells > 64) {
      throw new Error("emptyCells must be an integer in [0, 64].");
    }
  }

  generate(): Sudoku {
    const solution = this.buildFullSolution();
    const puzzle = this.removeCells(solution, this.emptyCells);
    return Sudoku.create(puzzle, solution);
  }

  private buildFullSolution(): number[][] {
    const base: number[][] = [];
    for (let r = 0; r < 9; r++) {
      const row: number[] = [];
      for (let c = 0; c < 9; c++) {
        row.push(((r * 3 + Math.floor(r / 3) + c) % 9) + 1);
      }
      base.push(row);
    }
    this.permuteDigits(base);
    this.permuteRowsWithinBands(base);
    this.permuteColumnsWithinStacks(base);
    this.permuteBands(base);
    this.permuteStacks(base);
    return base;
  }

  private permuteDigits(grid: number[][]): void {
    const perm = this.shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        grid[r][c] = perm[grid[r][c] - 1];
      }
    }
  }

  private permuteRowsWithinBands(grid: number[][]): void {
    for (let band = 0; band < 3; band++) {
      const order = this.shuffled([0, 1, 2]);
      const snapshot = [
        [...grid[band * 3]],
        [...grid[band * 3 + 1]],
        [...grid[band * 3 + 2]],
      ];
      for (let i = 0; i < 3; i++) {
        grid[band * 3 + i] = [...snapshot[order[i]]];
      }
    }
  }

  private permuteColumnsWithinStacks(grid: number[][]): void {
    for (let stack = 0; stack < 3; stack++) {
      const order = this.shuffled([0, 1, 2]);
      const snapshot = grid.map((row) => [...row]);
      for (let r = 0; r < 9; r++) {
        for (let i = 0; i < 3; i++) {
          grid[r][stack * 3 + i] = snapshot[r][stack * 3 + order[i]];
        }
      }
    }
  }

  private permuteBands(grid: number[][]): void {
    const order = this.shuffled([0, 1, 2]);
    const snapshot = [0, 1, 2].map((b) => [
      [...grid[b * 3]],
      [...grid[b * 3 + 1]],
      [...grid[b * 3 + 2]],
    ]);
    for (let b = 0; b < 3; b++) {
      const src = snapshot[order[b]];
      grid[b * 3] = [...src[0]];
      grid[b * 3 + 1] = [...src[1]];
      grid[b * 3 + 2] = [...src[2]];
    }
  }

  private permuteStacks(grid: number[][]): void {
    const order = this.shuffled([0, 1, 2]);
    const snapshot = grid.map((row) => [...row]);
    for (let r = 0; r < 9; r++) {
      for (let s = 0; s < 3; s++) {
        for (let i = 0; i < 3; i++) {
          grid[r][s * 3 + i] = snapshot[r][order[s] * 3 + i];
        }
      }
    }
  }

  private removeCells(solution: number[][], count: number): number[][] {
    const puzzle = solution.map((row) => [...row]);
    const positions = this.shuffled(
      Array.from({ length: 81 }, (_, index) => index),
    );
    for (let i = 0; i < count; i++) {
      const position = positions[i];
      puzzle[Math.floor(position / 9)][position % 9] = 0;
    }
    return puzzle;
  }

  private shuffled<T>(values: readonly T[]): T[] {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}
