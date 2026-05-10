import { GetSudokuHandler } from "@/modules/sudoku/application/queries/get-sudoku/get-sudoku.handler";
import { GetSudokuQuery } from "@/modules/sudoku/application/queries/get-sudoku/get-sudoku.query";
import { RandomSudokuGenerator } from "@/modules/sudoku/infrastructure/random-sudoku.generator";
import { QueryBus } from "@/shared/cqrs/query-bus";

let queryBus: QueryBus | null = null;

export function getQueryBus(): QueryBus {
  if (queryBus) return queryBus;
  const bus = new QueryBus();
  const sudokuGenerator = new RandomSudokuGenerator();
  bus.register(GetSudokuQuery, new GetSudokuHandler(sudokuGenerator));
  queryBus = bus;
  return bus;
}
