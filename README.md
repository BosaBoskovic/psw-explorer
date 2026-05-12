# Explorer — Platforma za Turizam

> Projektni zadatak u okviru predmeta **Projektovanje softvera** (PSW)  
> Fakultet tehničkih nauka, Novi Sad — 2025  
> **Tim Grupa 2 · 14 članova**

---

## O projektu

**Explorer** je full-stack web aplikacija za upravljanje turističkim turama, susretima, blogovima i zajednicom putnika. Platforma podržava tri tipa korisnika — **turiste**, **autore tura** i **administratore** — svaki sa različitim skupom funkcionalnosti.

---

## Tehnološki stack

| Sloj | Tehnologija |
|------|------------|
| **Backend** | ASP.NET Core 8, C# |
| **Frontend** | Angular 16, TypeScript |
| **UI biblioteka** | Angular Material |
| **Mape** | Leaflet.js + Leaflet Routing Machine |
| **Autentifikacija** | JWT (`@auth0/angular-jwt`) |
| **Testiranje (BE)** | xUnit, integracioni testovi |
| **Testiranje (FE)** | Karma + Jasmine |
| **CI/CD** | GitHub Actions |

---

## Arhitektura

Projekat je organizovan po principima **modularne monolitne arhitekture** na backendu.

### Backend (`psw-be-ra-2025-group-2`)

```
src/
├── BuildingBlocks/
│   ├── Explorer.BuildingBlocks.Core          # Bazne klase: Entity, AggregateRoot, ValueObject, GeoLocation...
│   ├── Explorer.BuildingBlocks.Infrastructure # DB helperi, konekcioni string builder
│   └── Explorer.BuildingBlocks.Tests         # Bazne test fabrike
│
├── Explorer.API/                             # Web API sloj (controllers, middleware, startup)
│   └── Controllers/
│       ├── Administrator/                    # Admin kontroleri
│       ├── Author/                           # Kontroleri za autore tura
│       ├── Tourist/                          # Kontroleri za turiste
│       └── Stakeholders/                     # Zajednički kontroleri
│
├── Modules/
│   ├── Blog/                                 # Modul za blog postove i komentare
│   ├── Encounters/                           # Modul za susrete (encounters)
│   ├── Payments/                             # Modul za plaćanje, novčanik, kupovinu
│   ├── Stakeholders/                         # Modul za korisnike i profile
│   └── Tours/                               # Modul za ture, tačke tura, statistike
│
└── Explorer.Architecture.Tests/             # Arhitekturni testovi (provera slojeva)
```

Svaki modul ima četiri sloja: `.API` (interfejsi), `.Core` (domenski model), `.Infrastructure` (repozitorijumi, DB) i `.Tests`.

### Frontend (`psw-fe-ra-2025-group-2`)

```
Explorer/src/app/
├── feature-modules/
│   ├── administration/     # Admin panel: korisnici, oprema, susreti, nagrade, novčanik
│   ├── blog/               # Kreiranje i pregled blog postova, komentari
│   ├── encounters/         # Pregled i učešće u susretima
│   ├── layout/             # Navigacija, zaglavlje, podnožje
│   ├── marketplace/        # Kupovina tura, kuponi, bundlovi
│   ├── stakeholders/       # Profil, onboarding, chat, poruke, kvizovi
│   ├── tour-authoring/     # Kreiranje i uređivanje tura (autor)
│   └── tour-execution/     # Izvršavanje ture, dnevnik, pozicija turiste
└── shared/                 # Deljene komponente i modeli
```

---

## Glavne funkcionalnosti

### Turista
- Pretraga i kupovina tura
- Izvršavanje ture (praćenje pozicije na mapi)
- Vođenje putnog dnevnika
- Učešće u susretima (encounters)
- Blogovanje i komentarisanje
- Klubovi i leaderboard
- Emergentne fraze (phrasebook)
- Novčanik i istorija kupovina

### Autor
- Kreiranje i uređivanje tura s ključnim tačkama na mapi
- Upravljanje kuponima i bundlovima tura
- Pregled statistika tura
- Zahtevi za javne ključne tačke

### Administrator
- Upravljanje korisnicima (blokiranje, pregled)
- Upravljanje opremom i turistički objektima
- Odobravanje susreta i javnih ključnih tačaka
- Nagrade za autore
- Izveštaji o turama
- Upravljanje novčanicima

---

##  Pokretanje projekta

### Preduslovi

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8)
- [Node.js 18+](https://nodejs.org/) i npm
- [Angular CLI 16](https://angular.io/cli)
- PostgreSQL (ili baza po konfiguraciji)

---

### Backend

```bash
# Kloniranje repozitorijuma
git clone <be-repo-url>
cd psw-be-ra-2025-group-2

# Restore i build
dotnet restore ./src/Explorer.sln
dotnet build ./src/Explorer.sln --configuration Release

# Pokretanje
dotnet run --project ./src/Explorer.API
```

API se pokreće na `https://localhost:44333` (ili port konfigurisan u `launchSettings.json`).

Swagger dokumentacija dostupna na: `https://localhost:44333/swagger`

---

### Frontend

```bash
# Kloniranje repozitorijuma
git clone <fe-repo-url>
cd psw-fe-ra-2025-group-2/Explorer

# Instalacija zavisnosti
npm install

# Pokretanje dev servera
ng serve
```

Aplikacija se pokreće na `http://localhost:4200/`.

---

## Testiranje

### Backend testovi

```bash
dotnet test ./src/Explorer.sln
```

Integracioni testovi se nalaze u `*.Tests` projektima unutar svakog modula, kao i u `Explorer.Architecture.Tests`.

### Frontend testovi

```bash
cd Explorer
ng test
```

---

## Git workflow

- Grane: `main` (produkcija), `development` (razvoj)
- Pull requestovi obavezno prate PR template (`.github/pull_request_template.md`)
- CI pipeline (GitHub Actions) automatski builda i testira svaki PR na `main` i `development`

**PR template zahteva:**
1. Opis korisničke priče (acceptance criteria)
2. Izmene nad bazom podataka (SQL migracije)
3. Koraci za testiranje funkcionalnosti
4. Link na odgovarajući frontend/backend PR

---

## Struktura repozitorijuma

Projekat je podeljen u dva odvojena repozitorijuma:

| Repozitorijum | Sadržaj |
|---------------|---------|
| `psw-be-ra-2025-group-2` | ASP.NET Core backend |
| `psw-fe-ra-2025-group-2` | Angular frontend |

---

## Tim

Projekat je razvijen u timu od **14 članova** u okviru predmeta Projektovanje softvera, FTN Novi Sad, 2025. godina.

