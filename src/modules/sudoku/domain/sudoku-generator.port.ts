import type { Sudoku } from "./sudoku";

export const SUDOKU_GENERATOR = Symbol("SudokuGenerator");

export interface SudokuGenerator {
  generate(): Sudoku;
}
