package org.unibl.etf.kartebl_backendaplikacija.services.impl;


import com.itextpdf.text.DocumentException;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.InputStreamResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender emailSender;

    @Async("emailExecutor")
    public void sendEmail(String to, String subject, String body, String pdfPath) {

        MimeMessage message = emailSender.createMimeMessage();

        try {
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body, true);
            helper.setFrom("kartebl9@zohomail.eu");

            // učitavanje PDF fajla
            FileSystemResource file = new FileSystemResource(new File(pdfPath));

            if (!file.exists()) {
                System.out.println(" PDF nije pronađen: " + pdfPath);
                return;
            }

            // dodavanje PDF-a kao attachment
            helper.addAttachment("karta.pdf", file);

            emailSender.send(message);

            // pauza 15 sekundi
            try {
                Thread.sleep(15000);
            } catch (InterruptedException e) {
                throw new RuntimeException(e);
            }

        } catch (MessagingException e) {
            e.printStackTrace();
        }
    }
}



