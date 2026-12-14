# MACRO-GUARD — Missió Macròfag (Ciència en 8 bits)

Videojoc arcade retro en HTML5 Canvas 2D creat per al projecte **Ciència en 8 bits** (Institut de Recerca contra la Leucèmia Josep Carreras, CIFOG i FECYT), integrant la immunologia tumoral i la reprogramació epigenètica dels macròfags dins la jugabilitat.

## Jugar en línia (GitHub Pages)

Un cop pujats els canvis a la branca `main` i activat GitHub Pages (**Settings → Pages → Source: GitHub Actions**), el joc queda disponible permanentment per a tothom a:

`https://amarque1.github.io/Pac-man/`

## Controls

- **Moure el macròfag**: `W A S D` o `Fletxes` (amb buffer de gir en interseccions; cada sector o reaparició espera el teu primer moviment)
- **Començar / Continuar / Reintentar**: `Enter` o `Espai`
- **Pausa / Reprendre**: `Escape` (o botó `PAUSA` del HUD)
- **Silenciar / Activar so**: `M` (o botó `SO ON/OFF` del HUD)
- **Informa't**: Botó `INFORMA'T` al menú principal o menú de pausa per consultar la ciència real i les referències IJC/CIFOG

## Executar en local

### Opció 1 — Servidor PowerShell integrat (Windows)
```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```
Obre `http://localhost:8080/` al navegador.

### Opció 2 — Python / Node.js
```bash
python -m http.server 8080
# o bé
npx serve -l 8080 .
```
