# Expense Tracker

Applicazione web per tenere traccia delle spese personali, con grafici, budget mensile ed export dei dati.

**Demo online:** (https://expense-tracker-761o.onrender.com/)
Utente demo: `demo@demo.it` / `demo1234`

> La demo è su un piano gratuito: se nessuno la visita per un po' va in pausa e il primo caricamento può richiedere circa un minuto. Il database di prova si azzera periodicamente.

![Dashboard](docs/screenshots/dashboard.png)
![Statistiche](docs/screenshots/statistiche.png)

## Funzionalità

- Registrazione e login con JWT: ogni utente vede solo i propri dati
- Inserimento, modifica ed eliminazione delle spese, con categorie personalizzate
- Filtri per mese e per categoria
- Grafici: spese per categoria (torta) e totale per mese (barre)
- Budget mensile con barra di avanzamento e avviso di sforamento
- Export CSV delle spese filtrate

## Tecnologie

- **Backend:** C#, ASP.NET Core, Entity Framework Core, SQLite, autenticazione JWT
- **Frontend:** React, TypeScript, Vite, Recharts
- **Test:** xUnit (test di integrazione sull'API), Vitest
- **Deploy:** Docker e Docker Compose

## Avvio con Docker

```
cp .env.example .env
docker compose up --build
```

Prima di avviare, apri `.env` e sostituisci il valore di `JWT_KEY` con una frase casuale lunga almeno 32 caratteri. L'app è poi disponibile su http://localhost:8080 (utente demo incluso).

## Avvio in sviluppo

API (porta 5008):

```
cd ExpenseTracker.Api
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "una-frase-casuale-di-almeno-32-caratteri"
dotnet run
```

Frontend (porta 5173), in un secondo terminale:

```
cd expense-tracker-web
npm install
npm run dev
```

## Test

```
dotnet test
cd expense-tracker-web && npm test
```

## API principali

| Metodo | Endpoint | Descrizione |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Registrazione e login, restituiscono il token |
| GET, POST | `/api/categories` | Elenco e creazione categorie |
| DELETE | `/api/categories/{id}` | Eliminazione categoria |
| GET, POST | `/api/expenses` | Elenco (filtri `year`, `month`, `categoryId`) e creazione |
| GET, PUT, DELETE | `/api/expenses/{id}` | Dettaglio, modifica, eliminazione |
| GET | `/api/stats/monthly?year=` | Totali per mese |
| GET, PUT | `/api/budget` | Lettura e modifica del budget mensile |

Tutti gli endpoint, tranne quelli di autenticazione, richiedono il token nell'header `Authorization: Bearer ...`.

## Scelte progettuali

- Ogni categoria e spesa appartiene a un utente e ogni query filtra per utente, con test automatici che verificano l'isolamento dei dati
- Le password sono salvate solo come hash
- La chiave JWT non è nel codice: arriva da user-secrets in sviluppo e da variabili d'ambiente in produzione
- In produzione l'API serve anche il frontend compilato, quindi basta un solo container
- Il database viene creato e aggiornato automaticamente all'avvio tramite le migrazioni

## Possibili sviluppi

- Refresh token e gestione della scadenza della sessione
- Database PostgreSQL al posto di SQLite
- Paginazione dell'elenco spese
- Spese ricorrenti