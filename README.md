# Diagne Business Group — site web

Site vitrine + réservation en ligne pour **Diagne Business Group (DBG)**, Parcelles Assainies Unité 16, Dakar :
lavage auto (station ou domicile), moquettes, tapis & fauteuils, vente/location de voitures, accessoires,
transfert AIBD 24h/24, assurance auto/moto (AXA) et transfert d'argent (Wave, Orange Money, Ria).

## Fonctionnalités

- **Voiture sale interactive** dans l'en-tête : on la « frotte » à la souris ou au doigt (ou bouton *Lavage auto*).
- **Menu de lavage** dont les prix s'ajustent au type de véhicule (moto → minibus).
- **Réservation en 5 étapes** (prestation, véhicule, lieu, date/heure, coordonnées) avec ticket en direct,
  code de réservation `DBG-XXXX`, envoi du ticket sur **WhatsApp** (ou SMS) et ajout à l'agenda (.ics).
  Les tickets sont aussi gardés sur l'appareil du client (« Mes tickets »).
- Demande de **transfert AIBD** en un formulaire → WhatsApp.
- **Astuces** filtrables (carrosserie, intérieur, saisons, maison), carte de fidélité, FAQ, carte Google Maps.
- 100 % responsive, barre d'actions mobile (Appeler / Réserver / WhatsApp), accessible au clavier,
  respecte « réduire les animations ».

## Modifier les prix, horaires, numéro

Tout se trouve en haut de [`app.js`](app.js), section **CONFIG** :
`WHATSAPP`, `HOME_FEE`, `HOURS`, `VEHICLES` (coefficients de prix), `SERVICES`, `EXTRAS`.

## Lancer en local

Aucune dépendance, aucun build :

```bash
python3 -m http.server 4173
```

puis ouvrir http://localhost:4173.

## Déploiement

Site statique : Vercel le sert tel quel (aucune commande de build, dossier racine `/`).
