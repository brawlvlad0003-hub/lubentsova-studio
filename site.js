const viewer = document.querySelector('dialog');
const preview = viewer.querySelector('img');
for (const button of document.querySelectorAll('.photo')) {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    preview.src = image.src;
    preview.alt = image.alt;
    viewer.querySelector('p').textContent = image.alt;
    viewer.showModal();
  });
}
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
