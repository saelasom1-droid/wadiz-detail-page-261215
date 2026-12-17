const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const photos = all('.thumbs img');
let photoIndex = 0;

function showPhoto(index) {
  photoIndex = (index + photos.length) % photos.length;
  const selected = photos[photoIndex];
  for (const image of all('.photo img, #zoom img')) {
    image.src = selected.src;
    image.alt = selected.alt;
  }
  photos.forEach((photo, i) => photo.parentElement.setAttribute('aria-pressed', i === photoIndex));
  find('.wordmark').hidden = photoIndex !== 0;
  find('.counter b').textContent = photoIndex + 1;
}

photos.forEach((photo, i) => photo.parentElement.onclick = () => showPhoto(i));
for (const element of all('.hero, #zoom')) {
  element.querySelector('.prev').onclick = () => showPhoto(photoIndex - 1);
  element.querySelector('.next').onclick = () => showPhoto(photoIndex + 1);
  let start;
  element.ontouchstart = event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  };
  element.ontouchend = event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const shift = end.clientX - start.clientX;
    if (Math.abs(shift) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
      showPhoto(photoIndex - Math.sign(shift));
    }
    start = null;
  };
}
document.addEventListener('keydown', event => {
  if (!event.target.closest('.gallery, #zoom')) return;
  if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});

for (const modal of all('dialog')) {
  modal.querySelector('.close').onclick = () => modal.close();
  modal.onclick = event => {
    if (event.target !== modal) return;
    const bounds = modal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
  };
}

let timer;
function notify(message) {
  clearTimeout(timer);
  find('[role=status]').textContent = message;
  timer = setTimeout(() => find('[role=status]').textContent = '', 2300);
}
for (const button of all('.like')) {
  button.onclick = () => {
    const liked = button.getAttribute('aria-pressed') !== 'true';
    all('.like').forEach(item => item.setAttribute('aria-pressed', liked));
    find('.like span').textContent = liked ? 341 : 340;
    notify(liked ? '이 프로젝트를 찜했습니다.' : '찜을 취소했습니다.');
  };
}

const localFile = location.protocol === 'file:';
find('#sharing p').textContent = localFile
  ? '이 주소는 현재 PC에서 열 수 있습니다.'
  : '프로젝트 주소를 복사해 공유하세요.';
const address = find('#sharing input');
address.value = location.href.split('#')[0];
find('.copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(address.value);
    find('#sharing').close();
    notify('주소를 복사했습니다.');
  } catch {
    address.select();
    find('#sharing p').textContent = '선택된 주소를 복사해 주세요.';
  }
};

const chapters = [
  ['story', '프로젝트 스토리'],
  ['part-8', '큐피티 스마트 골프티 소개'],
  ['part-16', '일반 티와 비교'],
  ['part-17', '높이 조절'],
  ['part-22', '드라이버별 티 높이'],
  ['part-24', '에이밍 암과 방향 정렬'],
  ['part-32', '3점 지지 구조'],
  ['part-37', '골프티 기울기와 티샷 탄도'],
  ['part-42', '사용법'],
  ['part-50', '색상과 휴대성'],
  ['part-55', '국내 설계와 제조'],
  ['part-58', '소재와 유연성'],
  ['part-61', '사용 후기'],
  ['part-62', '캐릭터 굿즈'],
  ['part-65', '캐릭터 장식'],
  ['part-67', '피치마크 수리'],
  ['part-70', '선물 세트'],
  ['reward', '리워드 구성과 가격'],
  ['spec', '제품 정보'],
  ['maker', '메이커 스토리'],
  ['faq', '자주 묻는 질문']
];
const search = find('#contents input');
const normalize = value => value.toLowerCase().replace(/\s/g, '');
function updateContents() {
  const term = normalize(search.value);
  const images = all('.detail img').map(image => [image.id, image.alt]);
  const matches = term ? [...images, ...chapters].filter(([, title]) => normalize(title).includes(term)) : chapters;
  const results = find('.results');
  results.replaceChildren();
  for (const [id, title] of new Map(matches)) {
    const link = document.createElement('a');
    link.href = '#' + id;
    link.textContent = title;
    link.onclick = () => find('#contents').close();
    results.append(link);
  }
  results.scrollTop = 0;
  if (!results.childElementCount) results.textContent = '검색 결과가 없습니다.';
}
search.oninput = updateContents;
search.onkeydown = event => {
  if (event.key === 'Enter') find('.results a')?.click();
};

let selectedPack = 'duo';
let quantity = 1;
const prices = { duo: 49900, team: 89900 };
const [minus, plus] = all('.quantity button');
function updateOrder(pack, count) {
  selectedPack = pack;
  quantity = count;
  for (const choice of all('.choices button')) {
    choice.setAttribute('aria-pressed', choice.dataset.pack === pack);
  }
  find('output').value = count;
  minus.disabled = count <= 1;
  plus.disabled = count >= 99;
  find('.sum strong').textContent = (prices[pack] * count).toLocaleString('ko-KR') + '원';
}
for (const card of all('.offers button')) {
  const choice = card.cloneNode(true);
  find('.choices').append(choice);
  choice.onclick = () => updateOrder(card.dataset.pack, 1);
  card.onclick = () => {
    updateOrder(card.dataset.pack, 1);
    find('#options').showModal();
  };
}
minus.onclick = () => updateOrder(selectedPack, quantity - 1);
plus.onclick = () => updateOrder(selectedPack, quantity + 1);
find('.confirm').onclick = () => {
  find('#options').close();
  const label = selectedPack === 'duo' ? '듀오' : '팀';
  find('.actions .primary').textContent = label + ' ' + quantity + '세트 · ' + find('.sum strong').textContent;
  notify('리워드 선택을 완료했습니다.');
};

for (const button of all('[data-open]')) {
  button.onclick = () => {
    const id = button.dataset.open;
    if (id === 'contents') {
      search.value = '';
      updateContents();
    }
    if (id === 'options') updateOrder(selectedPack, quantity);
    find('#' + id).showModal();
    if (id === 'contents') search.focus();
  };
}

// 모바일에서는 프로젝트 소개 다음에 탭을 놓고 공유 버튼을 하단에 둡니다.
const mobile = matchMedia('(max-width: 1024px)');
const menu = find('nav');
const shareButton = find('.share');
function arrangeControls() {
  if (mobile.matches) {
    find('article').before(menu);
    find('.actions').prepend(shareButton);
  } else {
    find('main').before(menu);
    find('.tools').append(shareButton);
  }
}
mobile.addEventListener('change', arrangeControls);
arrangeControls();

const tabs = all('nav a');
const sections = tabs.map(tab => find(tab.hash));
function highlightSection() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const position = menu.offsetHeight + (mobile.matches ? find('header').offsetHeight : 0) + 24;
  let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= position);
  current = atEnd ? tabs.length - 1 : Math.max(0, current);
  if (!tabs[current].hasAttribute('aria-current')) {
    find('nav [aria-current]')?.removeAttribute('aria-current');
    tabs[current].setAttribute('aria-current', 'location');
  }
  find('.up').hidden = scrollY < 900;
}
find('.up').onclick = () => window.scrollTo(0, 0);
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);
highlightSection();
