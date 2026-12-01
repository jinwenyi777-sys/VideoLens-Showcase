const el = id => document.getElementById(id);
const video = document.querySelector('video');
async function loadDemo() {
  const response = await fetch('report.json');
  if (!response.ok) throw new Error('report');
  const report = await response.json();
  const buttons = [];
  let active = -1;
  function select(index) {
    if (active === index) return;
    active = index;
    const shot = report.shots[index];
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    el('selected').textContent = '镜头 ' + String(shot.id).padStart(2, '0') + '　/　' + shot.start + '–' + shot.end + ' 秒';
    el('shot-title').textContent = shot.title;
    el('visible').textContent = shot.visible;
    el('purpose').textContent = '叙事解读 · ' + shot.interpretation;
    const figures = shot.frames.map(frame => {
      const figure = document.createElement('figure');
      const image = new Image();
      image.src = frame.file; image.alt = shot.title + '，' + frame.at + ' 秒关键帧';
      const caption = document.createElement('figcaption'); caption.textContent = frame.at.toFixed(1) + ' s';
      figure.append(image, caption); return figure;
    });
    el('frames').replaceChildren(...figures);
  }
  report.shots.forEach((shot, index) => {
    const button = document.createElement('button');
    const image = new Image(); image.src = shot.frames[0].file; image.alt = '';
    const text = document.createElement('span');
    const title = document.createElement('strong'); title.textContent = shot.title;
    const time = document.createElement('small'); time.textContent = '00:0' + shot.start + ' — 00:0' + shot.end;
    text.append(title,time); button.append(image,text);
    button.addEventListener('click', () => {video.pause(); video.currentTime = shot.start; select(index);});
    buttons.push(button); el('cutlist').append(button);
  });
  video.addEventListener('timeupdate', () => {
    const index = report.shots.findIndex(s => video.currentTime < s.end);
    select(index === -1 ? report.shots.length - 1 : index);
  });
  select(0);
  for (const [target, source] of [['editing','editing'],['audio','audio'],['idea','proposed_experiment'],['provenance','provenance']]) el(target).textContent = report[source];
}
loadDemo().catch(() => {el('message').textContent='样片报告未能载入。请刷新页面或直接下载 JSON。';});
