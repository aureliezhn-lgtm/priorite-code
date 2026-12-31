# Priorité Code

Application web pour réviser le code de la route français (permis B) : coach, fiches illustrées, questions corrigées par thème, examen blanc de 40 questions, reprise des erreurs, panneaux et suivi des progrès.

Les questions sont originales et **non officielles**. Elles doivent être relues par un professionnel avant une mise en ligne publique.

## Lancer en local

```bash
npm install
```

```bash
DATABASE_URL=postgres://utilisateur@localhost:5432/base npm run dev
```

Sans `DATABASE_URL`, tout fonctionne sauf les comptes : la progression reste sur l'appareil.

## Mettre en ligne (Vercel)

1. Importer ce dépôt dans Vercel, sans rien changer aux réglages.
2. Dans le projet, onglet Storage : créer une base Neon dédiée et la relier. Elle ajoute `DATABASE_URL`.
3. Redéployer. Les tables se créent au premier appel.

## Fichiers

- `questions.js`, `questions2.js`, `questions3.js` : 320 questions. Une bonne réponse commence par `*`. Ne jamais changer un `id` ni l'ordre : ils définissent la progression, les séries et les 8 examens. Ajouter à la fin.
- `cours.js` : les 10 fiches. `visuels.js` : panneaux et voyants. `vues.js` : vues depuis le volant (`vue ville pluie p:stop v:50`), illustrations et véhicule du profil.
- `donnees.js` : progression d'une personne, fusion entre appareils, compte et synchronisation.
- `app.js` : écrans, coach, séries, examens. `style.css` : apparence.
- `api/` : comptes (`compte.js`) et sauvegarde (`progression.js`). Mots de passe hachés avec scrypt, sessions en cookie HttpOnly, essais limités.
- `tests/api.mjs` : vérifie les comptes sur un serveur lancé (`BASE=http://localhost:3000 node tests/api.mjs`).

Il n'y a pas d'envoi d'e-mail : un mot de passe oublié se change avec le code de secours donné à l'inscription.
