const toggle = document.querySelector('.toggle');
const sensitiveDetails = document.querySelectorAll('#redacted-note [data-original]');
const redactionLabels = Array.from(sensitiveDetails, (detail) => detail.textContent);

toggle.addEventListener('click', () => {
  const showRedactions = toggle.getAttribute('aria-pressed') !== 'true';
  toggle.setAttribute('aria-pressed', String(showRedactions));

  sensitiveDetails.forEach((detail, index) => {
    detail.textContent = showRedactions ? redactionLabels[index] : detail.dataset.original;
    detail.classList.toggle('replacement', showRedactions);
  });
});

const modelLine = document.querySelector('.model-line');
const modelName = modelLine.querySelector('.model-name');
const modelNames = ['ChatGPT.', 'Claude.', 'Gemini.'];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let modelIndex = 0;
let typedLetters = modelNames[0].length;
let erasing = true;
let timer;

function renderName() {
  const letters = Array.from(modelNames[modelIndex], (character, index) => {
    const letter = document.createElement('span');
    letter.textContent = character;
    letter.classList.toggle('untyped', index >= typedLetters);
    return letter;
  });
  modelName.replaceChildren(...letters);
}

function typeNextLetter() {
  if (document.hidden) {
    timer = window.setTimeout(typeNextLetter, 500);
    return;
  }

  const switchingNames = erasing && typedLetters === 0;
  const previousLeft = switchingNames ? modelLine.getBoundingClientRect().left : null;

  if (switchingNames) {
    modelIndex = (modelIndex + 1) % modelNames.length;
    erasing = false;
  }

  typedLetters += erasing ? -1 : 1;
  renderName();

  if (switchingNames) {
    const offset = previousLeft - modelLine.getBoundingClientRect().left;
    modelLine.animate(
      [{ transform: `translateX(${offset}px)` }, { transform: 'translateX(0)' }],
      { duration: 400, easing: 'ease-in-out' }
    );
  }

  if (typedLetters === modelNames[modelIndex].length) {
    erasing = true;
    timer = window.setTimeout(typeNextLetter, 1900);
  } else {
    const delay = typedLetters === 0 ? 180 : erasing ? 46 : 95;
    timer = window.setTimeout(typeNextLetter, delay);
  }
}

function applyMotionPreference() {
  window.clearTimeout(timer);
  modelIndex = 0;
  typedLetters = modelNames[0].length;
  erasing = true;
  modelName.textContent = modelNames[0];

  if (!reducedMotion.matches) {
    timer = window.setTimeout(typeNextLetter, 1900);
  }
}

reducedMotion.addEventListener('change', applyMotionPreference);
applyMotionPreference();
