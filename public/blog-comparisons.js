for (const slider of document.querySelectorAll('.journal-comparison-slider')) {
  slider.querySelector('input[type="range"]').addEventListener('input', event => {
    slider.style.setProperty('--compare-position', `${event.currentTarget.value}%`);
  });
}
