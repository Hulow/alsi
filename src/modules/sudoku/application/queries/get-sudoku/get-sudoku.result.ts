import type { SudokuGrid } from "@/modules/sudoku/domain/sudoku";

export interface GetSudokuResult {
  readonly puzzle: SudokuGrid;
  readonly solution: SudokuGrid;
}
