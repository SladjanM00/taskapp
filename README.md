# Fokus

Mobilna Expo aplikacija za organizaciju dnevnih zadataka, sa Firebase autentifikacijom i Firestore sinhronizacijom.

## Pokretanje

```bash
npm install
cp .env.example .env.local
npm start
```

U Firebase konzoli uključiti Email/Password Authentication, kreirati Firestore bazu i objaviti pravila iz `firestore.rules`. Bez `.env.local` konfiguracije aplikacija radi u lokalnom demo režimu i čuva podatke kroz AsyncStorage.

Za push notifikacije je potreban EAS `projectId`; lokalni podsetnici rade na development buildu. Zbog ograničenja Expo Go klijenta, push notifikacije treba testirati u development buildu.
