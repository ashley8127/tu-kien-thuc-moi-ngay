'use strict';
const $ = s => document.querySelector(s);
const ICONS = {
  book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M12 7c0-2 1.5-3.5 4-3.5 0 2.5-1.5 4-4 3.5zM12 7c0-2-1.5-3.5-4-3.5 0 2.5 1.5 4 4 3.5z"/>',
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  library:'<path d="M5 3h3v18H5zM10.5 3h3v18h-3z"/><path d="m16.5 4.5 2.8-.8 4 16.5-2.8.8z"/>',
  checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5.5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21c1.5-4 4.5-6 7.5-6s6 2 7.5 6"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.7 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.7-4-9s1.3-6.4 4-9z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
  column:'<path d="M4 21h16M5 18h14M7 18v-8M11 18v-8M15 18v-8M19 18v-8M3 10l9-6 9 6z"/>',
  flask:'<path d="M10 3h4M10 3v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7.5 15h9"/>',
  palette:'<path d="M12 21a9 9 0 1 1 9-9c0 2-1.6 3-3.5 3H15a2.5 2.5 0 0 0-1.8 4.2c.4.6.1 1.8-1.2 1.8z"/><circle cx="7.5" cy="10.5" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1.3" fill="currentColor"/>',
  letter:'<path d="M5 20 12 4l7 16M7.8 14h8.4"/>',
  leaf:'<path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-14 15"/><path d="M5 19c3-6 7-10 12-12"/>',
  flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-5 .7 1.2 1.5 2 2.5 2.5C11 8 11.3 5.5 12 3z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  bookmark:'<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  shuffle:'<path d="M4 6h4l10 12h2M4 18h4l2.5-3M13.5 9 18 6h2"/><path d="m17 3 3 3-3 3M17 15l3 3-3 3"/>',
  check:'<path d="m4.5 12.5 5 5 10-11"/>',
  thermo:'<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><circle cx="12" cy="18" r="2" fill="currentColor"/>',
  spark:'<path d="M12 3l1.8 5.7L19.5 10l-5.7 1.8L12 17.5l-1.8-5.7L4.5 10l5.7-1.3z"/>',
  coin:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5v11M9.2 9.2c.8-1.3 4.8-1.3 5.6 0 .7 1.1-.5 1.9-2.8 2.1-2.3.2-3.5 1-2.8 2.2.8 1.3 4.8 1.3 5.6 0"/>',
  people:'<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20c.8-3.4 3.2-5 6-5s5.2 1.6 6 5"/><circle cx="17.2" cy="9.5" r="2.8"/><path d="M16.6 15.2c2.3.3 3.9 1.8 4.5 4.3"/>',
  chip:'<rect x="7" y="7" width="10" height="10" rx="2"/><rect x="10.5" y="10.5" width="3" height="3" rx=".8"/><path d="M9.5 7V4M12 7V4M14.5 7V4M9.5 20v-3M12 20v-3M14.5 20v-3M7 9.5H4M7 12H4M7 14.5H4M20 9.5h-3M20 12h-3M20 14.5h-3"/>',
  quill:'<path d="M20 4c-8 .8-13.5 6-15 14l-1.5 2.5L6 19c8-1.5 13.2-7 14-15z"/><path d="M5.5 18.5C8.5 12.5 13 8 18 6"/>',
  snow:'<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M12 3l-2.5 2.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5"/>',
  heart:'<path d="M12 20.5C6 16 3.5 12.8 3.5 9.6 3.5 6.8 5.6 5 8 5c1.7 0 3.2.9 4 2.3C12.8 5.9 14.3 5 16 5c2.4 0 4.5 1.8 4.5 4.6 0 3.2-2.5 6.4-8.5 10.9z"/><path d="M6.5 12h2.8l1.4-2.8 2 4.8 1.4-2h3.4"/>',
  notebook:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12.5 8h4M12.5 12h4M12.5 16h2.5"/>',
  volume:'<path d="M4 10v4h3.5L12 18V6L7.5 10H4z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/>',
  download:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  trash:'<path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>'
};
const icon = (n, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w||1.8}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

const I18N = {
  vi:{brand:'Mỗi ngày',brandSub:'một kiến thức',home:'Trang chủ',library:'Thư viện',learned:'Đã học',profile:'Cá nhân',
    title:'Hôm nay bạn <span class="hl">học gì?</span>',sub:'Một kiến thức mới mỗi ngày — nhẹ nhàng, đều đặn, nhớ lâu hơn.',
    search:'Tìm kiến thức...',today:'KIẾN THỨC HÔM NAY',read:'phút đọc',easy:'Mức dễ',save:'Lưu vào Thư viện',saved:'Đã lưu',
    done:'Đã học xong',doneAlready:'Đã học hôm nay',shuffle:'Đổi chủ đề khác',viewing:'ĐANG XEM',backToday:'Về kiến thức hôm nay',progress:'Ngày đã học',
    streak:'ngày liên tiếp',keepStreak:'Giữ chuỗi học nhé!',thisWeek:'Tuần này',topics:'Chủ đề',viewAll:'Xem tất cả',
    randomNote:'Mỗi ngày app tự <b>random</b> một chủ đề',learnedCount:n=>`Đã học ${n} ngày`,
    goalSub:'Mỗi ngày một chút, đủ 365 ngày trong năm.',libraryTitle:'Thư viện <span class="hl">kiến thức</span>',
    librarySub:'Tất cả kiến thức trong tủ, tìm và lưu lại những điều bạn thích.',learnedTitle:'Kiến thức <span class="hl">đã học</span>',
    learnedSub:'Những điều bạn đã mở khóa. Ôn lại bất cứ lúc nào.',profileTitle:'Cá nhân',profileSub:'Tiến độ học của bạn.',
    all:'Tất cả',savedOnly:'Đã lưu',emptySaved:'Chưa có kiến thức nào được lưu. Bấm “Lưu vào Thư viện” ở thẻ hôm nay nhé!',
    emptyLearned:'Chưa học kiến thức nào. Quay lại Trang chủ, đọc sâu và làm quiz để đánh dấu đã học nhé!',
    emptySearch:'Không tìm thấy kiến thức nào khớp. Thử từ khóa khác nhé!',openToday:'Mở kiến thức này',
    toastDone:'Giỏi lắm! Đã ghi nhận kiến thức hôm nay.',toastSaved:'Đã lưu vào Thư viện.',toastUnsaved:'Đã bỏ lưu.',
    toastShuffle:'Đã đổi sang một chủ đề khác.',totalLearned:'kiến thức đã học',currentStreak:'ngày liên tiếp',
    savedCount:'kiến thức đã lưu',reset:'Xóa toàn bộ tiến độ',resetConfirm:'Xóa hết tiến độ, chuỗi ngày, mục đã lưu và toàn bộ sổ từ vựng?',
    langNote:'Ngôn ngữ giao diện và nội dung',month:m=>`Tháng ${m}`,weekdays:['T2','T3','T4','T5','T6','T7','CN'],
    dateFmt:d=>d.toLocaleDateString('vi-VN',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'}),
    learnedOn:'Đã học',statLabel:'Điểm nhấn',
    readDeeper:'Đọc sâu',deepBtn:n=>`Đọc sâu · ~${n} phút`,deepMinutes:n=>`Đọc sâu ${n} phút`,
    remember:'Nhớ nhanh',back:'Quay lại',quickRead:'Đọc nhanh · dưới 1 phút',
    doneQuiz:'Làm quiz để đánh dấu đã học',
    quizTitle:'Quiz — 3 câu hỏi',quizProgress:n=>`Đã đúng ${n}/3`,quizQuestion:n=>`Câu ${n}`,
    quizCheck:'Kiểm tra',quizCorrect:'Đúng rồi!',quizWrong:'Chưa đúng — thử lại nhé!',
    quizGate:'Trả lời đúng cả 3 câu để đánh dấu đã học',
    quizPassed:'Đã trả lời đúng cả 3 câu — đánh dấu đã học thôi!',
    quizReview:'Đã học hôm nay rồi — ôn lại quiz bất cứ lúc nào nhé.',
    quizUnavailable:'Quiz chưa sẵn sàng cho kiến thức này.',
    longestStreak:'kỷ lục chuỗi dài nhất',longestShort:n=>`Kỷ lục: ${n} ngày`,
    calendar:'Lịch học',freezeTitle:'Đóng băng chuỗi',
    freezeAvailable:'Còn 1 lượt đóng băng tháng này',
    freezeUsed:'Đã dùng lượt đóng băng tháng này',
    freezeNote:'Mỗi tháng có 1 lượt: lỡ đúng 1 ngày giữa hai ngày đã học thì lượt đóng băng tự giữ chuỗi cho ngày lỡ đó (tính theo tháng của ngày lỡ). Lỡ 2 ngày liên tiếp thì chuỗi vẫn đứt. Sang tháng mới lượt được cấp lại, không cộng dồn.',
    frozenDay:'Ngày đóng băng',learnedDay:'Ngày đã học',todayLabel:'Hôm nay',
    prevMonth:'Tháng trước',nextMonth:'Tháng sau',
    updateTitle:'Cập nhật ứng dụng',versionLabel:'Phiên bản',
    checkUpdate:'Kiểm tra cập nhật',checking:'Đang kiểm tra cập nhật…',
    upToDate:'Bạn đang dùng phiên bản mới nhất.',
    updateAvailable:v=>`Đã có phiên bản ${v} mới!`,
    updateSize:mb=>`Tải về khoảng ${mb} MB. Tiến độ học của bạn được giữ nguyên.`,
    updateNow:'Cập nhật ngay',retry:'Thử lại',
    updateError:'Chưa kiểm tra/cập nhật được. Kiểm tra mạng rồi thử lại nhé!',
    updateUnavailable:'Cập nhật trong app chỉ dùng được ở bản đã đóng gói (Mac/Windows).',
    downloading:p=>`Đang tải bản cập nhật… ${p}%`,
    installing:'Đang cài bản cập nhật…',restarting:'Đã cài xong — app sẽ tự mở lại…',
    updateBadge:'Có bản cập nhật mới',
    vocab:'Sổ từ vựng',vocabTitle:'Sổ <span class="hl">từ vựng</span>',
    vocabSub:'Từ và cụm từ tiếng Anh bạn đã lưu khi đọc. Nhấp đúp một từ để tra từ điển, hoặc bôi đen từ/cụm/câu rồi bấm Dịch để dịch theo ngữ cảnh.',
    vocabSearch:'Tìm trong sổ từ vựng...',vocabCount:n=>`${n} từ đã lưu`,
    vocabEmpty:'Sổ từ vựng đang trống. Nhấp đúp một từ tiếng Anh để tra nghĩa, hoặc bôi đen một cụm từ rồi bấm Dịch, rồi lưu lại nhé!',
    vocabEmptySearch:'Không tìm thấy từ nào khớp. Thử từ khóa khác nhé!',
    listen:'Nghe',saveWord:'Lưu vào sổ từ vựng',savedWord:'Đã có trong sổ từ vựng',
    toastWordSaved:'Đã lưu vào sổ từ vựng.',toastWordExists:'Từ này đã có trong sổ từ vựng rồi.',
    toastWordRemoved:'Đã xóa khỏi sổ từ vựng.',
    dictNotFound:w=>`Chưa tìm thấy “${w}” trong từ điển.`,
    dictNotFoundHint:'Từ điển hiện chỉ tra từ tiếng Anh — thử nhấp đúp một từ tiếng Anh khác nhé!',
    dictBaseForm:'dạng gốc',dictContext:'Câu chứa từ',dictClose:'Đóng',
    dictLoading:'Đang tra từ điển…',dictOnlineNote:'Tra online · Wiktionary + dictionaryapi.dev',
    dictOffline:'Không tra được — kiểm tra mạng rồi thử lại nhé',dictRetry:'Thử lại',
    trBtn:'Dịch',trInContext:'Nghĩa trong câu này',trPlain:'Nghĩa',trWholeSentence:'Cả câu',
    trSenseNote:(common,ctx)=>`Nghĩa thường gặp là “${common}” — trong câu này là “${ctx}”.`,
    trLoading:'Đang dịch theo ngữ cảnh…',
    trOffline:'Không dịch được — tính năng này cần mạng. Kiểm tra mạng rồi thử lại nhé!',
    trOnlineNote:'Dịch online theo ngữ cảnh · cần mạng',
    trOriginal:'Câu gốc',vocabPhrase:'cụm từ',
    vocabFrom:'Từ bài',vocabSavedOn:'Đã lưu',vocabDelete:'Xóa',vocabOpenSource:'Mở bài gốc',
    exportCozy:'Export từ vựng',
    exportSub:'Tạo thẻ flashcard từ sổ từ vựng để đưa sang CozyInk, Quizlet hoặc Anki.',
    exportDest:'Export sang',
    exportDestHintCozy:'Dán vào phần tạo bộ thẻ thủ công của CozyInk (tối đa 100 thẻ/lần).',
    exportDestHintQuizlet:'Trong Quizlet, tạo bộ thẻ mới → Import: dán nội dung đã sao chép, chọn Tab ngăn cách thuật ngữ/định nghĩa và New line ngăn cách các thẻ. Nếu tải file .txt thì mở file, sao chép toàn bộ rồi dán vào.',
    exportDestHintAnki:'Tải file .txt rồi import vào Anki (cần Anki 2.1.54 trở lên để đọc các dòng tiêu đề). Import lại sẽ cập nhật thẻ cũ khớp theo mặt trước của thẻ.',
    exportIncludeIpa:'Kèm phiên âm IPA sau từ',
    exportIncludeContext:'Kèm câu chứa từ sau nghĩa',
    exportSanitizedGeneric:n=>`${n} từ đã được làm sạch (bỏ tab/xuống dòng, thẻ HTML) để không vỡ cột khi import.`,
    exportDestName:{cozyink:'CozyInk',quizlet:'Quizlet',anki:'Anki'},
    exportAll:n=>`Tất cả từ (${n})`,exportBySource:'Theo bài gốc',exportPick:'Chọn từng từ',
    exportNoSource:'Không có bài gốc',exportSelectAll:'Chọn tất cả',exportSelectNone:'Bỏ chọn hết',
    exportPreview:n=>`Xem trước · ${n} thẻ`,
    exportEmpty:'Chưa chọn từ nào để export.',
    exportSkipped:n=>`${n} từ bị bỏ qua vì chưa có nghĩa tiếng Việt.`,
    exportSanitized:n=>`${n} từ đã được chỉnh dòng từ (bỏ dấu hai chấm, bỏ khoảng trắng quanh gạch nối) để CozyInk đọc đúng.`,
    exportOverCap:'CozyInk nhận tối đa 100 thẻ/lần — hãy chọn tối đa 100 từ.',
    exportCopy:'Sao chép',exportCopied:'Đã sao chép ✓',exportDownload:'Tải file .txt',
    toastExportCopied:name=>`Đã sao chép nội dung export — dán vào ${name} nhé!`,
    toastExportSaved:'Đã lưu file export.',exportSaveError:'Chưa lưu được file. Thử lại nhé!',
    imgCredit:(credit,licence,host)=>`Ảnh: ${credit} · ${licence} · ${host}`,
    creditsTitle:'Nguồn ảnh',creditsNote:n=>`${n} ảnh minh họa trong phần Đọc sâu, giấy phép tự do (Wikimedia Commons / Openverse). Bấm để xem tác giả và giấy phép của từng ảnh.`,
    creditsShow:'Xem danh sách nguồn ảnh'},
  en:{brand:'Daily',brandSub:'knowledge',home:'Home',library:'Library',learned:'Learned',profile:'Profile',
    title:'What will you <span class="hl">learn today?</span>',sub:'One new piece of knowledge a day — light, steady, memorable.',
    search:'Search knowledge...',today:"TODAY'S KNOWLEDGE",read:'min read',easy:'Easy level',save:'Save to Library',saved:'Saved',
    done:'Mark as learned',doneAlready:'Learned today',shuffle:'Shuffle topic',viewing:'NOW VIEWING',backToday:"Back to today's piece",progress:'Days learned',
    streak:'day streak',keepStreak:'Keep your streak going!',thisWeek:'This week',topics:'Topics',viewAll:'View all',
    randomNote:'The app <b>randomises</b> a topic every day',learnedCount:n=>`${n} day${n===1?'':'s'} learned`,
    goalSub:'A little each day adds up to 365 days in a year.',libraryTitle:'Knowledge <span class="hl">library</span>',
    librarySub:'Every piece in the cabinet — search and save what you love.',learnedTitle:'<span class="hl">Learned</span> knowledge',
    learnedSub:'Everything you have unlocked. Revisit any time.',profileTitle:'Profile',profileSub:'Your learning progress.',
    all:'All',savedOnly:'Saved',emptySaved:'Nothing saved yet. Tap “Save to Library” on today’s card!',
    emptyLearned:'Nothing learned yet. Head Home, read deeper and take the quiz to mark it as learned!',
    emptySearch:'No matching knowledge found. Try another keyword!',openToday:'Open this piece',
    toastDone:'Well done! Today’s knowledge recorded.',toastSaved:'Saved to Library.',toastUnsaved:'Removed from saved.',
    toastShuffle:'Shuffled to a different topic.',totalLearned:'pieces learned',currentStreak:'day streak',
    savedCount:'pieces saved',reset:'Reset all progress',resetConfirm:'Delete all progress, streak, saved items and your whole vocabulary notebook?',
    langNote:'Interface and content language',month:m=>['January','February','March','April','May','June','July','August','September','October','November','December'][m-1],
    weekdays:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    dateFmt:d=>d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),
    learnedOn:'Learned',statLabel:'Highlight',
    readDeeper:'Read deeper',deepBtn:n=>`Read deeper · ~${n} min`,deepMinutes:n=>`${n} min deep read`,
    remember:'Remember quickly',back:'Back',quickRead:'Quick read · under 1 min',
    doneQuiz:'Take the quiz to mark as learned',
    quizTitle:'Quiz — 3 questions',quizProgress:n=>`${n}/3 correct`,quizQuestion:n=>`Question ${n}`,
    quizCheck:'Check answer',quizCorrect:'Correct!',quizWrong:'Not quite — try again!',
    quizGate:'Answer all 3 questions correctly to mark as learned',
    quizPassed:'All 3 correct — go ahead and mark it as learned!',
    quizReview:'Already learned today — revisit the quiz any time.',
    quizUnavailable:'The quiz is not available for this piece yet.',
    longestStreak:'longest streak',longestShort:n=>`Longest: ${n} day${n===1?'':'s'}`,
    calendar:'Learning calendar',freezeTitle:'Streak freeze',
    freezeAvailable:'1 streak freeze available this month',
    freezeUsed:'Streak freeze used this month',
    freezeNote:'One freeze per month: miss exactly one day between two learned days and the freeze automatically bridges that missed day (it counts against the missed day\'s month). Missing two days in a row still breaks the streak. A new freeze arrives each month and never stacks.',
    frozenDay:'Frozen day',learnedDay:'Learned day',todayLabel:'Today',
    prevMonth:'Previous month',nextMonth:'Next month',
    updateTitle:'App update',versionLabel:'Version',
    checkUpdate:'Check for updates',checking:'Checking for updates…',
    upToDate:'You are on the latest version.',
    updateAvailable:v=>`Version ${v} is available!`,
    updateSize:mb=>`About ${mb} MB to download. Your learning progress is kept.`,
    updateNow:'Update now',retry:'Try again',
    updateError:'Could not check for / install the update. Check your connection and try again!',
    updateUnavailable:'In-app updates work in the packaged Mac/Windows app.',
    downloading:p=>`Downloading the update… ${p}%`,
    installing:'Installing the update…',restarting:'Installed — the app will reopen…',
    updateBadge:'Update available',
    vocab:'Vocabulary',vocabTitle:'Vocabulary <span class="hl">notebook</span>',
    vocabSub:'English words and phrases you saved while reading. Double-click a word to look it up, or highlight a word, phrase or sentence and tap Translate for a contextual translation.',
    vocabSearch:'Search your vocabulary...',vocabCount:n=>`${n} word${n===1?'':'s'} saved`,
    vocabEmpty:'Your vocabulary notebook is empty. Double-click an English word to see its meaning, or highlight a phrase and tap Translate, then save it!',
    vocabEmptySearch:'No matching words found. Try another keyword!',
    listen:'Listen',saveWord:'Save to vocabulary',savedWord:'In your vocabulary',
    toastWordSaved:'Saved to your vocabulary notebook.',toastWordExists:'That word is already in your vocabulary notebook.',
    toastWordRemoved:'Removed from your vocabulary notebook.',
    dictNotFound:w=>`“${w}” is not in the dictionary yet.`,
    dictNotFoundHint:'The dictionary covers English words — try double-clicking another English word!',
    dictBaseForm:'base form',dictContext:'In context',dictClose:'Close',
    dictLoading:'Looking it up…',dictOnlineNote:'Online lookup · Wiktionary + dictionaryapi.dev',
    dictOffline:'Could not look it up — check your connection and try again',dictRetry:'Retry',
    trBtn:'Translate',trInContext:'Meaning in this sentence',trPlain:'Meaning',trWholeSentence:'Whole sentence',
    trSenseNote:(common,ctx)=>`Usually “${common}” — in this sentence: “${ctx}”.`,
    trLoading:'Translating in context…',
    trOffline:'Could not translate — this needs an internet connection. Check your connection and try again!',
    trOnlineNote:'Online contextual translation · internet needed',
    trOriginal:'Original sentence',vocabPhrase:'phrase',
    vocabFrom:'From',vocabSavedOn:'Saved',vocabDelete:'Delete',vocabOpenSource:'Open the source piece',
    exportCozy:'Export vocabulary',
    exportSub:'Turn your vocabulary notebook into flashcards for CozyInk, Quizlet or Anki.',
    exportDest:'Export to',
    exportDestHintCozy:'Paste into CozyInk’s manual card-set input (at most 100 cards at a time).',
    exportDestHintQuizlet:'In Quizlet, create a set → Import: paste the copied text and choose Tab between term and definition, New line between cards. If you download the .txt, open it, copy everything, then paste.',
    exportDestHintAnki:'Download the .txt and import it into Anki (Anki 2.1.54 or newer reads the header lines). Re-importing updates the existing note matched by its front field.',
    exportIncludeIpa:'Include IPA after the word',
    exportIncludeContext:'Include the context sentence after the meaning',
    exportSanitizedGeneric:n=>`${n} word${n===1?'':'s'} cleaned (tabs/newlines and HTML tags removed) so import columns cannot break.`,
    exportDestName:{cozyink:'CozyInk',quizlet:'Quizlet',anki:'Anki'},
    exportAll:n=>`All words (${n})`,exportBySource:'By source piece',exportPick:'Pick individual words',
    exportNoSource:'No source piece',exportSelectAll:'Select all',exportSelectNone:'Clear selection',
    exportPreview:n=>`Preview · ${n} card${n===1?'':'s'}`,
    exportEmpty:'No words selected to export yet.',
    exportSkipped:n=>`${n} word${n===1?'':'s'} skipped — no Vietnamese meaning yet.`,
    exportSanitized:n=>`${n} word line${n===1?'':'s'} adjusted (colons dropped, spaced dashes unspaced) so CozyInk reads them correctly.`,
    exportOverCap:'CozyInk accepts at most 100 cards at a time — please select at most 100 words.',
    exportCopy:'Copy',exportCopied:'Copied ✓',exportDownload:'Download .txt',
    toastExportCopied:name=>`Export copied — paste it into ${name}!`,
    toastExportSaved:'Export file saved.',exportSaveError:'Could not save the file. Please try again!',
    imgCredit:(credit,licence,host)=>`Image: ${credit} · ${licence} · ${host}`,
    creditsTitle:'Image credits',creditsNote:n=>`${n} deep-read illustrations, freely licensed (Wikimedia Commons / Openverse). Open the list for each image's author and licence.`,
    creditsShow:'Show image credits'}
};

const store = {
  get(k, d){ try{ const v = localStorage.getItem('dk_'+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ localStorage.setItem('dk_'+k, JSON.stringify(v)); }
};
let lang = store.get('lang', 'vi');
let view = 'home';
let deepReturn = { view: 'home', scroll: 0 }; // where Back from the deep view goes
let filterTopic = 'all';
let query = '';
let learned = store.get('learned', {});   // id -> [dateKey,...]
for (const k in learned) if (!Array.isArray(learned[k])) learned[k] = [learned[k]];
const learnedDates = () => new Set(Object.values(learned).flat());
const learnedCount = () => Object.keys(learned).length;
let saved = store.get('saved', []);       // [id]
let vocab = store.get('vocab', []);       // vocabulary notebook entries (0.3, src/vocab.js)
if (!Array.isArray(vocab)) vocab = [];
let vocabQuery = '';
let overrides = store.get('overrides', {}); // dateKey -> id
let frozen = store.get('frozen', []);      // [dateKey] freeze-bridged days (0.2.1)
// Dev screenshot seed (window.dkDev only exists unpackaged, set by
// main from env): deterministic learned/frozen history around today.
if (window.dkDev && window.dkDev.seed === 'streak' && !store.get('devSeeded', false)){
  const dk = n => { const d = new Date(); d.setDate(d.getDate()+n);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  learned = {}; let sid = 0;
  // Older 9-day run (the record), then a current run with one
  // freeze-bridged miss two days ago, learned today.
  for (let n = -40; n <= -32; n++) learned[sid++] = [dk(n)];
  for (const n of [-6,-5,-4,-3,-1,0]) learned[sid++] = [dk(n)];
  frozen = [dk(-2)];
  store.set('learned', learned); store.set('frozen', frozen);
  store.set('devSeeded', true);
}
if (window.dkDev && (window.dkDev.lang === 'vi' || window.dkDev.lang === 'en')){
  lang = window.dkDev.lang; store.set('lang', lang);
}
// Dev screenshot seeds (0.3): deterministic vocabulary notebook /
// dictionary popup on the ultramarine piece (id 9). Overwrites the
// notebook so screenshots are reproducible; never packaged.
if (window.dkDev && ['vocab','dict','export','export06'].includes(window.dkDev.seed)){
  const src = KNOWLEDGE[9];
  const SEED_WORDS = {
    painters: { lemma: 'painter', word: 'painters', ipa: '/ˈpeɪn.tɜː/', pos: 'n', vi: 'Thợ sơn, hoạ sĩ', en: 'An artist who paints pictures.' },
    precious: { lemma: 'precious', word: 'precious', ipa: '/ˈprɛʃ.əs/', pos: 'adj', vi: 'Quý, quý giá', en: 'Of high value or worth.' },
    pigment: { lemma: 'pigment', word: 'pigment', ipa: '/ˈpɪɡ.mənt/', pos: 'n', vi: 'Chất màu, chất nhuộm; sắc tố', en: 'Any color in plant or animal cells.' },
    knowledge: { lemma: 'knowledge', word: 'knowledge', ipa: '/ˈnɒl.ɪdʒ/', pos: 'n', vi: 'Kiến thức, tri thức', en: 'The state of being aware or informed.' },
    ultramarine: { lemma: 'ultramarine', word: 'ultramarine', ipa: '/ˌʌl.trə.məˈriːn/', pos: 'n', vi: 'Màu xanh lam đậm', en: 'A vivid blue pigment.' },
  };
  const mk = (surface, context, daysAgo) => {
    const r = SEED_WORDS[surface];
    const d = new Date(); d.setDate(d.getDate() - daysAgo);
    return { lemma: r.lemma, word: r.word, ipa: r.ipa, pos: r.pos,
      vi: r.vi, en: r.en, context, sourceId: src.id,
      sourceTitle: { vi: src.title.vi, en: src.title.en },
      savedAt: d.toISOString() };
  };
  vocab = [
    mk('painters', 'Painters reserved it for the most important details, such as the Virgin Mary’s robe.', 0),
    mk('precious', 'Ultramarine was more precious than gold.', 1),
    mk('pigment', 'In the Renaissance, ultramarine pigment made from Afghan lapis lazuli cost more than gold.', 2),
    mk('knowledge', 'One new piece of knowledge a day.', 4),
  ];
  if (window.dkDev.seed === 'vocab' || window.dkDev.seed === 'export' || window.dkDev.seed === 'export06'){
    vocab.unshift(mk('ultramarine',
      'In the Renaissance, ultramarine pigment made from Afghan lapis lazuli cost more than gold.', 0));
  }
  store.set('vocab', vocab);
}
// Quiz state is in-memory only, keyed by item id: [{selected, checked, correct} x3].
// A pass therefore only counts in the session/day it was earned: marking an item
// learned on a later day (or after un-marking) always requires the quiz again.
let quizState = {};
let calCursor = null; // {y, m} month shown in Profile calendar; null = current

const t = () => I18N[lang];
const dateKey = (d=new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function hashStr(s){ let h = 2166136261; for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
function dailyItem(){
  const key = dateKey();
  if (overrides[key] != null && KNOWLEDGE[overrides[key]]) return KNOWLEDGE[overrides[key]];
  return KNOWLEDGE[hashStr('daily-' + key) % KNOWLEDGE.length];
}
let currentId = dailyItem().id;
const item = () => KNOWLEDGE[currentId];

// Streak + freeze evaluation (src/streak.js): deterministic and
// idempotent; newly freeze-bridged days are persisted once here.
function streakInfo(){
  const info = DKStreak.evaluate(learnedDates(), frozen, dateKey());
  if (info.newlyFrozen.length){
    frozen = info.frozen; store.set('frozen', frozen);
  }
  return info;
}
const streakDays = () => streakInfo().current;
function toast(msg){ const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(el._t); el._t = setTimeout(()=>el.hidden = true, 2600); }

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// DEEP comes from deep.js (loaded before app.js); guard so a missing file never crashes the app.
const deepEntry = (id, lg = lang) => (typeof DEEP !== 'undefined' && DEEP[id] && DEEP[id][lg]) || null;
// Hero image (0.5): IMAGES from images.js (bundled free-licensed
// thumbnails in assets/img). Guarded so a missing manifest or file
// renders the styled topic fallback instead of breaking the read.
const imageEntry = id => (typeof IMAGES !== 'undefined' && IMAGES[id]) || null;
function deepHeroHTML(k, tp){
  const L = t(), img = imageEntry(k.id);
  const fallback = `<div class="deep-hero-fallback" style="background:linear-gradient(135deg,${tp.soft},#fffdf7 70%);color:${tp.color}">${icon(tp.icon)}<span>${esc(tp[lang])}</span></div>`;
  const forceFallback = window.dkDev && window.dkDev.seed === 'image-fallback';
  if (!img || forceFallback) return `<figure class="deep-hero is-fallback">${fallback}</figure>`;
  const alt = lang === 'vi' ? (img.altVi || k.title.vi) : (img.altEn || k.title.en);
  return `<figure class="deep-hero">
    <img src="../${esc(img.file)}" alt="${esc(alt)}" loading="lazy" decoding="async"
      ${img.w ? `width="${img.w}" height="${img.h}"` : ''}>
    ${fallback}
    <figcaption>${esc(L.imgCredit(img.credit, img.licence, img.host || 'Wikimedia Commons'))}</figcaption>
  </figure>`;
}
function creditsHTML(){
  const L = t();
  if (typeof IMAGES === 'undefined') return '';
  const rows = Object.keys(IMAGES).map(Number).sort((a,b)=>a-b)
    .filter(id => KNOWLEDGE[id]).map(id => {
      const img = IMAGES[id];
      return `<li><strong>${esc(KNOWLEDGE[id].title[lang])}</strong> — ${esc(img.credit)} · ${esc(img.licence)} · ${esc(img.host || 'Wikimedia Commons')}<br><span>${esc(img.source)}</span></li>`;
    }).join('');
  if (!rows) return '';
  const n = Object.keys(IMAGES).length;
  return `<section class="profile-section credits-section">
    <h3>${L.creditsTitle}</h3>
    <p class="credits-note">${L.creditsNote(n)}</p>
    <details class="credits-details"><summary>${L.creditsShow} (${n})</summary>
    <ul class="credits-list">${rows}</ul></details></section>`;
}
function deepMinutes(id){
  const entry = deepEntry(id);
  if (!entry || !Array.isArray(entry.sections)) return 3;
  const words = entry.sections.flat().join(' ').concat(' ', entry.remember || '')
    .split(/\s+/).filter(Boolean).length;
  return Math.min(4, Math.max(2, Math.round(words / 130)));
}
function openDeep(id, from, toQuiz){
  deepReturn = { view: ['home','library','learned','vocab'].includes(from) ? from : 'home',
                 scroll: $('.main') ? $('.main').scrollTop : 0 };
  currentId = id; view = 'deep'; render();
  const main = $('.main'), quiz = toQuiz && $('#quizSection');
  if (quiz) main.scrollTop += quiz.getBoundingClientRect().top - main.getBoundingClientRect().top - 16;
  else main.scrollTop = 0;
}
// DEEP[id].quiz: [{vi:{q,options[4],correct,explain}, en:{...}} x3], correct index
// identical in both languages, options correspond by position.
const quizData = id => {
  const entry = (typeof DEEP !== 'undefined' && DEEP[id]) || null;
  return entry && Array.isArray(entry.quiz) && entry.quiz.length === 3 ? entry.quiz : null;
};
function quizStateFor(id){
  if (!quizState[id]) quizState[id] = [0,1,2].map(() => ({ selected: null, checked: null, correct: false }));
  return quizState[id];
}
const quizCorrectCount = id => quizStateFor(id).filter(q => q.correct).length;
const quizPassed = id => !!quizData(id) && quizCorrectCount(id) === 3;
function selectQuizOption(id, qi, oi){
  const st = quizStateFor(id)[qi];
  if (!st || st.correct) return; // a correct question stays locked
  st.selected = oi; render();
}
function checkQuizAnswer(id, qi){
  const data = quizData(id), st = quizStateFor(id)[qi];
  if (!data || !st || st.selected == null || st.correct) return;
  st.checked = st.selected;
  st.correct = st.selected === data[qi][lang].correct;
  render();
}
function toggleLearned(id){
  if ((learned[id]||[]).includes(dateKey())){
    // Un-marking today also resets the quiz pass, so re-marking needs the quiz again.
    learned[id] = learned[id].filter(d => d !== dateKey());
    if (!learned[id].length) delete learned[id];
    delete quizState[id];
  } else {
    if (!quizPassed(id)) return; // no path marks learned without passing the quiz
    learned[id] = [...(learned[id]||[]), dateKey()];
    toast(t().toastDone);
  }
  store.set('learned', learned);
  render();
}

function illustration(k){
  const c = TOPICS[k.topic].color, soft = TOPICS[k.topic].soft;
  const motifs = {
    science:`<circle cx="215" cy="185" r="105" fill="#f4b266"/><path d="M125 150q90-45 180 0M118 205q97 50 194 0M150 105q65 80 0 165M280 105q-65 80 0 165" stroke="#e08a3c" stroke-width="7" fill="none" opacity=".55"/><ellipse cx="215" cy="195" rx="185" ry="42" fill="none" stroke="#d9b96a" stroke-width="4" stroke-dasharray="3 10" transform="rotate(-14 215 195)"/><circle cx="368" cy="268" r="9" fill="#e08a3c"/><circle cx="70" cy="80" r="5" fill="#d9b96a"/><path d="M88 250l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#e9c96a"/>`,
    history:`<path d="M80 300V170M140 300V170M200 300V170M260 300V170M320 300V170" stroke="${c}" stroke-width="17" stroke-linecap="round"/><path d="M45 170 215 80l170 90z" fill="${c}" opacity=".85"/><rect x="45" y="300" width="340" height="18" rx="8" fill="${c}"/><circle cx="215" cy="138" r="17" fill="#fff7e0"/>`,
    art:`<path d="M215 70a115 115 0 1 0 0 230c22 0 26-16 18-30-9-16 3-32 22-32h28a52 52 0 0 0 47-52c0-64-52-116-115-116z" fill="${soft}" stroke="${c}" stroke-width="7"/><circle cx="160" cy="140" r="22" fill="#e07856"/><circle cx="225" cy="112" r="22" fill="#e9c96a"/><circle cx="285" cy="155" r="22" fill="#6aa75c"/><circle cx="150" cy="215" r="22" fill="#4a7fc9"/>`,
    language:`<rect x="85" y="85" width="260" height="190" rx="34" fill="${soft}" stroke="${c}" stroke-width="7"/><path d="M145 245 215 120l70 125M172 205h86" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="345" cy="90" r="26" fill="#e9c96a"/><path d="M333 90h24M345 78v24" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
    nature:`<path d="M215 305C215 190 275 95 380 70c8 115-62 205-165 235z" fill="#a8cc8a"/><path d="M215 305c28-95 82-170 150-215" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M215 305c-8-70-48-125-115-150-4 78 42 140 115 150z" fill="#cfe3b4"/><circle cx="90" cy="95" r="30" fill="#f6d98b"/>`,
    finance:`<rect x="82" y="238" width="42" height="62" rx="9" fill="${soft}"/><rect x="140" y="208" width="42" height="92" rx="9" fill="${soft}"/><rect x="248" y="178" width="42" height="122" rx="9" fill="${soft}"/><rect x="306" y="142" width="42" height="158" rx="9" fill="${soft}"/><circle cx="215" cy="168" r="92" fill="#f2c14e"/><circle cx="215" cy="168" r="71" fill="#f8d98a"/><path d="M215 118v100M245 140c-7-13-53-13-60 2-6 14 9 22 30 25 21 3 36 11 30 25-7 15-53 15-60 2" stroke="#b07d1e" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M92 196l62-34 58 22 92-52" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="m286 126 20 4-6 19" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    society:`<circle cx="215" cy="128" r="46" fill="#e9c96a"/><path d="M138 300c8-62 40-92 77-92s69 30 77 92z" fill="${c}"/><circle cx="112" cy="168" r="36" fill="#f0b28a"/><path d="M52 300c6-48 30-72 60-72s54 24 60 72z" fill="#4a7fc9" opacity=".85"/><circle cx="318" cy="168" r="36" fill="#c98a4b"/><path d="M258 300c6-48 30-72 60-72s54 24 60 72z" fill="#6aa75c" opacity=".9"/><path d="M215 66c2 7 4 9 11 11-7 2-9 4-11 11-2-7-4-9-11-11 7-2 9-4 11-11z" fill="#e9c96a"/>`,
    technology:`<path d="M150 108V72M215 108V60M280 108V72M150 262v36M215 262v48M280 262v36M128 140H86M128 185H72M128 230H86M302 140h42M302 185h56M302 230h42" stroke="${c}" stroke-width="10" stroke-linecap="round"/><circle cx="72" cy="185" r="11" fill="#e9c96a"/><circle cx="358" cy="185" r="11" fill="#e9c96a"/><circle cx="215" cy="52" r="11" fill="#e9c96a"/><rect x="128" y="108" width="174" height="154" rx="26" fill="${soft}" stroke="${c}" stroke-width="8"/><rect x="178" y="148" width="74" height="74" rx="16" fill="${c}"/><circle cx="215" cy="185" r="17" fill="#fff8e8"/>`,
    literature:`<path d="M215 112C182 90 132 85 96 97v172c36-12 86-7 119 15 33-22 83-27 119-15V97c-36-12-86-7-119 15z" fill="#fff8e8" stroke="${c}" stroke-width="8" stroke-linejoin="round"/><path d="M215 112v172" stroke="${c}" stroke-width="7"/><path d="M122 132c24-7 48-5 68 5M122 164c24-7 48-5 68 5M122 196c24-7 48-5 68 5M240 137c20-10 44-12 68-5M240 169c20-10 44-12 68-5M240 201c20-10 44-12 68-5" stroke="${soft}" stroke-width="11" stroke-linecap="round"/><path d="M322 58c-34 4-56 28-62 62l-6 10 10-6c34-6 58-28 62-62z" fill="#e9c96a"/><path d="M262 122c12-24 30-42 54-54" stroke="#b07d1e" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    health:`<path d="M215 302C140 240 104 198 104 150c0-38 30-64 64-64 20 0 38 10 47 27 9-17 27-27 47-27 34 0 64 26 64 64 0 48-36 90-111 152z" fill="#e07856"/><path d="M138 190h52l20-42 32 78 20-36h52" stroke="#fff8e8" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="96" cy="96" r="9" fill="#e9c96a"/><circle cx="342" cy="110" r="7" fill="#a8cc8a"/><path d="M330 66c2 7 4 9 11 11-7 2-9 4-11 11-2-7-4-9-11-11 7-2 9-4 11-11z" fill="#e9c96a"/>`
  };
  return `<svg viewBox="0 0 430 360" role="img" aria-label="${TOPICS[k.topic][lang]}">
    <circle cx="215" cy="185" r="158" fill="${soft}" opacity=".65"/>
    <circle cx="215" cy="185" r="128" fill="#fff8e8" opacity=".8"/>${motifs[k.topic]}
    <ellipse cx="215" cy="322" rx="150" ry="17" fill="#eadfc2"/></svg>`;
}

/* ---- Update UI state (Profile section + nav badge) ---- */
const APP_VERSION = '0.6.0'; // fallback when no bridge (browser/dev)
const displayVer = v => String(v || '').replace(/^(\d+\.\d+)\.\d+.*$/, '$1');
let updateState = null;   // {currentVersion, packaged, lastCheck, installing}
let updateProgress = null; // {stage, percent, message}
let updateBusy = false;    // checking or installing from this UI
const updaterBridge = () =>
  (window.dailyKnowledge && window.dailyKnowledge.updater) || null;
function devUpdateState(){
  // Screenshot-only fake states (dkDev never exists packaged).
  if (!window.dkDev || !window.dkDev.update) return null;
  const base = { currentVersion: APP_VERSION, packaged: true,
    platform: 'darwin', arch: 'arm64', installing: false };
  if (window.dkDev.update === 'available') return { ...base, lastCheck: {
    status: 'update-available', currentVersion: APP_VERSION,
    latestVersion: '0.7.0', asset: { name: 'Daily Knowledge-0.7.0-arm64-mac.zip', size: 118000000 },
    delta: { size: 2400000, manifestSize: 180000 } } };
  return { ...base, lastCheck: { status: 'up-to-date',
    currentVersion: APP_VERSION, latestVersion: APP_VERSION, asset: null, delta: null } };
}
function initUpdater(){
  const dev = devUpdateState();
  if (dev){ updateState = dev; return; }
  const bridge = updaterBridge();
  if (!bridge) return;
  bridge.onState(state => { updateState = state; render(); });
  bridge.onProgress(p => { updateProgress = p; if (view === 'profile') render(); });
  bridge.getState().then(state => { updateState = state; render(); }).catch(() => {});
}
const updateAvailable = () =>
  !!(updateState && updateState.lastCheck &&
     updateState.lastCheck.status === 'update-available');
async function checkForUpdateUI(){
  const bridge = updaterBridge(); if (!bridge || updateBusy) return;
  updateBusy = true; updateProgress = null; render();
  try { await bridge.check(); } catch (e) { /* state carries the error */ }
  updateBusy = false; render();
}
async function installUpdateUI(){
  const bridge = updaterBridge(); if (!bridge || updateBusy) return;
  updateBusy = true; render();
  try {
    const result = await bridge.install();
    if (result && result.status === 'error'){
      updateProgress = { stage: 'error', message: result.message };
    }
  } catch (e) {
    updateProgress = { stage: 'error', message: String(e && e.message || e) };
  }
  updateBusy = false; render();
}
function updateSectionHTML(){
  const L = t(), bridge = updaterBridge();
  const current = (updateState && updateState.currentVersion) || APP_VERSION;
  const check = updateState && updateState.lastCheck;
  const installing = updateBusy || (updateState && updateState.installing);
  let status = '', action = '';
  if (!bridge && !window.dkDev){
    status = `<p class="update-status">${L.updateUnavailable}</p>`;
  } else if (updateProgress && updateProgress.stage === 'error'){
    status = `<p class="update-status error">${esc(lang==='en' ? (updateProgress.message || L.updateError) : L.updateError)}</p>`;
    action = `<button class="btn btn-ghost update-btn" id="updateCheckBtn">${L.retry}</button>`;
  } else if (installing && updateProgress){
    const p = updateProgress;
    const label = p.stage === 'downloading' && p.percent != null ? L.downloading(p.percent)
      : p.stage === 'restarting' ? L.restarting : L.installing;
    status = `<p class="update-status">${label}</p>` +
      (p.percent != null ? `<div class="bar update-bar"><i style="width:${p.percent}%"></i></div>` : '');
  } else if (updateBusy){
    status = `<p class="update-status">${L.checking}</p>`;
  } else if (check && check.status === 'update-available'){
    const bytes = check.delta ? check.delta.size + check.delta.manifestSize
      : check.asset ? check.asset.size : 0;
    status = `<p class="update-status available">${L.updateAvailable(displayVer(check.latestVersion))}</p>` +
      (bytes ? `<p class="update-sub">${L.updateSize(Math.max(1, Math.round(bytes/1048576)))}</p>` : '');
    action = `<button class="btn btn-primary update-btn" id="updateInstallBtn">${L.updateNow}</button>` +
      `<button class="btn btn-ghost update-btn" id="updateCheckBtn">${L.checkUpdate}</button>`;
  } else if (check && check.status === 'error'){
    status = `<p class="update-status error">${esc(lang==='en' ? (check.message || L.updateError) : L.updateError)}</p>`;
    action = `<button class="btn btn-ghost update-btn" id="updateCheckBtn">${L.retry}</button>`;
  } else if (check && check.status === 'up-to-date'){
    status = `<p class="update-status ok">✓ ${L.upToDate}</p>`;
    action = `<button class="btn btn-ghost update-btn" id="updateCheckBtn">${L.checkUpdate}</button>`;
  } else {
    action = `<button class="btn btn-ghost update-btn" id="updateCheckBtn">${L.checkUpdate}</button>`;
  }
  return `<section class="profile-section" id="updateSection">
    <h3>${L.updateTitle}</h3>
    <p class="update-version">${L.versionLabel} <strong>${displayVer(current)}</strong>
      <span class="update-internal">(${current})</span></p>
    ${status}<div class="update-actions">${action}</div></section>`;
}

function renderChrome(){
  const L = t();
  document.documentElement.lang = lang;
  document.title = lang==='vi' ? 'Mỗi ngày một kiến thức' : 'Daily Knowledge';
  $('#logo').innerHTML = icon('book', 1.7);
  $('#brandTitle').textContent = L.brand; $('#brandSub').textContent = L.brandSub;
  $('#globeIcon').innerHTML = icon('globe');
  $('#searchIcon').innerHTML = icon('search');
  $('#searchInput').placeholder = L.search;
  $('#langEn').classList.toggle('on', lang === 'en');
  $('#langVi').classList.toggle('on', lang === 'vi');
  const navItems = [['home','home',L.home],['library','library',L.library],['learned','checkCircle',L.learned],['vocab','notebook',L.vocab],['profile','user',L.profile]];
  $('#nav').innerHTML = navItems.map(([v,ic,label]) =>
    `<button data-view="${v}" class="${view===v || (view==='deep' && deepReturn.view===v)?'active':''}">${icon(ic)}${label}${v==='profile' && updateAvailable() ? `<span class="nav-badge" title="${L.updateBadge}"></span>` : ''}</button>`).join('');
  document.querySelectorAll('#nav button').forEach(b => b.onclick = () => { view = b.dataset.view; closeDictPop(); closeTrPop(); hideSelTrBtn(); render(); });
  $('#dateLine').textContent = L.dateFmt(new Date());
  const heads = { home:[L.title,L.sub], library:[L.libraryTitle,L.librarySub], learned:[L.learnedTitle,L.learnedSub], vocab:[L.vocabTitle,L.vocabSub], profile:[L.profileTitle,L.profileSub],
    deep:[`${L.readDeeper} <span class="hl">· ~${deepMinutes(currentId)} ${lang==='vi'?'phút':'min'}</span>`, item().title[lang]] };
  $('#pageTitle').innerHTML = heads[view][0]; $('#pageSub').textContent = heads[view][1];
}

function renderRight(){
  const L = t(), now = new Date(), learnedDays = learnedDates();
  const info = streakInfo();
  const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay()+6)%7));
  let week = '';
  for (let i=0;i<7;i++){
    const d = new Date(monday); d.setDate(monday.getDate()+i);
    const isToday = dateKey(d) === dateKey(now), isLearned = learnedDays.has(dateKey(d));
    const isFrozen = !isLearned && frozen.includes(dateKey(d));
    week += `<div><div class="wd">${L.weekdays[i]}</div><div class="day ${isLearned?'learned':''} ${isFrozen?'frozen':''} ${isToday?'today':''}" ${isFrozen?`title="${L.frozenDay}"`:''}>${d.getDate()}</div><div class="tick ${isFrozen?'frozen-tick':''}">${isLearned?'✓':isFrozen?'❄':''}</div></div>`;
  }
  const monthLabel = lang === 'vi' ? L.month(now.getMonth()+1) : now.toLocaleDateString('en-GB',{month:'long'});
  const learnedN = learnedDates().size;
  const pct = Math.min(100, Math.round(learnedN/365*100));
  const ring = `<svg class="ring" width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="30" fill="none" stroke="#eee4cb" stroke-width="8"/><circle cx="36" cy="36" r="30" fill="none" stroke="#3e7d3a" stroke-width="8" stroke-linecap="round" stroke-dasharray="${2*Math.PI*30}" stroke-dashoffset="${2*Math.PI*30*(1-pct/100)}" transform="rotate(-90 36 36)"/><text x="36" y="41" text-anchor="middle" font-size="16" font-weight="800" fill="#2f612c">${pct}%</text></svg>`;
  $('#rightbar').innerHTML = `
    <div class="panel streak"><div class="flame">${icon('flame',1.6)}</div>
      <div><strong>${info.current}</strong><div class="slabel">${L.streak}</div><div class="ssub">${L.keepStreak}</div><div class="ssub longest">${L.longestShort(info.longest)}</div></div></div>
    <div class="panel"><h3>${L.thisWeek}<span style="color:var(--muted);font-size:13.5px">${monthLabel}</span></h3><div class="week">${week}</div></div>
    <div class="panel"><h3>${L.topics}<button id="viewAll">${L.viewAll} ›</button></h3>
      <div class="topics">${Object.entries(TOPICS).map(([key,tp]) => `
        <button class="topic-tile ${item().topic===key?'selected':''}" data-topic="${key}" style="background:${tp.soft};color:${tp.color}">
          ${item().topic===key?`<span class="check">${icon('check',3)}</span>`:''}${icon(tp.icon,1.7)}<span>${tp[lang]}</span></button>`).join('')}
      </div><div class="random-note">${icon('shuffle')}<span>${L.randomNote}</span></div></div>
    <div class="panel goal"><div class="gicon">${icon('book')}</div>
      <div><strong>${L.learnedCount(learnedN)}</strong><p>${L.goalSub}</p></div>${ring}</div>`;
  $('#viewAll').onclick = () => { view = 'library'; filterTopic = 'all'; render(); };
  document.querySelectorAll('.topic-tile').forEach(b => b.onclick = () => { view = 'library'; filterTopic = b.dataset.topic; render(); });
}

function heroHTML(){
  const L = t(), k = item(), tp = TOPICS[k.topic];
  const isSaved = saved.includes(k.id), isDone = (learned[k.id]||[]).includes(dateKey());
  const learnedN = learnedDates().size;
  const statParts = k.stat[lang].split('·').map(s => s.trim());
  return `<div class="hero"><div class="hero-grid"><div>
    <div class="chip-row"><span class="topic-chip" style="background:${tp.soft};color:${tp.color}">${icon(tp.icon)}${tp[lang]}</span>
      <span class="today-label">· ${currentId===dailyItem().id?L.today:L.viewing}</span><span class="hero-date">${new Date().toLocaleDateString(lang==='vi'?'vi-VN':'en-GB')}</span></div>
    <h2>${k.title[lang]}</h2><p class="body">${k.body[lang]}</p><div class="extra">${k.extra[lang]}</div>
    <div class="meta-row"><span class="meta">${icon('clock')}${L.quickRead}</span>
      <span class="meta">${icon('spark')}${L.easy}</span>
      <button class="meta ${isSaved?'saved':''}" id="saveBtn">${icon('bookmark')}${isSaved?L.saved:L.save}</button></div>
    <div class="actions">
      <button class="btn btn-primary ${isDone?'done':''}" id="doneBtn">${icon('checkCircle',2)}${isDone?L.doneAlready:L.doneQuiz}</button>
      <button class="btn btn-deep" id="deepBtn">${icon('book')}${L.deepBtn(deepMinutes(k.id))}</button>
      <button class="btn btn-ghost" id="shuffleBtn">${icon('shuffle')}${currentId===dailyItem().id?L.shuffle:L.backToday}</button></div>
    <div class="progress-line"><div class="plabel">${L.progress} &nbsp;<b>${learnedN} / 365</b></div>
      <div class="bar"><i style="width:${Math.min(100,learnedN/365*100)}%"></i></div></div>
    </div><div class="illustration">${illustration(k)}
    <div class="stat-badge">${icon(tp.icon)}<div><strong>${statParts[0]}</strong><span>${statParts[1]||L.statLabel}</span></div></div></div></div></div>`;
}

function cardHTML(k){
  const L = t(), tp = TOPICS[k.topic];
  return `<article class="kcard" data-open="${k.id}">
    <span class="topic-chip" style="background:${tp.soft};color:${tp.color};font-size:13px;padding:6px 12px">${icon(tp.icon)}${tp[lang]}</span>
    <h4>${k.title[lang]}</h4><p>${k.body[lang]}</p>
    <div class="kfoot"><span>${L.deepMinutes(deepMinutes(k.id))}</span>${learned[k.id]?`<span style="color:var(--green);font-weight:700">✓ ${L.learnedOn}</span>`:''}
    <span class="sp"><button class="deep-link" data-deep="${k.id}">${L.readDeeper} ›</button><button class="icon-btn ${saved.includes(k.id)?'on':''}" data-save="${k.id}" title="${saved.includes(k.id)?L.saved:L.save}">${icon('bookmark')}</button></span></div></article>`;
}
let cardClickTimer = null;
function bindCards(){
  document.querySelectorAll('[data-open]').forEach(c => c.onclick = e => {
    if (e.target.closest('[data-save],[data-deep]')) return;
    // A drag-selection (for Dịch) ends in a click: never navigate.
    if (window.getSelection && window.getSelection().toString().trim()) return;
    const open = () => { currentId = +c.dataset.open; view = 'home'; render(); $('.main').scrollTop = 0; };
    // Clicking card text waits a beat so a double-click can look
    // the word up instead of navigating away on the first click
    // (0.3 dictionary); clicks elsewhere on the card stay instant.
    if (e.target.closest('h4,p')){
      clearTimeout(cardClickTimer);
      cardClickTimer = setTimeout(open, 230);
    } else open();
  });
  document.querySelectorAll('[data-save]').forEach(b => b.onclick = e => { e.stopPropagation(); toggleSave(+b.dataset.save); });
  document.querySelectorAll('[data-deep]').forEach(b => b.onclick = e => { e.stopPropagation(); openDeep(+b.dataset.deep, view); });
}
function toggleSave(id){
  if (saved.includes(id)){ saved = saved.filter(x => x !== id); toast(t().toastUnsaved); }
  else { saved.push(id); toast(t().toastSaved); }
  store.set('saved', saved); render();
}
function matches(k){
  if (!query) return true;
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const q = norm(query);
  return [k.title.vi,k.title.en,k.body.vi,k.body.en,k.extra.vi,k.extra.en,k.stat.vi,k.stat.en,TOPICS[k.topic].vi,TOPICS[k.topic].en].some(s => norm(s).includes(q));
}

function deepHTML(){
  const L = t(), k = item(), tp = TOPICS[k.topic], entry = deepEntry(k.id);
  const isSaved = saved.includes(k.id), isDone = (learned[k.id]||[]).includes(dateKey());
  const statParts = k.stat[lang].split('·').map(s => s.trim());
  const paras = text => String(text).split(/\n\n+/).map(p => p.trim()).filter(Boolean)
    .map(p => `<p>${esc(p)}</p>`).join('');
  const sections = entry && Array.isArray(entry.sections)
    ? entry.sections.map(([heading, paragraph]) =>
        `<section class="deep-section"><h3>${esc(heading)}</h3>${paras(paragraph)}</section>`).join('')
    : '';
  const remember = entry && entry.remember
    ? `<div class="deep-remember"><h3>${icon('spark')}${L.remember}</h3>${paras(entry.remember)}</div>` : '';
  const quiz = quizData(k.id), passed = quizPassed(k.id);
  const quizHTML = quiz ? (() => {
    const state = quizStateFor(k.id), correctN = quizCorrectCount(k.id);
    const letters = ['A','B','C','D'];
    const questions = quiz.map((question, qi) => {
      const q = question[lang], st = state[qi];
      const options = q.options.map((option, oi) => {
        const cls = st.correct && oi === st.selected ? 'correct'
          : !st.correct && st.checked != null && oi === st.checked && oi === st.selected ? 'incorrect'
          : oi === st.selected ? 'selected' : '';
        const mark = cls === 'correct' ? '<span class="quiz-mark">✓</span>'
          : cls === 'incorrect' ? '<span class="quiz-mark">✕</span>' : '';
        return `<button class="quiz-option ${cls}" data-quiz-q="${qi}" data-quiz-opt="${oi}" ${st.correct?'disabled':''}>
          <span class="quiz-letter">${letters[oi]}</span><span>${esc(option)}</span>${mark}</button>`;
      }).join('');
      const feedback = st.checked == null ? ''
        : `<div class="quiz-feedback ${st.correct?'correct':'wrong'}"><strong>${st.correct?L.quizCorrect:L.quizWrong}</strong> ${esc(q.explain)}</div>`;
      const check = st.correct ? ''
        : `<button class="btn quiz-check" data-quiz-check="${qi}" ${st.selected == null || st.selected === st.checked ? 'disabled' : ''}>${L.quizCheck}</button>`;
      return `<div class="quiz-q ${st.correct?'locked':''}">
        <p class="quiz-qtext"><span class="quiz-qnum">${L.quizQuestion(qi+1)}</span>${esc(q.q)}</p>
        <div class="quiz-options">${options}</div>
        <div class="quiz-foot">${check}${feedback}</div></div>`;
    }).join('');
    return `<section class="quiz" id="quizSection">
      <div class="quiz-head"><h3>${L.quizTitle}</h3><span class="quiz-progress">${L.quizProgress(correctN)}</span></div>
      <div class="quiz-bar"><i style="width:${correctN/3*100}%"></i></div>${questions}</section>`;
  })() : `<section class="quiz" id="quizSection"><div class="quiz-head"><h3>${L.quizTitle}</h3></div>
      <p class="quiz-helper">${L.quizUnavailable}</p></section>`;
  const helper = isDone ? L.quizReview : !quiz ? L.quizUnavailable : passed ? L.quizPassed : L.quizGate;
  return `<article class="deep">
    <button class="deep-back" id="deepBack">‹ ${L.back}</button>
    <div class="chip-row"><span class="topic-chip" style="background:${tp.soft};color:${tp.color}">${icon(tp.icon)}${tp[lang]}</span>
      <span class="meta">${icon('clock')}${L.deepMinutes(deepMinutes(k.id))}</span>
      <span class="meta">${icon('spark')}${L.easy}</span></div>
    <h2 class="deep-title">${esc(k.title[lang])}</h2>
    ${deepHeroHTML(k, tp)}
    <div class="deep-stat">${icon(tp.icon)}<div><strong>${esc(statParts[0])}</strong><span>${esc(statParts[1]||L.statLabel)}</span></div></div>
    <p class="deep-intro">${esc(k.body[lang])}</p>
    ${sections}${remember}${quizHTML}
    <div class="actions">
      <button class="btn btn-primary ${isDone?'done':''}" id="deepDoneBtn" ${isDone || !passed ? 'disabled' : ''}>${icon('checkCircle',2)}${isDone?L.doneAlready:L.done}</button>
      <button class="btn btn-ghost ${isSaved?'deep-saved':''}" id="deepSaveBtn">${icon('bookmark')}${isSaved?L.saved:L.save}</button></div>
    <p class="quiz-helper">${helper}</p>
    </article>`;
}

function renderView(){
  const L = t(), el = $('#view');
  if (view === 'deep'){
    el.innerHTML = deepHTML();
    const heroImg = el.querySelector('.deep-hero img');
    if (heroImg) heroImg.addEventListener('error', () => {
      const fig = heroImg.closest('.deep-hero');
      if (fig) fig.classList.add('is-fallback');
    });
    $('#deepBack').onclick = () => { view = deepReturn.view; render(); $('.main').scrollTop = deepReturn.scroll; };
    $('#deepDoneBtn').onclick = () => toggleLearned(currentId);
    $('#deepSaveBtn').onclick = () => toggleSave(currentId);
    document.querySelectorAll('[data-quiz-opt]').forEach(b => b.onclick = e => {
      // Second click of a double-click is a dictionary lookup,
      // not another selection (and skipping the re-render keeps
      // the word selection alive for the dblclick handler).
      if (e.detail >= 2) return;
      if (window.getSelection && window.getSelection().toString().trim().length > 1) return;
      selectQuizOption(currentId, +b.dataset.quizQ, +b.dataset.quizOpt);
    });
    document.querySelectorAll('[data-quiz-check]').forEach(b => b.onclick = () =>
      checkQuizAnswer(currentId, +b.dataset.quizCheck));
  } else if (view === 'home'){
    el.innerHTML = heroHTML();
    $('#saveBtn').onclick = () => toggleSave(currentId);
    // Not learned today: the hero button leads to the quiz, it never marks directly.
    // Already learned today: keeps the previous behaviour (click un-marks today,
    // which also resets the quiz pass — see toggleLearned).
    $('#doneBtn').onclick = () => (learned[currentId]||[]).includes(dateKey())
      ? toggleLearned(currentId) : openDeep(currentId, 'home', true);
    $('#deepBtn').onclick = () => openDeep(currentId, 'home');
    $('#shuffleBtn').onclick = () => {
      if (currentId !== dailyItem().id){ currentId = dailyItem().id; render(); return; }
      let next; do { next = KNOWLEDGE[Math.floor(Math.random()*KNOWLEDGE.length)]; } while (next.topic === item().topic || next.id === currentId);
      currentId = next.id; overrides[dateKey()] = next.id; store.set('overrides', overrides);
      toast(L.toastShuffle); render();
    };
  } else if (view === 'library'){
    const list = KNOWLEDGE.filter(k => (filterTopic==='all' || k.topic===filterTopic || (filterTopic==='saved' && saved.includes(k.id))) && matches(k));
    el.innerHTML = `<div class="filters">
      <button class="filter ${filterTopic==='all'?'on':''}" data-f="all">${L.all}</button>
      ${Object.entries(TOPICS).map(([key,tp])=>`<button class="filter ${filterTopic===key?'on':''}" data-f="${key}">${tp[lang]}</button>`).join('')}
      <button class="filter ${filterTopic==='saved'?'on':''}" data-f="saved">${L.savedOnly} (${saved.length})</button></div>
      ${list.length ? `<div class="grid">${list.map(cardHTML).join('')}</div>`
        : `<div class="empty">${query ? L.emptySearch : L.emptySaved}</div>`}`;
    document.querySelectorAll('.filter').forEach(b => b.onclick = () => { filterTopic = b.dataset.f; render(); });
    bindCards();
  } else if (view === 'learned'){
    const list = KNOWLEDGE.filter(k => learned[k.id] && matches(k));
    el.innerHTML = list.length ? `<div class="grid">${list.map(cardHTML).join('')}</div>` : `<div class="empty">${query ? L.emptySearch : L.emptyLearned}</div>`;
    bindCards();
  } else if (view === 'vocab'){
    const list = DKVocab.searchEntries(vocab, vocabQuery);
    const fmtDate = iso => {
      const d = new Date(iso);
      return isNaN(d) ? '' : d.toLocaleDateString(lang==='vi'?'vi-VN':'en-GB',
        { day:'2-digit', month:'2-digit', year:'numeric' });
    };
    const entryHTML = e => {
      const pos = DKVocab.posLabel(e.pos, lang);
      const srcTitle = e.sourceTitle && (e.sourceTitle[lang] || e.sourceTitle.en || e.sourceTitle.vi);
      const sourceId = Number(e.sourceId);
      const hasSource = e.sourceId != null && Number.isInteger(sourceId) && KNOWLEDGE[sourceId];
      return `<article class="vocab-card" data-vocab-lemma="${esc(e.lemma)}" ${hasSource?`data-vocab-source="${sourceId}"`:''}>
        <div class="vocab-main">
          <div class="vocab-head"><strong>${esc(e.lemma)}</strong>
            ${e.word && e.word.toLowerCase() !== e.lemma ? `<span class="vocab-surface">${esc(e.word)} → ${esc(e.lemma)}</span>` : ''}
            ${e.kind === 'phrase' ? `<span class="vocab-pos">${L.vocabPhrase}</span>` : ''}
            ${e.ipa ? `<span class="vocab-ipa">${esc(e.ipa)}</span>` : ''}
            ${pos ? `<span class="vocab-pos">${pos}</span>` : ''}</div>
          <p class="vocab-vi">${esc(e.vi)}</p>
          ${e.en ? `<p class="vocab-en">${esc(e.en)}</p>` : ''}
          ${e.context ? `<p class="vocab-context">“${esc(e.context)}”</p>` : ''}
          ${e.sentenceVi ? `<p class="vocab-sentence-vi">${esc(e.sentenceVi)}</p>` : ''}
          <div class="vocab-meta">
            ${srcTitle ? (hasSource
              ? `<span>${L.vocabFrom}: <button class="vocab-source" data-vocab-open="${sourceId}" title="${L.vocabOpenSource}">${esc(srcTitle)}</button></span>`
              : `<span>${L.vocabFrom}: ${esc(srcTitle)}</span>`) : ''}
            ${e.savedAt ? `<span>${L.vocabSavedOn} ${fmtDate(e.savedAt)}</span>` : ''}
          </div>
        </div>
        <div class="vocab-actions">
          <button class="icon-btn" data-vocab-listen="${esc(e.lemma)}" title="${L.listen}">${icon('volume')}</button>
          <button class="icon-btn vocab-del" data-vocab-delete="${esc(e.lemma)}" title="${L.vocabDelete}">${icon('trash')}</button>
        </div></article>`;
    };
    el.innerHTML = `<div class="vocab-toolbar">
        <span class="vocab-count">${L.vocabCount(vocab.length)}</span>
        <button class="btn btn-ghost export-btn" id="vocabExportBtn" ${vocab.length ? '' : 'disabled'}>${icon('download')}${L.exportCozy}</button>
        <label class="search vocab-search"><span>${icon('search')}</span>
          <input id="vocabSearchInput" type="search" placeholder="${L.vocabSearch}" value="${esc(vocabQuery)}"></label>
      </div>
      ${list.length ? `<div class="vocab-list">${list.map(entryHTML).join('')}</div>`
        : `<div class="empty">${vocabQuery ? L.vocabEmptySearch : L.vocabEmpty}</div>`}`;
    const inp = $('#vocabSearchInput');
    inp.addEventListener('input', () => {
      vocabQuery = inp.value;
      render();
      const next = $('#vocabSearchInput');
      next.focus(); next.setSelectionRange(next.value.length, next.value.length);
    });
    document.querySelectorAll('[data-vocab-listen]').forEach(b =>
      b.onclick = () => speakWord(b.dataset.vocabListen));
    document.querySelectorAll('[data-vocab-delete]').forEach(b =>
      b.onclick = () => {
        vocab = DKVocab.removeEntry(vocab, b.dataset.vocabDelete);
        store.set('vocab', vocab); toast(L.toastWordRemoved); render();
      });
    document.querySelectorAll('[data-vocab-open]').forEach(b =>
      b.onclick = () => openDeep(+b.dataset.vocabOpen, 'vocab'));
    $('#vocabExportBtn').onclick = () => openExportModal();
  } else {
    const info = streakInfo(), now = new Date();
    if (!calCursor) calCursor = { y: now.getFullYear(), m: now.getMonth() };
    const learnedDays = learnedDates(), frozenSet = new Set(frozen);
    const first = new Date(calCursor.y, calCursor.m, 1);
    const lead = (first.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(calCursor.y, calCursor.m + 1, 0).getDate();
    let cells = L.weekdays.map(w => `<div class="cal-wd">${w}</div>`).join('');
    for (let i = 0; i < lead; i++) cells += '<div class="cal-day empty"></div>';
    for (let d = 1; d <= daysInMonth; d++){
      const key = dateKey(new Date(calCursor.y, calCursor.m, d));
      const cls = ['cal-day',
        learnedDays.has(key) ? 'learned' : frozenSet.has(key) ? 'frozen' : '',
        key === dateKey(now) ? 'today' : ''].join(' ');
      const mark = learnedDays.has(key) ? '✓' : frozenSet.has(key) ? '❄' : '';
      const title = learnedDays.has(key) ? L.learnedDay
        : frozenSet.has(key) ? L.frozenDay : key === dateKey(now) ? L.todayLabel : '';
      cells += `<div class="${cls}" ${title?`title="${title}"`:''}><span>${d}</span>${mark?`<i>${mark}</i>`:''}</div>`;
    }
    const monthTitle = lang === 'vi'
      ? `${L.month(calCursor.m + 1)} ${calCursor.y}`
      : first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    el.innerHTML = `<div class="profile-card">
      <div class="stat-grid stat-grid-4">
        <div class="stat-box"><strong>${learnedCount()}</strong><span>${L.totalLearned}</span></div>
        <div class="stat-box"><strong>${info.current}</strong><span>${L.currentStreak}</span></div>
        <div class="stat-box"><strong>${info.longest}</strong><span>${L.longestStreak}</span></div>
        <div class="stat-box"><strong>${saved.length}</strong><span>${L.savedCount}</span></div></div>
      <section class="profile-section">
        <div class="cal-head"><h3>${L.calendar}</h3>
          <div class="cal-nav"><button id="calPrev" title="${L.prevMonth}">‹</button>
            <strong>${monthTitle}</strong>
            <button id="calNext" title="${L.nextMonth}">›</button></div></div>
        <div class="cal-grid">${cells}</div>
        <div class="cal-legend">
          <span><i class="dot learned"></i>${L.learnedDay}</span>
          <span><i class="dot frozen"></i>${L.frozenDay}</span>
          <span><i class="dot today"></i>${L.todayLabel}</span></div>
        <div class="freeze-row">${icon('snow')}
          <div><strong>${L.freezeTitle}: ${info.freezeAvailable ? L.freezeAvailable : L.freezeUsed}</strong>
          <p>${L.freezeNote}</p></div></div>
      </section>
      ${updateSectionHTML()}
      ${creditsHTML()}
      <p style="color:var(--muted);margin:20px 0 16px">${L.langNote}: <b>${lang==='vi'?'Tiếng Việt':'English'}</b> — EN | VI</p>
      <button class="btn danger" id="resetBtn">${L.reset}</button></div>`;
    const shiftMonth = delta => {
      const d = new Date(calCursor.y, calCursor.m + delta, 1);
      calCursor = { y: d.getFullYear(), m: d.getMonth() }; render();
    };
    $('#calPrev').onclick = () => shiftMonth(-1);
    $('#calNext').onclick = () => shiftMonth(1);
    const checkBtn = $('#updateCheckBtn'), installBtn = $('#updateInstallBtn');
    if (checkBtn) checkBtn.onclick = checkForUpdateUI;
    if (installBtn) installBtn.onclick = installUpdateUI;
    $('#resetBtn').onclick = () => {
      if (!confirm(L.resetConfirm)) return;
      learned = {}; saved = []; overrides = {}; quizState = {}; frozen = [];
      vocab = []; vocabQuery = '';
      store.set('dict_cache', {}); store.set('translate_cache', {});
      store.set('learned', learned); store.set('saved', saved);
      store.set('overrides', overrides); store.set('frozen', frozen);
      store.set('vocab', vocab);
      currentId = dailyItem().id; render();
    };
  }
}
/* ---- Export vocabulary flashcards (0.4 CozyInk; 0.6 destinations) ----
   Destination (CozyInk / Quizlet / Anki) + selection (all / by
   source piece / ticked words) + exact preview of the export
   text (src/vocab.js exportText), then Copy or Download .txt.
   Quizlet/Anki get include-IPA / include-context toggles
   (default on); CozyInk keeps its fixed block format and its
   100-card set cap — Quizlet/Anki are unlimited. Export is
   disabled for an empty selection (and, for CozyInk, above the
   cap) — never a silent truncation or an empty file. */
let exportState = null; // {mode, sourceKey, picked:Set<lemma>, copied, destination, includeIpa, includeContext}
function openExportModal(destination){
  if (!vocab.length) return;
  const sources = DKVocab.exportSources(vocab);
  exportState = { mode: 'all',
    sourceKey: sources.length ? sources[0].key : 'none',
    picked: new Set(vocab.map(e => e.lemma)), copied: false,
    destination: DKVocab.EXPORT_DESTINATIONS.includes(destination)
      ? destination : 'cozyink',
    includeIpa: true, includeContext: true };
  renderExportModal();
  $('#exportOverlay').hidden = false;
}
function closeExportModal(){
  exportState = null;
  const overlay = $('#exportOverlay');
  if (overlay) overlay.hidden = true;
}
function exportSelection(){
  if (!exportState) return [];
  let list;
  if (exportState.mode === 'source') {
    list = DKVocab.entriesForSource(vocab, exportState.sourceKey);
  } else if (exportState.mode === 'pick') {
    list = vocab.filter(e => exportState.picked.has(e.lemma));
  } else {
    list = vocab.slice();
  }
  // Notebook entries store sourceId, not the topic; enrich a
  // copy with the source piece's topic for the Anki tag column.
  return list.map(e => (e.topic || e.sourceId == null ||
      !KNOWLEDGE[e.sourceId])
    ? e : { ...e, topic: KNOWLEDGE[e.sourceId].topic });
}
function renderExportModal(){
  const modal = $('#exportModal'), L = t(), s = exportState;
  if (!modal || !s) return;
  const sources = DKVocab.exportSources(vocab);
  const out = DKVocab.exportText(exportSelection(), s.destination,
    { includeIpa: s.includeIpa, includeContext: s.includeContext });
  const canExport = DKVocab.canExport(s.destination, out.count);
  const sourceLabel = g => {
    const title = g.title && (g.title[lang] || g.title.en || g.title.vi);
    return `${title || L.exportNoSource} (${g.count})`;
  };
  const modeRadio = (mode, label) => `<label class="export-mode">
      <input type="radio" name="exportMode" value="${mode}" ${s.mode === mode ? 'checked' : ''}>
      <span>${label}</span></label>`;
  const destRadio = dest => `<label class="export-mode">
      <input type="radio" name="exportDest" value="${dest}" ${s.destination === dest ? 'checked' : ''}>
      <span>${L.exportDestName[dest]}</span></label>`;
  const destHint = { cozyink: L.exportDestHintCozy,
    quizlet: L.exportDestHintQuizlet,
    anki: L.exportDestHintAnki }[s.destination];
  modal.innerHTML = `
    <div class="dict-head"><strong>${L.exportCozy}</strong>
      <button class="icon-btn dict-close" id="exportCloseBtn" title="${L.dictClose}">${icon('x')}</button></div>
    <p class="dict-hint">${L.exportSub}</p>
    <p class="export-dest-label">${L.exportDest}</p>
    <div class="export-modes export-dests">
      ${destRadio('cozyink')}${destRadio('quizlet')}${destRadio('anki')}
    </div>
    <p class="export-note">${destHint}</p>
    ${s.destination !== 'cozyink' ? `<div class="export-options">
        <label class="export-option"><input type="checkbox" id="exportIncludeIpa" ${s.includeIpa ? 'checked' : ''}><span>${L.exportIncludeIpa}</span></label>
        <label class="export-option"><input type="checkbox" id="exportIncludeContext" ${s.includeContext ? 'checked' : ''}><span>${L.exportIncludeContext}</span></label>
      </div>` : ''}
    <div class="export-modes">
      ${modeRadio('all', L.exportAll(vocab.length))}
      ${modeRadio('source', L.exportBySource)}
      ${modeRadio('pick', L.exportPick)}
    </div>
    ${s.mode === 'source' ? `<select class="export-source" id="exportSourceSelect">
      ${sources.map(g => `<option value="${esc(g.key)}" ${g.key === s.sourceKey ? 'selected' : ''}>${esc(sourceLabel(g))}</option>`).join('')}
    </select>` : ''}
    ${s.mode === 'pick' ? `<div class="export-pick-tools">
        <button class="export-tool" id="exportPickAll">${L.exportSelectAll}</button>
        <button class="export-tool" id="exportPickNone">${L.exportSelectNone}</button>
      </div>
      <div class="export-pick-list">${vocab.map(e => `<label class="export-pick">
        <input type="checkbox" data-export-pick="${esc(e.lemma)}" ${s.picked.has(e.lemma) ? 'checked' : ''}>
        <strong>${esc(e.lemma)}</strong><span>${esc(e.vi || '')}</span></label>`).join('')}
      </div>` : ''}
    <p class="export-preview-label">${L.exportPreview(out.count)}</p>
    ${out.count ? `<pre class="export-preview">${esc(out.text)}</pre>`
      : `<div class="export-empty">${L.exportEmpty}</div>`}
    ${out.skipped ? `<p class="export-note">${L.exportSkipped(out.skipped)}</p>` : ''}
    ${out.sanitized ? `<p class="export-note">${s.destination === 'cozyink'
      ? L.exportSanitized(out.sanitized)
      : L.exportSanitizedGeneric(out.sanitized)}</p>` : ''}
    ${s.destination === 'cozyink' && out.count > DKVocab.COZYINK_CARD_CAP
      ? `<p class="export-note export-overcap">${L.exportOverCap}</p>` : ''}
    <div class="dict-actions">
      <button class="btn ${s.copied ? 'btn-ghost dict-saved' : 'btn-primary'} dict-btn"
        id="exportCopyBtn" ${canExport ? '' : 'disabled'}>${icon(s.copied ? 'check' : 'notebook')}${s.copied ? L.exportCopied : L.exportCopy}</button>
      <button class="btn btn-ghost dict-btn" id="exportDownloadBtn"
        ${canExport ? '' : 'disabled'}>${icon('download')}${L.exportDownload}</button>
    </div>`;
  $('#exportCloseBtn').onclick = closeExportModal;
  modal.querySelectorAll('[name="exportDest"]').forEach(r =>
    r.onchange = () => { s.destination = r.value; s.copied = false; renderExportModal(); });
  const optIpa = $('#exportIncludeIpa'), optCtx = $('#exportIncludeContext');
  if (optIpa) optIpa.onchange = () => {
    s.includeIpa = optIpa.checked; s.copied = false; renderExportModal();
  };
  if (optCtx) optCtx.onchange = () => {
    s.includeContext = optCtx.checked; s.copied = false; renderExportModal();
  };
  modal.querySelectorAll('[name="exportMode"]').forEach(r =>
    r.onchange = () => { s.mode = r.value; s.copied = false; renderExportModal(); });
  const sourceSelect = $('#exportSourceSelect');
  if (sourceSelect) sourceSelect.onchange = () => {
    s.sourceKey = sourceSelect.value; s.copied = false; renderExportModal();
  };
  const pickAll = $('#exportPickAll'), pickNone = $('#exportPickNone');
  if (pickAll) pickAll.onclick = () => {
    s.picked = new Set(vocab.map(e => e.lemma)); s.copied = false; renderExportModal();
  };
  if (pickNone) pickNone.onclick = () => {
    s.picked = new Set(); s.copied = false; renderExportModal();
  };
  modal.querySelectorAll('[data-export-pick]').forEach(box =>
    box.onchange = () => {
      if (box.checked) s.picked.add(box.dataset.exportPick);
      else s.picked.delete(box.dataset.exportPick);
      s.copied = false; renderExportModal();
    });
  $('#exportCopyBtn').onclick = () => copyExportText(out.text);
  $('#exportDownloadBtn').onclick = () => downloadExportText(out.text);
}
async function copyExportText(text){
  if (!text || !exportState) return;
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch (err) {
    // Fallback for contexts without the async clipboard API.
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed'; area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.remove();
  }
  if (!exportState) return;
  exportState.copied = ok;
  const destName = t().exportDestName[exportState.destination];
  renderExportModal();
  if (ok) toast(t().toastExportCopied(destName));
}
async function downloadExportText(text){
  if (!text || !exportState) return;
  const filename = DKVocab.exportFileName(new Date(),
    exportState.destination);
  const bridge = window.dailyKnowledge && window.dailyKnowledge.exportVocab;
  if (bridge) {
    // Packaged app: native save dialog in main (preload bridge).
    try {
      const result = await bridge(text, filename);
      if (result && result.saved) toast(t().toastExportSaved);
      else if (result && !result.canceled) toast(t().exportSaveError);
    } catch (err) { toast(t().exportSaveError); }
    return;
  }
  // Browser/dev fallback: blob download, UTF-8 (no BOM, so Anki
  // header directives parse cleanly).
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(t().toastExportSaved);
}

/* ---- Dictionary popup + vocabulary save (0.3, Issue 7) ----
   Double-click an English word anywhere in the reading surfaces
   (home card, deep-read article, quiz, library/learned cards,
   vocabulary notebook) to look it up online (vi.wiktionary.org
   + api.dictionaryapi.dev) via DKVocab (src/vocab.js); results
   are cached in localStorage, saved words work offline. */
let dictPopState = null; // {status, result, rawWord, context, sourceId, sourceTitle, x, y}
let dictLookupSeq = 0;
function speakWord(word){
  try {
    if (!('speechSynthesis' in window) || !word) return;
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US'; u.rate = 0.95;
    const voices = speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en-us'))
      || voices.find(v => v.lang && v.lang.toLowerCase().startsWith('en'));
    if (voice) u.voice = voice;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (err) { /* no speech voice available — stay silent */ }
}
function closeDictPop(){
  dictPopState = null;
  dictLookupSeq++;
  const pop = $('#dictPop');
  if (pop) pop.hidden = true;
}
function renderDictPop(){
  const pop = $('#dictPop'), L = t(), s = dictPopState;
  if (!pop || !s) return;
  const r = s.result;
  const head = `<div class="dict-head"><strong>${esc(r.word)}</strong>
      ${r.found && r.lemma !== r.word ? `<span class="dict-base">→ ${esc(r.lemma)} · ${L.dictBaseForm}</span>` : ''}
      <button class="icon-btn dict-close" id="dictCloseBtn" title="${L.dictClose}">${icon('x')}</button></div>`;
  if (s.status === 'loading'){
    pop.innerHTML = head + `<p class="dict-hint">${L.dictLoading}</p>`;
  } else if (s.status === 'error'){
    pop.innerHTML = head + `<p class="dict-notfound">${L.dictOffline}</p>
      <div class="dict-actions"><button class="btn btn-primary dict-btn" id="dictRetryBtn">${L.dictRetry}</button></div>`;
    $('#dictRetryBtn').onclick = () => runDictLookup();
  } else if (!r.found){
    pop.innerHTML = head + `<p class="dict-notfound">${esc(L.dictNotFound(r.word))}</p>
      <p class="dict-hint">${L.dictNotFoundHint}</p>`;
  } else {
    const pos = DKVocab.posLabel(r.pos, lang);
    const already = DKVocab.hasEntry(vocab, r.lemma);
    pop.innerHTML = head + `
      <div class="dict-meta">${r.ipa ? `<span class="dict-ipa">${esc(r.ipa)}</span>` : ''}
        ${pos ? `<span class="vocab-pos">${pos}</span>` : ''}</div>
      ${s.contextualVi ? `<p class="dict-contextual"><span>${L.trInContext}</span><strong>${esc(s.contextualVi)}</strong></p>` : ''}
      ${r.vi ? `<p class="dict-vi">${esc(r.vi)}</p>` : ''}
      ${r.en ? `<p class="dict-en">${esc(r.en)}</p>` : ''}
      ${s.context ? `<div class="dict-context"><span>${L.dictContext}</span><p>“${esc(s.context)}”</p></div>` : ''}
      <p class="dict-hint">${L.dictOnlineNote}</p>
      <div class="dict-actions">
        <button class="btn btn-ghost dict-btn" id="dictListenBtn">${icon('volume')}${L.listen}</button>
        <button class="btn ${already?'btn-ghost dict-saved':'btn-primary'} dict-btn" id="dictSaveBtn">${icon(already?'check':'notebook')}${already?L.savedWord:L.saveWord}</button>
      </div>`;
    $('#dictListenBtn').onclick = () => speakWord(r.lemma);
    $('#dictSaveBtn').onclick = () => {
      const res = DKVocab.addEntry(vocab, {
        lemma: r.lemma, word: r.word, ipa: r.ipa, pos: r.pos,
        vi: r.vi, en: r.en, context: s.context,
        sourceId: s.sourceId, sourceTitle: s.sourceTitle,
        savedAt: new Date().toISOString(),
      });
      vocab = res.list; store.set('vocab', vocab);
      toast(res.added ? L.toastWordSaved : L.toastWordExists);
      renderDictPop(); // button flips to the already-saved state
      if (view === 'vocab') render();
    };
  }
  $('#dictCloseBtn').onclick = closeDictPop;
  pop.hidden = false;
  // Position near the click, clamped inside the viewport (flip
  // above the click when there is no room below).
  const w = pop.offsetWidth, h = pop.offsetHeight, pad = 12;
  let left = Math.min(Math.max(pad, s.x - 24), window.innerWidth - w - pad);
  let top = s.y + 16;
  if (top + h > window.innerHeight - pad) top = s.y - h - 16;
  top = Math.min(Math.max(pad, top), window.innerHeight - h - pad);
  pop.style.left = left + 'px'; pop.style.top = top + 'px';
}
async function runDictLookup(){
  const s = dictPopState;
  if (!s) return;
  const seq = ++dictLookupSeq;
  s.status = 'loading';
  renderDictPop();
  const cache = store.get('dict_cache', {});
  const result = await DKVocab.lookupOnline(s.rawWord, {
    fetch: window.fetch.bind(window),
    cacheGet: lemma => cache[lemma] || null,
    cacheSet: (lemma, entry) => { cache[lemma] = entry; store.set('dict_cache', cache); },
  });
  if (!dictPopState || seq !== dictLookupSeq) return; // closed/superseded
  s.result = result;
  s.status = result.error ? 'error' : 'done';
  renderDictPop();
}
function openDictPop(rawWord, context, source, x, y){
  const word = DKVocab.normalise(rawWord);
  hideSelTrBtn();
  dictPopState = { status: 'loading',
    result: { found: false, word, lemma: null, ipa: '', pos: '', vi: '', en: '' },
    rawWord, context: context || '', contextualVi: '',
    sourceId: source ? source.id : null,
    sourceTitle: source ? source.title : null, x, y };
  runDictLookup();
  // Contextual meaning first (0.5): translate the word inside its
  // sentence in parallel; shown above the dictionary gloss when
  // it arrives and differs from it. English context only.
  const st = dictPopState;
  if (word && context && !/[à-ỹÀ-Ỹ]/.test(context)) {
    translateWithCache(word, context).then(r => {
      if (dictPopState !== st || !r || !r.phraseVi) return;
      const gloss = (st.result && st.result.vi) || '';
      if (gloss && r.phraseVi.toLowerCase() === gloss.toLowerCase()) return;
      st.contextualVi = r.phraseVi;
      if (st.status === 'done') renderDictPop();
    }).catch(() => { /* dictionary popup stands on its own */ });
  }
}
function contextSentence(sel, target, surface){
  let text = '';
  const node = sel && sel.anchorNode;
  if (node && node.nodeType === 3) text = node.textContent || '';
  if (text.trim().length <= surface.length + 2){
    const block = target.closest('p,h2,h3,h4,li,.extra,.quiz-feedback,.quiz-option,.vocab-context,.vocab-vi,.vocab-en,.deep-remember,.stat-badge,.deep-stat');
    if (block) text = block.textContent || '';
  }
  text = text.replace(/\s+/g, ' ').trim();
  if (!text) return '';
  const sentences = text.match(/[^.!?…]+(?:[.!?…]+["”'’)]?|$)/g) || [text];
  const hit = sentences.map(x => x.trim())
    .find(x => x.toLowerCase().includes(surface.toLowerCase()));
  let out = hit || text;
  if (out.length > 280) out = out.slice(0, 277).trimEnd() + '…';
  return out;
}
function sourceForEvent(target){
  const card = target.closest('[data-open]');
  if (card && KNOWLEDGE[+card.dataset.open]){
    const k = KNOWLEDGE[+card.dataset.open];
    return { id: k.id, title: { vi: k.title.vi, en: k.title.en } };
  }
  const vc = target.closest('[data-vocab-source]');
  if (vc && KNOWLEDGE[+vc.dataset.vocabSource]){
    const k = KNOWLEDGE[+vc.dataset.vocabSource];
    return { id: k.id, title: { vi: k.title.vi, en: k.title.en } };
  }
  if (view === 'home' || view === 'deep'){
    const k = item();
    return { id: k.id, title: { vi: k.title.vi, en: k.title.en } };
  }
  return { id: null, title: null };
}
document.addEventListener('dblclick', e => {
  const target = e.target;
  if (!target.closest) return;
  if (target.closest('#dictPop,#exportOverlay,.sidebar,.topbar,.rightbar,input,textarea,select')) return;
  // Interactive elements keep their own behaviour; quiz option
  // text is the one exception (lookup, guarded in its click).
  if (!target.closest('.quiz-option') && target.closest('button,a')) return;
  const sel = window.getSelection();
  const raw = sel ? sel.toString() : '';
  const word = DKVocab.normalise(raw);
  if (!word) return; // numbers/punctuation/empty: no popup
  clearTimeout(cardClickTimer);
  openDictPop(raw, contextSentence(sel, target, word),
    sourceForEvent(target), e.clientX, e.clientY);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape'){ closeDictPop(); closeTrPop(); hideSelTrBtn(); closeExportModal(); }
});
document.addEventListener('mousedown', e => {
  if (dictPopState && !e.target.closest('#dictPop')) closeDictPop();
  if (trPopState && !e.target.closest('#trPop,#selTrBtn')) closeTrPop();
  if (!e.target.closest('#selTrBtn')) hideSelTrBtn();
});
$('.main').addEventListener('scroll', () => { if (dictPopState) closeDictPop(); if (trPopState) closeTrPop(); hideSelTrBtn(); });
$('#rightbar').addEventListener('scroll', () => { if (dictPopState) closeDictPop(); hideSelTrBtn(); });

/* ---- Contextual translation (0.5) ----
   Drag-select an English word / phrase / sentence anywhere in
   the reading surfaces (home card, deep read, quiz, library /
   learned cards, vocabulary notebook) -> floating Dịch /
   Translate button -> translation card with the selection's
   contextual Vietnamese meaning, a sense note when it differs
   from the common meaning, the whole-sentence translation,
   Listen and Save to vocabulary (phrase entries, CozyInk-
   exportable). Logic + provider chain in src/translate.js;
   online-only, results cached in localStorage, saved entries
   offline. Fetches go through main-process IPC when packaged
   (allowlisted hosts), renderer fetch in dev/browser. */
let trPopState = null; // {status, result, selection, sentence, source, x, y}
let trSeq = 0;
let selTrCapture = null; // {selection, sentence, source, x, y}

// fetch-shaped adapter: IPC bridge in the packaged app, plain
// fetch otherwise. translate.js only needs {ok, status, json()}.
function translateFetchAdapter(url){
  const bridge = window.dailyKnowledge && window.dailyKnowledge.translateFetch;
  if (bridge) {
    return bridge(url).then(r => ({
      ok: !!(r && r.ok), status: (r && r.status) || 0,
      json: async () => (r && r.json) || null,
    }));
  }
  return window.fetch(url);
}
function translateWithCache(selection, sentence){
  const cache = store.get('translate_cache', {});
  return DKTranslate.translateContextual(
    { selection, sentence,
      lemmaCandidates: DKTranslate.isSingleWord(selection)
        ? DKVocab.lemmaCandidates(selection.toLowerCase()) : [] },
    { fetch: translateFetchAdapter,
      cacheGet: key => cache[key] || null,
      cacheSet: (key, entry) => {
        cache[key] = entry;
        // Keep the cache bounded (~200 entries, oldest out).
        const keys = Object.keys(cache);
        if (keys.length > 200) {
          keys.sort((a, b) => (cache[a].ts || 0) - (cache[b].ts || 0));
          for (const k of keys.slice(0, keys.length - 200)) delete cache[k];
        }
        store.set('translate_cache', cache);
      } });
}

function hideSelTrBtn(){
  selTrCapture = null;
  const btn = $('#selTrBtn');
  if (btn) btn.hidden = true;
}
function closeTrPop(){
  trPopState = null;
  trSeq++;
  const pop = $('#trPop');
  if (pop) pop.hidden = true;
}
function renderTrPop(){
  const pop = $('#trPop'), L = t(), s = trPopState;
  if (!pop || !s) return;
  const head = `<div class="dict-head"><strong class="tr-selection">${esc(s.selection)}</strong>
      <button class="icon-btn dict-close" id="trCloseBtn" title="${L.dictClose}">${icon('x')}</button></div>`;
  if (s.status === 'loading'){
    pop.innerHTML = head + `<p class="dict-hint">${L.trLoading}</p>
      <p class="dict-hint">${L.trOnlineNote}</p>`;
  } else if (s.status === 'error'){
    pop.innerHTML = head + `<p class="dict-notfound">${L.trOffline}</p>
      <div class="dict-actions"><button class="btn btn-primary dict-btn" id="trRetryBtn">${L.dictRetry}</button></div>`;
    $('#trRetryBtn').onclick = () => runTrLookup();
  } else {
    const r = s.result;
    const lemma = s.selection.toLowerCase();
    const already = DKVocab.hasEntry(vocab, lemma);
    // Plain fallback (contextual === false, VI sentence with no
    // overlapping sense) gets the plain label; the whole-sentence
    // block is dropped when it would duplicate the phrase (whole
    // sentence selected / fallback) or the original (VI sentence,
    // already shown as Câu gốc below).
    const showWhole = r.sentenceVi && r.sentenceVi !== r.phraseVi &&
      r.sentenceVi !== r.sentence;
    pop.innerHTML = head + `
      <p class="dict-contextual"><span>${r.contextual === false ? L.trPlain : L.trInContext}</span><strong>${esc(r.phraseVi)}</strong></p>
      ${r.senseNote ? `<p class="tr-sense-note">${esc(L.trSenseNote(r.senseNote.common, r.senseNote.contextual))}</p>` : ''}
      ${showWhole ? `<div class="dict-context"><span>${L.trWholeSentence}</span><p>${esc(r.sentenceVi)}</p></div>` : ''}
      ${r.sentence && r.sentence !== s.selection
        ? `<div class="dict-context tr-original"><span>${L.trOriginal}</span><p>“${esc(r.sentence)}”</p></div>` : ''}
      <p class="dict-hint">${L.trOnlineNote}</p>
      <div class="dict-actions">
        <button class="btn btn-ghost dict-btn" id="trListenBtn">${icon('volume')}${L.listen}</button>
        <button class="btn ${already?'btn-ghost dict-saved':'btn-primary'} dict-btn" id="trSaveBtn">${icon(already?'check':'notebook')}${already?L.savedWord:L.saveWord}</button>
      </div>`;
    $('#trListenBtn').onclick = () => speakWord(s.selection);
    $('#trSaveBtn').onclick = () => {
      const entry = DKTranslate.makeVocabEntry(r, s.source);
      if (s.contextSentence) entry.context = s.contextSentence;
      const res = DKVocab.addEntry(vocab, entry);
      vocab = res.list; store.set('vocab', vocab);
      toast(res.added ? L.toastWordSaved : L.toastWordExists);
      renderTrPop();
      if (view === 'vocab') render();
    };
  }
  $('#trCloseBtn').onclick = closeTrPop;
  pop.hidden = false;
  const w = pop.offsetWidth, h = pop.offsetHeight, pad = 12;
  let left = Math.min(Math.max(pad, s.x - w / 2), window.innerWidth - w - pad);
  let top = s.y + 14;
  if (top + h > window.innerHeight - pad) top = s.y - h - 14;
  top = Math.min(Math.max(pad, top), window.innerHeight - h - pad);
  pop.style.left = left + 'px'; pop.style.top = top + 'px';
}
async function runTrLookup(){
  const s = trPopState;
  if (!s) return;
  const seq = ++trSeq;
  s.status = 'loading';
  renderTrPop();
  try {
    const result = await translateWithCache(s.selection, s.sentence);
    if (!trPopState || seq !== trSeq) return;
    s.result = result;
    s.status = 'done';
  } catch (err) {
    if (!trPopState || seq !== trSeq) return;
    s.status = 'error'; // offline / every provider failed
  }
  renderTrPop();
}
function openTrPop(capture){
  closeDictPop();
  hideSelTrBtn();
  // Always pass the containing sentence: translate.js detects a
  // Vietnamese one and scores alone/alternative/dict senses
  // against it (plain-labelled fallback when none overlaps),
  // instead of showing the selection-alone sense as contextual.
  trPopState = { status: 'loading', result: null,
    selection: capture.selection,
    sentence: capture.sentence,
    contextSentence: capture.sentence,
    source: capture.source, x: capture.x, y: capture.y };
  runTrLookup();
}

// Block text without quiz chrome (question number / option
// letter / ✓✕ mark), so sentence extraction sees clean prose.
function blockTextOf(block){
  const clone = block.cloneNode(true);
  clone.querySelectorAll('.quiz-qnum,.quiz-letter,.quiz-mark,button,svg')
    .forEach(n => n.remove());
  return (clone.textContent || '').replace(/\s+/g, ' ').trim();
}
document.addEventListener('mouseup', e => {
  const target = e.target;
  if (!target.closest) return;
  if (target.closest('#selTrBtn,#trPop,#dictPop,#exportOverlay')) return;
  // Let the click/dblclick settle, then read the final selection.
  setTimeout(() => {
    if (dictPopState || trPopState) return;
    if (target.closest('.sidebar,.topbar,.rightbar,input,textarea,select')) return;
    if (!target.closest('.quiz-option') && target.closest('button,a')) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const selection = DKTranslate.cleanSelection(sel.toString());
    if (!selection) return;
    const range = sel.getRangeAt(0);
    const anchorEl = range.startContainer.nodeType === 3
      ? range.startContainer.parentElement : range.startContainer;
    if (!anchorEl || !anchorEl.closest) return;
    const block = anchorEl.closest(
      'p,h2,h3,h4,li,.extra,.quiz-feedback,.quiz-option,.quiz-qtext,' +
      '.vocab-context,.vocab-vi,.vocab-en,.vocab-head,.deep-remember,' +
      '.stat-badge,.deep-stat,.kcard');
    if (!block) return;
    const blockText = blockTextOf(block);
    let offset = -1;
    try {
      const pre = document.createRange();
      pre.selectNodeContents(block);
      pre.setEnd(range.startContainer, range.startOffset);
      offset = pre.toString().replace(/\s+/g, ' ').length;
    } catch (err) { offset = -1; }
    const sentence = DKTranslate.extractSentence(blockText, selection, offset);
    const rect = range.getBoundingClientRect();
    selTrCapture = { selection, sentence,
      source: sourceForEvent(anchorEl),
      x: rect.left + rect.width / 2, y: rect.bottom };
    const btn = $('#selTrBtn');
    btn.textContent = t().trBtn;
    btn.hidden = false;
    const bw = btn.offsetWidth, bh = btn.offsetHeight, pad = 8;
    let left = Math.min(Math.max(pad, selTrCapture.x - bw / 2),
      window.innerWidth - bw - pad);
    let top = rect.top - bh - 8;
    if (top < pad) top = rect.bottom + 8;
    btn.style.left = left + 'px'; btn.style.top = top + 'px';
  }, 10);
});
document.addEventListener('selectionchange', () => {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed) hideSelTrBtn();
});
// mousedown preventDefault keeps the selection (and copy) intact.
$('#selTrBtn').addEventListener('mousedown', e => e.preventDefault());
$('#selTrBtn').addEventListener('click', () => {
  if (selTrCapture) openTrPop(selTrCapture);
});

function render(){
  clearTimeout(cardClickTimer); cardClickTimer = null;
  const main = $('.main'), scroll = main ? main.scrollTop : 0;
  renderChrome(); renderView(); renderRight();
  if (main) main.scrollTop = scroll; // keep place on lang toggle / save / learned re-renders
}

$('#exportOverlay').addEventListener('mousedown', e => {
  if (e.target === e.currentTarget) closeExportModal();
});
$('#langEn').onclick = () => { lang = 'en'; store.set('lang', lang); render(); if (dictPopState) renderDictPop(); if (trPopState) renderTrPop(); if (exportState) renderExportModal(); };
$('#langVi').onclick = () => { lang = 'vi'; store.set('lang', lang); render(); if (dictPopState) renderDictPop(); if (trPopState) renderTrPop(); if (exportState) renderExportModal(); };
$('#searchInput').addEventListener('input', e => {
  query = e.target.value.trim();
  if (query && view !== 'library' && view !== 'learned'){ view = 'library'; }
  render();
  const inp = $('#searchInput'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
});
if (window.dkDev && ['home','library','learned','vocab','profile'].includes(window.dkDev.view)){
  view = window.dkDev.view;
}
if (window.dkDev && ['dict','translate','image','image-fallback'].includes(window.dkDev.seed)){
  currentId = 9; view = 'deep'; deepReturn = { view: 'home', scroll: 0 };
}
if (window.dkDev && window.dkDev.seed === 'ielts'){
  // Screenshot: a new 0.5 IELTS-batch deep read (id 313, polar bears) with hero image.
  currentId = 313; view = 'deep'; deepReturn = { view: 'home', scroll: 0 };
}
if (window.dkDev && window.dkDev.seed === 'ielts07'){
  // Screenshot: a new 0.7 IELTS Writing deep read (id 400, old buildings) with hero image.
  currentId = 400; view = 'deep'; deepReturn = { view: 'home', scroll: 0 };
}
if (window.dkDev && window.dkDev.seed === 'ielts07-library'){
  // Screenshot: library filtered to the new 0.7 IELTS Writing batch.
  view = 'library'; query = 'IELTS';
}
initUpdater();
render();
if (window.dkDev && window.dkDev.seed === 'ielts07-library'){
  $('#searchInput').value = 'IELTS';
}
if (window.dkDev && window.dkDev.seed === 'export'){
  view = 'vocab'; render(); openExportModal(); // screenshot: export modal over seeded notebook
}
if (window.dkDev && window.dkDev.seed === 'export06'){
  // Screenshot (0.6): export modal with the CozyInk/Quizlet/Anki
  // destination choice, Quizlet selected so its options show.
  view = 'vocab'; render(); openExportModal('quizlet');
}
if (window.dkDev && window.dkDev.seed === 'dict'){
  // Screenshot: popup for "painters" (lemma painter) over the
  // ultramarine deep-read, context sentence in the UI language.
  const k = KNOWLEDGE[9];
  openDictPop(lang === 'vi' ? 'ultramarine' : 'painters',
    lang === 'vi'
      ? 'Thời Phục Hưng, màu xanh ultramarine làm từ đá lapis lazuli nhập từ Afghanistan, đắt hơn cả vàng.'
      : 'Painters reserved it for the most important details, such as the Virgin Mary’s robe.',
    { id: k.id, title: { vi: k.title.vi, en: k.title.en } }, 560, 330);
}
if (window.dkDev && window.dkDev.seed === 'translate'){
  // Screenshot: contextual translation card for "reserved it for"
  // over the ultramarine deep-read.
  const k = KNOWLEDGE[9];
  openTrPop({ selection: 'reserved it for',
    sentence: 'Painters reserved it for the most important details, such as the Virgin Mary’s robe.',
    source: { id: k.id, title: { vi: k.title.vi, en: k.title.en } },
    x: 560, y: 330 });
}
if (window.dkDev && window.dkDev.scroll){
  const target = document.querySelector(window.dkDev.scroll);
  if (target) target.scrollIntoView({ block: 'start' });
}

let _lastDay = dateKey();
setInterval(() => { if (dateKey() !== _lastDay){ _lastDay = dateKey(); quizState = {}; currentId = dailyItem().id; render(); } }, 30000);
