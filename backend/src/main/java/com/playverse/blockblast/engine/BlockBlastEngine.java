package com.playverse.blockblast.engine;

import com.playverse.blockblast.document.BlockBlastLevel;
import com.playverse.blockblast.document.BlockBlastSession.BlockPiece;
import com.playverse.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class BlockBlastEngine {

    public static final int BOARD_SIZE = 8;

    private static final List<String> COLORS = List.of("PURPLE", "RED", "YELLOW", "BLUE");

    private static final Map<String, List<int[]>> SHAPES = Map.ofEntries(
        Map.entry("SINGLE", List.of(new int[]{0, 0})),
        Map.entry("H2", List.of(new int[]{0, 0}, new int[]{0, 1})),
        Map.entry("V2", List.of(new int[]{0, 0}, new int[]{1, 0})),
        Map.entry("H3", List.of(new int[]{0, 0}, new int[]{0, 1}, new int[]{0, 2})),
        Map.entry("V3", List.of(new int[]{0, 0}, new int[]{1, 0}, new int[]{2, 0})),
        Map.entry("SQUARE_2X2", List.of(new int[]{0, 0}, new int[]{0, 1}, new int[]{1, 0}, new int[]{1, 1})),
        Map.entry("L_SHAPE", List.of(new int[]{0, 0}, new int[]{1, 0}, new int[]{1, 1})),
        Map.entry("L_BIG", List.of(new int[]{0, 0}, new int[]{1, 0}, new int[]{2, 0}, new int[]{2, 1})),
        Map.entry("REV_L", List.of(new int[]{0, 1}, new int[]{1, 1}, new int[]{1, 0})),
        Map.entry("T_SHAPE", List.of(new int[]{0, 0}, new int[]{0, 1}, new int[]{0, 2}, new int[]{1, 1})),
        Map.entry("Z_SHAPE", List.of(new int[]{0, 0}, new int[]{0, 1}, new int[]{1, 1}, new int[]{1, 2})),
        Map.entry("REV_Z", List.of(new int[]{0, 1}, new int[]{0, 2}, new int[]{1, 0}, new int[]{1, 1})),
        Map.entry("H4", List.of(new int[]{0, 0}, new int[]{0, 1}, new int[]{0, 2}, new int[]{0, 3})),
        Map.entry("V4", List.of(new int[]{0, 0}, new int[]{1, 0}, new int[]{2, 0}, new int[]{3, 0}))
    );

    public record PlaceResult(
        List<List<BlockBlastLevel.CellData>> board,
        List<Integer> clearedRows,
        List<Integer> clearedCols,
        int diamondsCollected,
        long scoreDelta
    ) {}

    public List<List<BlockBlastLevel.CellData>> createEmptyBoard() {
        List<List<BlockBlastLevel.CellData>> board = new ArrayList<>(BOARD_SIZE);
        for (int r = 0; r < BOARD_SIZE; r++) {
            List<BlockBlastLevel.CellData> row = new ArrayList<>(BOARD_SIZE);
            for (int c = 0; c < BOARD_SIZE; c++) {
                row.add(new BlockBlastLevel.CellData(false, null, false));
            }
            board.add(row);
        }
        return board;
    }

    public boolean canPlace(List<List<BlockBlastLevel.CellData>> board, BlockPiece piece, int startRow, int startCol) {
        if (board == null || piece == null || piece.getCells() == null) return false;
        for (int[] offset : piece.getCells()) {
            int r = startRow + offset[0];
            int c = startCol + offset[1];
            if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) {
                return false;
            }
            if (board.get(r).get(c).isOccupied()) {
                return false;
            }
        }
        return true;
    }

    public PlaceResult placePiece(List<List<BlockBlastLevel.CellData>> board, BlockPiece piece, int startRow, int startCol, int currentCombo) {
        if (!canPlace(board, piece, startRow, startCol)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PLACEMENT", "Block cannot be placed at that position");
        }

        List<List<BlockBlastLevel.CellData>> next = deepCopyBoard(board);
        Set<Integer> diamondIdxSet = piece.getDiamondIndices() != null
            ? new HashSet<>(piece.getDiamondIndices())
            : Set.of();

        for (int i = 0; i < piece.getCells().size(); i++) {
            int[] offset = piece.getCells().get(i);
            int r = startRow + offset[0];
            int c = startCol + offset[1];
            next.get(r).set(c, new BlockBlastLevel.CellData(true, piece.getColor(), diamondIdxSet.contains(i)));
        }

        List<Integer> fullRows = new ArrayList<>();
        for (int r = 0; r < BOARD_SIZE; r++) {
            boolean full = true;
            for (int c = 0; c < BOARD_SIZE; c++) {
                if (!next.get(r).get(c).isOccupied()) {
                    full = false;
                    break;
                }
            }
            if (full) fullRows.add(r);
        }

        List<Integer> fullCols = new ArrayList<>();
        for (int c = 0; c < BOARD_SIZE; c++) {
            boolean full = true;
            for (int r = 0; r < BOARD_SIZE; r++) {
                if (!next.get(r).get(c).isOccupied()) {
                    full = false;
                    break;
                }
            }
            if (full) fullCols.add(c);
        }

        Set<String> toClear = new HashSet<>();
        for (int r : fullRows) {
            for (int c = 0; c < BOARD_SIZE; c++) toClear.add(r + "," + c);
        }
        for (int c : fullCols) {
            for (int r = 0; r < BOARD_SIZE; r++) toClear.add(r + "," + c);
        }

        int diamondsCollected = 0;
        for (String key : toClear) {
            String[] parts = key.split(",");
            int r = Integer.parseInt(parts[0]);
            int c = Integer.parseInt(parts[1]);
            BlockBlastLevel.CellData cell = next.get(r).get(c);
            if (cell.isDiamond()) {
                diamondsCollected++;
            }
            next.get(r).set(c, new BlockBlastLevel.CellData(false, null, false));
        }

        int linesCleared = fullRows.size() + fullCols.size();
        long scoreDelta = piece.getCells().size() * 10L;
        if (linesCleared > 0) {
            long lineBonus = linesCleared * 100L + (linesCleared > 1 ? (linesCleared - 1) * 50L : 0L);
            long comboBonus = (long) currentCombo * 25L;
            scoreDelta += lineBonus + comboBonus;
        }
        scoreDelta += diamondsCollected * 50L;

        return new PlaceResult(next, fullRows, fullCols, diamondsCollected, scoreDelta);
    }

    public boolean hasAnyValidMove(List<List<BlockBlastLevel.CellData>> board, List<BlockPiece> pieces) {
        if (pieces == null || pieces.isEmpty()) return true;
        for (BlockPiece piece : pieces) {
            for (int r = 0; r < BOARD_SIZE; r++) {
                for (int c = 0; c < BOARD_SIZE; c++) {
                    if (canPlace(board, piece, r, c)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    public List<List<BlockBlastLevel.CellData>> applyHammer(List<List<BlockBlastLevel.CellData>> board, int row, int col) {
        if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OUT_OF_BOUNDS", "Target cell out of bounds");
        }
        if (!board.get(row).get(col).isOccupied()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CELL_EMPTY", "Hammer requires an occupied cell");
        }
        List<List<BlockBlastLevel.CellData>> next = deepCopyBoard(board);
        next.get(row).set(col, new BlockBlastLevel.CellData(false, null, false));
        return next;
    }

    public PlaceResult applyBomb(List<List<BlockBlastLevel.CellData>> board, int centerRow, int centerCol) {
        if (centerRow < 0 || centerRow >= BOARD_SIZE || centerCol < 0 || centerCol >= BOARD_SIZE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OUT_OF_BOUNDS", "Target cell out of bounds");
        }
        List<List<BlockBlastLevel.CellData>> next = deepCopyBoard(board);
        int clearedCount = 0;
        int diamonds = 0;
        for (int r = Math.max(0, centerRow - 1); r <= Math.min(BOARD_SIZE - 1, centerRow + 1); r++) {
            for (int c = Math.max(0, centerCol - 1); c <= Math.min(BOARD_SIZE - 1, centerCol + 1); c++) {
                BlockBlastLevel.CellData cell = next.get(r).get(c);
                if (cell.isOccupied()) {
                    clearedCount++;
                    if (cell.isDiamond()) diamonds++;
                    next.get(r).set(c, new BlockBlastLevel.CellData(false, null, false));
                }
            }
        }
        if (clearedCount == 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "NO_BLOCKS_IN_AREA", "No blocks in bomb 3x3 area");
        }
        return new PlaceResult(next, List.of(), List.of(), diamonds, clearedCount * 15L + diamonds * 50L);
    }

    public List<BlockPiece> generateThreePieces(List<String> allowedShapes, Random random, boolean ensureFitOnBoard, List<List<BlockBlastLevel.CellData>> board) {
        List<String> pool = (allowedShapes == null || allowedShapes.isEmpty())
            ? new ArrayList<>(SHAPES.keySet())
            : allowedShapes;

        List<BlockPiece> pieces = new ArrayList<>(3);
        for (int i = 0; i < 3; i++) {
            String shapeKey = pool.get(random.nextInt(pool.size()));
            pieces.add(createPiece(shapeKey, random));
        }

        if (ensureFitOnBoard && board != null && !hasAnyValidMove(board, pieces)) {
            pieces.set(0, createPiece("SINGLE", random));
        }
        return pieces;
    }

    public BlockPiece createPiece(String shapeKey, Random random) {
        List<int[]> template = SHAPES.getOrDefault(shapeKey, SHAPES.get("SINGLE"));
        List<int[]> cells = new ArrayList<>(template.size());
        for (int[] p : template) {
            cells.add(new int[]{p[0], p[1]});
        }
        BlockPiece piece = new BlockPiece();
        piece.setId(UUID.randomUUID().toString());
        piece.setShapeName(shapeKey);
        piece.setCells(cells);
        piece.setColor(COLORS.get(random.nextInt(COLORS.size())));
        if (random.nextDouble() < 0.45) {
            piece.setDiamondIndices(List.of(random.nextInt(cells.size())));
        } else {
            piece.setDiamondIndices(List.of());
        }
        return piece;
    }

    public List<List<BlockBlastLevel.CellData>> deepCopyBoard(List<List<BlockBlastLevel.CellData>> board) {
        List<List<BlockBlastLevel.CellData>> copy = new ArrayList<>(BOARD_SIZE);
        for (List<BlockBlastLevel.CellData> row : board) {
            List<BlockBlastLevel.CellData> rCopy = new ArrayList<>(BOARD_SIZE);
            for (BlockBlastLevel.CellData c : row) {
                rCopy.add(new BlockBlastLevel.CellData(c.isOccupied(), c.getColor(), c.isDiamond()));
            }
            copy.add(rCopy);
        }
        return copy;
    }
}
