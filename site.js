const demos = {
  breakdance: {
    title: 'Breakdance final',
    sourceTime: 23,
    sourceRatio: '16:9',
    targetRatio: '9:16',
    cuts: { short: [10, 12], long: [3.5, 21.75] },
  },
  'street-performance': {
    title: 'Street performance',
    sourceTime: 8.0667,
    sourceRatio: '9:16',
    targetRatio: '16:9',
    cuts: { short: [5, 6], long: [1.75, 7.5] },
  },
};

let selectedDemo = 'breakdance';
let selectedCut = 'short';

const sourceVideo = document.querySelector('#source-video');
const editedVideo = document.querySelector('#edited-video');
const demoButtons = document.querySelectorAll('[data-demo]');
const cutButtons = document.querySelectorAll('[data-cut]');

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
  const { title, sourceTime, sourceRatio, targetRatio, cuts } = demos[selectedDemo];
  const prefix = `./assets/${selectedDemo}`;
  const cutName = selectedCut === 'short' ? 'Short' : 'Long';

  // Keep the source player at its current position when only the output length changes.
  if (changeSource) updateVideo(sourceVideo, `${prefix}/source`, `Original video, ${title}`);
  updateVideo(editedVideo, `${prefix}/${selectedCut}`, `MGST-Edit ${cutName}, ${title}`);

  document.querySelector('#clip-title').textContent = title;
  document.querySelector('#clip-times').textContent = formatInterval(cuts[selectedCut]);
  document.querySelector('#source-ratio').textContent = sourceRatio;
  document.querySelector('#target-ratio').textContent = targetRatio;
  document.querySelector('#edit-label').firstChild.textContent = `MGST-Edit ${cutName} `;
  document.querySelector('#source-duration').textContent = `${sourceTime.toFixed(2)} s`;

  for (const [name, bounds] of Object.entries(cuts)) {
    const interval = document.querySelector(`#${name}-interval`);
    interval.style.setProperty('--left', `${100 * bounds[0] / sourceTime}%`);
    interval.style.setProperty('--length', `${100 * (bounds[1] - bounds[0]) / sourceTime}%`);
    document.querySelector(`#${name}-time`).textContent = formatInterval(bounds);
    document.querySelector(`[data-timeline="${name}"]`).classList.toggle('active-time', name === selectedCut);
  }

  for (const button of demoButtons) button.setAttribute('aria-pressed', button.dataset.demo === selectedDemo);
  for (const button of cutButtons) button.setAttribute('aria-pressed', button.dataset.cut === selectedCut);
}

for (const button of demoButtons) {
  button.addEventListener('click', () => {
    if (selectedDemo === button.dataset.demo) return;
    selectedDemo = button.dataset.demo;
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
