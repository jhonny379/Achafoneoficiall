const dddToState = {
  "11": "SP","12": "SP","13": "SP","14": "SP","15": "SP","16": "SP","17": "SP","18": "SP","19": "SP",
  "21": "RJ","22": "RJ","24": "RJ",
  "27": "ES","28": "ES",
  "31": "MG","32": "MG","33": "MG","34": "MG","35": "MG","37": "MG","38": "MG",
  "41": "PR","42": "PR","43": "PR","44": "PR","45": "PR","46": "PR",
  "47": "SC","48": "SC","49": "SC",
  "51": "RS","53": "RS","54": "RS","55": "RS",
  "61": "DF",
  "62": "GO","64": "GO",
  "63": "TO",
  "65": "MT","66": "MT",
  "67": "MS",
  "68": "AC",
  "69": "RO",
  "71": "BA","73": "BA","74": "BA","75": "BA","77": "BA",
  "81": "PE","87": "PE",
  "82": "AL",
  "83": "PB",
  "84": "RN",
  "85": "CE","88": "CE",
  "86": "PI","89": "PI",
  "91": "PA","93": "PA","94": "PA",
  "92": "AM","97": "AM",
  "95": "RR",
  "96": "AP",
  "98": "MA","99": "MA"
};

const stateNames = {
  AC: "Acre", AL: "Alagoas", AP: "Amapá", AM: "Amazonas", BA: "Bahia", CE: "Ceará",
  DF: "Distrito Federal", ES: "Espírito Santo", GO: "Goiás", MA: "Maranhão", MT: "Mato Grosso",
  MS: "Mato Grosso do Sul", MG: "Minas Gerais", PA: "Pará", PB: "Paraíba", PR: "Paraná",
  PE: "Pernambuco", PI: "Piauí", RJ: "Rio de Janeiro", RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul", RO: "Rondônia", RR: "Roraima", SC: "Santa Catarina",
  SP: "São Paulo", SE: "Sergipe", TO: "Tocantins"
};

// Função para criar partículas flutuantes
function createParticles() {
  const overlay = document.getElementById('overlay');
  if (!overlay) return;
  
  // Remover partículas existentes
  document.querySelectorAll('.particle').forEach(p => p.remove());
  
  // Criar 9 partículas
  for (let i = 1; i <= 9; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    overlay.appendChild(particle);
  }
}

// Função para tocar efeito sonoro
function playSound(type) {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    switch(type) {
      case 'success':
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1200, audioContext.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        break;
      case 'click':
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);
        break;
    }
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.3);
  } catch (error) {
    console.log('Audio não suportado');
  }
}

// Função para vibrar dispositivo (se suportado)
function vibrateDevice() {
  if ('vibrate' in navigator) {
    navigator.vibrate([50, 50, 50]);
  }
}

// Função para copiar resultado para clipboard
function copyToClipboard() {
  const resultText = "Número fora de geolocalização. Faça o desbloqueio do servidor para ter acesso à localização completa.";
  
  navigator.clipboard.writeText(resultText).then(() => {
    // Feedback visual e sensorial de cópia bem-sucedida
    playSound('success');
    vibrateDevice();
    
    const copyBtn = document.querySelector('.result-button.secondary');
    if (copyBtn) {
      const originalText = copyBtn.textContent;
      copyBtn.textContent = '✅ Copiado!';
      copyBtn.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
      copyBtn.style.transform = 'scale(1.1)';
      
      setTimeout(() => {
        copyBtn.textContent = originalText;
        copyBtn.style.background = '';
        copyBtn.style.transform = '';
      }, 2000);
    }
  }).catch(err => {
    console.error('Erro ao copiar:', err);
  });
}
const form = document.getElementById("phone-form");
const input = document.getElementById("phone-input");
const result = document.getElementById("result");
const stateResult = document.getElementById("state-result");
const finalResult = document.getElementById("final-result");
const overlay = document.getElementById("overlay");
const progressEl = document.getElementById("progress");
const splash = document.getElementById("splash");
const splashProgressEl = document.getElementById("splash-progress");
function onlyDigits(s) { return s.replace(/\D+/g, "") }
function extractDDD(raw) {
  const d = onlyDigits(raw);
  if (d.startsWith("55") && d.length >= 13) return d.slice(2, 4);
  if (d.length >= 10) return d.slice(0, 2);
  return "";
}
function formatState(uf) {
  if (!uf) return "";
  const name = stateNames[uf] || uf;
  return uf + " • " + name;
}
function showOverlay() {
  overlay.hidden = false;
  requestAnimationFrame(() => { overlay.classList.add("visible") });
}
function hideOverlay() {
  overlay.classList.remove("visible");
  const onEnd = () => {
    overlay.hidden = true;
    overlay.removeEventListener("transitionend", onEnd);
  };
  overlay.addEventListener("transitionend", onEnd);
}
function setProgress(pct) { progressEl.style.width = Math.max(0, Math.min(100, pct)) + "%" }
function simulateLoading(ms, done) {
  const steps = Math.ceil(ms / 250);
  let i = 0;
  setProgress(0);
  const id = setInterval(() => {
    i += 1;
    setProgress((i / steps) * 100);
    if (i >= steps) {
      clearInterval(id);
      setProgress(100);
      done();
    }
  }, 250);
}
function simulateSplash(ms, done) {
  const steps = Math.ceil(ms / 250);
  let i = 0;
  
  if (!splashProgressEl) {
    setTimeout(done, ms);
    return;
  }
  
  splashProgressEl.style.width = "0%";
  const id = setInterval(() => {
    i += 1;
    splashProgressEl.style.width = ((i / steps) * 100) + "%";
    if (i >= steps) {
      clearInterval(id);
      splashProgressEl.style.width = "100%";
      setTimeout(done, 100);
    }
  }, 250);
  
  // Fallback timeout to prevent freeze
  setTimeout(() => {
    clearInterval(id);
    if (splashProgressEl) splashProgressEl.style.width = "100%";
    done();
  }, ms + 1000);
}
function maskPhone(raw) {
  const d = onlyDigits(raw);
  if (d.length === 0) return "";
  
  // Permite qualquer quantidade de dígitos sem limitação
  const hasCountryCode = d.startsWith("55");
  const mainDigits = hasCountryCode ? d.slice(2) : d;
  
  if (mainDigits.length <= 2) {
    return hasCountryCode ? `+55 (${mainDigits}` : `(${mainDigits}`;
  }
  
  if (mainDigits.length <= 6) {
    return hasCountryCode 
      ? `+55 (${mainDigits.slice(0, 2)}) ${mainDigits.slice(2)}`
      : `(${mainDigits.slice(0, 2)}) ${mainDigits.slice(2)}`;
  }
  
  if (mainDigits.length <= 10) {
    return hasCountryCode
      ? `+55 (${mainDigits.slice(0, 2)}) ${mainDigits.slice(2, 6)}-${mainDigits.slice(6)}`
      : `(${mainDigits.slice(0, 2)}) ${mainDigits.slice(2, 6)}-${mainDigits.slice(6)}`;
  }
  
  // Para números com mais de 10 dígitos (sem limitação)
  return hasCountryCode
    ? `+55 (${mainDigits.slice(0, 2)}) ${mainDigits.slice(2, 7)}-${mainDigits.slice(7)}`
    : `(${mainDigits.slice(0, 2)}) ${mainDigits.slice(2, 7)}-${mainDigits.slice(7)}`;
}
function init() {
  try { hideOverlay() } catch {}
  
  // Ensure splash screen hides after 3 seconds regardless of any errors
  const hideSplash = () => {
    try {
      if (splash) {
        splash.style.opacity = '0';
        splash.style.pointerEvents = 'none';
        setTimeout(() => { splash.hidden = true; }, 300);
      }
    } catch {}
  };
  
  try {
    simulateSplash(3000, hideSplash);
  } catch {
    setTimeout(hideSplash, 3000);
  }
  
  try { document.body.classList.add("ready") } catch {}
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
input.addEventListener("input", (e) => {
  const cursorPosition = input.selectionStart;
  const originalValue = input.value;
  
  // Aplicar a máscara
  input.value = maskPhone(input.value);
  
  // Manter a posição do cursor corretamente
  const newCursorPosition = cursorPosition + (input.value.length - originalValue.length);
  input.setSelectionRange(newCursorPosition, newCursorPosition);
});
form.addEventListener("submit", (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    
    // Feedback tátil e sonoro no clique
    playSound('click');
    vibrateDevice();
  
  const ddd = extractDDD(input.value);
  const uf = dddToState[ddd];
  
  if (!ddd) {
    result.hidden = false;
    stateResult.innerHTML = '<span class="error">Informe um telefone válido com DDD.</span>';
    return;
  }
  
  if (!uf) {
    result.hidden = false;
    stateResult.innerHTML = '<span class="error">DDD não reconhecido no Brasil.</span>';
    return;
  }
  
  input.disabled = true;
  if (submitBtn) submitBtn.disabled = true;
  
  // Esconder o formulário e mostrar apenas o ícone de loading
  form.style.display = 'none';
  
  // Mostrar overlay com apenas o ícone e barra de progresso
          overlay.hidden = false;
          overlay.innerHTML = `
            <div class="loading-screen">
              <img src="incone imagem oficial.png" alt="Achafone" class="loading-icon" width="120" height="120">
              <div class="loading-progress-wrap">
                <div class="loading-progress"></div>
              </div>
            </div>
          `;
          
          // Criar partículas flutuantes
          createParticles();
          
          requestAnimationFrame(() => { overlay.classList.add("visible") });
  
  // Simular loading de 27 segundos com barra específica
  setTimeout(() => {
    const loadingProgressEl = overlay.querySelector('.loading-progress');
    if (loadingProgressEl) {
      const steps = Math.ceil(27000 / 250);
      let i = 0;
      
      loadingProgressEl.style.width = "0%";
      
      const loadingInterval = setInterval(() => {
        i += 1;
        loadingProgressEl.style.width = ((i / steps) * 100) + "%";
        if (i >= steps) {
          clearInterval(loadingInterval);
          loadingProgressEl.style.width = "100%";
          
          // Mostrar mensagem final premium
          setTimeout(() => {
            overlay.innerHTML = `
              <div class="result-screen">
                <img src="incone imagem oficial.png" alt="Achafone" class="result-icon" width="100" height="100">
                <div class="result-message">Número fora de geolocalização. Faça o desbloqueio do servidor para ter acesso à localização completa.</div>
                <div class="result-actions">
                  <button class="result-button primary" onclick="window.location.reload()">
                    🔄 Nova Consulta
                  </button>
                  <button class="result-button secondary" onclick="copyToClipboard()">
                    📋 Copiar Resultado
                  </button>
                </div>
              </div>
            `;
            
            // Reativar o formulário após 20 minutos (1.200.000 milissegundos)
            setTimeout(() => {
              hideOverlay();
              form.style.display = 'block';
              input.disabled = false;
              if (submitBtn) submitBtn.disabled = false;
            }, 1200000);
          }, 500);
        }
      }, 250);
    }
  }, 100);
});
const submitBtnEl = document.querySelector('#phone-form .button');
if (submitBtnEl) {
  submitBtnEl.addEventListener('click', (ev) => {
    const rect = submitBtnEl.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.left = x + 'px';
    span.style.top = y + 'px';
    submitBtnEl.appendChild(span);
    setTimeout(() => { span.remove() }, 500);
  });
}
