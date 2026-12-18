package com.playverse.service;

import com.playverse.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Set;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

@Service
public class UnityUploadService {

    private static final long MAX_ZIP_BYTES = 150L * 1024 * 1024; // 150 MB
    private static final long MAX_UNCOMPRESSED_BYTES = 400L * 1024 * 1024; // 400 MB
    private static final int MAX_ENTRIES = 2000;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
        ".html", ".js", ".css", ".wasm", ".data", ".unityweb", ".json",
        ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".webp",
        ".ogg", ".mp3", ".wav", ".m4a", ".xml", ".atlas", ".fnt",
        ".woff", ".woff2", ".ttf", ".mem", ".symbols.json", ".txt", ".br", ".gz"
    );

    private final Path storageRoot;

    public UnityUploadService(@Value("${app.unity.storage-dir:../frontend/public/games}") String storageDir) {
        this.storageRoot = Paths.get(storageDir).toAbsolutePath().normalize();
    }

    public record ExtractedBuild(String gameUrl, String unityLoaderType) {}

    public ExtractedBuild extractUnityBuild(String slug, String version, MultipartFile zipFile) {
        return extractBuild(slug, version, "UNITY_WEBGL", zipFile);
    }

    public ExtractedBuild extractBuild(String slug, String version, String engine, MultipartFile zipFile) {
        boolean isHtml5 = "HTML5".equalsIgnoreCase(engine);
        if (zipFile == null || zipFile.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MISSING_ZIP", "Game build ZIP file is required.");
        }
        if (zipFile.getSize() > MAX_ZIP_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "ZIP_TOO_LARGE", "Game ZIP exceeds 150 MB limit.");
        }
        String safeSlug = sanitizeSegment(slug);
        String safeVersion = sanitizeSegment(version);
        Path targetDir = storageRoot.resolve(safeSlug).resolve("v-" + safeVersion).normalize();
        if (!targetDir.startsWith(storageRoot)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PATH", "Invalid game slug or version.");
        }

        boolean hasIndexHtml = false;
        String indexRelativePath = "index.html";
        boolean hasUnity2019Loader = false;
        boolean hasModernLoader = false;
        boolean hasBuildPayload = false;

        try {
            Files.createDirectories(targetDir);
            long totalUncompressed = 0L;
            int entryCount = 0;

            try (InputStream is = zipFile.getInputStream(); ZipInputStream zis = new ZipInputStream(is)) {
                ZipEntry entry;
                byte[] buffer = new byte[8192];
                while ((entry = zis.getNextEntry()) != null) {
                    entryCount++;
                    if (entryCount > MAX_ENTRIES) {
                        throw new ApiException(HttpStatus.BAD_REQUEST, "ZIP_TOO_MANY_ENTRIES", "Archive contains too many files.");
                    }

                    String entryName = entry.getName().replace('\\', '/');
                    // Strip single top-level wrapper folder if present? Keep relative path normalized and safe
                    if (entryName.contains("..") || entryName.startsWith("/")) {
                        throw new ApiException(HttpStatus.BAD_REQUEST, "ZIP_PATH_TRAVERSAL", "Invalid path in ZIP archive.");
                    }

                    Path resolved = targetDir.resolve(entryName).normalize();
                    if (!resolved.startsWith(targetDir)) {
                        throw new ApiException(HttpStatus.BAD_REQUEST, "ZIP_PATH_TRAVERSAL", "Path traversal detected in ZIP archive.");
                    }

                    if (entry.isDirectory()) {
                        Files.createDirectories(resolved);
                        continue;
                    }

                    String lower = entryName.toLowerCase();
                    if (!hasAllowedExtension(lower)) {
                        throw new ApiException(HttpStatus.BAD_REQUEST, "DISALLOWED_FILE_TYPE", "Disallowed file in Unity ZIP: " + entryName);
                    }

                    Files.createDirectories(resolved.getParent());
                    try (var out = Files.newOutputStream(resolved)) {
                        int read;
                        while ((read = zis.read(buffer)) != -1) {
                            totalUncompressed += read;
                            if (totalUncompressed > MAX_UNCOMPRESSED_BYTES) {
                                throw new ApiException(HttpStatus.BAD_REQUEST, "ZIP_BOMB_DETECTED", "Uncompressed archive size exceeds 400 MB limit.");
                            }
                            out.write(buffer, 0, read);
                        }
                    }

                    if (lower.equals("index.html") || lower.endsWith("/index.html")) {
                        if (!hasIndexHtml || lower.equals("index.html")) {
                            indexRelativePath = entryName.replaceFirst("^/+", "");
                        }
                        hasIndexHtml = true;
                    }
                    if (lower.endsWith("unityloader.js")) hasUnity2019Loader = true;
                    if (lower.endsWith(".loader.js")) hasModernLoader = true;
                    if (lower.endsWith(".wasm") || lower.endsWith(".unityweb") || lower.endsWith(".data") || lower.endsWith(".wasm.gz") || lower.endsWith(".wasm.br")) {
                        hasBuildPayload = true;
                    }
                }
            }
        } catch (ApiException e) {
            cleanupQuietly(targetDir);
            throw e;
        } catch (IOException e) {
            cleanupQuietly(targetDir);
            throw new ApiException(HttpStatus.BAD_REQUEST, "ZIP_EXTRACT_FAILED", "Failed to read Unity WebGL ZIP archive.");
        }

        if (isHtml5) {
            if (!hasIndexHtml) {
                cleanupQuietly(targetDir);
                throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "INVALID_HTML5_BUILD",
                    "HTML5 ZIP must contain an index.html entry file."
                );
            }
            String gameUrl = "/games/" + safeSlug + "/v-" + safeVersion + "/" + indexRelativePath;
            return new ExtractedBuild(gameUrl, "HTML5");
        }

        if (!hasIndexHtml || (!hasUnity2019Loader && !hasModernLoader) || !hasBuildPayload) {
            cleanupQuietly(targetDir);
            throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "INVALID_UNITY_BUILD",
                "ZIP must contain index.html, UnityLoader.js or *.loader.js, and WebGL build payload (.wasm / .unityweb / .data)."
            );
        }

        String loaderType = hasUnity2019Loader ? "UNITY_2019" : "UNITY_MODERN";
        String gameUrl = "/games/" + safeSlug + "/v-" + safeVersion + "/" + indexRelativePath;
        return new ExtractedBuild(gameUrl, loaderType);
    }

    public String saveAsset(String slug, String kind, MultipartFile file) {
        if (file == null || file.isEmpty()) return null;
        String orig = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "asset.png";
        String ext = orig.contains(".") ? orig.substring(orig.lastIndexOf('.')) : ".png";
        if (!Set.of(".png", ".jpg", ".jpeg", ".webp").contains(ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_IMAGE", "Thumbnail/banner must be PNG, JPG, or WEBP.");
        }
        String safeSlug = sanitizeSegment(slug);
        Path dir = storageRoot.resolve(safeSlug).resolve("media").normalize();
        if (!dir.startsWith(storageRoot)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_PATH", "Invalid asset path.");
        }
        try {
            Files.createDirectories(dir);
            String filename = kind + "-" + System.currentTimeMillis() + ext;
            Path dest = dir.resolve(filename).normalize();
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, dest, StandardCopyOption.REPLACE_EXISTING);
            }
            return "/games/" + safeSlug + "/media/" + filename;
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "ASSET_SAVE_FAILED", "Failed to save image asset.");
        }
    }

    private boolean hasAllowedExtension(String lower) {
        return ALLOWED_EXTENSIONS.stream().anyMatch(lower::endsWith);
    }

    private String sanitizeSegment(String input) {
        String s = (input == null ? "" : input).trim().toLowerCase().replaceAll("[^a-z0-9._-]", "-");
        if (s.isBlank() || s.contains("..")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_IDENTIFIER", "Invalid slug or version identifier.");
        }
        return s;
    }

    private void cleanupQuietly(Path dir) {
        try {
            if (Files.exists(dir)) {
                try (var walk = Files.walk(dir)) {
                    walk.sorted(java.util.Comparator.reverseOrder()).forEach(p -> {
                        try { Files.deleteIfExists(p); } catch (IOException ignored) {}
                    });
                }
            }
        } catch (IOException ignored) {}
    }
}
