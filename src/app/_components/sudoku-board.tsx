"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useTransition,
  type KeyboardEvent,
} from "react";
import type { SudokuResponseDto } from "@/app/api/sudoku/sudoku.dto";
import styles from "./sudoku-board.module.css";

type Grid = number[][];

interface SudokuBoardProps {
  initialSudoku: SudokuResponseDto;
}

function createEmptyGrid(): Grid {
  return Array.from({ length: 9 }, () => Array<number>(9).fill(0));
}

function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

export function SudokuBoard({ initialSudoku }: SudokuBoardProps) {
  const [sudoku, setSudoku] = useState<SudokuResponseDto>(initialSudoku);
  const [userInputs, setUserInputs] = useState<Grid>(createEmptyGrid);
  const [showSolution, setShowSolution] = useState(false);
  const [checkAnswers, setCheckAnswers] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const inputRefs = useRef<(HTMLInputElement | null)[][]>(
    Array.from({ length: 9 }, () =>
      Array<HTMLInputElement | null>(9).fill(null),
    ),
  );

  const setInputRef = useCallback(
    (r: number, c: number) => (el: HTMLInputElement | null) => {
      inputRefs.current[r][c] = el;
    },
    [],
  );

  const setCell = useCallback((r: number, c: number, value: number) => {
    setUserInputs((prev) => {
      if (prev[r][c] === value) return prev;
      const next = cloneGrid(prev);
      next[r][c] = value;
      return next;
    });
  }, []);

  const handleInputChange = useCallback(
    (r: number, c: number, raw: string) => {
      const digits = raw.replace(/[^1-9]/g, "");
      const last = digits.slice(-1);
      setCell(r, c, last === "" ? 0 : Number(last));
    },
    [setCell],
  );

  const focusInDirection = useCallback(
    (r: number, c: number, dr: number, dc: number) => {
      let row = r + dr;
      let col = c + dc;
      while (row >= 0 && row <= 8 && col >= 0 && col <= 8) {
        const el = inputRefs.current[row][col];
        if (el) {
          el.focus();
          el.select();
          return;
        }
        row += dr;
        col += dc;
      }
    },
    [],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>, r: number, c: number) => {
      switch (event.key) {
        case "ArrowUp":
          event.preventDefault();
          focusInDirection(r, c, -1, 0);
          break;
        case "ArrowDown":
          event.preventDefault();
          focusInDirection(r, c, 1, 0);
          break;
        case "ArrowLeft":
          event.preventDefault();
          focusInDirection(r, c, 0, -1);
          break;
        case "ArrowRight":
          event.preventDefault();
          focusInDirection(r, c, 0, 1);
          break;
        case "Backspace":
        case "Delete":
          if (userInputs[r][c] !== 0) {
            event.preventDefault();
            setCell(r, c, 0);
          }
          break;
        default:
          break;
      }
    },
    [focusInDirection, setCell, userInputs],
  );

  const fetchNewPuzzle = useCallback(() => {
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch("/api/sudoku", { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const data = (await response.json()) as SudokuResponseDto;
        setSudoku(data);
        setUserInputs(createEmptyGrid());
        setShowSolution(false);
        setCheckAnswers(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load puzzle.");
      }
    });
  }, []);

  const clearInputs = useCallback(() => {
    setUserInputs(createEmptyGrid());
  }, []);

  const isSolved = useMemo(() => {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const expected = sudoku.solution[r][c];
        const given = sudoku.puzzle[r][c];
        const actual = given !== 0 ? given : userInputs[r][c];
        if (actual !== expected) return false;
      }
    }
    return true;
  }, [sudoku, userInputs]);

  return (
    <section className={styles.wrapper} aria-busy={isPending}>
      <div
        className={styles.board}
        role="grid"
        aria-label="Sudoku puzzle"
        data-loading={isPending ? "true" : undefined}
      >
        {sudoku.puzzle.map((row, rowIndex) => (
          <div key={rowIndex} role="row" className={styles.row}>
            {row.map((puzzleValue, columnIndex) => {
              const isGiven = puzzleValue !== 0;
              const solutionValue = sudoku.solution[rowIndex][columnIndex];
              const userValue = userInputs[rowIndex][columnIndex];

              const baseProps = {
                role: "gridcell" as const,
                className: styles.cell,
                "data-given": isGiven ? "true" : undefined,
                "data-col": columnIndex,
                "data-row": rowIndex,
              };

              if (showSolution) {
                return (
                  <div
                    key={columnIndex}
                    {...baseProps}
                    data-revealed={!isGiven ? "true" : undefined}
                    aria-label={`Row ${rowIndex + 1} column ${columnIndex + 1} value ${solutionValue}`}
                  >
                    {solutionValue}
                  </div>
                );
              }

              if (isGiven) {
                return (
                  <div
                    key={columnIndex}
                    {...baseProps}
                    aria-label={`Row ${rowIndex + 1} column ${columnIndex + 1} value ${puzzleValue}`}
                  >
                    {puzzleValue}
                  </div>
                );
              }

              const isFilled = userValue !== 0;
              const isCorrect =
                checkAnswers && isFilled && userValue === solutionValue;
              const isIncorrect =
                checkAnswers && isFilled && userValue !== solutionValue;

              return (
                <div
                  key={columnIndex}
                  {...baseProps}
                  data-editable="true"
                  data-correct={isCorrect ? "true" : undefined}
                  data-incorrect={isIncorrect ? "true" : undefined}
                >
                  <input
                    ref={setInputRef(rowIndex, columnIndex)}
                    className={styles.cellInput}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={1}
                    value={isFilled ? String(userValue) : ""}
                    onChange={(event) =>
                      handleInputChange(rowIndex, columnIndex, event.target.value)
                    }
                    onKeyDown={(event) =>
                      handleKeyDown(event, rowIndex, columnIndex)
                    }
                    onFocus={(event) => event.target.select()}
                    aria-label={`Row ${rowIndex + 1} column ${columnIndex + 1}${
                      isFilled ? ` value ${userValue}` : " empty"
                    }`}
                    aria-invalid={isIncorrect || undefined}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.primary}
          onClick={fetchNewPuzzle}
          disabled={isPending}
        >
          {isPending ? "Generating..." : "Nuevo juego"}
        </button>
        <button
          type="button"
          className={styles.secondary}
          onClick={clearInputs}
          disabled={isPending}
        >
          Limpiar todo
        </button>
        <button
          type="button"
          className={styles.secondary}
          onClick={() => setCheckAnswers((value) => !value)}
          disabled={isPending || showSolution}
          aria-pressed={checkAnswers}
        >
          {checkAnswers ? "hola guapa eso es la verdad de lo que has hecho" : "Descubrir la verdad de lo que has hecho"}
        </button>
        <button
          type="button"
          className={styles.secondary}
          onClick={() => setShowSolution((value) => !value)}
          disabled={isPending}
          aria-pressed={showSolution}
        >
          {showSolution ? "Disimular todo la verdad" : "Descubrir todo la verdad"}
        </button>
      </div>

      {isSolved && !showSolution ? (
        <p role="status" className={styles.solved}>
          Solved!
        </p>
      ) : null}

      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
    </section>
  );
}
