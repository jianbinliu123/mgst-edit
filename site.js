const demos = JSON.parse(document.querySelector('#demo-catalog').textContent);

let selectedDemo = demos[0];
let selectedCut = 'short';

const sourceVideo = document.querySelector('#source-video');
const editedVideo = document.querySelector('#edited-video');
const players = document.querySelector('#demo-players');
const directionButtons = document.querySelectorAll('.direction-controls [data-direction]');
const cutButtons = document.querySelectorAll('[data-cut]');
const caseSelector = document.querySelector('#case-selector');

function mediaPath(demo, version) {
  return `./assets/demos/${demo.id}/${version}`;
}

const caseButtons = demos.map((demo) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'case-choice';
  const thumbnail = document.createElement('img');
  thumbnail.src = `${mediaPath(demo, 'source')}.webp`;
  thumbnail.alt = '';
  thumbnail.loading = 'lazy';
  const label = document.createElement('span');
  label.textContent = demo.title;
  button.append(thumbnail, label);
  button.addEventListener('click', () => {
    if (selectedDemo === demo) return;
    selectedDemo = demo;
    updateComparison(true);
  });
  return { demo, button };
});
caseSelector.append(...caseButtons.map(({ button }) => button));

function formatInterval([start, end]) {
  return `${start.toFixed(2)}–${end.toFixed(2)} s`;
}

function updateVideo(video, path, description) {
  video.pause();
  video.poster = `${path}.webp`;
  video.src = `${path}.mp4`;
  video.setAttribute('aria-label', description);
  video.load();
}

function updateComparison(changeSource) {
  const { title, direction, sourceTime, sourceRatio, targetRatio, cuts } = selectedDemo;
  const cutName = selectedCut === 'short' ? 'Short' : 'Long';

  // Keep the source player at its current position when only the output length changes.
  if (changeSource) {
    updateVideo(sourceVideo, mediaPath(selectedDemo, 'source'), `Source video, ${title}`);
    players.dataset.direction = direction;
    sourceVideo.closest('.player').dataset.aspect = sourceRatio;
    editedVideo.closest('.player').dataset.aspect = targetRatio;
  }
  updateVideo(editedVideo, mediaPath(selectedDemo, selectedCut), `${cutName} edit, ${title}`);

  document.querySelector('#clip-title').textContent = title;
  document.querySelector('#clip-times').textContent = formatInterval(cuts[selectedCut]);
  document.querySelector('#source-ratio').textContent = sourceRatio;
  document.querySelector('#target-ratio').textContent = targetRatio;
  document.querySelector('#edit-label').textContent = `${cutName} edit`;
  document.querySelector('#source-duration').textContent = `${sourceTime.toFixed(2)} s`;

  for (const [name, bounds] of Object.entries(cuts)) {
    const interval = document.querySelector(`#${name}-interval`);
    interval.style.setProperty('--left', `${100 * bounds[0] / sourceTime}%`);
    interval.style.setProperty('--length', `${100 * (bounds[1] - bounds[0]) / sourceTime}%`);
    document.querySelector(`#${name}-time`).textContent = formatInterval(bounds);
    document.querySelector(`[data-timeline="${name}"]`).classList.toggle('active-time', name === selectedCut);
  }

  for (const { demo, button } of caseButtons) {
    button.hidden = demo.direction !== direction;
    button.setAttribute('aria-pressed', demo === selectedDemo);
  }
  for (const button of directionButtons) button.setAttribute('aria-pressed', button.dataset.direction === direction);
  for (const button of cutButtons) button.setAttribute('aria-pressed', button.dataset.cut === selectedCut);
}

for (const button of directionButtons) {
  button.addEventListener('click', () => {
    const direction = button.dataset.direction;
    if (selectedDemo.direction === direction) return;
    selectedDemo = demos.find((demo) => demo.direction === direction);
    updateComparison(true);
  });
}

for (const button of cutButtons) {
  button.addEventListener('click', () => {
    if (selectedCut === button.dataset.cut) return;
    selectedCut = button.dataset.cut;
    updateComparison(false);
  });
}
updateComparison(true);

const teaser = document.querySelector('#benchmark-teaser');
const animationButton = document.querySelector('#animation-control');

function updateAnimationLabel() {
  animationButton.textContent = teaser.paused ? 'Play rotation' : 'Pause rotation';
}

teaser.addEventListener('play', updateAnimationLabel);
teaser.addEventListener('pause', updateAnimationLabel);
animationButton.addEventListener('click', () => {
  if (teaser.paused) {
    void teaser.play();
    return;
  }
  teaser.pause();
});

// Respect the system motion preference while allowing the reader to play the animation.
if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  teaser.autoplay = false;
  teaser.pause();
}
updateAnimationLabel();
