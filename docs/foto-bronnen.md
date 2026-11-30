# Productbeelden: bestandsnamen

> **In het kort:** De webshop haalt elk productbeeld op aan de hand van een vaste bestandsnaam. Zet je een eigen PNG met de juiste naam in de map, dan gebruikt de site die automatisch in plaats van de tijdelijke illustratie. Je hoeft geen code te wijzigen; na het toevoegen is wel een nieuwe build (deploy) nodig.

## Waar staan de beelden?

| Wat | Bestand | Tijdelijke versie (fallback) |
|---|---|---|
| Een product | `web/public/products/<product-id>.png` | `web/public/products/<product-id>.svg` |
| Het hele pakket (hero) | `web/public/hero/pakket.png` | `web/public/hero/pakket.svg` |

- De site kiest per product eerst de `.png`; als die er niet is, de `.svg`.
- Is er geen van beide, dan toont de site een rustige tegel met een icoon van de categorie.
- Het `<product-id>` is het id uit `web/src/data/catalog.ts`, bijvoorbeeld `kooktoestel-cartouche` of `led-lantaarn`.

## Eisen aan een eigen PNG

- **Formaat:** 1024 × 1024 pixels (vierkant). Voor de hero mag het ook liggend zijn, bijvoorbeeld 4:3.
- **Achtergrond:** transparant. De site legt het beeld zelf op een licht getinte tegel (`#E7EAE5`).
- **Kadrering:** het product ongeveer 75 tot 80% van de breedte of hoogte, gecentreerd, met een zachte schaduw eronder.
- **Stijl:** alle beelden in dezelfde stijl en lichtrichting (licht van linksboven), zodat de set als één geheel oogt.

## Welke beelden zijn er nu (tijdelijke illustraties)?

In het pakket: `jerrycan-10l`, `waterzuivering-tabletten`, `kooktoestel-cartouche`, `gascassettes-3`, `noodradio-slinger`, `powerbank-10000`, `batterijen-set`, `led-lantaarn`, `hoofdlamp-led`, `kaarsen-aansteker`, `fleece-deken`, `nooddeken`.

Extra's bij de kassa: `maaltijd-gevriesdroogd`, `powerbank-solar-20000`, `slaapzak`, `handwarmers`, `thermosfles`, `brandblusdeken`, `ehbo-compact`, `noodtoilet-zakken`, `multitool-ducttape`, `water-pakje-500`, `noodrantsoen-3600`.

Ook al klaar (nu niet in het pakket of bij de extra's): `co-melder`.

Er zijn geen foto's van Unsplash, Pexels of webwinkels gebruikt.
