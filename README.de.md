# Transformer Quest

[English](README.md) · [简体中文](README.zh-CN.md) · Deutsch

Ein interaktiver Kurs, der einen kleinen Decoder-only-Transformer Schritt für Schritt zerlegt. Jede Zahl auf der Seite wird im Browser von demselben winzigen Modell berechnet, und in jeder Lektion kann man etwas ändern und sehen, was daraus folgt.

**Öffnen:** https://yusongcao2004.github.io/transformer-quest/ (standardmäßig auf Englisch, mit einem Umschalter auf 中文; mit `?lang=zh` am Link öffnet sich die Seite auf Chinesisch)

Ich habe das gebaut, weil ich Attention viel besser verstanden habe, sobald ich an den Zahlen herumspielen konnte, als nur beim Lesen der Gleichungen.

## Die Lektionen

| # | Lektion | Was man macht |
|---|--------|-------------|
| 0 | Tokens | „The robot opens the door.“ aus den richtigen Teilen wieder zusammensetzen |
| 1 | Embeddings | Wortpaare finden, deren Vektoren in dieselbe Richtung zeigen |
| 2 | Position | Positionsvektoren addieren und zusehen, wie zwei gleiche Wörter zu unterschiedlichen Eingaben werden |
| 3 | Query, Key, Value | Eine Query und vier Keys lesen und das beste Skalarprodukt auswählen |
| 4 | Self-Attention | Eine Query von Hand einstellen, bis Softmax den Großteil des Gewichts auf das Verb legt |
| 5 | Der Transformer-Block | Attention, Residual-Additionen, Layer Norm und Feed-Forward-Schicht in die richtige Reihenfolge bringen |
| 6 | Die kausale Maske | Das obere Dreieck der Attention-Matrix Zelle für Zelle sperren |
| 7 | Das nächste Token | Das Verb ändern und den ganzen Forward Pass bis zur neuen Vorhersage verfolgen |

Die Lektionen lassen sich in beliebiger Reihenfolge öffnen und direkt verlinken, z. B. `#/lesson/4`.

## Das Modell

Ein Block, ein Attention-Head, fünf Dimensionen, ein Vokabular aus neun Wörtern. Die Gewichte sind in [`src/lib/model.ts`](src/lib/model.ts) von Hand gesetzt, damit die Dimensionen lesbare Namen haben (open, eat, walk, article, agent). Damit ergibt „The robot opens the“ → door (98 %), „eats“ → banana (93 %), „walks“ → dog (97 %).

Was vereinfacht ist (und auf jeder Seite auch so gesagt wird):

- nichts ist trainiert, und echte Embeddings haben keine benennbaren Dimensionen
- die Positionskodierung ist die sinusförmige aus dem Originalpaper, skaliert mit 0.1
- der Block nutzt die ursprüngliche Post-Norm-Reihenfolge; die meisten aktuellen Modelle verwenden Pre-Norm
- ein Head statt vieler, und drei Kandidatenwörter statt eines vollständigen Vokabulars

## Lokal ausführen

```bash
npm install
npm run dev      # http://127.0.0.1:5173/transformer-quest/
npm test         # model, math, routing and copy tests
npm run build
```

## Gebaut mit

React 18, TypeScript, Vite, Tailwind CSS, Zustand (Fortschritt und Sprache, im Browser gespeichert), Vitest. Die Schriften sind mitgeliefert: Inter, Newsreader und JetBrains Mono. Kein Server und keine API-Aufrufe.

## Referenz

Vaswani et al., [Attention Is All You Need](https://arxiv.org/abs/1706.03762), 2017.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
