import { extractAttachmentText, attachmentStatusLabel, classifyAttachment } from './file-processor.js';
import { processAssistantMessage } from './assistant-message-engine.js';
import { evaluateFormula } from '../core/formula-engine.mjs';
import { assessOfflineAiDevice } from '../core/offline-ai-device.mjs';
import { createAcademyProgressStore } from '../core/academy-progress.mjs';
import { recommendCompetencyLearningPath } from '../core/competency.mjs';
import { buildTechnicalTeacherContext, buildGroundedTeacherRequest, validateGroundedTeacherAnswer } from '../core/technical-teacher.mjs';
import { ACADEMY_COURSES } from './academy-catalog.js';
import { COMPETENCY_FRAMEWORK } from './competency-catalog.js';
import { TEXTILE_GLOSSARY } from './glossary-catalog.js';
import { TEXTILE_GLOSSARY_SOURCES } from './glossary-sources.js';
import { searchGlossary, sortGlossaryEntries } from '../core/glossary.mjs';
import { createLocalKnowledgeStore } from './local-knowledge-store.js';
import { APP_CONFIG } from './configuration.js';
import { NAV_ITEMS, normalizeRoute, renderNavigation } from './navigation.js';
import { getFormulaSchema, renderScreen } from './screens.js';
import * as ChatService from './chat-service.js';
import { setStorageStatus, reportStorageError, bindStorageRetry } from './storage-ui.js';
import { applyTheme, readThemePreference } from './theme.js';

let offlineAiRuntimeState = 'UNKNOWN';
let offlineAiRequestSequence = 0;

function createOfflineAiRequestId() {
  const randomId = window.crypto?.randomUUID?.();
  if (randomId) return randomId;
  offlineAiRequestSequence += 1;
  return `offline-${Date.now()}-${offlineAiRequestSequence}`;
}

window.addEventListener('burteks-ai-runtime', (event) => {
  const status = event.detail?.status;
  if (status === 'loaded' || status === 'unloaded' || status === 'error') {
    offlineAiRuntimeState = status === 'loaded' ? 'LOADED' : status === 'unloaded' ? 'UNLOADED' : 'ERROR';
  }
});

function isOfflineAiRuntimeLoaded() {
  const bridge = window.AndroidOfflineModel;
  if (!bridge || typeof bridge.getRuntimeStatus !== 'function') return Promise.resolve(false);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (loaded) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('burteks-ai-runtime', onStatus);
      clearTimeout(timeout);
      resolve(loaded);
    };
    const onStatus = (event) => {
      const status = event.detail?.status;
      if (status === 'loaded') finish(true);
      else if (status === 'unloaded' || status === 'error') finish(false);
    };
    const timeout = setTimeout(() => finish(offlineAiRuntimeState === 'LOADED'), 5000);
    window.addEventListener('burteks-ai-runtime', onStatus);
    try {
      bridge.getRuntimeStatus();
    } catch {
      finish(false);
    }
  });
}

function generateWithOfflineAi(groundedPayload) {
  const bridge = window.AndroidOfflineModel;
  if (!bridge || typeof bridge.generate !== 'function') {
    return Promise.reject(new Error('Android çevrimdışı model köprüsü kullanılamıyor.'));
  }
  const requestId = createOfflineAiRequestId();
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error, output) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('burteks-ai-runtime', onResult);
      clearTimeout(timeout);
      if (error) reject(error);
      else resolve(output);
    };
    const onResult = (event) => {
      const detail = event.detail || {};
      if (detail.requestId !== requestId) return;
      if (detail.status === 'generated') finish(null, detail.output || '');
      else if (detail.status === 'error') finish(new Error(detail.message || 'Çevrimdışı yanıt üretilemedi.'));
    };
    const timeout = setTimeout(() => finish(new Error('Çevrimdışı model yanıtı zaman aşımına uğradı.')), 120000);
    window.addEventListener('burteks-ai-runtime', onResult);
    try {
      bridge.generate(groundedPayload, requestId);
    } catch (error) {
      finish(error instanceof Error ? error : new Error('Çevrimdışı model çağrısı başlatılamadı.'));
    }
  });
}

const main = document.querySelector('#app-main');
const nav = document.querySelector('#app-nav');
let themeStorage = null;
try { themeStorage = window.localStorage; } catch { /* Browser storage may be disabled. */ }
let activeTheme = readThemePreference(themeStorage) || 'dark';
applyTheme(activeTheme, document, themeStorage);
document.querySelector('#theme-toggle')?.addEventListener('click', () => {
  activeTheme = activeTheme === 'dark' ? 'light' : 'dark';
  applyTheme(activeTheme, document, themeStorage);
});

window.addEventListener('burteks-ai-export-result', (event) => {
  const output = document.querySelector('#knowledge-status');
  if (!output) return;
  const messages = {
    success: 'Teknik bilgi yedeği seçtiğiniz dosyaya kaydedildi.',
    cancelled: 'Yedek dışa aktarma iptal edildi.',
    error: 'Yedek dosyası kaydedilemedi; tekrar deneyebilirsiniz.'
  };
  output.textContent = messages[event.detail?.status] || messages.error;
});
document.querySelector('#app-version').textContent = `v${APP_CONFIG.version}`;
let knowledgeStore;
let academyProgressStore;
let academyProgressStoreError = null;
let knowledgeStoreError = null;
let pendingGlossaryTermId = null;
let cleanupChatScreen = null;
const ROUTE_TITLES = Object.freeze({
  home: 'Ana Sayfa',
  calculations: 'Hesaplamalar',
  academy: 'Akademi',
  knowledge: 'Teknik Bilgi',
  teacher: 'AI Öğretmen',
  chat: 'Sohbet',
  about: 'Hakkında'
});

function render() {
  let route = 'home';
  if (!main || !nav) {
    console.error('BURTEKS-AI shell elements are missing.');
    return;
  }
  try {
    route = normalizeRoute(location.hash || `#${APP_CONFIG.defaultRoute}`);
    const routeTitle = ROUTE_TITLES[route] || ROUTE_TITLES.home;
    document.title = route === 'home' ? APP_CONFIG.name : `${routeTitle} | ${APP_CONFIG.name}`;
    main.setAttribute('aria-label', `${routeTitle} ekranı`);
    if (route !== 'chat' && cleanupChatScreen) {
      try { cleanupChatScreen(); } finally { cleanupChatScreen = null; }
    }
    main.classList.toggle('home-dashboard', route === 'home');
    main.innerHTML = renderScreen(route);
    nav.innerHTML = renderNavigation(route);
    main.focus({ preventScroll: true });
    if (route === 'home') bindAssistantHome();
    if (route === 'calculations') bindCalculator();
    if (route === 'knowledge') {
      bindKnowledgeScreen();
      bindGlossarySearch();
    }
    if (route === 'teacher') bindTeacherScreen();
    if (route === 'chat') bindChatScreen();
    if (route === 'academy') {
      bindAcademyProgress();
      bindCompetencyPath();
      bindAcademyGlossaryLinks();
    }
  } catch (error) {
    console.error('BURTEKS-AI screen render failed:', error);
    if (route !== 'chat' && cleanupChatScreen) {
      try { cleanupChatScreen(); } catch (cleanupError) { console.error(cleanupError); }
      cleanupChatScreen = null;
    }
    main.innerHTML = '<section class="knowledge-item" role="alert"><h2>Bu ekran açılamadı</h2><p>Bir görüntüleme hatası oluştu. Ana sayfaya dönüp tekrar deneyebilir veya ekranı yenileyebilirsiniz.</p><p><a href="#home">Ana sayfaya dön</a> · <button type="button" id="app-render-retry">Tekrar dene</button></p></section>';
    nav.innerHTML = renderNavigation('home');
    document.querySelector('#app-render-retry')?.addEventListener('click', render);
  }
}

function bindAssistantHome() {
  const form=document.querySelector('#assistant-home-form'), prompt=document.querySelector('#assistant-home-prompt'), output=document.querySelector('#assistant-home-response');
  const fileInput=document.querySelector('#assistant-file-input'), cameraInput=document.querySelector('#assistant-camera-input'), fileList=document.querySelector('#assistant-file-list'), voiceButton=document.querySelector('#assistant-voice-button'), speakButton=document.querySelector('#assistant-speak-response'), dropZone=document.querySelector('.assistant-chat-entry');
  if(!form||!prompt||!output)return;
  let attachments=[], lastResponse='';
  const renderFiles=()=>{if(!fileList)return;fileList.replaceChildren();attachments.forEach((file,index)=>{const chip=document.createElement('div');chip.className='assistant-file-chip';chip.setAttribute('role','group');chip.textContent='📎 '+file.name+' ('+Math.max(1,Math.round(file.size/1024))+' KB)';const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',file.name+' dosyasını kaldır');remove.addEventListener('click',()=>{attachments.splice(index,1);renderFiles();});chip.append(remove);fileList.append(chip);});};
  const addFiles=files=>{for(const file of files){if(!attachments.some(x=>x.name===file.name&&x.size===file.size&&x.lastModified===file.lastModified))attachments.push(file);}renderFiles();};
  fileInput?.addEventListener('change',()=>{addFiles(fileInput.files||[]);fileInput.value='';});
  cameraInput?.addEventListener('change',()=>{addFiles(cameraInput.files||[]);cameraInput.value='';});
  if(dropZone){dropZone.addEventListener('dragover',event=>{event.preventDefault();dropZone.classList.add('assistant-drag-over');});dropZone.addEventListener('dragleave',()=>dropZone.classList.remove('assistant-drag-over'));dropZone.addEventListener('drop',event=>{event.preventDefault();dropZone.classList.remove('assistant-drag-over');addFiles(event.dataTransfer?.files||[]);});}
  form.addEventListener('submit',async(event)=>{
    event.preventDefault();const text=prompt.value.trim();if(!text&&!attachments.length)return;
    output.textContent='Dosyalar okunuyor…';let context=text, extracted=0, unsupported=[];
    for(const file of attachments){
      const item=await extractAttachmentText(file);context+='\\n\\n[Dosya: '+file.name+' | Tür: '+classifyAttachment(file)+' | '+attachmentStatusLabel(item.status)+']';
      if(item.text){context+='\\n'+item.text;extracted++;}
      else unsupported.push(file.name+' ('+attachmentStatusLabel(item.status)+')');
    }
    if (text && attachments.length === 0 && await isOfflineAiRuntimeLoaded()) {
      const store = getKnowledgeStore();
      if (!store) {
        output.textContent = 'Çevrimdışı model hazır ancak yerel, incelenmiş teknik bilgi deposu kullanılamıyor.';
        return;
      }
      try {
        const teacherContext = buildTechnicalTeacherContext(store.load(), { query: text });
        const teacherRequest = buildGroundedTeacherRequest(teacherContext);
        if (teacherRequest.mode !== 'GROUNDED_GENERATION') {
          output.textContent = teacherRequest.userMessage;
          lastResponse = teacherRequest.userMessage;
          return;
        }
        const groundedPayload = JSON.stringify({
          ...teacherRequest,
          outputFormat: {
            type: 'JSON',
            schema: { answer: 'string', citationIds: 'string[]' },
            instruction: 'Yalnızca JSON nesnesi döndür; Markdown veya kod bloğu kullanma.'
          }
        });
        if (groundedPayload.length > 7600) {
          output.textContent = 'Kaynak bağlamı güvenli istek sınırını aşıyor. Daha dar bir soru sorun.';
          return;
        }
        output.textContent = 'Qwen3 çevrimdışı modelinden kaynaklı yanıt alınıyor…';
        const rawResponse = await generateWithOfflineAi(groundedPayload);
        const parsedResponse = JSON.parse(rawResponse);
        const validated = validateGroundedTeacherAnswer(teacherContext, parsedResponse);
        const sourceLabels = validated.citations.map((citationId) => {
          const claim = teacherContext.evidence.find((item) => item.claimId === citationId);
          if (claim) return 'İddia ' + citationId + ': ' + claim.statement;
          const source = teacherContext.evidence.flatMap((item) => item.sources)
            .find((item) => item.sourceId === citationId);
          return source ? 'Kaynak ' + citationId + ': ' + source.title : citationId;
        });
        lastResponse = validated.answer + '\\n\\nKaynaklar:\\n' + sourceLabels.join('\\n');
        output.textContent = lastResponse;
        const nativeTts = window.AndroidTtsBridge && typeof window.AndroidTtsBridge.speak === 'function';
        if (speakButton) speakButton.hidden = !nativeTts && !('speechSynthesis' in window);
        return;
      } catch (error) {
        output.textContent = error instanceof Error
          ? 'Çevrimdışı yapay zekâ yanıtı doğrulanamadı: ' + error.message
          : 'Çevrimdışı yapay zekâ yanıtı doğrulanamadı.';
        return;
      }
    }
    const result=processAssistantMessage(context);lastResponse=(result.title?(result.title+'\\n\\n'+result.text):result.text);
    if (text && attachments.length === 0 && window.AndroidOfflineModel) {
      lastResponse += '\\n\\nNot: Qwen3 şu anda belleğe yüklenmediği için bu yanıt yerel hesaplama/sözlük katmanından üretildi. Offline AI ayarlarından doğrulanmış modeli yükleyebilirsiniz.';
    }
    if(attachments.length)lastResponse+='\\n\\nDosya özeti: '+attachments.length+' ek seçildi, '+extracted+' dosyadan metin çıkarıldı.'+(unsupported.length?'\\nİçeriği bu sürümde çözümlenemeyen: '+unsupported.join(', '):'')+'\\nDosya metinleri yerel işlemciye bağlam olarak verildi; genel içerik anlama için canlı multimodal model henüz bağlı değil.';
    output.textContent=lastResponse;
    const nativeTts=window.AndroidTtsBridge&&typeof window.AndroidTtsBridge.speak==='function';
    if(speakButton)speakButton.hidden=!(nativeTts||('speechSynthesis' in window));
  });
  const nativeTts=window.AndroidTtsBridge&&typeof window.AndroidTtsBridge.speak==='function';
  if(speakButton&&nativeTts){
    let ttsRequestId=null;
    const resetTts=()=>{ttsRequestId=null;speakButton.textContent='🔊 Yanıtı seslendir';speakButton.setAttribute('aria-pressed','false');};
    const onTtsResult=event=>{
      if(!ttsRequestId||event.detail?.requestId!==ttsRequestId)return;
      const detail=event.detail;
      if(detail.status==='speaking'){speakButton.textContent='⏹ Seslendirmeyi durdur';return;}
      if(detail.status==='done'||detail.status==='error'||detail.status==='stopped'){
        if(detail.message&&detail.status==='error')output.textContent=detail.message;
        window.removeEventListener('burteks-ai-tts-result',onTtsResult);resetTts();
      }
    };
    speakButton.addEventListener('click',()=>{
      if(!lastResponse)return;
      if(ttsRequestId){window.AndroidTtsBridge.stop();return;}
      ttsRequestId=(globalThis.crypto?.randomUUID?.()||('tts-'+Date.now())).slice(0,80);
      window.addEventListener('burteks-ai-tts-result',onTtsResult);
      speakButton.textContent='⏹ Seslendirmeyi durdur';speakButton.setAttribute('aria-pressed','true');
      try{window.AndroidTtsBridge.speak(lastResponse.slice(0,4000),ttsRequestId);}
      catch(error){window.removeEventListener('burteks-ai-tts-result',onTtsResult);resetTts();output.textContent='Android seslendirme başlatılamadı: '+(error?.message||'bilinmeyen hata');}
    });
  }else{
    speakButton?.addEventListener('click',()=>{if(!lastResponse||!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(lastResponse.slice(0,4000));utterance.lang='tr-TR';window.speechSynthesis.speak(utterance);});
  }
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const nativeSpeech=window.AndroidSpeechBridge&&typeof window.AndroidSpeechBridge.startListening==='function';
  const resetVoice=()=>{voiceButton?.setAttribute('aria-pressed','false');if(voiceButton)voiceButton.textContent='🎙️ Sesle sor';};
  if(voiceButton){
    if(SpeechRecognition&&!nativeSpeech){
      const recognition=new SpeechRecognition();recognition.lang='tr-TR';recognition.continuous=false;recognition.interimResults=true;
      recognition.onresult=event=>{let spoken='';for(let i=event.resultIndex;i<event.results.length;i++)spoken+=event.results[i][0].transcript;prompt.value=spoken;};
      recognition.onend=resetVoice;recognition.onerror=resetVoice;
      voiceButton.addEventListener('click',()=>{if(voiceButton.getAttribute('aria-pressed')==='true'){recognition.stop();return;}voiceButton.setAttribute('aria-pressed','true');voiceButton.textContent='⏹ Dinlemeyi bitir';try{recognition.start();}catch{resetVoice();}});
    }else if(nativeSpeech){
      let requestId=null;
      voiceButton.title='Android sistem konuşma tanıma hizmetini kullanır; mikrofon izni ilk kullanımda istenir.';
      const onSpeechResult=event=>{
        if(!requestId||event.detail?.requestId!==requestId)return;
        const detail=event.detail;
        if(detail.status==='listening'){voiceButton.textContent='⏹ Dinlemeyi bitir';return;}
        if(detail.status==='success'&&detail.text){prompt.value=detail.text;prompt.dispatchEvent(new Event('input',{bubbles:true}));}
        if(detail.message)output.textContent=detail.message;
        window.removeEventListener('burteks-ai-speech-result',onSpeechResult);
        requestId=null;resetVoice();
      };
      voiceButton.addEventListener('click',()=>{
        if(requestId){window.AndroidSpeechBridge.stopListening();return;}
        requestId=(globalThis.crypto?.randomUUID?.()||('speech-'+Date.now())).slice(0,80);
        window.addEventListener('burteks-ai-speech-result',onSpeechResult);
        voiceButton.setAttribute('aria-pressed','true');voiceButton.textContent='⏹ Dinlemeyi bitir';
        try{window.AndroidSpeechBridge.startListening(requestId);}catch(error){
          window.removeEventListener('burteks-ai-speech-result',onSpeechResult);requestId=null;resetVoice();
          output.textContent='Android ses girişi başlatılamadı: '+(error?.message||'bilinmeyen hata');
        }
      });
    }else{
      voiceButton.disabled=true;voiceButton.title='Bu tarayıcı veya cihaz ses tanımayı desteklemiyor.';
    }
  }
}
function getAcademyProgressStore() {
  if (academyProgressStore) return academyProgressStore;
  try {
    const lessonIds = ACADEMY_COURSES.flatMap((course) =>
      course.modules.flatMap((module) => module.lessons.map((lesson) => lesson.lessonId))
    );
    academyProgressStore = createAcademyProgressStore(window.localStorage, lessonIds);
    return academyProgressStore;
  } catch (error) {
    academyProgressStoreError = error;
    return null;
  }
}

function bindAcademyProgress() {
  const store = getAcademyProgressStore();
  const status = document.querySelector('#academy-progress-status');
  const retryButton = document.querySelector('#academy-progress-retry');
  bindStorageRetry(retryButton, render);
  const clearButton = document.querySelector('#academy-progress-clear');
  const exportButton = document.querySelector('#academy-progress-export');
  const importButton = document.querySelector('#academy-progress-import');
  const backupField = document.querySelector('#academy-progress-backup');
  const lessonButtons = [...document.querySelectorAll('.academy-lesson-progress')];
  if (!store) {
    setStorageStatus(status, retryButton, academyProgressStoreError?.message || 'Bu cihazda yerel öğrenme ilerlemesi saklanamıyor.', { error: true });
    for (const button of lessonButtons) button.disabled = true;
    if (clearButton) clearButton.disabled = true;
    if (exportButton) exportButton.disabled = true;
    if (importButton) importButton.disabled = true;
    if (backupField) backupField.disabled = true;
    return;
  }

  function renderProgress() {
    const completed = new Set(store.load().completedLessonIds);
    for (const button of lessonButtons) {
      const isCompleted = completed.has(button.dataset.academyLessonId);
      button.setAttribute('aria-pressed', String(isCompleted));
      button.textContent = isCompleted ? 'Tamamlandı ✓' : 'Tamamlandı olarak işaretle';
      button.classList.toggle('is-complete', isCompleted);
    }
    for (const course of ACADEMY_COURSES) {
      const lessons = course.modules.flatMap((module) => module.lessons);
      const done = lessons.filter((lesson) => completed.has(lesson.lessonId)).length;
      const output = document.querySelector(`[data-course-progress="${course.courseId}"]`);
      if (output) output.textContent = `İlerleme: ${done}/${lessons.length} ders tamamlandı`;
      const progressBar = document.querySelector(`[data-course-progress-bar="${course.courseId}"]`);
      if (progressBar) {
        progressBar.max = lessons.length;
        progressBar.value = done;
        progressBar.setAttribute('aria-label', `${course.title}: ${done}/${lessons.length} ders tamamlandı`);
      }
    }
    for (const button of lessonButtons) button.disabled = false;
    if (clearButton) clearButton.disabled = false;
    if (exportButton) exportButton.disabled = false;
    setStorageStatus(status, retryButton, 'İlerleme yalnızca bu cihazda saklanır; sunucuya gönderilmez ve çalışan performans kaydı oluşturmaz.');
  }

  for (const button of lessonButtons) {
    button.addEventListener('click', () => {
      try {
        const current = new Set(store.load().completedLessonIds);
        const id = button.dataset.academyLessonId;
        store.setCompleted(id, !current.has(id));
        renderProgress();
      } catch (error) {
        reportStorageError(status, retryButton, error, 'Öğrenme ilerlemesi güncellenemedi.');
      }
    });
  }

  if (exportButton && backupField) {
    exportButton.addEventListener('click', () => {
      try {
        backupField.value = store.exportBackup();
        backupField.focus();
        backupField.select();
        if (status) status.textContent = 'Yedek hazır ve seçildi. Metni kopyalayıp güvenli bir yerde saklayın.';
      } catch (error) {
        reportStorageError(status, retryButton, error, 'Yedek oluşturulamadı.');
      }
    });
  }

  if (importButton && backupField) {
    importButton.addEventListener('click', () => {
      if (!window.confirm('Bu yedek mevcut ders ilerlemesinin yerine geçecek. Devam edilsin mi?')) {
        if (status) status.textContent = 'Geri yükleme iptal edildi; mevcut ilerleme korundu.';
        return;
      }
      try {
        store.importBackup(backupField.value);
        renderProgress();
        if (status) status.textContent = 'Yedek doğrulandı ve bu cihazdaki öğrenme ilerlemesi geri yüklendi.';
      } catch (error) {
        reportStorageError(status, retryButton, error, 'Yedek geri yüklenemedi; mevcut ilerleme korundu.');
      }
    });
  }

  if (clearButton) {
    clearButton.addEventListener('click', () => {
      if (!window.confirm('Bu cihazda saklanan ders ilerlemesi sıfırlansın mı?')) return;
      try {
        store.clear();
        renderProgress();
      } catch (error) {
        reportStorageError(status, retryButton, error, 'Öğrenme ilerlemesi sıfırlanamadı.');
      }
    });
  }
  try {
    renderProgress();
  } catch (error) {
    setStorageStatus(status, retryButton, error instanceof Error
      ? `${error.message} Geçerli bir yedek dosyasından geri yükleyebilirsiniz.`
      : 'Öğrenme ilerlemesi okunamadı. Geçerli bir yedek dosyasından geri yükleyebilirsiniz.', { error: true });
    for (const button of lessonButtons) button.disabled = true;
    if (clearButton) clearButton.disabled = true;
    if (exportButton) exportButton.disabled = true;
    // Keep import available so a valid backup can repair a corrupt local snapshot.
  }
}

function getKnowledgeStore() {
  if (knowledgeStore) return knowledgeStore;
  try {
    knowledgeStore = createLocalKnowledgeStore(window.localStorage, { seedDefaults: true });
    return knowledgeStore;
  } catch (error) {
    knowledgeStoreError = error;
    return null;
  }
}

function bindKnowledgeScreen() {
  const store = getKnowledgeStore();
  const sourceForm = document.querySelector('#knowledge-source-form');
  const claimForm = document.querySelector('#knowledge-claim-form');
  const reviewForm = document.querySelector('#knowledge-review-form');
  const reviewClaimSelect = document.querySelector('#knowledge-review-claim');
  const machineForm = document.querySelector('#machine-reference-form');
  const status = document.querySelector('#knowledge-status');
  const retryButton = document.querySelector('#knowledge-storage-retry');
  bindStorageRetry(retryButton, render);
  const sourceList = document.querySelector('#knowledge-source-list');
  const claimList = document.querySelector('#knowledge-claim-list');
  const machineList = document.querySelector('#machine-reference-list');
  const searchInput = document.querySelector('#knowledge-search');
  const includeDrafts = document.querySelector('#knowledge-include-drafts');
  const searchResults = document.querySelector('#knowledge-search-results');
  const exportButton = document.querySelector('#knowledge-export-button');
  const importFile = document.querySelector('#knowledge-import-file');
  const importMode = document.querySelector('#knowledge-import-mode');
  const clearButton = document.querySelector('#knowledge-clear-button');

  if (!store || !sourceForm || !claimForm || !machineForm) {
    setStorageStatus(status, retryButton, knowledgeStoreError?.message || 'Bu cihazda yerel depolama kullanılamıyor.', { error: true });
    return;
  }

  function renderKnowledgeLists() {
    try {
      const snapshot = store.load();
      sourceList.replaceChildren();
      claimList.replaceChildren();
      machineList.replaceChildren();
      if (reviewClaimSelect) {
        reviewClaimSelect.replaceChildren();
        const reviewableClaims = snapshot.claims.filter((claim) => claim.reviewStatus !== 'REVIEWED');
        if (reviewableClaims.length === 0) {
          const emptyOption = document.createElement('option');
          emptyOption.value = '';
          emptyOption.textContent = 'İncelenecek taslak bulunmuyor';
          emptyOption.disabled = true;
          emptyOption.selected = true;
          reviewClaimSelect.append(emptyOption);
        } else {
          for (const claim of reviewableClaims) {
            const option = document.createElement('option');
            option.value = claim.claimId;
            option.textContent = claim.claimId + ' · ' + claim.subjectId;
            reviewClaimSelect.append(option);
          }
        }
      }

      if (snapshot.sources.length === 0) {
        sourceList.textContent = 'Henüz kaynak eklenmedi.';
      } else {
        for (const source of snapshot.sources) {
          const item = document.createElement('article');
          item.className = 'knowledge-item';
          const heading = document.createElement('strong');
          heading.textContent = `${source.title} · ${source.sourceId}`;
          const detail = document.createElement('p');
          detail.textContent = `${source.publisher} · ${source.sourceType} · ${source.sourceUrl || 'Kaynak adresi belirtilmemiş'}${source.scopeNote ? ' · ' + source.scopeNote : ''}${source.accessNote ? ' · ' + source.accessNote : ''}`;
          item.append(heading, detail);
          sourceList.append(item);
        }
      }

      if (snapshot.claims.length === 0) {
        claimList.textContent = 'Henüz teknik iddia taslağı eklenmedi.';
      } else {
        for (const claim of snapshot.claims) {
          const item = document.createElement('article');
          item.className = 'knowledge-item';
          const heading = document.createElement('strong');
          heading.textContent = `${claim.claimId} · ${claim.reviewStatus}`;
          const detail = document.createElement('p');
          detail.textContent = claim.statement;
          const sourceDetail = document.createElement('p');
          sourceDetail.className = 'field-help';
          sourceDetail.textContent = snapshot.sources
            .filter((source) => claim.sourceIds.includes(source.sourceId))
            .map((source) => source.title + ' · ' + source.publisher + ' · ' + source.sourceId)
            .join(' | ');
          item.append(heading, detail, sourceDetail);
          if (claim.reviewStatus === 'REVIEWED') {
            const reviewMetadata = document.createElement('p');
            reviewMetadata.className = 'field-help';
            reviewMetadata.textContent = 'Yerel inceleyen: ' + claim.reviewedBy + ' · Tarih: ' + claim.reviewedAt;
            const revokeButton = document.createElement('button');
            revokeButton.type = 'button';
            revokeButton.className = 'secondary-button';
            revokeButton.dataset.revokeClaimId = claim.claimId;
            revokeButton.textContent = 'İncelemeyi geri al';
            item.append(reviewMetadata, revokeButton);
          }
          claimList.append(item);
        }
      }

      if (snapshot.machineReferences.length === 0) {
        machineList.textContent = 'Henüz makine teknik referansı taslağı eklenmedi.';
      } else {
        for (const machine of snapshot.machineReferences) {
          const item = document.createElement('article');
          item.className = 'knowledge-item';
          const heading = document.createElement('strong');
          heading.textContent = `${machine.title} · ${machine.reviewStatus}`;
          const detail = document.createElement('p');
          detail.textContent = `${machine.machineFamily} · ${machine.components.length} bileşen özeti`;
          item.append(heading, detail);
          machineList.append(item);
        }
      }
      renderKnowledgeSearch();
      setStorageStatus(status, retryButton, 'Yerel taslaklar bu cihazda saklanır; incelenmemiş kayıtlar doğrulanmış teknik kanıt değildir.');
    } catch (error) {
      reportStorageError(status, retryButton, error, 'Yerel kayıtlar okunamadı.');
    }
  }

  function renderKnowledgeSearch() {
    searchResults.replaceChildren();
    try {
      const results = store.search(searchInput.value, includeDrafts.checked);
      const machineResults = store.searchMachineReferences(searchInput.value, includeDrafts.checked);
      if (results.length === 0 && machineResults.length === 0) {
        searchResults.textContent = includeDrafts.checked
          ? 'Bu aramayla eşleşen kayıt bulunamadı.'
          : 'İncelenmiş eşleşme yok. Taslakları görmek için kutuyu işaretleyebilirsiniz.';
        return;
      }
      for (const result of results) {
        const item = document.createElement('article');
        item.className = 'knowledge-item';
        const heading = document.createElement('strong');
        heading.textContent = `${result.claim.subjectId} · ${result.claim.reviewStatus}`;
        const statement = document.createElement('p');
        statement.textContent = result.claim.statement;
        const sourceNames = document.createElement('p');
        sourceNames.className = 'field-help';
        sourceNames.textContent = result.sources.map((source) => `${source.title} (${source.sourceId})`).join(', ');
        item.append(heading, statement, sourceNames);
        searchResults.append(item);
      }

      for (const machine of machineResults) {
        const item = document.createElement('article');
        item.className = 'knowledge-item';
        const heading = document.createElement('strong');
        heading.textContent = `${machine.title} · ${machine.reviewStatus}`;
        const detail = document.createElement('p');
        detail.textContent = `${machine.machineFamily}: ${machine.overview}`;
        item.append(heading, detail);
        searchResults.append(item);
      }
      if (searchResults.childElementCount === 0) {
        searchResults.textContent = includeDrafts.checked
          ? 'Bu aramayla eşleşen kayıt bulunamadı.'
          : 'İncelenmiş eşleşme yok. Taslakları görmek için kutuyu işaretleyebilirsiniz.';
      }
    } catch (error) {
      searchResults.textContent = error instanceof Error ? error.message : 'Arama yapılamadı.';
      reportStorageError(status, retryButton, error, 'Arama yapılamadı.');
    }
  }

  if (reviewForm) {
    const reviewDate = reviewForm.querySelector('[name="reviewedAt"]');
    if (reviewDate && !reviewDate.value) reviewDate.value = new Date().toISOString().slice(0, 10);
    reviewForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(reviewForm);
      if (form.get('reviewConfirmed') !== 'on') {
        status.textContent = 'İncelemeyi kaydetmek için kaynak ve iddia karşılaştırmasını onaylayın.';
        return;
      }
      try {
        store.reviewClaim(
          form.get('claimId'),
          form.get('reviewedBy'),
          form.get('reviewedAt')
        );
        reviewForm.reset();
        if (reviewDate) reviewDate.value = new Date().toISOString().slice(0, 10);
        status.textContent = 'Yerel inceleme kaydedildi. Bu kayıt bağımsız uzman sertifikası anlamına gelmez.';
        renderKnowledgeLists();
      } catch (error) {
        reportStorageError(status, retryButton, error, 'İnceleme kaydedilemedi.');
      }
    });
  }

  claimList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-revoke-claim-id]');
    if (!button) return;
    try {
      store.revokeClaimReview(button.dataset.revokeClaimId);
      status.textContent = 'Yerel inceleme geri alındı; iddia yeniden UNVERIFIED oldu.';
      renderKnowledgeLists();
    } catch (error) {
      reportStorageError(status, retryButton, error, 'İnceleme geri alınamadı.');
    }
  });

  sourceForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(sourceForm);
    try {
      store.addSource({
        sourceId: form.get('sourceId'),
        title: form.get('title'),
        publisher: form.get('publisher'),
        sourceType: form.get('sourceType'),
        sourceUrl: form.get('sourceUrl') || undefined
      });
      sourceForm.reset();
      status.textContent = 'Kaynak bu cihazda taslak olarak kaydedildi.';
      renderKnowledgeLists();
    } catch (error) {
      reportStorageError(status, retryButton, error, 'Kaynak kaydedilemedi.');
    }
  });

  claimForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(claimForm);
    try {
      const sourceIds = String(form.get('sourceIds')).split(',').map((value) => value.trim()).filter(Boolean);
      store.addClaim({
        claimId: form.get('claimId'),
        subjectType: form.get('subjectType'),
        subjectId: form.get('subjectId'),
        claimType: form.get('claimType'),
        statement: form.get('statement'),
        sourceIds
      });
      claimForm.reset();
      status.textContent = 'Teknik iddia UNVERIFIED taslak durumunda kaydedildi.';
      renderKnowledgeLists();
    } catch (error) {
      reportStorageError(status, retryButton, error, 'Teknik iddia kaydedilemedi.');
    }
  });


  machineForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(machineForm);
    try {
      const sourceIds = String(form.get('sourceIds')).split(',').map((value) => value.trim()).filter(Boolean);
      store.addMachineReference({
        machineRefId: form.get('machineRefId'),
        machineFamily: form.get('machineFamily'),
        title: form.get('title'),
        overview: form.get('overview'),
        sourceIds,
        components: [{
          componentId: form.get('componentId'),
          title: form.get('componentTitle'),
          educationalRole: form.get('educationalRole'),
          sourceIds
        }]
      });
      machineForm.reset();
      status.textContent = 'Makine teknik referansı UNVERIFIED taslak olarak kaydedildi.';
      renderKnowledgeLists();
    } catch (error) {
      reportStorageError(status, retryButton, error, 'Makine referansı kaydedilemedi.');
    }
  });

  clearButton.addEventListener('click', () => {
    if (!window.confirm('Bu cihazdaki tüm teknik kaynak, iddia ve makine referansı taslakları silinecek. Devam edilsin mi?')) {
      return;
    }
    try {
      store.clear();
      status.textContent = 'Bu cihazdaki tüm teknik bilgi taslakları silindi.';
      renderKnowledgeLists();
    } catch (error) {
      reportStorageError(status, retryButton, error, 'Yerel taslaklar silinemedi.');
    }
  });

  exportButton.addEventListener('click', () => {
    try {
      const payload = store.exportData();
      if (window.AndroidFileBridge && typeof window.AndroidFileBridge.saveTextFile === 'function') {
        window.AndroidFileBridge.saveTextFile('burteks-ai-technical-drafts.json', payload);
        status.textContent = 'Android dosya seçicisi açıldı; yedek konumunu seçin.';
        return;
      }
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'burteks-ai-technical-drafts.json';
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      status.textContent = 'Yerel teknik bilgi yedeği oluşturuldu.';
    } catch (error) {
      reportStorageError(status, retryButton, error, 'Yedek oluşturulamadı.');
    }
  });

  importFile.addEventListener('change', async () => {
    const file = importFile.files?.[0];
    if (!file) return;
    if (file.size > 2_000_000) {
      status.textContent = 'Yedek dosyası 2 MB sınırını aşamaz.';
      importFile.value = '';
      return;
    }
    if (importMode.value === 'replace' &&
        !window.confirm('Mevcut yerel taslaklar bu yedekle değiştirilecek. Devam edilsin mi?')) {
      importFile.value = '';
      return;
    }
    try {
      store.importData(await file.text(), importMode.value);
      status.textContent = 'Yedek içe aktarıldı. İçe alınan iddialar UNVERIFIED durumundadır.';
      renderKnowledgeLists();
    } catch (error) {
      reportStorageError(status, retryButton, error, 'Yedek içe aktarılamadı.');
    } finally {
      importFile.value = '';
    }
  });

  searchInput.addEventListener('input', renderKnowledgeSearch);
  includeDrafts.addEventListener('change', renderKnowledgeSearch);
  renderKnowledgeLists();
}

function bindAcademyGlossaryLinks() {
  for (const button of document.querySelectorAll('.academy-glossary-link')) {
    button.addEventListener('click', () => {
      const termId = button.dataset.glossaryTermId;
      if (!TEXTILE_GLOSSARY.entries.some((entry) => entry.termId === termId)) return;
      pendingGlossaryTermId = termId;
      if (normalizeRoute(location.hash) === 'knowledge') {
        render();
      } else {
        location.hash = '#knowledge';
      }
    });
  }
}

function bindGlossarySearch() {
  const searchInput = document.querySelector('#glossary-search');
  const results = document.querySelector('#glossary-results');
  const count = document.querySelector('#glossary-count');
  const categoryInput = document.querySelector('#glossary-category');
  if (!searchInput || !categoryInput || !results || !count) return;

  if (pendingGlossaryTermId) {
    const selectedTerm = TEXTILE_GLOSSARY.entries.find((entry) => entry.termId === pendingGlossaryTermId);
    if (selectedTerm) {
      searchInput.value = selectedTerm.term;
      categoryInput.value = selectedTerm.category;
    }
    pendingGlossaryTermId = null;
  }

  function renderResults() {
    results.replaceChildren();
    try {
      const entries = sortGlossaryEntries(searchGlossary(TEXTILE_GLOSSARY, searchInput.value, true)
        .filter((entry) => !categoryInput.value || entry.category === categoryInput.value));
      const draftCount = entries.filter((entry) => entry.reviewStatus === 'DRAFT').length;
      const reviewedCount = entries.length - draftCount;
      count.textContent = entries.length + ' terim bulundu · ' + draftCount +
        ' taslak · ' + reviewedCount + ' incelenmiş · Alfabetik sıralı';
      if (entries.length === 0) {
        results.textContent = 'Bu aramayla eşleşen terim bulunamadı.';
        return;
      }
      for (const entry of entries) {
        const item = document.createElement('article');
        item.className = 'knowledge-item';
        const heading = document.createElement('strong');
        heading.textContent = entry.term;
        const status = document.createElement('span');
        status.className = 'status-pill muted';
        status.textContent = entry.reviewStatus === 'REVIEWED' ? 'İNCELENDİ' : 'TASLAK';
        const category = document.createElement('span');
        category.className = 'field-help';
        category.textContent = ({ MATERIALS: 'Malzemeler ve elyaf', YARN: 'İplik', FABRIC: 'Kumaş yapıları', PROCESS: 'Tekstil süreçleri', CALCULATION: 'Hesaplama ve birimler', TESTING: 'Test ve kalite kavramları' })[entry.category] ?? entry.category;
        const definition = document.createElement('p');
        definition.textContent = entry.definition;
        const aliases = document.createElement('p');
        aliases.className = 'field-help';
        aliases.textContent = entry.aliases.length ? 'Diğer adlar: ' + entry.aliases.join(', ') : 'Terim kimliği: ' + entry.termId;
        const provenance = document.createElement('p');
        provenance.className = 'field-help';
        provenance.textContent = entry.reviewStatus === 'REVIEWED'
          ? 'İnceleyen: ' + entry.reviewedBy + ' · Tarih: ' + entry.reviewedAt + ' · Kaynaklar: ' + entry.sourceIds.join(', ')
          : entry.sourceIds.length
            ? 'Kaynak adayları (henüz incelenmedi): ' + entry.sourceIds.map((sourceId) => {
              const source = TEXTILE_GLOSSARY_SOURCES.find((candidate) => candidate.sourceId === sourceId);
              return source ? source.title + ' — ' + source.publisher + (source.scopeNote ? ' · Kapsam: ' + source.scopeNote : '') + (source.accessNote ? ' · Erişim: ' + source.accessNote : '') : sourceId;
            }).join('; ') + '. Bu terim doğrulanmış teknik kanıt değildir.'
            : 'Kaynak incelemesi bekleniyor; bu terim doğrulanmış teknik kanıt değildir.';
        const related = document.createElement('div');
        related.className = 'glossary-related';
        const relatedEntries = entry.relatedTermIds
          .map((relatedId) => TEXTILE_GLOSSARY.entries.find((candidate) => candidate.termId === relatedId))
          .filter(Boolean);
        if (relatedEntries.length) {
          const relatedLabel = document.createElement('span');
          relatedLabel.className = 'field-help';
          relatedLabel.textContent = 'İlgili terimler: ';
          related.append(relatedLabel);
          for (const relatedEntry of relatedEntries) {
            const relatedButton = document.createElement('button');
            relatedButton.type = 'button';
            relatedButton.className = 'glossary-related-button';
            relatedButton.textContent = relatedEntry.term;
            relatedButton.addEventListener('click', () => {
              searchInput.value = relatedEntry.term;
              categoryInput.value = relatedEntry.category;
              renderResults();
              searchInput.focus();
            });
            related.append(relatedButton);
          }
        }
        item.append(heading, status, category, definition, aliases, provenance);
        if (relatedEntries.length) item.append(related);
        results.append(item);
      }
    } catch (error) {
      count.textContent = 'Arama tamamlanamadı.';
      results.textContent = error instanceof Error ? error.message : 'Sözlük aranamadı.';
    }
  }

  searchInput.addEventListener('input', renderResults);
  categoryInput.addEventListener('change', renderResults);
  renderResults();
}

function bindTeacherScreen() {
  const deviceStatus = document.querySelector("#ai-device-status");
  if (deviceStatus) {
    try {
      const bridge = window.AndroidAiDiagnostics;
      if (!bridge || typeof bridge.getDeviceDiagnostics !== "function") {
        deviceStatus.textContent = "Native Android tanılama köprüsü bulunamadı; cihaz uyumluluğu kontrol edilemiyor.";
      } else {
        const data = JSON.parse(bridge.getDeviceDiagnostics());
        const ramGiB = (data.totalRamBytes / (1024 ** 3)).toFixed(1);
        const freeGiB = (data.freeAppStorageBytes / (1024 ** 3)).toFixed(1);
        const assessment = assessOfflineAiDevice(data);
        deviceStatus.textContent = `Android ${data.sdk} · ${data.abi} · RAM ${ramGiB} GB · boş uygulama depolaması ${freeGiB} GB · düşük RAM bildirimi: ${data.lowMemory ? "evet" : "hayır"}. ${assessment.aiStatus === "CANDIDATE" ? "Offline AI ön koşulları aday olarak karşılandı." : "Offline AI uyumluluğu doğrulanmadı."} ${assessment.reasons.join(" ")} ${assessment.note} BURTEKS-AI eğitim ve hesaplama modülleri ABI nedeniyle kısıtlanmaz.`;
      }
    } catch {
      deviceStatus.textContent = "Cihaz tanılama bilgileri okunamadı.";
    }
  }
  const modelSourceButton = document.querySelector('#offline-model-source');
  const modelImportButton = document.querySelector('#offline-model-import');
  const modelCancelButton = document.querySelector('#offline-model-cancel');
  const modelStatus = document.querySelector('#offline-model-status');
  modelSourceButton?.addEventListener('click', () => {
    const bridge = window.AndroidOfflineModel;
    if (!bridge || typeof bridge.openModelSource !== 'function') {
      if (modelStatus) modelStatus.textContent = 'Resmî model kaynağını açmak için Android uygulamasını kullanın.';
      return;
    }
    bridge.openModelSource();
  });
  if (modelImportButton && modelStatus) {
    modelImportButton.addEventListener('click', () => {
      const bridge = window.AndroidOfflineModel;
      if (!bridge || typeof bridge.importModel !== 'function') {
        modelStatus.textContent = 'Bu işlem yalnızca Android uygulamasında kullanılabilir.';
        return;
      }
      modelStatus.textContent = 'LiteRT Community Qwen3 INT4 model dosyasını seçin. Uygulama dosya boyutunu ve SHA-256 özetini kendi sürümüne sabitlenmiş değerlerle karşılaştıracak…';
      if (modelCancelButton) modelCancelButton.disabled = false;
      bridge.importModel();
    });
    modelCancelButton?.addEventListener('click', () => {
      const bridge = window.AndroidOfflineModel;
      if (typeof bridge?.cancelModelImport !== 'function') return;
      modelCancelButton.disabled = true;
      modelStatus.textContent = 'Model içe aktarma iptal ediliyor…';
      bridge.cancelModelImport();
    });
    window.addEventListener('burteks-ai-model-import', (event) => {
      modelStatus.textContent = event.detail?.message || 'Model içe aktarma işlemi tamamlandı.';
      if (modelCancelButton) modelCancelButton.disabled = true;
      if (event.detail?.status === 'success') window.AndroidOfflineModel?.getModelStatus?.();
    });
    const refreshButton = document.querySelector('#offline-model-refresh');
    const removeButton = document.querySelector('#offline-model-remove');
    const refreshStatus = () => {
      if (typeof window.AndroidOfflineModel?.getModelStatus !== 'function') {
        modelStatus.textContent = 'Kurulu model durumu yalnızca Android uygulamasında denetlenebilir.';
        return;
      }
      modelStatus.textContent = 'Kurulu model bütünlüğü denetleniyor…';
      window.AndroidOfflineModel.getModelStatus();
    };
    refreshButton?.addEventListener('click', refreshStatus);
    removeButton?.addEventListener('click', () => {
      if (typeof window.AndroidOfflineModel?.removeModel !== 'function') {
        modelStatus.textContent = 'Model kaldırma yalnızca Android uygulamasında kullanılabilir.';
        return;
      }
      window.AndroidOfflineModel.removeModel();
    });
    const aiLoadButton = document.querySelector('#offline-ai-load');
    const aiUnloadButton = document.querySelector('#offline-ai-unload');
    const aiPrompt = document.querySelector('#offline-ai-prompt');
    const aiGenerateButton = document.querySelector('#offline-ai-generate');
    const aiRuntimeStatus = document.querySelector('#offline-ai-runtime-status');
    const aiOutput = document.querySelector('#offline-ai-output');
    let modelTrustVerified = false;
    let runtimeLoaded = false;
    let runtimeLoading = false;
    let runtimeGenerating = false;
    let runtimeUnloading = false;
    let pendingTeacherContext = null;
    let pendingTeacherRequestId = null;
    let pendingTeacherTimeout = null;
    let pendingRuntimeOperationTimeout = null;
    const clearRuntimeOperationTimeout = () => {
      if (pendingRuntimeOperationTimeout !== null) window.clearTimeout(pendingRuntimeOperationTimeout);
      pendingRuntimeOperationTimeout = null;
    };
    const startRuntimeOperationTimeout = (operation) => {
      clearRuntimeOperationTimeout();
      pendingRuntimeOperationTimeout = window.setTimeout(() => {
        pendingRuntimeOperationTimeout = null;
        if (operation === 'load') runtimeLoading = false;
        if (operation === 'unload') runtimeUnloading = false;
        updateRuntimeControls();
        aiRuntimeStatus.textContent = operation === 'load'
          ? 'Model yükleme işlemi 180 saniye içinde tamamlanmadı. Cihaz durumunu kontrol edip yeniden deneyebilirsiniz.'
          : 'Model kapatma işlemi 180 saniye içinde tamamlanmadı. Durumu yenileyip tekrar kontrol edin.';
      }, 180000);
    };
    const updateRuntimeControls = () => {
      if (aiLoadButton) aiLoadButton.disabled = !modelTrustVerified || runtimeLoaded || runtimeLoading;
      if (aiUnloadButton) aiUnloadButton.disabled = !runtimeLoaded || runtimeGenerating || runtimeUnloading;
      if (aiPrompt) aiPrompt.disabled = !runtimeLoaded || !modelTrustVerified || runtimeGenerating || runtimeUnloading;
      if (aiGenerateButton) aiGenerateButton.disabled = !runtimeLoaded || !modelTrustVerified || runtimeGenerating || runtimeUnloading;
    };
    window.addEventListener('burteks-ai-model-status', (event) => {
      const info = event.detail || {};
      modelTrustVerified = info.modelTrustVerified === true;
      if (!info.installed) {
        modelStatus.textContent = 'Kurulu model bulunamadı.';
      } else if (info.integrity === 'VERIFIED_LOCAL' && modelTrustVerified) {
        modelStatus.textContent = `LiteRT Community Qwen3 dosyası (${(info.bytes / (1024 ** 3)).toFixed(2)} GB), uygulamaya sabitlenmiş SHA-256 özetiyle doğrulandı.`;
      } else if (info.integrity === 'VERIFIED_LOCAL') {
        modelStatus.textContent = `Dosyanın yerel SHA-256 kaydı eşleşiyor ancak uygulamanın güvenilir model sürümüne ait değil; yükleme kapalı.`;
      } else {
        modelStatus.textContent = 'Model dosyası bulundu ancak yerel bütünlük kaydı doğrulanamadı. Model kullanılmamalıdır.';
      }
      updateRuntimeControls();
    });

    aiLoadButton?.addEventListener('click', () => {
      const bridge = window.AndroidOfflineModel;
      if (!modelTrustVerified || typeof bridge?.loadModel !== 'function') {
        aiRuntimeStatus.textContent = 'Önce uygulamaya sabitlenmiş SHA-256 özetiyle doğrulanmış LiteRT Community Qwen3 modeli kurulmalıdır.';
        return;
      }
      runtimeLoading = true;
      startRuntimeOperationTimeout('load');
      updateRuntimeControls();
      aiRuntimeStatus.textContent = 'Model arka planda belleğe yükleniyor; bu işlem zaman alabilir…';
      bridge.loadModel();
    });
    aiUnloadButton?.addEventListener('click', () => {
      if (typeof window.AndroidOfflineModel?.unloadModel !== 'function') return;
      runtimeUnloading = true;
      startRuntimeOperationTimeout('unload');
      updateRuntimeControls();
      aiRuntimeStatus.textContent = 'Model bellekten kapatılıyor…';
      window.AndroidOfflineModel.unloadModel();
    });
    aiGenerateButton?.addEventListener('click', () => {
      const prompt = aiPrompt?.value.trim() || '';
      if (!prompt || prompt.length > 120) {
        aiRuntimeStatus.textContent = 'Soru boş olmamalı ve 120 karakteri aşmamalıdır.';
        return;
      }
      if (typeof window.AndroidOfflineModel?.generate !== 'function') {
        aiRuntimeStatus.textContent = 'Çevrimdışı model köprüsü Android uygulamasında kullanılabilir.';
        return;
      }
      const store = getKnowledgeStore();
      if (!store) {
        aiRuntimeStatus.textContent = 'Kaynaklı öğretmen için yerel teknik bilgi deposu kullanılamıyor.';
        return;
      }
      try {
        const context = buildTechnicalTeacherContext(store.load(), { query: prompt });
        const request = buildGroundedTeacherRequest(context);
        if (request.mode !== 'GROUNDED_GENERATION') {
          pendingTeacherContext = null;
          aiRuntimeStatus.textContent = request.userMessage;
          aiOutput.textContent = request.userMessage;
          return;
        }
        const groundedPayload = JSON.stringify({
          ...request,
          outputFormat: {
            type: 'JSON',
            schema: { answer: 'string', citationIds: 'string[]' },
            instruction: 'Yalnızca JSON nesnesi döndür; Markdown veya kod bloğu kullanma.'
          }
        });
        if (groundedPayload.length > 7600) {
          pendingTeacherContext = null;
          aiRuntimeStatus.textContent = 'Kaynak bağlamı güvenli istek sınırını aşıyor. Daha dar bir soru sorun.';
          return;
        }
        pendingTeacherContext = context;
        pendingTeacherRequestId = createOfflineAiRequestId();
        const requestId = pendingTeacherRequestId;
        pendingTeacherTimeout = window.setTimeout(() => {
          if (pendingTeacherRequestId !== requestId) return;
          pendingTeacherContext = null;
          pendingTeacherRequestId = null;
          pendingTeacherTimeout = null;
          runtimeGenerating = false;
          updateRuntimeControls();
          aiOutput.textContent = 'Çevrimdışı model yanıtı 120 saniye içinde gelmedi. Modeli yeniden deneyebilir veya cihaz durumunu kontrol edebilirsiniz.';
          aiRuntimeStatus.textContent = 'Yanıt zaman aşımına uğradı; geç gelen sonuçlar kabul edilmeyecek.';
        }, 120000);
        runtimeGenerating = true;
        updateRuntimeControls();
        aiOutput.textContent = 'İncelenmiş kaynaklar bağlama ekleniyor; yanıt hazırlanıyor…';
        aiRuntimeStatus.textContent = 'Yanıt yalnızca geçerli, incelenmiş teknik kanıt üzerinden üretiliyor…';
        window.AndroidOfflineModel.generate(groundedPayload, pendingTeacherRequestId);
      } catch (error) {
        if (pendingTeacherTimeout !== null) window.clearTimeout(pendingTeacherTimeout);
        pendingTeacherTimeout = null;
        pendingTeacherContext = null;
        pendingTeacherRequestId = null;
        runtimeGenerating = false;
        updateRuntimeControls();
        aiRuntimeStatus.textContent = error instanceof Error ? error.message : 'Kaynaklı öğretmen bağlamı hazırlanamadı.';
      }
    });
    window.addEventListener('burteks-ai-runtime', (event) => {
      const detail = event.detail || {};
      if (detail.status === 'loaded') {
        clearRuntimeOperationTimeout();
        runtimeLoaded = true;
        runtimeLoading = false;
        runtimeUnloading = false;
      }
      if (detail.status === 'unloaded') {
        clearRuntimeOperationTimeout();
        runtimeLoaded = false;
        runtimeLoading = false;
        runtimeUnloading = false;
      }
      if (detail.status === 'generated') {
        if (!detail.requestId || detail.requestId !== pendingTeacherRequestId) return;
        runtimeLoaded = true;
        runtimeGenerating = false;
        try {
          if (!pendingTeacherContext) throw new Error('Doğrulanmış öğretmen bağlamı bulunamadı; yanıt kabul edilmedi.');
          const parsed = JSON.parse(detail.output || '');
          const validated = validateGroundedTeacherAnswer(pendingTeacherContext, parsed);
          const citationDetails = validated.citations.map((citationId) => {
            const claim = pendingTeacherContext.evidence.find((item) => item.claimId === citationId);
            if (claim) return 'İddia ' + citationId + ': ' + claim.statement;
            const source = pendingTeacherContext.evidence
              .flatMap((item) => item.sources)
              .find((item) => item.sourceId === citationId);
            return source
              ? 'Kaynak ' + citationId + ': ' + source.title + ' · ' + source.publisher + ' · ' + (source.version || 'Sürüm belirtilmemiş') + ' · ' + source.sourceUrl
              : citationId;
          });
          aiOutput.textContent = validated.answer + '\\n\\nKaynak ve iddia izleri:\\n' + citationDetails.join('\\n');
        } catch (error) {
          aiOutput.textContent = error instanceof Error
            ? 'Yanıt güvenli kaynak/atıf denetiminden geçmedi: ' + error.message
            : 'Model yanıtı geçerli kaynaklı JSON biçiminde değil; kabul edilmedi.';
        } finally {
          if (pendingTeacherTimeout !== null) window.clearTimeout(pendingTeacherTimeout);
          pendingTeacherTimeout = null;
          pendingTeacherContext = null;
          pendingTeacherRequestId = null;
        }
      } else if (detail.status === 'error') {
        if (pendingTeacherRequestId && detail.requestId !== pendingTeacherRequestId) return;
        if (!pendingTeacherRequestId && detail.requestId) return;
        clearRuntimeOperationTimeout();
        if (pendingTeacherTimeout !== null) window.clearTimeout(pendingTeacherTimeout);
        pendingTeacherTimeout = null;
        runtimeLoading = false;
        runtimeGenerating = false;
        runtimeUnloading = false;
        pendingTeacherContext = null;
        pendingTeacherRequestId = null;
        aiOutput.textContent = detail.message || 'Çevrimdışı işlem başarısız.';
      }
      if (aiRuntimeStatus) aiRuntimeStatus.textContent = detail.message || 'Çevrimdışı model durumu güncellendi.';
      updateRuntimeControls();
    });
    window.AndroidOfflineModel?.getRuntimeStatus?.();
    refreshStatus();
  }

  const form = document.querySelector('#teacher-query-form');
  const output = document.querySelector('#teacher-evidence-result');
  if (!form || !output) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const store = getKnowledgeStore();
    if (!store) {
      output.textContent = 'Bu cihazda yerel teknik bilgi deposu kullanılamıyor.';
      return;
    }
    try {
      const query = new FormData(form).get('query');
      const context = buildTechnicalTeacherContext(store.load(), { query });
      output.replaceChildren();
      if (context.status === 'INSUFFICIENT_VERIFIED_EVIDENCE') {
        output.textContent = 'İncelenmiş ve geçerliliği uygun kaynaklı kanıt bulunamadı. Bu nedenle yanıt üretilmedi.';
        return;
      }
      const heading = document.createElement('strong');
      heading.textContent = 'İncelenmiş kanıtlar';
      output.append(heading);
      for (const item of context.evidence) {
        const entry = document.createElement('article');
        entry.className = 'knowledge-item';
        const metadata = document.createElement('p');
        metadata.className = 'field-help';
        metadata.textContent = `${item.claimId} · ${item.subjectType}/${item.subjectId} · ${item.claimType} · Güven: ${item.confidence ?? 'Belirtilmemiş'}`;
        const statement = document.createElement('p');
        statement.textContent = item.statement;
        const sources = document.createElement('p');
        sources.className = 'field-help';
        sources.textContent = item.sources.map((source) => `${source.title} · ${source.publisher} (${source.sourceId})`).join(', ');
        entry.append(metadata, statement, sources);
        output.append(entry);
      }
    } catch (error) {
      output.textContent = error instanceof Error ? error.message : 'Kanıt araması yapılamadı.';
    }
  });
}

function bindCompetencyPath() {
  const form = document.querySelector('#competency-path-form');
  const output = document.querySelector('#competency-path-result');
  if (!form || !output) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const currentLevels = {};
    for (const competency of COMPETENCY_FRAMEWORK.competencies) {
      const field = form.querySelector(`[name="${competency.competencyId}"]`);
      currentLevels[competency.competencyId] = Number(field.value);
    }
    const targetLevel = Number(form.querySelector('[name="targetLevel"]').value);

    try {
      const recommendations = recommendCompetencyLearningPath(
        COMPETENCY_FRAMEWORK,
        currentLevels,
        targetLevel
      );
      output.replaceChildren();
      if (recommendations.length === 0) {
        output.textContent = 'Seçilen hedef seviyeye göre ek öğrenme önerisi bulunmuyor.';
        return;
      }
      const list = document.createElement('ul');
      for (const item of recommendations) {
        const line = document.createElement('li');
        const courseTitles = item.suggestedCourseIds
          .map((courseId) => ACADEMY_COURSES.find((course) => course.courseId === courseId)?.title ?? courseId);
        line.textContent = `${item.title}: seviye ${item.currentLevel} → ${item.targetLevel}. ${item.targetDescriptor} Önerilen eğitim: ${courseTitles.length ? courseTitles.join(', ') : 'Henüz eşleştirilmiş kurs yok.'}`;
        list.append(line);
      }
      output.append(list);
    } catch (error) {
      output.textContent = error instanceof Error ? error.message : 'Öğrenme önerisi oluşturulamadı.';
    }
  });
}


async function bindChatScreen() {
  const status = document.querySelector('#chat-status');
  const authPanel = document.querySelector('#chat-auth');
  const workspace = document.querySelector('#chat-workspace');
  const requests = document.querySelector('#chat-requests');
  const conversations = document.querySelector('#chat-conversations');
  const messages = document.querySelector('#chat-messages');
  const messageForm = document.querySelector('#chat-message-form');
  const blockButton = document.querySelector('#chat-block-user');
  if (!status || !authPanel || !workspace) return;

  let client = null;
  let session = null;
  let activeConversation = null;
  let activePeer = null;
  let activeChannel = null;
  let renderedMessageIds = new Set();
  cleanupChatScreen = () => {
    if (activeChannel) {
      const channel = activeChannel;
      activeChannel = null;
      void ChatService.removeConversationChannel(channel).catch(() => {});
    }
  };

  const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle('chat-error', isError);
  };
  const button = (label, action, className = 'secondary-button') => {
    const element = document.createElement('button');
    element.type = 'button';
    element.className = className;
    element.textContent = label;
    element.addEventListener('click', action);
    return element;
  };
  const renderMessage = (message) => {
    if (!message || renderedMessageIds.has(message.id)) return;
    renderedMessageIds.add(message.id);
    const article = document.createElement('article');
    article.className = message.sender_id === session.user.id ? 'chat-message own' : 'chat-message';
    const body = document.createElement('p');
    body.textContent = message.body;
    const meta = document.createElement('small');
    meta.textContent = new Date(message.created_at).toLocaleString('tr-TR', { dateStyle: 'short', timeStyle: 'short' });
    article.append(body, meta);
    if (message.sender_id !== session.user.id) {
      article.append(button('Bildir', async () => {
        if (!window.confirm('Bu mesajı güvenlik ekibine bildirmek istiyor musun?')) return;
        try {
          await ChatService.reportMessage(message.id);
          setStatus('Mesaj bildirimin alındı. Teşekkürler.');
        } catch (error) { setStatus(error.message || 'Bildirim gönderilemedi.', true); }
      }));
    }
    messages.append(article);
    messages.scrollTop = messages.scrollHeight;
  };
  const renderEmpty = (target, message) => {
    target.replaceChildren();
    const note = document.createElement('p');
    note.className = 'field-help';
    note.textContent = message;
    target.append(note);
  };
  const openConversation = async (item) => {
    activeConversation = item.id;
    activePeer = item.peer;
    document.querySelector('#chat-peer-name').textContent = item.peer.display_name;
    document.querySelector('#chat-peer-handle').textContent = '@' + item.peer.username + ' · Birebir sohbet';
    blockButton.hidden = false;
    messageForm.hidden = false;
    renderedMessageIds = new Set();
    renderEmpty(messages, 'Mesajlar yükleniyor…');
    if (activeChannel) await ChatService.removeConversationChannel(activeChannel);
    const history = await ChatService.getMessages(item.id);
    messages.replaceChildren();
    history.forEach(renderMessage);
    if (!history.length) renderEmpty(messages, 'Henüz mesaj yok. Saygılı ve konuya uygun bir selamla başlayabilirsin.');
    activeChannel = await ChatService.subscribeToConversation(item.id, (message) => renderMessage(message), (channelStatus) => {
      if (channelStatus === 'CHANNEL_ERROR' || channelStatus === 'TIMED_OUT' || channelStatus === 'CLOSED') {
        setStatus('Anlık bağlantı kesildi. İnternet bağlantını kontrol edip sohbeti yeniden aç.', true);
      }
    });
  };
  const refreshLists = async () => {
    const [incoming, threads] = await Promise.all([
      ChatService.getIncomingRequests(session.user.id),
      ChatService.getConversations(session.user.id)
    ]);
    requests.replaceChildren();
    if (!incoming.length) renderEmpty(requests, 'Bekleyen istek yok.');
    for (const item of incoming) {
      const row = document.createElement('div');
      row.className = 'chat-list-row';
      const label = document.createElement('span');
      label.textContent = item.sender.display_name + ' · @' + item.sender.username;
      row.append(label, button('Kabul et', async () => {
        try { await ChatService.acceptContactRequest(item.id); setStatus('İstek kabul edildi.'); await refreshLists(); }
        catch (error) { setStatus(error.message || 'İstek kabul edilemedi.', true); }
      }, 'primary-button'), button('Reddet', async () => {
        try { await ChatService.declineContactRequest(item.id); await refreshLists(); }
        catch (error) { setStatus(error.message || 'İstek reddedilemedi.', true); }
      }));
      requests.append(row);
    }
    conversations.replaceChildren();
    if (!threads.length) renderEmpty(conversations, 'Henüz sohbet yok. Bir kullanıcı adıyla istek gönderebilirsin.');
    for (const item of threads) {
      const row = button(item.peer.display_name + ' · @' + item.peer.username, async () => {
        try { await openConversation(item); setStatus('Sohbet bağlantısı kuruldu.'); }
        catch (error) { setStatus(error.message || 'Sohbet açılamadı.', true); }
      }, 'chat-contact-button');
      conversations.append(row);
    }
  };

  document.querySelector('#chat-signin-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus('Giriş yapılıyor…');
    try {
      const result = await ChatService.signIn(String(form.get('email')).trim(), String(form.get('password')));
      if (result.error) throw result.error;
      await initializeSession();
    } catch (error) { setStatus(error.message || 'Giriş başarısız.', true); }
  });
  document.querySelector('#chat-signup-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get('username')).trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(username)) { setStatus('Kullanıcı adı 3-24 karakter olmalı; harf, rakam ve alt çizgi kullan.', true); return; }
    setStatus('Hesap oluşturuluyor…');
    try {
      const result = await ChatService.signUp({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
        username,
        displayName: String(form.get('displayName'))
      });
      if (result.error) throw result.error;
      if (!result.data.session) {
        setStatus('Hesap oluşturuldu. E-posta doğrulamasını tamamladıktan sonra giriş yap.');
      } else {
        await initializeSession();
      }
    } catch (error) { setStatus(error.message || 'Hesap oluşturulamadı.', true); }
  });
  document.querySelector('#chat-signout')?.addEventListener('click', async () => {
    try {
      if (activeChannel) await ChatService.removeConversationChannel(activeChannel);
      await ChatService.signOut();
      session = null; activeChannel = null; activeConversation = null; activePeer = null;
      workspace.hidden = true; authPanel.hidden = false;
      setStatus('Oturum kapatıldı.');
    } catch (error) { setStatus(error.message || 'Çıkış yapılamadı.', true); }
  });
  document.querySelector('#chat-contact-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get('username')).trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(username)) { setStatus('Kullanıcı adı biçimi geçersiz.', true); return; }
    try {
      await ChatService.sendContactRequest(username);
      event.currentTarget.reset();
      setStatus('İletişim isteği gönderildi. Karşı taraf kabul ederse sohbet açılır.');
    } catch (error) { setStatus(error.message || 'İstek gönderilemedi.', true); }
  });
  messageForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeConversation || !session) return;
    const input = document.querySelector('#chat-message-input');
    const body = input.value.trim();
    if (!body || body.length > 1000) return;
    const submit = messageForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      await ChatService.sendMessage(activeConversation, session.user.id, body);
      input.value = '';
      const history = await ChatService.getMessages(activeConversation);
      messages.replaceChildren(); renderedMessageIds = new Set();
      history.forEach(renderMessage);
      setStatus('Mesaj gönderildi.');
    } catch (error) { setStatus(error.message || 'Mesaj gönderilemedi.', true); }
    finally { submit.disabled = false; }
  });
  blockButton?.addEventListener('click', async () => {
    if (!activePeer || !window.confirm('@' + activePeer.username + ' engellensin mi? Bu kişiyle sohbet erişimi kapatılır.')) return;
    try {
      await ChatService.blockUser(activePeer.id);
      if (activeChannel) await ChatService.removeConversationChannel(activeChannel);
      activeChannel = null; activeConversation = null; activePeer = null;
      blockButton.hidden = true; messageForm.hidden = true;
      document.querySelector('#chat-peer-name').textContent = 'Bir sohbet seç';
      document.querySelector('#chat-peer-handle').textContent = 'Engellenen kişiyle iletişim kapatıldı.';
      renderEmpty(messages, 'Sohbet erişimi kapatıldı.');
      setStatus('Kullanıcı engellendi.');
      await refreshLists();
    } catch (error) { setStatus(error.message || 'Kullanıcı engellenemedi.', true); }
  });

  async function initializeSession() {
    const result = await ChatService.getSession();
    client = result.client;
    session = result.session;
    if (!session) {
      authPanel.hidden = false; workspace.hidden = true;
      setStatus('Sohbet için doğrulanmış hesabınla giriş yap.');
      return;
    }
    authPanel.hidden = true; workspace.hidden = false;
    document.querySelector('#chat-account-label').textContent = 'Oturum: ' + session.user.email;
    setStatus('Sohbet hesabın hazır. Kişi isteklerini kontrol ediyorum…');
    await refreshLists();
    setStatus('Çevrim içi sohbet hazır.');
  }

  try {
    // Dynamic SDK loading keeps the rest of the textile learning app usable offline.
    await initializeSession();
  } catch (error) {
    authPanel.hidden = true; workspace.hidden = true;
    setStatus(error.message || 'Sohbet hizmetine bağlanılamadı.', true);
  }
}

function bindCalculator() {
  const select = document.querySelector('#formula-select');
  const form = document.querySelector('#formula-form');
  const description = document.querySelector('#formula-description');
  const result = document.querySelector('#formula-result');

  select.addEventListener('change', () => {
    const schema = getFormulaSchema(select.value);
    description.textContent = schema.description;
    form.innerHTML = `${schema.fields.map((field) => `
      <label class="field-label">${field.label}
        <input class="control" type="number" name="${field.name}" min="${field.min}" ${field.max ? "max=\"" + field.max + "\"" : ""} step="${field.step}" required inputmode="decimal">
      </label>`).join('')}
      <button class="primary-button" type="submit">Hesapla</button>`;
    result.textContent = 'Yeni hesaplama için değerleri girin.';
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = Object.fromEntries([...form.querySelectorAll('input[name]')].map((field) => [field.name, Number(field.value)]));
    try {
      const output = evaluateFormula(select.value, input);
      result.innerHTML = `<strong>Teorik sonuç</strong><pre></pre><p class="result-status">${output.status}</p><ul>${output.warnings.map((warning) => `<li>${warning}</li>`).join('')}</ul>`;
      result.querySelector('pre').textContent = JSON.stringify(output.outputs, null, 2);
    } catch (error) {
      result.textContent = error instanceof Error ? error.message : 'Hesaplama yapılamadı.';
    }
  });
}

window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    const registerCurrentWorker = () => navigator.serviceWorker
      .register('../service-worker.js')
      .catch(() => {});
    if (typeof navigator.serviceWorker.getRegistrations !== 'function') {
      registerCurrentWorker();
      return;
    }
    const legacyAppScope = new URL('./', location.href).href;
    navigator.serviceWorker.getRegistrations()
      .then((registrations) => Promise.all(
        registrations
          .filter((registration) => registration.scope === legacyAppScope)
          .map((registration) => registration.unregister())
      ))
      .then(registerCurrentWorker)
      .catch(registerCurrentWorker);
  });
}

export { NAV_ITEMS };
