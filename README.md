# Priorité Code

Application web pour réviser le code de la route français (permis B) : questions corrigées par thème, examen blanc de 40 questions, reprise des erreurs et panneaux.

Les questions sont originales et **non officielles**. Elles doivent être relues par un professionnel avant une mise en ligne publique.

## Lancer l'application

Ouvrir `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

## Fichiers

- `questions.js` : thèmes et questions. Une bonne réponse commence par `*`. Ne jamais changer un `id` existant, la progression enregistrée s'y rattache.
- `visuels.js` : panneaux, schémas d'intersections et voyants, dessinés en SVG.
- `app.js` : séries, examen, correction et progression (conservée dans le navigateur).
- `style.css` : apparence, thèmes clair et sombre.
