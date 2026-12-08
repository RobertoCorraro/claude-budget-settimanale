# Budget settimanale per Claude Code

**Dividi il limite settimanale di Claude in 7 giorni e sai sempre quanto puoi ancora usare oggi.**

Il limite settimanale di Claude è un serbatoio unico: se lo svuoti nei primi giorni, resti a secco fino a domenica. Questa mod lo trasforma in una tabella di marcia giornaliera, sempre davanti agli occhi, sopra il campo di scrittura.

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
● usato 31,0%   ● oggi restano 11,9% di 42,9%          settimana restano 69,0%
```

## Perché l'ho creata

Volevo distribuire il limite settimanale in modo uniforme sui 7 giorni, senza aprire le impostazioni per controllarlo. Ora lo vedo mentre scrivo.

## Cosa ottieni

- **Un colpo d'occhio, zero calcoli.** La barra mostra subito se sei in linea con la giornata.
- **Il limite di oggi, sempre chiaro.** Una tacca bianca segna fin dove puoi arrivare oggi.
- **Un allarme quando serve.** Se superi la quota del giorno, la barra e il testo diventano rossi.
- **Dati reali.** Legge il tuo utilizzo settimanale da Claude Code, non stime.

## Come funziona

La barra rappresenta l'intera settimana:

- **Arancio**: quanto hai già usato.
- **Giallo**: quanto ti resta oggi.
- **Rosso**: quanto sei oltre il limite di oggi.
- **Grigio**: il resto della settimana.

Il limite cresce di un settimo al giorno:

| Dom | Lun | Mar | Mer | Gio | Ven | Sab |
| --- | --- | --- | --- | --- | --- | --- |
| 14,3% | 28,6% | 42,9% | 57,1% | 71,4% | 85,7% | 100% |

Ogni giorno va dalle 9:00 alle 9:00. La settimana riparte domenica alle 9:00.

Su app desktop, VS Code e mobile la barra è una linea sottile; nel terminale è una riga di `━`.

## Installala in un minuto

Al prompt di una sessione Claude Code nel terminale:

```
/plugin install budget-settimanale --marketplace RobertoCorraro/claude-budget-settimanale
```

Da shell:

```bash
claude plugin install budget-settimanale --marketplace RobertoCorraro/claude-budget-settimanale
```

Nell'app desktop: clicca **+** accanto al prompt, poi **Plugins**, **Add marketplace** con `RobertoCorraro/claude-budget-settimanale`, infine **Add plugin**.

Scegli lo scope **utente**: la mod parte in tutte le sessioni.

Per aggiornarla:

```bash
claude plugin update budget-settimanale
```

## Opzioni

- `timezone`: fuso orario per il cambio giorno alle 9:00. Predefinito: `Europe/Rome`.

## Licenza

MIT
