USE `kartebl_baza`;

-- The bundled demo data contains approved events with dates from 2025 and 2026.
-- Move only expired approved demo events into the future so they appear on the home page.
UPDATE `dogadjaj`
SET `datum` = DATE_ADD(CURDATE(), INTERVAL (30 + MOD(`id`, 15)) DAY)
WHERE `id` IN (8, 17, 18, 20, 21, 22, 24, 25, 31)
  AND `odobren` = 'aktivan'
  AND `datum` < CURDATE();
