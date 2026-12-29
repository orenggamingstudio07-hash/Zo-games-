import { BlockCell } from './BlockCell';

export function PuzzleBoard({
  board,
  boardRef,
  previewCells = [],
  previewValid = false,
  clearingRows = [],
  clearingCols = [],
  activeTool,
  onCellClick,
}) {
  const previewSet = new Set(previewCells.map(([r, c]) => `${r},${c}`));
  const clearRowSet = new Set(clearingRows);
  const clearColSet = new Set(clearingCols);

  return (
    <div
      ref={boardRef}
      data-testid="puzzle-board"
      className={`w-full max-w-[min(92vw,370px)] sm:max-w-[410px] aspect-square mx-auto p-2 sm:p-3 rounded-2xl bg-[#101F45] border-2 border-[#668CEB] shadow-[0_0_28px_rgba(102,140,235,0.4)] grid grid-cols-8 gap-1 sm:gap-1.5 touch-none select-none ${
        activeTool ? 'ring-4 ring-amber-400/70' : ''
      }`}
    >
      {board?.map((row, rIdx) =>
        row.map((cell, cIdx) => {
          const key = `${rIdx},${cIdx}`;
          const previewState = previewSet.has(key)
            ? previewValid
              ? 'valid'
              : 'invalid'
            : null;
          const isClearing = clearRowSet.has(rIdx) || clearColSet.has(cIdx);
          return (
            <BlockCell
              key={key}
              cell={cell}
              previewState={previewState}
              isClearing={isClearing}
              onClick={() => onCellClick?.(rIdx, cIdx)}
            />
          );
        })
      )}
    </div>
  );
}
