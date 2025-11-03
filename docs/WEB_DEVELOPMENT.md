# Développement — `apps/web`

Ce document explique comment travailler sur l'application web située dans `apps/web`. Il décrit la structure, les scripts utiles, les conventions et un exemple simple pour modifier du texte localisé.

Prérequis
- Avoir suivi le guide GETTING_STARTED

Structure principale
- `index.html` — point d'entrée HTML
- `src/main.tsx` — point d'entrée React + bootstrapping
- `src/i18n.ts` — initialisation de i18next (locales)
- `src/components/` — composants réutilisables (ex: `HelloComponent.tsx`)
- `src/actions/`, `src/reducers/`, `src/store/` — structure Redux existante
- `src/locales/` — fichiers de traduction `en.json`, `fr.json`

Conventions de code
- TypeScript : les fichiers `.ts`/`.tsx`.
- Hooks et composants : placer les hooks dans `src/hooks/`, composants dans `src/components/`.
- i18n : utilisez `react-i18next` et la clé de traduction depuis `src/locales/*.json`.
- Tests/unit tests : (pas de dossier de tests fourni) si vous ajoutez des tests, suivez la convention `__tests__` ou `.spec.tsx`.

Exemple : modifier un texte localisé

1. Ouvrir le fichier de locale approprié, ex : `src/locales/en.json` ou `src/locales/fr.json`.
```
   {
     "hello": "Hello world"
   }
```
2. Utiliser la clé dans un composant React via le hook `useTranslation` :
```
   // ...existing code...
   const { t } = useTranslation();
   return <div>{t('hello')}</div>
   // ...existing code...
```

Points i18n spécifiques
- L'initialisation se trouve dans `src/i18n.ts`. Les fichiers de traduction sont sous `src/locales/`.
- Ajoutez de nouvelles clés dans les deux fichiers `en.json` et `fr.json` pour garder les traductions synchrones.

Redux — ajouter un reducer / action
----------------------------------

Si vous travaillez avec Redux (structure présente dans `src/actions/`, `src/reducers/`, `src/store/`), voici un petit guide pratique pour ajouter une nouvelle fonctionnalité et l'enregistrer dans l'application.

Exemple : ajouter un reducer `counter`

1) Créer les actions (ex : `src/actions/counter.ts`)

```ts
export const INCREMENT = 'counter/INCREMENT';
export const DECREMENT = 'counter/DECREMENT';

export const increment = () => ({ type: INCREMENT } as const);
export const decrement = () => ({ type: DECREMENT } as const);

export type CounterAction = ReturnType<typeof increment> | ReturnType<typeof decrement>;
```

2) Créer le reducer (ex : `src/reducers/counter.ts`)

```ts
import { INCREMENT, DECREMENT, SET } from '../actions/counter';
import { CounterAction } from '../actions/counter';

type State = { value: number };
const initialState: State = {
  value: 0,
};

export default function counter(state: State = initialState, action: CounterAction) {
    switch (action.type) {
        case INCREMENT: {
            return { ...state, value: state.value + 1 };
        }
        case DECREMENT: {
            return { ...state, value: state.value - 1 };
        }
        case SET: {
            return { ...state, value: action.value };
        }
        default: {
            return state;
        }
    }
}

```

3) Enregistrer le reducer dans `src/reducers/index.ts`

```ts
import { combineReducers } from 'redux';

import counter from './counter'; // NEW

export const rootReducer = combineReducers({
   counter, // NEW
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;
```

4) Vérifier/mettre à jour le store (`src/store/index.ts`) pour inclure les middlewares (thunk) et le nouveau reducer

```ts
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import rootReducer from '../reducers';

const store = createStore(rootReducer, applyMiddleware(thunk));

export default store;
```

5) Utiliser dans un composant

```tsx
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../reducers';
import { increment, decrement } from '../actions/counter';

export function Counter() {
   const dispatch = useDispatch();
   const value = useSelector((s: RootState) => s.counter.value);

   return (
      <div>
         <div>{value}</div>
         <button onClick={() => dispatch(increment())}>+</button>
         <button onClick={() => dispatch(decrement())}>-</button>
      </div>
   );
}
```

Linting et qualité
- Exécuter `pnpm run format && pnpm run lint` depuis le dossier root pour lancer ESLint et Prettier (le projet utilise la config partagée `@repo/eslint-config` et `.prettierrc`).



---

# TODO: translate this file to english