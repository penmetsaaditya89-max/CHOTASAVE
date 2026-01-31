// ===== GLOBAL VARIABLES =====
let loginPIN = '';
let txnPIN = '';
let loginAttempts = 0;
let txnAttempts = 0;
let prevPage = 'security';
let generatedOTP = 0;
let balance = 1000;
let recentTransactions = [];
let investments = {days:0, total:0, cashback:0};

// ====== NAVIGATION ======
function go(id){
  let current = document.querySelector('.page.active');
  if(current) prevPage = current.id;
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}
function back(){ go(prevPage); }

// ====== PASSWORD TOGGLE ======
function togglePassword(id, eye){
  const input = document.getElementById(id);
  if(input.type === 'password'){ input.type='text'; eye.textContent='🙈'; }
  else { input.type='password'; eye.textContent='👁️'; }
}

// ====== EXIT APP ======
function exitApp(){
  if(confirm("Do you really want to exit ChotaSave?")){
    window.location.href="about:blank";
  }
}

// ====== LOGIN / CREATE PIN ======
function authLogin(){
  const pin = document.getElementById('loginPin').value;
  if(!loginPIN){ // first time create
    loginPIN = pin;
    showToast('Login PIN created!');
    go('setTxn');
  } else {
    if(pin===loginPIN){
      loginAttempts = 0;
      showToast('Login Success!');
      go('home');
    } else {
      loginAttempts++;
      showToast('Wrong PIN!');
      if(loginAttempts>=3){ alert('Too many attempts! Try after 30s.'); loginAttempts=0; }
    }
  }
}

// ====== TRANSACTION PIN CREATION ======
function saveTxn(){
  const pin = document.getElementById('createTxn').value;
  if(pin.length<4){ showToast('PIN must be 4 digits'); return; }
  txnPIN = pin;
  showToast('Transaction PIN saved!');
  go('home');
}

// ====== FORGOT PASSWORD ======
function forgotPassword(){
  generatedOTP = Math.floor(100000 + Math.random()*900000);
  document.getElementById("demoOtp").innerText = generatedOTP;
  showToast('OTP generated inside app (Demo)');
  go('otpPage');
}

function verifyOTP(){
  const otp = document.getElementById('otpInput').value;
  if(Number(otp) === generatedOTP){
    showToast('OTP Verified!');
    go('resetPinPage');
  } else { showToast('Wrong OTP!'); }
}

function resetForgotPIN(){
  const newPin = document.getElementById('newForgotPin').value;
  if(newPin.length<4){ showToast('PIN must be 4 digits'); return; }
  loginPIN = newPin;
  showToast('Login PIN Reset!');
  go('security');
}

// ====== SEND MONEY ======
function send(){
  const recipient = document.getElementById('upi').value;
  const amount = Number(document.getElementById('amount').value);
  const pin = document.getElementById('txnPin').value;
  if(pin!==txnPIN){ txnAttempts++; showToast('Wrong Transaction PIN'); if(txnAttempts>=3){ alert('Too many attempts!'); txnAttempts=0;} return; }
  if(amount>balance){ showToast('Insufficient Balance'); return; }
  balance -= amount;
  document.getElementById('balance').innerText = balance;
  document.getElementById('balance2').innerText = balance;
  recentTransactions.unshift(`₹${amount} → ${recipient} (SUCCESS)`);
  updateRecentTx();
  showToast(`₹${amount} sent to ${recipient}`);
}

function updateRecentTx(){
  const div = document.getElementById('recentTx');
  div.innerHTML = '';
  recentTransactions.slice(0,5).forEach(tx=>{
    const p = document.createElement('p'); p.textContent=tx; div.appendChild(p);
  });
}

// ====== INVESTMENT ======
function startInvestment(){
  const daily = Number(document.getElementById('dailyAmount').value);
  const years = Number(document.getElementById('duration').value);
  investments.days = 0;
  investments.total = daily*365*years;
  investments.cashback = calculateCashback(daily, years);
  updateInvestmentUI();
  showToast('Investment Started!');
}

function autoInvest(){
  const daily = Number(document.getElementById('dailyAmount').value);
  investments.days++;
  investments.total += daily;
  investments.cashback = calculateCashback(daily, Math.ceil(investments.days/365));
  updateInvestmentUI();
  showToast(`Invested ₹${daily} today`);
}

function calculateCashback(daily, years){
  // Sample cashback logic based on daily * years
  const totalDays = 365*years;
  switch(daily){
    case 1: return 135*years;
    case 2: return 270*years;
    case 3: return 305*years;
    case 4: return 335*years;
    case 5: return 370*years;
    default: return daily*totalDays*0.1;
  }
}

function updateInvestmentUI(){
  document.getElementById('invDays').innerText = investments.days;
  document.getElementById('invTotal').innerText = investments.total;
  document.getElementById('invCashback').innerText = investments.cashback;
}

// ====== CHARTS (MOCK) ======
function drawChart(){
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#27ae60';
  for(let i=0;i<12;i++){
    ctx.fillRect(20+i*20, canvas.height-(i*10+20), 15, i*10+20);
  }
}

// ====== SETTINGS ======
function changeLoginPin(){
  const oldPin = document.getElementById('oldLogin').value;
  const newPin = document.getElementById('newLogin').value;
  if(oldPin!==loginPIN){ showToast('Old PIN incorrect'); return; }
  loginPIN=newPin; showToast('Login PIN changed'); document.getElementById('oldLogin').value=''; document.getElementById('newLogin').value='';
}

function changeTxnPin(){
  const oldPin = document.getElementById('oldTxn').value;
  const newPin = document.getElementById('newTxn').value;
  if(oldPin!==txnPIN){ showToast('Old PIN incorrect'); return; }
  txnPIN=newPin; showToast('Transaction PIN changed'); document.getElementById('oldTxn').value=''; document.getElementById('newTxn').value='';
}

function setTheme(color){
  document.body.dataset.theme = color;
}

// ====== LANGUAGE SWITCH ======
const languages = {
  en:{home:'ChotaSave',send:'Send Money',invest:'Investment',charts:'Analytics',statement:'Statement',profile:'Profile / KYC',settings:'Settings'},
  te:{home:'చోటా సేవ్',send:'డబ్బు పంపు',invest:'పెట్టుబడి',charts:'విశ్లేషణ',statement:'స్టేట్‌మెంట్',profile:'ప్రొఫైల్ / KYC',settings:'సెట్టింగ్‌లు'},
  hi:{home:'चोटासेव',send:'पैसे भेजें',invest:'निवेश',charts:'विश्लेषण',statement:'स्टेटमेंट',profile:'प्रोफाइल / KYC',settings:'सेटिंग्स'},
  ta:{home:'சொட்டா சேவ்',send:'பணம் அனுப்பு',invest:'முதலீடு',charts:'விசுவலைஸ்',statement:'மாதாந்திர அறிக்கை',profile:'பயனர் கணக்கு / KYC',settings:'அமைப்புகள்'},
  bn:{home:'ছোটাসেভ',send:'টাকা পাঠাও',invest:'বিনিয়োগ',charts:'বিশ্লেষণ',statement:'স্টেটমেন্ট',profile:'প্রোফাইল / KYC',settings:'সেটিংস'},
  gu:{home:'ચોટાસેવ',send:'પૈસા મોકલો',invest:'નિવેશ',charts:'વિશ્લેષણ',statement:'સ્ટેટમેન્ટ',profile:'પ્રોફાઇલ / KYC',settings:'સેટિંગ્સ'},
  ml:{home:'ചോട്ടസേവ്',send:'പണം അയയ്‌ക്കുക',invest:'നിക്ഷേപം',charts:'വിശകലനം',statement:'സ്റ്റേറ്റ്‌മെന്റ്',profile:'പ്രൊഫൈല് / KYC',settings:'ക്രമീകരണങ്ങൾ'},
  kn:{home:'ಚೋಟಾಸೇವ್',send:'ಹಣ ಕಳುಹಿಸಿ',invest:'ಮುಡಿವಿನ',charts:'ವಿಶ್ಲೇಷಣೆ',statement:'ಸ್ಟೇಟ್ಮೆಂಟ್',profile:'ಪ್ರೊಫೈಲ್ / KYC',settings:'ಸೆಟ್ಟಿಂಗ್ಸ್'}
};

function setLang(lang){
  document.getElementById('home').querySelector('h2').innerText = languages[lang].home;
  document.getElementById('home').querySelectorAll('button')[0].innerText = languages[lang].send;
  document.getElementById('home').querySelectorAll('button')[1].innerText = languages[lang].invest;
  document.getElementById('home').querySelectorAll('button')[2].innerText = languages[lang].charts;
  document.getElementById('home').querySelectorAll('button')[3].innerText = languages[lang].statement;
  document.getElementById('home').querySelectorAll('button')[4].innerText = languages[lang].profile;
  document.getElementById('home').querySelectorAll('button')[5].innerText = languages[lang].settings;
  showToast(`Language changed to ${lang}`);
}

// ====== TOAST ======
function showToast(msg){
  const t = document.getElementById('toast');
  t.innerText = msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2500);
}

// ====== INITIALIZE ======
drawChart();
