import { describe, expect, it } from "vitest";
import { RandomSudokuGenerator } from "./random-sudoku.generator";

const deterministicRandom = (seed: number): (() => number) => {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
};

describe("RandomSudokuGenerator", () => {
  it("should_produce_a_valid_sudoku_when_invoked", () => {
    const generator = new RandomSudokuGenerator(40, deterministicRandom(42));

    const sudoku = generator.generate();

    expect(sudoku.solution.length).toBe(9);
    expect(sudoku.puzzle.length).toBe(9);
  });

  it("should_blank_requested_amount_of_cells", () => {
    const emptyCells = 30;
    const generator = new RandomSudokuGenerator(
      emptyCells,
      deterministicRandom(7),
    );

    const sudoku = generator.generate();
    const zeros = sudoku.puzzle
      .flatMap((row) => row)
      .filter((cell) => cell === 0).length;

    expect(zeros).toBe(emptyCells);
  });

  it("should_throw_when_emptyCells_out_of_bounds", () => {
    expect(() => new RandomSudokuGenerator(-1)).toThrow();
    expect(() => new RandomSudokuGenerator(65)).toThrow();
  });
});
