import { describe, expect, it } from "vitest";
import { Sudoku } from "./sudoku";

const VALID_SOLUTION: number[][] = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

const matchingPuzzle = (): number[][] =>
  VALID_SOLUTION.map((row, r) => row.map((value, c) => ((r + c) % 2 === 0 ? value : 0)));

describe("Sudoku", () => {
  it("should_expose_grids_when_inputs_are_valid", () => {
    const sudoku = Sudoku.create(matchingPuzzle(), VALID_SOLUTION);

    expect(sudoku.solution).toEqual(VALID_SOLUTION);
    expect(sudoku.puzzle.length).toBe(9);
  });

  it("should_throw_when_solution_row_has_duplicates", () => {
    const broken = VALID_SOLUTION.map((row) => [...row]);
    broken[0][0] = broken[0][1];

    expect(() => Sudoku.create(broken, broken)).toThrow(/row invariant/);
  });

  it("should_throw_when_solution_column_has_duplicates", () => {
    const broken = VALID_SOLUTION.map((row) => [...row]);
    broken[1][0] = broken[0][0];

    expect(() => Sudoku.create(broken, broken)).toThrow(/column invariant/);
  });

  it("should_throw_when_puzzle_disagrees_with_solution", () => {
    const puzzle = matchingPuzzle();
    puzzle[0][0] = 9;

    expect(() => Sudoku.create(puzzle, VALID_SOLUTION)).toThrow(
      /inconsistent/,
    );
  });

  it("should_throw_when_puzzle_has_wrong_dimensions", () => {
    const truncated = matchingPuzzle().slice(0, 8);

    expect(() => Sudoku.create(truncated, VALID_SOLUTION)).toThrow(/9 rows/);
  });

  it("should_return_immutable_grids", () => {
    const sudoku = Sudoku.create(matchingPuzzle(), VALID_SOLUTION);

    expect(Object.isFrozen(sudoku.puzzle)).toBe(true);
    expect(Object.isFrozen(sudoku.puzzle[0])).toBe(true);
  });
});
