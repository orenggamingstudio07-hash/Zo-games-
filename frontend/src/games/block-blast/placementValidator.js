export const BOARD_SIZE = 8;

export function canPlacePiece(board, piece, startRow, startCol) {
  if (!board || !piece?.cells) return false;
  for (const [dr, dc] of piece.cells) {
    const r = startRow + dr;
    const c = startCol + dc;
    if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return false;
    if (board[r][c]?.occupied) return false;
  }
  return true;
}

export function getPreviewCells(piece, startRow, startCol) {
  if (!piece?.cells || startRow === null || startCol === null) return [];
  return piece.cells.map(([dr, dc]) => [startRow + dr, startCol + dc]);
}
