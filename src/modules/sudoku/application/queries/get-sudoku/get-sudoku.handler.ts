import type { SudokuGenerator } from "@/modules/sudoku/domain/sudoku-generator.port";
import type { QueryHandler } from "@/shared/cqrs/query-bus";
import type { GetSudokuQuery } from "./get-sudoku.query";
import type { GetSudokuResult } from "./get-sudoku.result";

export class GetSudokuHandler
  implements QueryHandler<GetSudokuQuery, GetSudokuResult>
{
  constructor(private readonly generator: SudokuGenerator) {}

  async execute(_query: GetSudokuQuery): Promise<GetSudokuResult> {
    const sudoku = this.generator.generate();
    return {
      puzzle: sudoku.puzzle,
      solution: sudoku.solution,
    };
  }
}
