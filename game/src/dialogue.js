// Branching dialogue trees. Mara the keeper remembers what the player has done.
import { showMessage } from './state.js';

export function openDialogue(state, treeId) {
  state.dialogue = { treeId, nodeId: 'start', choiceIndex: 0 };
}

export function closeDialogue(state) {
  state.dialogue = null;
}

export function currentDialogueNode(state) {
  if (!state.dialogue) return null;
  return DIALOGUE_TREES[state.dialogue.treeId][state.dialogue.nodeId];
}

export function chooseDialogueOption(state, index, playSound) {
  const node = currentDialogueNode(state);
  if (!node || !node.choices || !node.choices[index]) return;
  const choice = node.choices[index];
  playSound('talk');
  if (choice.effect) choice.effect(state, playSound);
  if (choice.next === null) {
    closeDialogue(state);
  } else {
    state.dialogue.nodeId = choice.next;
    state.dialogue.choiceIndex = 0;
  }
}

const DIALOGUE_TREES = {
  mara: {
    start: {
      speaker: 'Mara the Keeper',
      line: (state) => state.flags.metMara
        ? 'Back again, keeper. The storm is rising — the lantern must burn tonight.'
        : 'You must be the new relief keeper. I am Mara. The lantern has gone dark, and a ship is due at dusk.',
      choices: [
        { text: 'What happened to the lantern?', next: 'lantern-story' },
        { text: 'Tell me about the ship.', next: 'ship-story' },
        { text: 'I will light the lantern.', next: 'promise' }
      ]
    },
    'lantern-story': {
      speaker: 'Mara the Keeper',
      line: () => 'The winch handle snapped off last winter, and the oil ran dry. The handle lies by the stair; the flask is in the Lamp Room.',
      choices: [
        { text: 'And the boathouse?', next: 'boathouse-story' },
        { text: 'Understood. I will see to it.', next: null }
      ]
    },
    'ship-story': {
      speaker: 'Mara the Keeper',
      line: () => 'The ferry Kestrel crosses at dusk. Without our light she cannot find the channel between the rocks.',
      choices: [
        { text: 'What is the harbour signal code?', next: 'signal-code' },
        { text: 'I will light the lantern.', next: 'promise' }
      ]
    },
    'boathouse-story': {
      speaker: 'Mara the Keeper',
      line: (state) => state.flags.lampLit
        ? 'You lit the lantern! Take the boathouse key — launch the boat and guide the Kestrel in.'
        : 'The boathouse stays locked until the lantern burns. Light it first, then I will give you the key.',
      choices: [
        {
          text: 'Take the boathouse key.',
          next: null,
          effect: (state, playSound) => {
            if (state.flags.lampLit) {
              state.flags.boathouseUnlocked = true;
              showMessage(state, 'Mara gives you the boathouse key. The Boathouse is open — walk right from the Landing.');
              playSound('success');
            } else {
              showMessage(state, 'Mara shakes her head. Light the lantern first.');
            }
          }
        },
        { text: 'Not yet.', next: null }
      ]
    },
    'signal-code': {
      speaker: 'Mara the Keeper',
      line: () => 'Two short flashes, one long. Every keeper on this coast knows it. I will teach it to you now.',
      choices: [
        {
          text: 'Learn the signal code.',
          next: null,
          effect: (state, playSound) => {
            state.flags.signalCodeKnown = true;
            showMessage(state, 'You learn the signal code: two short, one long.');
            playSound('success');
          }
        }
      ]
    },
    promise: {
      speaker: 'Mara the Keeper',
      line: (state) => state.flags.metMara
        ? 'Good. You remember the way: handle, oil, then crank and strike.'
        : 'Good. Fit the handle, pour the oil, then crank the winch and strike the wick. Come back when it burns.',
      choices: [
        {
          text: 'I will. (Leave)',
          next: null,
          effect: (state) => {
            state.flags.metMara = true;
            state.flags.heardStormWarning = true;
            state.flags.maraTrust += 1;
          }
        }
      ]
    }
  }
};
