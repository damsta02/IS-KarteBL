package org.unibl.etf.kartebl_backendaplikacija.pdf.service;

import org.openpdf.text.*;
import org.openpdf.text.pdf.*;

import java.io.File;
import java.io.FileOutputStream;
import java.math.BigDecimal;
import java.sql.Date;
import java.sql.Time;

public class PdfKartaGenerator {

    public static String generisiKartu(
            String imePrezime,
            String nazivDogadjaja,
            String lokacija,
            String vrstaKarte,
            Date datum,
            Time vrijeme,
            BigDecimal cijena,
            byte[] qrKod,
            int transakcijaId
    ) {
        try {
            // Dobijanje putanje PDF-a kroz privatnu funkciju
            String filePath = kreirajFolderIVratiPutanju(transakcijaId);

            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, new FileOutputStream(filePath));
            document.open();

            // Fontovi
            Font naslovFont = new Font(Font.HELVETICA, 18, Font.BOLD);
            Font tekstFont = new Font(Font.HELVETICA, 12, Font.NORMAL);

            // Kreiranje tabele za layout: lijevo tekst, desno QR kod
            PdfPTable table = new PdfPTable(2); // 2 kolone
            table.setWidthPercentage(100);
            table.setWidths(new int[]{3, 1}); // lijeva veća, desna manja

            // Lijeva kolona - tekst
            PdfPTable leftTable = new PdfPTable(1);
            leftTable.addCell(createCell("Elektronska karta", naslovFont, Rectangle.NO_BORDER));
            leftTable.addCell(createCell("Ime i prezime: " + imePrezime, tekstFont, Rectangle.NO_BORDER));
            leftTable.addCell(createCell("Događaj: " + nazivDogadjaja, tekstFont, Rectangle.NO_BORDER));
            leftTable.addCell(createCell("Lokacija: " + lokacija, tekstFont, Rectangle.NO_BORDER));
            leftTable.addCell(createCell("Vrsta karte: " + vrstaKarte, tekstFont, Rectangle.NO_BORDER));
            leftTable.addCell(createCell("Datum: " + datum.toString(), tekstFont, Rectangle.NO_BORDER));
            leftTable.addCell(createCell("Vrijeme: " + vrijeme.toString(), tekstFont, Rectangle.NO_BORDER));
            leftTable.addCell(createCell("Cijena: " + cijena + " KM", tekstFont, Rectangle.NO_BORDER));

            PdfPCell leftCell = new PdfPCell(leftTable);
            leftCell.setBorder(Rectangle.NO_BORDER);
            table.addCell(leftCell);

            // Desna kolona - QR kod
            Image qrImage = Image.getInstance(qrKod);
            qrImage.scaleAbsolute(150, 150); // prilagodi velicinu
            PdfPCell rightCell = new PdfPCell(qrImage);
            rightCell.setBorder(Rectangle.NO_BORDER);
            rightCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            rightCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            table.addCell(rightCell);

            // Dodavanje tabele u dokument
            document.add(table);

            document.close();
            System.out.println("PDF karta generisana: " + filePath);
            return filePath;
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }

    }

    // Privatna funkcija koja kreira folder i vraća punu putanju fajla
    private static String kreirajFolderIVratiPutanju(int transakicjaId) {
        String folderPath = "../KarteBL_BackendAplikacija/ProdateKarte";
        File folder = new File(folderPath);
        if (!folder.exists()) {
            folder.mkdirs(); // kreira folder ako ne postoji
        }

        String fileName = "karta_" + transakicjaId + ".pdf";
        return folderPath + "/" + fileName;
    }

    // Pomoćna funkcija za PdfPCell
    private static PdfPCell createCell(String text, Font font, int border) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setBorder(border);
        cell.setPadding(5);
        return cell;
    }
}
