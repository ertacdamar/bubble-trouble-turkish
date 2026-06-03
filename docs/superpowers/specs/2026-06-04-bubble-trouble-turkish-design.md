# Bubble Trouble: Turkish Edition — Design Spec
**Datum:** 2026-06-04  
**Status:** Genehmigt

---

## Überblick

Ein Browser-Spiel basierend auf Bubble Trouble, im türkischen Chaos-Stil (Osmanisch + Meme-Kultur gemischt). Gespielt wird als normaler Eren gegen türkisch dekorierte Bubbles — und am Ende gegen den schizophrenen Boss-Eren, der sich in Super Ismail verwandelt.

---

## Technischer Ansatz

**Vanilla JavaScript + Canvas, mehrere Dateien, kein Framework, kein Build-Tool.**

Das Spiel läuft direkt im Browser durch Öffnen von `index.html`. Keine npm-Installation nötig.

**Warum:** Trennung der Verantwortlichkeiten (Separation of Concerns) — jede Datei hat eine Aufgabe. Gut für Lernen und Wartung.

---

## Dateistruktur

```
bubble-trouble-turkish/
├── index.html
├── style.css
└── js/
    ├── game.js       ← Game-Loop (60 FPS, steuert alles)
    ├── player.js     ← Spieler Eren: Bewegung, Leben
    ├── bubble.js     ← Bubble-Physik, Split-Logik
    ├── weapons.js    ← 3 Waffen + Power-Up System
    ├── levels.js     ← Level 1-3 Konfiguration
    ├── boss.js       ← Boss Eren + Super Ismail State Machine
    └── ui.js         ← Score, Leben, HP-Balken
```

---

## Spielmechaniken

### Steuerung
- `←` `→` Pfeiltasten: Spieler bewegen
- `Space`: Schießen

### Spieler
- 3 Leben
- Stirbt bei Bubble-Berührung (verliert 1 Leben)

### Bubbles
- 3 Größen: Groß → Mittel → Klein → weg
- Dekoration: Halbmond & Stern (☪★)
- Physik: Bubbles springen vom Boden ab, bewegen sich links/rechts

### Waffen (Power-Up System)
| Waffe | Typ | Effekt |
|-------|-----|--------|
| 🗡️ Yatağan | Standard | Seil gerade nach oben, immer verfügbar |
| 🧿 Nazar | Power-Up (10 Sek.) | Friert getroffene Bubble 2 Sek. ein |
| 🥙 Dürüm | Spezial (1x) | 3 Seile gleichzeitig |

Power-Ups fallen zufällig aus geplatzten Bubbles.

---

## Level-Design

### Level 1 — "İstanbul Sokağı"
- Hintergrund: Moschee-Silhouette
- Bubbles: 2 große + 1 mittlere
- Geschwindigkeit: langsam
- Zweck: Tutorial, Mechanik lernen

### Level 2 — "Ankara Gecesi"
- Hintergrund: Atatürk-Turm Skyline
- Bubbles: 3 große
- Geschwindigkeit: mittel
- Neu: Nazar Power-Up erscheint

### Level 3 — "Taşra Kaos"
- Hintergrund: Feld + Dorf
- Bubbles: Viele gemischte Größen
- Geschwindigkeit: schnell
- Dürüm Power-Up erscheint
- Nach Abschluss: → Boss Fight

---

## Boss Fight

### Phase 1: EREN (100% → 50% HP)
- Hintergrund: Dunkle Höhle + Çay-Ästhetik
- Angriffe:
  - Wirft Çay-Gläser als Projektile
  - Schickt 2 kleine Bubbles los
  - Bewegt sich langsam links/rechts

### Transformation bei 50% HP
- Visueller Effekt: Blitz, Bildschirm-Flash
- Sound/Text: "SUPER ISMAIL GELIYOR!"
- Boss-Name im HP-Balken wechselt

### Phase 2: SUPER ISMAIL (50% → 0% HP)
- Hintergrund: Rot, alles blinkt
- Angriffe (alles schneller und mehr):
  - Wirft 3 Çay-Gläser gleichzeitig
  - Schickt 3 mittlere Bubbles los
  - Bewegt sich schnell
  - Boden-Stampfer: Boden kurz unpassierbar

### Implementierung: State Machine
```
Boss-States: EREN | SUPER_ISMAIL
Übergang: HP <= 50% → wechsle zu SUPER_ISMAIL
```

---

## Sieg & Game Over

**Sieg:** Super Ismail bei 0 HP → "TEBRİKLER EREN!" Screen mit Score + Neustart-Button

**Game Over:** Spieler verliert alle 3 Leben → "GAME OVER" Screen mit Neustart-Button

---

## Visueller Stil

- Chaos-Mix: Osmanisch-historisch trifft türkische Meme-Kultur
- Farben: Rot, Weiß (Türk Bayrağı), Gold (Osmanisch)
- Hintergründe: Pro Level mit Canvas gezeichnet (keine Bild-Dateien nötig) — einfache Silhouetten und Farbverläufe
- Boss-Phase 2: Roter Bildschirm-Tint

## Score-System

- +100 Punkte pro geplatzter Bubble (kleine zählen gleich wie große)
- +1000 Punkte für Boss-Sieg
- Score wird oben rechts permanent angezeigt

---

## Was NICHT im Scope ist (YAGNI)

- Kein Multiplayer
- Kein Sound (kann später hinzugefügt werden)
- Keine Mobile-Steuerung (Desktop first)
- Kein High-Score Speichern (kein Backend)
- Keine weiteren Bosse
