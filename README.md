# budget-settimanale

Mod per Claude Code: una riga sempre visibile sopra il campo di scrittura con l'utilizzo settimanale reale (finestra `seven_day` di `$.session.usage()`), il limite cumulativo di oggi e quanto resta.

```
Settimana: usato 31,0% · Limite oggi (Mar) 42,9% · restano 11,9%
```

Limite cumulativo per giorno: Dom 14,3%, Lun 28,6%, Mar 42,9%, Mer 57,1%, Gio 71,4%, Ven 85,7%, Sab 100%. Il giorno va dalle 9:00 alle 9:00; la settimana riparte domenica alle 9:00. Oltre il limite la riga diventa rossa e mostra "oltre di X%".

## Installazione

Al prompt di una sessione Claude Code nel terminale:

```
/plugin install budget-settimanale --marketplace RobertoCorraro/budget-settimanale
```

Da shell:

```bash
claude plugin install budget-settimanale --marketplace RobertoCorraro/budget-settimanale
```

Nell'app desktop: + accanto al prompt, Plugins, Add marketplace con `RobertoCorraro/budget-settimanale`, poi Add plugin.

Scegli lo scope utente per averla in tutte le sessioni.

## Opzioni

- `timezone`: fuso IANA per il cambio giorno alle 9:00 (predefinito `Europe/Rome`).
