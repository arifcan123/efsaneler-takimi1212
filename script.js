const SUPABASE_URL = "https://piytavosjxkpjsxztttj.supabase.co";
const SUPABASE_KEY = "sb_publishable_vP1nzciuEiJ1tV3oDdx-FQ_UFdPlg_A";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const characters=[
{key:"kangal",name:"Kangal",img:"kangal",origin:"Sivas",power:"Her Görevde +5 Saniye",role:"Takım Lideri Ve Koruyucu Güç."},
{key:"pisi",name:"Pişi",img:"pisi",origin:"Karaman",power:"1 Yanlış Cevabı Affeder",role:"Takımın Kalbi Ve Masum Enerjisi."},
{key:"firfir",name:"Fırfır",img:"firfir",origin:"Denizli",power:"+5 Başlangıç Puanı",role:"Disiplin, Düzen Ve Alarm Gücü."},
{key:"simit",name:"Simit",img:"simit",origin:"Ankara",power:"Yanlışta Puan Kaybını Azaltır",role:"İnatçı, Komik Ve Pratik Çözümcü."},
{key:"kasirga",name:"Kasırga",img:"kasirga",origin:"Erzurum",power:"Doğru Cevapta Ekstra Skor",role:"Sessiz Savaşçı Ve Dağların Avcısı."},
{key:"ustat",name:"Üstat",img:"ustat",origin:"İztuzu / Muğla",power:"Bilgelik Sorularında Bonus",role:"Mentor, Akıl Ve Sabır Kaynağı."},
{key:"sutlac",name:"Sütlaç",img:"sutlac",origin:"Van",power:"Şifre Görevinde Bonus",role:"Kilit Açma Ve Detay Uzmanı."},
{key:"cankus",name:"Cankuş",img:"cankus",origin:"Anadolu",power:"İz Ve Gözlem Görevinde Bonus",role:"Hava İstihbaratı Ve Gizli Kahraman."}
];

let characterKey="",characterName="",imageName="",score=0,time=20,timer,taskIndex=0,currentTasks=[],currentTask=null,answered=false,mistakeShield=false,finalLevel="",infoOpen=false;
let currentMode = "social";
// Ses efektleri
const correctSound = new Audio("sounds/correct.mp3");
const wrongSound = new Audio("sounds/wrong.mp3");
correctSound.volume = 0.7;
wrongSound.volume = 0.7;
const clickSound = new Audio("sounds/click.mp3");
const tickSound = new Audio("sounds/tick.mp3");
clickSound.volume = 0.4;
tickSound.volume = 0.3;
let comboCount = 0;
// Arka plan müzikleri
let menuMusic = null;
let gameMusic = null;
let musicEnabled = true;
// Tüm butonlara otomatik click sesi
document.addEventListener("click", function(e) {
  const target = e.target.closest("button");
  if (target && !target.disabled) {
    clickSound.currentTime = 0;
    clickSound.play().catch(() => {});
  }
});
// Ana menü müziğini başlat
function startMenuMusic() {
  if (!menuMusic) {
    menuMusic = new Audio("sounds/menu-music.mp3");
    menuMusic.loop = true;
    menuMusic.volume = 0.2; // Düşük ses
  }
  stopGameMusic();
  if (musicEnabled && menuMusic.paused) {
    menuMusic.currentTime = 0;
    menuMusic.play().catch(() => {});
  }
}

// Oyun müziğini başlat
function startGameMusic() {
  if (!gameMusic) {
    gameMusic = new Audio("sounds/game-music.mp3");
    gameMusic.loop = true;
    gameMusic.volume = 0.2; // Düşük ses
  }
  stopMenuMusic();
  if (musicEnabled && gameMusic.paused) {
    gameMusic.currentTime = 0;
    gameMusic.play().catch(() => {});
  }
}

// Ana menü müziğini durdur
function stopMenuMusic() {
  if (menuMusic) {
    menuMusic.pause();
    menuMusic.currentTime = 0;
  }
}

// Oyun müziğini durdur
function stopGameMusic() {
  if (gameMusic) {
    gameMusic.pause();
    gameMusic.currentTime = 0;
  }
}

// Tüm müzikleri durdur
function stopAllMusic() {
  stopMenuMusic();
  stopGameMusic();
}

function imgTag(name,cls=""){return `<img class="${cls}" src="images/${name}.png" onerror="this.style.display='none'">`}

function go(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  updateStatsUI();
  
  // Menüye dönünce menü müziği
  if (id === "landing" || id === "intro" || id === "character" || id === "characterDetail") {
    startMenuMusic();
  }
}

function renderCharacters(){
  const grid = document.getElementById("characterGrid");
  grid.innerHTML = "";
  
  characters.forEach((c, index) => {
    const delay = index * 0.1; 
    grid.innerHTML += `
      <div class="card" style="animation-delay: ${delay}s">
        <div class="face">${imgTag(c.img)}</div>
        <b style="font-family: 'Outfit', sans-serif; font-size: 22px; margin-bottom: 8px;">${c.name}</b>
      <small style="background: rgba(255, 140, 0, 0.12); border: 1px solid rgba(255, 140, 0, 0.3); border-radius: 10px; padding: 6px 10px; color: #ffcc00; font-weight: 600; font-size: 12px; display: flex; align-items: center; justify-content: center; gap: 6px; text-align: center; margin-bottom: 15px;">
  <i class="fas fa-bolt" style="font-size: 10px;"></i> ${c.power}
</small>
        <button onclick="selectChar('${c.key}')"><i class="fas fa-bolt"></i> SEÇ</button>
      </div>`;
  });
}
function selectChar(key){
  const c=characters.find(x=>x.key===key);
  characterKey=c.key;
  characterName=c.name;
  imageName=c.img;
  localStorage.setItem("lastCharacter",characterName);
  infoOpen=false;
  renderCharacterDetail();
  go("characterDetail");
}

function renderCharacterDetail(){
  const c=characters.find(x=>x.key===characterKey);
  document.getElementById("characterDetailContent").innerHTML=`
    <div class="face">${imgTag(c.img)}</div>
    <h2>${c.name}</h2>
    <p><b>Nereli:</b> ${c.origin}</p>
    <p><b>Gücü:</b> ${c.power}</p>
    <p><b>Rolü:</b> ${c.role}</p>
    <div id="extraInfo">
      <p>${c.name}, Efsaneler Takımı içinde kendi doğasından gelen gücüyle görev alır. Her oyun yeniden karışan görevlerde farklı kararlar vermen gerekir.</p>
    </div>
  `;
}

function toggleCharacterInfo(){
  const el = document.getElementById("extraInfo");
  
  if (el.classList.contains("info-open")) {
    el.classList.remove("info-open");
  } else {
    el.classList.add("info-open");
  }
}

let countdownInterval;

// Modern Toast Fonksiyonu
let toastTimeout;

// Modern Toast Fonksiyonu
function showModernToast(msg) {
  const toast = document.getElementById("toast");
  
  // İçeriği her zaman güncelle (canlı sayaç için)
  toast.innerHTML = msg;

  // Eğer toast zaten ekrandaysa animasyonu baştan tetikleme (Spam engeli)
  if (toast.classList.contains("show")) return;

  // Ekranda değilse göster ve 5 saniye sonra kapat
  toast.classList.add("show");
  
  clearTimeout(toastTimeout); // Önceki kapanma emrini iptal et
  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
    clearInterval(countdownInterval); // Toast kapanınca sayacı da durdur, yorulmasın
  }, 5000);
}

// Kalan Süreyi HH:MM:SS formatına çevirme
function formatTime(ms) {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor((ms / (1000 * 60 * 60)) % 24);
  return `${hours}s ${minutes}d ${seconds}sn`;
}

function startGame() {
  startGameMusic();
  let attempts = JSON.parse(localStorage.getItem("attempts") || "[]");
  const now = Date.now();
  const limitTime = 24 * 60 * 60 * 1000; // 24 saat

  // 24 saatten eski kayıtları temizle
  attempts = attempts.filter(t => now - t < limitTime);
  localStorage.setItem("attempts", JSON.stringify(attempts));

  if (attempts.length >= 99) {
    // En eski girişin üzerinden 24 saat geçmesine ne kadar var?
    const oldestAttempt = attempts[0];
    const waitTime = oldestAttempt + limitTime - now;

    // Toast içinde canlı sayaç başlat
    if (countdownInterval) clearInterval(countdownInterval);
    
    countdownInterval = setInterval(() => {
      const remaining = oldestAttempt + limitTime - Date.now();
      if (remaining <= 0) {
        clearInterval(countdownInterval);
        document.getElementById("toast").classList.remove("show");
        return;
      }
      showModernToast(`Günlük limit doldu! <br> Yeni hakka kalan süre: <span class="countdown-span">${formatTime(remaining)}</span>`);
    }, 1000);

    showModernToast(`Günlük limit doldu! <br> Yeni hakka kalan süre: <span class="countdown-span">${formatTime(waitTime)}</span>`);
    return;
  }

  // Hak düş ve oyunu başlat
  attempts.push(now);
  localStorage.setItem("attempts", JSON.stringify(attempts));
  updateStatsUI(); // Ana ekrandaki hakkı güncelle

  score = 0;
  taskIndex = 0;
  answered = false;
  mistakeShield = characterKey === "pisi";
  if (characterKey === "firfir") score += 5;
  currentTasks = pickFive(banks[characterKey]);
  loadTask();
  go("game");
}
function powerText(){
  const c=characters.find(x=>x.key===characterKey);
  return "Özel güç aktif: "+c.power;
}

function loadTask(){
  clearInterval(timer);
  answered=false;
  time=20;
  currentTask=currentTasks[taskIndex];

  document.getElementById("powerText").innerText=powerText();
  document.getElementById("taskTitle").innerText=(taskIndex+1)+". Görev";
  document.getElementById("taskDesc").innerText=currentTask.desc;

  renderHelp();
  renderOptions();
  updateUI();

  timer = setInterval(() => {
  time--;
  updateUI();
  
  // ⬇️ SON 5 SANİYEDE TİK TAK SESİ ⬇️
  if (time <= 5 && time > 0 && !answered) {
    tickSound.currentTime = 0;
    tickSound.play().catch(() => {});
  }
  // ⬆️ TİK TAK ⬆️
  
  if (time <= 0 && !answered) {
    showFeedback("Süre doldu!");
    flash("wrong");
    nextTask();
  }
}, 1000);
}

function renderHelp(){
  const h=document.getElementById("helpArea");
  h.innerHTML="";
  if(!currentTask.helper) return;

  const labels={
    ustat:"Üstat’tan yardım iste",
    akincan:"Akıncan’dan yardım iste",
    tuana:"Tuana’dan yardım iste"
  };

  const b=document.createElement("button");
  b.className="help-btn";
  b.innerText=labels[currentTask.helper];
  b.onclick=()=>showHelper(currentTask.helper,currentTask.msg);
  h.appendChild(b);
}
// 1. "OYUNA DEVAM ET" butonuna basıldığında çalışan kontrol
function handleContinueClick() {
  console.log("Butona basıldı, kontrol başlıyor..."); // Konsolda göründüğünden emin ol
  
  const consent = localStorage.getItem("kvkk_consent");
  const modal = document.getElementById("cookieModal");

  if (consent === "true") {
    console.log("Onay zaten var, oyun başlıyor.");
    startGame();
  } else {
    console.log("Onay yok, modal açılıyor...");
    if (modal) {
      modal.style.display = "flex"; // CSS'deki display:none'ı kır
      setTimeout(() => {
        modal.classList.add("active");
        modal.style.opacity = "1";
      }, 50);
    } else {
      console.error("KRAL DİKKAT: HTML'de 'cookieModal' bulunamadı!");
    }
  }
}

// Onay butonu fonksiyonu
function acceptCookiesAndStart() {
  localStorage.setItem("kvkk_consent", "true");
  const modal = document.getElementById("cookieModal");
  
  modal.classList.remove("active");
  modal.style.opacity = "0";
  
  setTimeout(() => {
    modal.style.display = "none";
    startGame(); // Onay verildi, şimdi motoru çalıştır
  }, 300);
}
function renderOptions(){
  const box=document.getElementById("options");
  box.innerHTML="";
  currentTask.options.forEach(o=>{
    const b=document.createElement("button");
    b.innerText=o.text;
    b.dataset.correct=o.correct;
    b.onclick=()=>answer(o.correct,b);
    box.appendChild(b);
  });
}

function showHelper(type,msg){
  const img={ustat:"ustat",akincan:"akincan",tuana:"tuana"}[type];
  const name={ustat:"Üstat",akincan:"Akıncan",tuana:"Tuana"}[type];
  document.getElementById("helperFace").innerHTML=imgTag(img);
  document.getElementById("helperName").innerText=name;
  document.getElementById("helperMessage").innerText=msg || "Dikkatli bak. Doğru cevap ipucunun içinde.";
  document.getElementById("helperOverlay").style.display="flex";
}

function closeHelper(){
  document.getElementById("helperOverlay").style.display="none";
}

function answer(correct,btn){
  if(answered) return;
  answered=true;
  clearInterval(timer);

  // ⬇️ KOMBO SÜRESİ HESAPLA ⬇️
  const elapsedTime = 20 - time; // Kaç saniyede cevap verdi?
  const isFastAnswer = elapsedTime <= 3; // 3 saniyeden hızlı mı?
  // ⬆️ KOMBO SÜRESİ ⬆️

  document.querySelectorAll("#options button").forEach(b=>{
    b.disabled=true;
    if(b.dataset.correct==="true") b.classList.add("correct-btn");
  });

  if(correct){
    correctSound.currentTime = 0;
    correctSound.play();
    
    let point=10;
    
    // ⬇️ KOMBO BONUS ⬇️
    if(isFastAnswer){
      comboCount++;
      
      if(comboCount === 2){
        point += 2;  // 10 + 2 = 12
        showComboEffect("🔥🔥 KOMBO x2! +2");
      } else if(comboCount === 3){
        point += 3;  // 10 + 3 = 13
        showComboEffect("🔥🔥🔥 KOMBO x3! +3");
      } else if(comboCount >= 4){
        point += 5;  // 10 + 5 = 15
        showComboEffect("🔥🔥🔥🔥🔥 MEGA KOMBO! +5");
      } else {
        showComboEffect("🔥 KOMBO!");
      }
    } else {
      comboCount = 0;
    }
    // ⬆️ KOMBO BONUS BITTI ⬆️
    
    if(characterKey==="kasirga") point=15;
    if(characterKey==="sutlac" && currentTask.desc.includes("şifre")) point=20;
    if(characterKey==="ustat" && currentTask.helper==="ustat") point+=5;
    if(characterKey==="cankus" && currentTask.helper==="akincan") point+=5;
    
    score+=point;
    flash("correct");
    showFeedback("Doğru seçim!");
    
  } else {
    comboCount = 0; // Yanlış cevap, kombo sıfırlandı
    
    wrongSound.currentTime = 0;
    wrongSound.play();
    
    btn.classList.add("wrong-btn");
    if(characterKey==="pisi" && mistakeShield){
      mistakeShield=false;
      score+=5;
      flash("correct");
      showFeedback("Pişi gücü: yanlış affedildi!");
    }else{
      if(characterKey==="simit") score=Math.max(0,score-2);
      flash("wrong");
      showFeedback("Yanlış seçim!");
    }
  }

  updateUI();
  setTimeout(nextTask,1100);
}
// Kombo görsel efekti
function showComboEffect(text){
  // Varsa eski kombo yazısını sil
  const oldCombo = document.querySelector(".combo-effect");
  if(oldCombo) oldCombo.remove();
  
  const comboEl = document.createElement("div");
  comboEl.className = "combo-effect";
  comboEl.innerText = text;
  document.body.appendChild(comboEl);
  
  // 800ms sonra otomatik sil
  setTimeout(() => {
    if(comboEl.parentNode) comboEl.remove();
  }, 800);
}

function nextTask(){
  clearInterval(timer);
  taskIndex++;
  if(taskIndex>=currentTasks.length) finish();
  else loadTask();
}

function updateUI(){
  document.getElementById("time").innerText=time;
  document.getElementById("score").innerText=score;
  
  // Kombo göstergesini güncelle
  const comboEl = document.getElementById("comboIndicator");
  if(comboEl){
    if(comboCount > 0){
      comboEl.style.display = "inline-block";
      comboEl.innerText = "🔥 x" + comboCount;
    } else {
      comboEl.style.display = "none";
    }
  }
}

function flash(type){
  document.body.classList.add(type==="correct"?"flash-correct":"flash-wrong");
  setTimeout(()=>document.body.classList.remove("flash-correct","flash-wrong"),220);
}

function showFeedback(text){
  const f=document.getElementById("feedback");
  f.innerText=text;
  f.classList.add("show");
  setTimeout(()=>f.classList.remove("show"),900);
}

async function finish() {
  saveStats();
stopGameMusic();     // ← EKLE
  startMenuMusic();    // ← EKLE
  let badge = "⚠️", title = "Daha yolun var!", level = "ÇAYLAK SEVİYE";
  finalLevel = "Çaylak";

  if (score >= 65) {
    badge = "👑"; title = "Gerçek bir Efsanesin!"; level = "EFSANE SEVİYE"; finalLevel = "Efsane";
  } else if (score >= 40) {
    badge = "🔥"; title = "Takımın liderisin!"; level = "LİDER SEVİYE"; finalLevel = "Lider";
  }

  const c = characters.find(x => x.key === characterKey);

  document.getElementById("badge").innerText = badge;
  document.getElementById("resultText").innerText = title;
  document.getElementById("charText").innerHTML = `${imgTag(imageName, "result-img")}<br><b>${characterName}</b>`;
  document.getElementById("levelText").innerText = level;
document.getElementById("powerResult").innerText = "Özel güç: " + c.power;
  document.getElementById("finalScore").innerText = "Skor: " + score;

  // Tarayıcı hafızasında kayıtlı isim/mail varsa otomatik doldur
  document.getElementById("playerName").value = localStorage.getItem("savedName") || "";
  document.getElementById("playerEmail").value = localStorage.getItem("savedEmail") || "";

  // 30 Puan Baraj Kontrolü
  if (score >= 30) {
    document.getElementById("saveArea").style.display = "block";
    document.getElementById("failMessage").style.display = "none";
  } else {
    document.getElementById("saveArea").style.display = "none";
    document.getElementById("failMessage").style.display = "block";
  }

  go("result");
  await renderLeaderboard();
}
function saveStats(){
  let playCount=parseInt(localStorage.getItem("playCount")||"0")+1;
  let bestScore=parseInt(localStorage.getItem("bestScore")||"0");
  if(score>bestScore) bestScore=score;
  localStorage.setItem("playCount",playCount);
  localStorage.setItem("bestScore",bestScore);
  localStorage.setItem("lastCharacter",characterName);
}

async function savePlayerScore() {
  const nameInput = document.getElementById("playerName");
  const emailInput = document.getElementById("playerEmail");
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const today = new Date().toISOString().split('T')[0]; // 2026-05-07 gibi

  if (!name || !email) {
    showFeedback("Lütfen isim ve mail girin!");
    return;
  }

  document.getElementById("saveBtn").disabled = true;

  // --- GİZLİ KAPAN BAŞLIYOR ---
  // 1. Veritabanında bu maille kayıtlı kullanıcıyı bul
  const { data: existingUser, error: fetchError } = await db
    .from("scores")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  if (fetchError) {
    console.error(fetchError);
    showFeedback("Bağlantı hatası!");
    document.getElementById("saveBtn").disabled = false;
    return;
  }

  if (existingUser) {
    // İsim kontrolü (Başkası bu maili kullanmasın)
    if (existingUser.display_name !== name) {
      showFeedback("Bu mail adresi başka bir isme kayıtlı!");
      document.getElementById("saveBtn").disabled = false;
      return;
    }

    // GÜNLÜK HAK KONTROLÜ
    let attempts = existingUser.daily_attempts || 0;
    let lastDate = existingUser.last_played_date;

    // Eğer son oynadığı gün BUGÜN ise haklarını kontrol et
    if (lastDate === today) {
      if (attempts >= 999) {
        showModernToast("🚨 Çakallık Tespit Edildi! <br> Bu mail ile günlük 3 skor kaydetme limitine ulaştın.");
        document.getElementById("saveBtn").disabled = false;
        return;
      }
      attempts++; // Hak kullanımını artır
    } else {
      // Yeni bir gün başlamış! Sayacı 1'den başlat
      attempts = 1;
    }

    // VERİLERİ GÜNCELLE
    const newTotalScore = existingUser.score + score;
    const { error: updateError } = await db
      .from("scores")
      .update({ 
        score: newTotalScore, 
        daily_attempts: attempts, 
        last_played_date: today 
      })
      .eq("id", existingUser.id);

    if (updateError) {
      showFeedback("Güncelleme hatası!");
      document.getElementById("saveBtn").disabled = false;
      return;
    }
    showFeedback("Skorun başarıyla eklendi! 🔥");

} else {
    // 2. YENİ KAYIT - TÜM SÜTUNLARI EKSİKSİZ GÖNDERİYORUZ
    const { data, error } = await db.from('scores').insert([{
        display_name: name,
        email: email,
        score: parseInt(score) || 0, 
        character_key: characterKey,  // 'kangal', 'pisi' vb.
        character_name: characterName, // 'Kangal', 'Pişi' vb.
        qr_mode: currentMode || 'social',
        daily_attempts: 1, 
        last_played_date: today
    }]);

    if (error) {
        console.error("🚨 BAŞKA EKSİK SÜTUN VAR MI?:", error.message); 
        alert("Supabase Hatası: " + error.message);
        document.getElementById("saveBtn").disabled = false;
        return;
    }
    
    showFeedback("Hoş geldin! İlk skorun kaydedildi. 🏆");
  }
  // --- GİZLİ KAPAN BİTTİ ---

  localStorage.setItem("savedName", name);
  localStorage.setItem("savedEmail", email);
  setTimeout(() => restart(), 1500);
}
async function renderLeaderboard() {
  const { data, error } = await db
    .from("global_leaderboard")
    .select("*");

  if (error) {
    console.error(error);
    return;
  }

  let html = "<h3>🏆 Global Sıralama</h3>";

  if (!data.length) {
    html += "<p>Henüz skor kaydı yok.</p>";
  }

  data.forEach((x, i) => {
    const medal = i === 0 ? "👑" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}.`;
    html += `
      <div class="leader-row">
        <span>${medal} ${x.display_name}</span>
        <b>${x.score}</b>
      </div>`;
  });

  document.getElementById("leaderboard").innerHTML = html;
}

function showLeaderboardOnly(){
  document.getElementById("badge").innerText="🎁";
  document.getElementById("resultText").innerText="Ödül ve Sıralama";
  document.getElementById("charText").innerHTML="";
  document.getElementById("levelText").innerText="En yüksek puanı yapanlar ödül kazanır.";
  document.getElementById("powerResult").innerText="";
  document.getElementById("finalScore").innerText="";
  renderLeaderboard();
  go("result");
}

function updateStatsUI(){
  const pc=localStorage.getItem("playCount")||"0";
  const bs=localStorage.getItem("bestScore")||"0";
  const lc=localStorage.getItem("lastCharacter")||"-";

  // Kalan 24 saatlik hakkı hesapla
  let attempts = JSON.parse(localStorage.getItem("attempts") || "[]");
  const now = Date.now();
  attempts = attempts.filter(t => now - t < 24 * 60 * 60 * 1000);
  const lives = Math.max(0, 3 - attempts.length);

  document.getElementById("playCountLanding").innerText=pc;
  document.getElementById("bestScoreLanding").innerText=bs;
  
  const livesEl = document.getElementById("livesLanding");
  if(livesEl) livesEl.innerText = lives;

  if(document.getElementById("playCountResult")){
    document.getElementById("playCountResult").innerText=pc;
    document.getElementById("bestScoreResult").innerText=bs;
    
    // Bunu yeni ekliyoruz:
    const livesElResult = document.getElementById("livesResult");
    if(livesElResult) livesElResult.innerText = lives;
  }
}

function restart() {
  clearInterval(timer);
  comboCount = 0;
  stopAllMusic();      // ← EKLE
  startMenuMusic();    // ← EKLE (tekrar menü müziği)
  go("landing");
}

function share(){
  const text="Ben Efsaneler Takımı’nda "+characterName+" oldum 🔥 Seviyem: "+finalLevel+" | Skorum: "+score+". Sen hangisisin?";
  const url=window.location.href;
  if(navigator.share){
    navigator.share({title:"Efsaneler Takımı",text,url});
  }else{
    window.open("https://wa.me/?text="+encodeURIComponent(text+" "+url),"_blank");
  }
}
// KVKK Modal Açma Fonksiyonu - Anında açılır
function openKVKKModal() {
  const cookieModal = document.getElementById("cookieModal");
  const kvkkModal = document.getElementById("kvkkModal");
  
  // Çerez modalını anında gizle (display none yap, opacity 0)
  if (cookieModal) {
    cookieModal.style.display = "none";
    cookieModal.classList.remove("active");
    cookieModal.style.opacity = "0";
  }
  
  // KVKK modalını anında göster
  if (kvkkModal) {
    kvkkModal.style.display = "flex";
    kvkkModal.style.opacity = "1";
    kvkkModal.classList.add("active");
  }
}

// KVKK Modal Kapatma Fonksiyonu - Anında kapanır
function closeKVKKModal() {
  const cookieModal = document.getElementById("cookieModal");
  const kvkkModal = document.getElementById("kvkkModal");
  
  // KVKK modalını anında gizle
  if (kvkkModal) {
    kvkkModal.style.display = "none";
    kvkkModal.classList.remove("active");
    kvkkModal.style.opacity = "0";
  }
  
  // Eğer çerez onayı verilmemişse çerez modalını anında göster
  const consent = localStorage.getItem("kvkk_consent");
  if (consent !== "true" && cookieModal) {
    cookieModal.style.display = "flex";
    cookieModal.style.opacity = "1";
    cookieModal.classList.add("active");
  }
}
async function applyCampaignMode(){
  const params = new URLSearchParams(window.location.search);
  currentMode = params.get("mode") || "social"; // ← mode'u kaydediyoruz

  if(currentMode==="poster"){
    document.getElementById("landingWarning").innerText="ACİL OPERASYON";
    document.getElementById("landingTitle").innerText="İSTANBUL ESERLERİ ÇALINDI";
    document.getElementById("landingText").innerHTML="Görev seni bekliyor.<br>QR sistemi aktive edildi.<br>Efsaneler Takımı hemen harekete geçmeli.";
  }
  if(currentMode==="sinema"){
    document.getElementById("landingWarning").innerText="SİNEMA OPERASYONU";
    document.getElementById("landingTitle").innerText="PROJEKSİYON ODASI KİLİTLENDİ";
    document.getElementById("landingText").innerHTML="Film başlamadan görevi tamamla.<br>Gizli mesaj sinema sistemine sızdı.";
  }
  if(currentMode==="billboard"){
    document.getElementById("landingWarning").innerText="ŞEHİR ALARMI";
    document.getElementById("landingTitle").innerText="ŞEHİR SENİ BEKLİYOR";
    document.getElementById("landingText").innerHTML="Billboard sinyalleri aktive edildi.<br>İstanbul genelinde görev başladı.";
  }

  await db.from("link_clicks").insert([{ mode: currentMode }]);
}

renderCharacters();
applyCampaignMode();
updateStatsUI();