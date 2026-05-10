import { headers } from "next/headers";
import { SudokuBoard } from "@/app/_components/sudoku-board";
import type { SudokuResponseDto } from "@/app/api/sudoku/sudoku.dto";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

async function fetchInitialSudoku(): Promise<SudokuResponseDto> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const response = await fetch(`${protocol}://${host}/api/sudoku`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch sudoku: ${response.status}`);
  }
  return (await response.json()) as SudokuResponseDto;
}

export default async function Home() {
  const initialSudoku = await fetchInitialSudoku();

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.subtitle}>
            Aqui puedes jugar un poco
          </p>
        </header>
        <SudokuBoard initialSudoku={initialSudoku} />
      </main>
    </div>
  );
}
