# Priorité Code

Application web pour réviser le code de la route français (permis B) : coach, fiches illustrées, questions corrigées par thème, examen blanc de 40 questions, reprise des erreurs, panneaux et suivi des progrès.

Les questions sont originales et **non officielles**. Elles doivent être relues par un professionnel avant une mise en ligne publique.

## Lancer l'application

Ouvrir `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

## Fichiers

- `questions.js`, `questions2.js` : thèmes et 195 questions. Une bonne réponse commence par `*`. Ne jamais changer un `id` existant, la progression enregistrée s'y rattache.
- `cours.js` : les 10 fiches de cours.
- `visuels.js` : panneaux, schémas d'intersections et voyants.
- `vues.js` : mises en situation depuis le volant, composées par mots-clés (`vue ville pluie carrefour p:stop v:50`), et illustrations des thèmes.
- `app.js` : coach, séries, examen, correction et progression (conservée dans le navigateur).
- `style.css` : apparence, thèmes clair et sombre.
- `manifest.json`, `sw.js`, `icone*` : installation sur l'écran d'accueil et usage hors connexion, une fois le site en ligne.
