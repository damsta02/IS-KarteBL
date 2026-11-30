# KarteBL

KarteBL is a web application for browsing and organizing events and selling tickets. The project includes a React user interface, a Spring Boot REST backend, and a MySQL database.

## Features

- Browse events, event details, and available tickets.
- Register and sign in.
- Manage a user profile and view purchased tickets.
- Let organizers create and update events.
- Let administrators review and manage events.
- Exchange messages between administrators and organizers.
- View ticket sales statistics and revenue.
- Generate QR codes and PDF tickets; the backend also supports email delivery.

Access to some screens depends on the user's role (user, organizer, or administrator).

## Technologies

| Part | Technologies |
| --- | --- |
| Frontend | React 18, JavaScript, Vite, React Router, Axios, Material UI, Tailwind CSS, Recharts |
| Backend | Java 17, Spring Boot 3, Spring Web, Spring Security, Spring Data JPA, Maven |
| Database | MySQL, MySQL Connector/J |
| Additional libraries | JWT, ZXing for QR codes, iText/OpenPDF for PDF files, Spring Mail |

## Prerequisites

- Node.js and npm
- JDK 17
- MySQL Server (compatible with a MySQL 8 dump)

## Create the database

The database and sample data are created by `database/createSkripta.sql`. Run this script **before starting the backend**. From the project root directory, run:

```bash
mysql -u root -p < database/createSkripta.sql
```

Enter your MySQL password when prompted. The script creates `kartebl_baza`, its tables, and sample data. It also contains `DROP TABLE IF EXISTS`, so running it again against a database in use can delete existing tables and data. Use it for a local development database and keep a backup of any data you need.

If the database already exists, update only the bundled demo event dates without recreating the database:

```bash
mysql -u root -p < database/updateDemoEventDates.sql
```

The backend configuration in `backend/KarteBL_BackendAplikacija/src/main/resources/application.properties` currently expects MySQL on `localhost`, database `kartebl_baza`, username `root`, and password `root`. If your MySQL credentials differ, update `spring.datasource.username` and `spring.datasource.password` before starting the backend.

## Run the application

Start the MySQL server and create the database, then open two terminals in the project root directory.

### 1. Backend

```bash
cd backend/KarteBL_BackendAplikacija
./mvnw spring-boot:run
```

On Windows, run `mvnw.cmd spring-boot:run`. The backend starts at `http://localhost:9000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite prints the frontend URL, usually `http://localhost:5173`. Open it in your browser. The frontend sends API requests to the backend on port `9000`.

## External services

Google sign-in and email delivery depend on the backend's OAuth and SMTP configuration. For local use, configure your own credentials and the appropriate callback settings with the service provider. Do not publish passwords, keys, or other credentials in the repository.

## Project structure

```text
database/                          SQL script and database models
frontend/                          React/Vite application
backend/KarteBL_BackendAplikacija/ Spring Boot application
```

## Useful commands

From the `frontend/` directory:

```bash
npm run build     # create a production frontend build in dist/
npm run lint      # run ESLint checks
```

The Maven wrapper can also build the backend. Run this from `backend/KarteBL_BackendAplikacija/`:

```bash
./mvnw package
```

---

# KarteBL (srpski)

KarteBL je veb aplikacija za pregled i organizovanje događaja i prodaju ulaznica. Projekat obuhvata korisnički interfejs u React-u, REST backend u Spring Boot-u i MySQL bazu podataka.

## Funkcionalnosti

- Pregled događaja, detalja događaja i dostupnih ulaznica.
- Registracija i prijava korisnika.
- Upravljanje korisničkim profilom i pregled kupljenih ulaznica.
- Kreiranje i izmena događaja za organizatore.
- Pregled i upravljanje događajima za administratore.
- Razmena poruka između administratora i organizatora.
- Pregled statistike prodaje ulaznica i zarade.
- Generisanje QR kodova i PDF ulaznica; backend podržava i slanje imejlova.

Pristup pojedinim ekranima zavisi od uloge korisnika (korisnik, organizator ili administrator).

## Tehnologije

| Deo | Tehnologije |
| --- | --- |
| Frontend | React 18, JavaScript, Vite, React Router, Axios, Material UI, Tailwind CSS, Recharts |
| Backend | Java 17, Spring Boot 3, Spring Web, Spring Security, Spring Data JPA, Maven |
| Baza podataka | MySQL, MySQL Connector/J |
| Dodatne biblioteke | JWT, ZXing za QR kodove, iText/OpenPDF za PDF dokumente, Spring Mail |

## Preduslovi

- Node.js i npm
- JDK 17
- MySQL Server (kompatibilan sa MySQL 8 dump-om)

## Kreiranje baze podataka

Baza podataka i probni podaci kreiraju se pomoću skripte `database/createSkripta.sql`. Pokrenite ovu skriptu **pre pokretanja backenda**. Iz glavnog direktorijuma projekta pokrenite:

```bash
mysql -u root -p < database/createSkripta.sql
```

Unesite MySQL lozinku kada se to zatraži. Skripta kreira bazu `kartebl_baza`, njene tabele i probne podatke. Sadrži i naredbu `DROP TABLE IF EXISTS`, pa njeno ponovno pokretanje nad bazom koja se koristi može obrisati postojeće tabele i podatke. Koristite je za lokalnu razvojnu bazu i sačuvajte kopiju podataka koji su vam potrebni.

Ako baza već postoji, datume samo probnih događaja možete ažurirati bez ponovnog kreiranja baze:

```bash
mysql -u root -p < database/updateDemoEventDates.sql
```

Konfiguracija backenda u `backend/KarteBL_BackendAplikacija/src/main/resources/application.properties` trenutno očekuje MySQL na adresi `localhost`, bazu `kartebl_baza`, korisničko ime `root` i lozinku `root`. Ako se vaši MySQL podaci razlikuju, pre pokretanja backenda izmenite `spring.datasource.username` i `spring.datasource.password`.

## Pokretanje aplikacije

Pokrenite MySQL server i kreirajte bazu, a zatim otvorite dva terminala u glavnom direktorijumu projekta.

### 1. Backend

```bash
cd backend/KarteBL_BackendAplikacija
./mvnw spring-boot:run
```

Na Windows-u pokrenite `mvnw.cmd spring-boot:run`. Backend se pokreće na adresi `http://localhost:9000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite će prikazati adresu frontenda, najčešće `http://localhost:5173`. Otvorite je u veb pregledaču. Frontend šalje API zahteve backendu na portu `9000`.

## Spoljašnji servisi

Prijava preko Google naloga i slanje imejlova zavise od OAuth i SMTP konfiguracije backenda. Za lokalno korišćenje podesite sopstvene pristupne podatke i odgovarajuće callback postavke kod pružaoca usluge. Nemojte objavljivati lozinke, ključeve ni druge pristupne podatke u repozitorijumu.

## Struktura projekta

```text
database/                          SQL skripta i modeli baze
frontend/                          React/Vite aplikacija
backend/KarteBL_BackendAplikacija/ Spring Boot aplikacija
```

## Korisne komande

Iz direktorijuma `frontend/`:

```bash
npm run build     # kreira produkcionu verziju frontenda u direktorijumu dist/
npm run lint      # pokreće ESLint proveru
```

Maven wrapper može da izgradi i backend. Ovu komandu pokrenite iz direktorijuma `backend/KarteBL_BackendAplikacija/`:

```bash
./mvnw package
```
