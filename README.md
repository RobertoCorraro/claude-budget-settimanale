# budget-settimanale

Mod per Claude Code: una riga sempre visibile sopra il campo di scrittura con l'utilizzo settimanale reale (finestra `seven_day` di `$.session.usage()`), il budget residuo di oggi e quello della settimana.

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
● usato 31,0%   ● oggi restano 11,9% di 42,9%          settimana restano 69,0%
```

Una barra sottile a tutta larghezza rappresenta la settimana: arancio = usato, giallo = residuo di oggi, rosso = oltre il limite di oggi, grigio = resto della settimana; una tacca bianca segna il limite di oggi. Su desktop, VS Code e mobile è un SVG alto 6 px; nel terminale una riga di `━`. Sotto, in piccolo e negli stessi colori: usato, residuo di oggi (rosso se oltre il limite) e, a destra, il residuo settimanale.

Limite cumulativo per giorno: Dom 14,3%, Lun 28,6%, Mar 42,9%, Mer 57,1%, Gio 71,4%, Ven 85,7%, Sab 100%. Il giorno va dalle 9:00 alle 9:00; la settimana riparte domenica alle 9:00. Oltre il limite la riga diventa rossa e mostra "oltre di X%".

## Installazione

Al prompt di una sessione Claude Code nel terminale:

```
/plugin install budget-settimanale --marketplace RobertoCorraro/claude-budget-settimanale
```

Da shell:

```bash
claude plugin install budget-settimanale --marketplace RobertoCorraro/claude-budget-settimanale
```

Nell'app desktop: + accanto al prompt, Plugins, Add marketplace con `RobertoCorraro/claude-budget-settimanale`, poi Add plugin.

Scegli lo scope utente per averla in tutte le sessioni.

## Opzioni

- `timezone`: fuso IANA per il cambio giorno alle 9:00 (predefinito `Europe/Rome`).
