import type { TranslationDictionary } from '../types/i18n';

export const es: TranslationDictionary = {
  appTitle: 'Teclas',
  appSubtitle: 'Practica y domina el teclado español paso a paso.',
  htmlLang: 'es',
  pageTitle: 'Teclas — Aprende a usar el teclado español',
  layoutBadgePrefix: 'Teclado',
  groupsHeading: 'Elige una categoría para empezar',
  groups: {
    'uppercase-lowercase': {
      title: 'Mayúsculas y minúsculas',
      description: 'Alterna mayúsculas y minúsculas con fluidez en frases cotidianas.',
      examples: 'Aa Bb Cc .',
    },
    'punctuation-accents': {
      title: 'Puntuación y acentuación',
      description: 'Domina tildes, diéresis, eñes, comas y puntos en español.',
      examples: 'á é í ó ú ü ñ , .',
    },
    'exclamation-question': {
      title: 'Exclamación e interrogación',
      description: 'Practica los signos de apertura y cierre propios del español.',
      examples: '¡ ! ¿ ?',
    },
    'special-characters': {
      title: 'Caracteres especiales',
      description: 'Aprende a escribir símbolos frecuentes con Shift y AltGr.',
      examples: '@ / - & € # : ; + =',
    },
  },
  practice: {
    backButton: 'Volver',
    instruction: 'Escribe la frase usando el teclado de tu ordenador.',
    phraseLabel: 'Frase para practicar',
    inputLabel: 'Campo de escritura para la frase',
    spaceLabel: 'espacio',
    legendPending: 'Pendiente',
    legendCorrect: 'Correcta',
    legendError: 'Error',
  },
};
