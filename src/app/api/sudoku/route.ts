import { NextResponse } from "next/server";
import { GetSudokuQuery } from "@/modules/sudoku/application/queries/get-sudoku/get-sudoku.query";
import type { GetSudokuResult } from "@/modules/sudoku/application/queries/get-sudoku/get-sudoku.result";
import { getQueryBus } from "@/shared/di/container";
import type { SudokuResponseDto } from "./sudoku.dto";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse<SudokuResponseDto>> {
  const result = await getQueryBus().execute<GetSudokuResult>(
    new GetSudokuQuery(),
  );
  const dto: SudokuResponseDto = {
    puzzle: result.puzzle.map((row) => [...row]),
    solution: result.solution.map((row) => [...row]),
  };
  return NextResponse.json(dto);
}
