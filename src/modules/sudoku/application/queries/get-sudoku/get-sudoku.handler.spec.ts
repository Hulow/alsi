import { describe, expect, it, vi } from "vitest";
import { Sudoku } from "@/modules/sudoku/domain/sudoku";
import type { SudokuGenerator } from "@/modules/sudoku/domain/sudoku-generator.port";
import { GetSudokuHandler } from "./get-sudoku.handler";
import { GetSudokuQuery } from "./get-sudoku.query";

const SOLUTION: number[][] = [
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

const PUZZLE = SOLUTION.map((row, r) =>
  row.map((value, c) => (r === 0 && c === 0 ? 0 : value)),
);

const stubGenerator = (sudoku: Sudoku): SudokuGenerator => ({
  generate: vi.fn(() => sudoku),
});

describe("GetSudokuHandler", () => {
  it("should_return_puzzle_and_solution_from_generator", async () => {
    const sudoku = Sudoku.create(PUZZLE, SOLUTION);
    const handler = new GetSudokuHandler(stubGenerator(sudoku));

    const result = await handler.execute(new GetSudokuQuery());

    expect(result.solution).toEqual(SOLUTION);
    expect(result.puzzle).toEqual(PUZZLE);
  });

  it("should_invoke_generator_once_per_call", async () => {
    const sudoku = Sudoku.create(PUZZLE, SOLUTION);
    const generator = stubGenerator(sudoku);
    const handler = new GetSudokuHandler(generator);

    await handler.execute(new GetSudokuQuery());
    await handler.execute(new GetSudokuQuery());

    expect(generator.generate).toHaveBeenCalledTimes(2);
  });
});
