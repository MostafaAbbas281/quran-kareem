
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const playBtn = document.getElementById('playBtn');
const audioPlayer = document.getElementById('audioPlayer');
const searchInput = document.getElementById('searchInput');
const surahList = document.getElementById('surahList');
const surahName = document.getElementById('surahName');
const readerName = document.getElementById('readerName');

let surahs = [];
let surahIndex = 0;

// Normalize Arabic search
function normalizeArabic(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/\u0640/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ى]/g, 'ي')
    .replace(/[ة]/g, 'ه')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ي')
    .trim();
}

// Fetch all surahs
async function fetchSurahs() {
  try {
    const response = await fetch(
      'https://api.alquran.cloud/v1/surah'
    );

    const allData = await response.json();

    surahs = allData.data;

    renderSurahList(surahs);

  } catch (error) {
    console.error('Error fetching Surahs:', error);
  }
}

// Render surah list
function renderSurahList(listToRender) {
  surahList.innerHTML = '';

  listToRender.forEach((s) => {
    const li = document.createElement('li');

    const arabicName = document.createElement('span');
    arabicName.textContent = `${s.number}. ${s.name}`;

    const englishName = document.createElement('small');
    englishName.textContent = s.englishName;

    li.appendChild(arabicName);
    li.appendChild(englishName);

    li.addEventListener('click', () => {
      playSurah(s.number - 1);
    });

    surahList.appendChild(li);
  });
}

// Play surah
function playSurah(index) {
  if (surahs.length === 0) return;

  surahIndex = index;

  const s = surahs[surahIndex];

  const surahNumber = String(s.number).padStart(3, '0');

  audioPlayer.src =
    `https://server8.mp3quran.net/afs/${surahNumber}.mp3`;

  audioPlayer.play().catch(error => {
    console.error('Audio error:', error);
  });

  surahName.textContent = s.name;
  readerName.textContent = 'مشاري راشد العفاسي';

  playBtn.textContent = 'إيقاف';
}

// Play / Pause
playBtn.addEventListener('click', () => {
  if (surahs.length === 0) return;

  if (!audioPlayer.src) {
    playSurah(surahIndex);
    return;
  }

  if (audioPlayer.paused) {
    audioPlayer.play();
    playBtn.textContent = 'إيقاف';
  } else {
    audioPlayer.pause();
    playBtn.textContent = 'تشغيل';
  }
});

// Next surah
nextBtn.addEventListener('click', () => {
  if (surahs.length === 0) return;

  const nextIndex = (surahIndex + 1) % surahs.length;

  playSurah(nextIndex);
});

// Previous surah
prevBtn.addEventListener('click', () => {
  if (surahs.length === 0) return;

  const prevIndex =
    (surahIndex - 1 + surahs.length) % surahs.length;

  playSurah(prevIndex);
});

// Automatically play next surah
audioPlayer.addEventListener('ended', () => {
  nextBtn.click();
});

// SEARCH SURAH 🔍
searchInput.addEventListener('input', (e) => {

  const query = normalizeArabic(e.target.value);

  const filtered = surahs.filter((s) => {

    const arabicName = normalizeArabic(s.name);
    const englishName = normalizeArabic(s.englishName);
    const englishTranslation = normalizeArabic(
      s.englishNameTranslation || ''
    );

    const number = String(s.number);

    return (
      arabicName.includes(query) ||
      englishName.includes(query) ||
      englishTranslation.includes(query) ||
      number.includes(query)
    );

  });

  renderSurahList(filtered);

});

// Start application
fetchSurahs();
