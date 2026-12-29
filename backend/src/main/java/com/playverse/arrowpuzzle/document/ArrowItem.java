package com.playverse.arrowpuzzle.document;

import java.util.ArrayList;
import java.util.List;

public class ArrowItem {
    private String id;
    private String direction; // UP, DOWN, LEFT, RIGHT
    private List<int[]> path = new ArrayList<>(); // [x, y] from tail to head(tip)
    private String status = "ACTIVE"; // ACTIVE, REMOVED

    public ArrowItem() {}

    public ArrowItem(String id, String direction, List<int[]> path) {
        this.id = id;
        this.direction = direction;
        this.path = path;
        this.status = "ACTIVE";
    }

    public int[] head() {
        return path.get(path.size() - 1);
    }

    public int getLength() {
        return path == null ? 0 : path.size();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getDirection() { return direction; }
    public void setDirection(String direction) { this.direction = direction; }
    public List<int[]> getPath() { return path; }
    public void setPath(List<int[]> path) { this.path = path; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
