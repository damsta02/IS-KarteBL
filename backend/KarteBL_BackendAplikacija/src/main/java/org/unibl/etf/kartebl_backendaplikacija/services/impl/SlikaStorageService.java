package org.unibl.etf.kartebl_backendaplikacija.services.impl;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;

@Service
public class SlikaStorageService {
    private final Path uploadDirectory;

    public SlikaStorageService(@Value("${kartebl.images.directory:uploads/Slike}") String uploadDirectory) {
        this.uploadDirectory = Path.of(uploadDirectory).toAbsolutePath().normalize();
    }

    public String save(Integer eventId, MultipartFile image) throws IOException {
        if (image == null || image.isEmpty()) {
            throw new IllegalArgumentException("Slika nije poslata ili je prazna.");
        }

        String contentType = image.getContentType();
        String extension;
        if ("image/jpeg".equalsIgnoreCase(contentType)) {
            extension = ".jpg";
        } else if ("image/png".equalsIgnoreCase(contentType)) {
            extension = ".png";
        } else {
            throw new IllegalArgumentException("Podržani formati slika su JPEG i PNG.");
        }

        Files.createDirectories(uploadDirectory);
        String filename = eventId + extension;
        Path destination = uploadDirectory.resolve(filename).normalize();
        if (!destination.getParent().equals(uploadDirectory)) {
            throw new IOException("Neispravna putanja slike.");
        }
        try (InputStream input = image.getInputStream()) {
            Files.copy(input, destination, StandardCopyOption.REPLACE_EXISTING);
        }
        return filename;
    }

    public byte[] load(String storedPath) throws IOException {
        if (storedPath == null || storedPath.isBlank()) {
            throw new IOException("Za događaj nije evidentirana slika.");
        }

        // Stare verzije aplikacije čuvale su apsolutne/relativne Windows putanje u bazi.
        // Uzimamo samo naziv fajla, a zatim tražimo prvo u novom direktorijumu za upload,
        // pa u postojećim slikama spakovanim u backendu.
        String filename = storedPath.replace('\\', '/');
        filename = filename.substring(filename.lastIndexOf('/') + 1);
        if (filename.isBlank() || filename.equals(".") || filename.equals("..")) {
            throw new IOException("Neispravna putanja slike.");
        }

        Path uploadedImage = uploadDirectory.resolve(filename).normalize();
        if (uploadedImage.getParent().equals(uploadDirectory) && Files.isRegularFile(uploadedImage)) {
            return Files.readAllBytes(uploadedImage);
        }

        ClassPathResource classpathImage = new ClassPathResource("Slike/" + filename);
        if (classpathImage.exists()) {
            try (InputStream input = classpathImage.getInputStream()) {
                return input.readAllBytes();
            }
        }

        throw new java.nio.file.NoSuchFileException(filename);
    }
}
