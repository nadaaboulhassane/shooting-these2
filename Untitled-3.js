// Gestion des réservations et du chat via localStorage

// Utilitaires localStorage
function loadBookings() {
    const raw = localStorage.getItem('bookings');
    try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

// Réservations locales (créneaux) pour éviter les conflits côté client
function loadReservedSlots() {
    try { return JSON.parse(localStorage.getItem('reservedSlots') || '[]'); } catch { return []; }
}
function saveReservedSlots(slots) {
    localStorage.setItem('reservedSlots', JSON.stringify(slots));
}
function toMinutes(t) {
    // t format "HH:MM"
    const [h, m] = (t || '00:00').split(':').map(Number);
    return (h * 60) + (m || 0);
}

function saveBookings(bookings) {
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

function loadChat() {
    const raw = localStorage.getItem('chatMessages');
    try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}

function saveChat(messages) {
    localStorage.setItem('chatMessages', JSON.stringify(messages));
}

// Page Réservation (Untitled-4.html)
(function setupBookingPage() {
    const WHATSAPP_NUMBER = '212661044288'; // numéro WhatsApp au format international sans +
    const form = document.getElementById('bookingForm');
    const robotMessage = document.getElementById('robotMessage');
    const successAuto = document.getElementById('successAuto');
    const dateError = document.getElementById('dateError');
    const personalSection = document.getElementById('personalMessage');

    if (!form) return; // Ne rien faire si on n'est pas sur la page réservation

    // Masquer la section message perso (plus de gestion locale)
    if (personalSection) personalSection.classList.add('hidden');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name')?.value.trim();
        const email = document.getElementById('email')?.value.trim();
        const phone = document.getElementById('phone')?.value.trim();
        const type = document.getElementById('type')?.value;
        const thesisPlace = document.getElementById('thesisPlace')?.value;
        const thesisPlaceOther = document.getElementById('thesisPlaceOther')?.value?.trim();
        const buffetPlace = document.getElementById('buffetPlace')?.value;
        const buffetPlaceOther = document.getElementById('buffetPlaceOther')?.value?.trim();
        const date = document.getElementById('date')?.value;
        const time = document.getElementById('time')?.value;

        if (!name || !email || !phone || !date || !time) {
            alert('Merci de remplir tous les champs requis.');
            return;
        }

        // Empêcher la réservation en conflit: même date doit avoir ≥ 2h d'écart
        const reservedSlots = loadReservedSlots();
        const sameDay = reservedSlots.filter(s => s.date === date);
        const candidateMin = toMinutes(time);
        const hasConflict = sameDay.some(s => Math.abs(toMinutes(s.time) - candidateMin) < 120);
        if (hasConflict) {
            const msg = 'Date/heure indisponible: merci de choisir un autre créneau .';
            if (dateError) {
                dateError.classList.remove('hidden');
                dateError.textContent = msg;
            } else {
                alert(msg);
            }
            return;
        }

        // plus d'enregistrement local

        if (robotMessage) {
            robotMessage.classList.remove('hidden');
            robotMessage.innerText = `Merci ${name} ! Votre réservation (${type}) le ${date} à ${time} a été enregistrée. Nous vous répondrons au plus vite.`;

            const mailto = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Confirmation de votre réservation')}&body=${encodeURIComponent(robotMessage.innerText)}`;
            

            // Lien et ouverture WhatsApp avec message prérempli
            const thesisLabel = thesisPlace === 'autre' && thesisPlaceOther ? thesisPlaceOther : thesisPlace;
            const buffetLabel = buffetPlace === 'autre' && buffetPlaceOther ? buffetPlaceOther : buffetPlace;
            const waText = encodeURIComponent(
                `Nouvelle réservation\nNom: ${name}\nEmail: ${email}\nType: ${type}\nDate: ${date}\nHeure: ${time}\nLieu thèse: ${thesisLabel || ''}\nLieu buffet: ${buffetLabel || ''}`
            );
            const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`;
            const waLink = document.createElement('div');
            waLink.innerHTML = `<p>Envoyer via WhatsApp: <a href="${waUrl}" target="_blank" rel="noopener">Ouvrir WhatsApp</a></p>`;
            robotMessage.appendChild(waLink);
            try {
                const win = window.open(waUrl, '_blank');
                if (!win) {
                    const a = document.createElement('a');
                    a.href = waUrl;
                    a.target = '_blank';
                    a.rel = 'noopener';
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                }
            } catch {}

            // Envoi au backend pour répondre automatiquement au client via WhatsApp Cloud API
            const autoReply = `Merci pour votre réservation ${name}. Nous vous répondrons au plus vite.`;
            try {
                fetch('http://localhost:3000/api/whatsapp/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ to: phone, message: autoReply })
                }).catch(()=>{});
            } catch {}

            // Marquer le créneau comme réservé après déclenchement des envois
            try {
                reservedSlots.push({ date, time });
                saveReservedSlots(reservedSlots);
            } catch {}
        }

        // Message automatique visuel (intégré du snippet)
        if (successAuto) {
            successAuto.classList.remove('hidden');
            setTimeout(()=>{ successAuto.classList.add('hidden'); }, 6000);
        }

        if (dateError) dateError.classList.add('hidden');

        form.reset();
    });

    // Afficher les champs "Autre" selon le choix
    const thesisPlaceEl = document.getElementById('thesisPlace');
    const thesisPlaceOtherWrap = document.getElementById('thesisPlaceOtherWrap');
    const thesisPlaceOtherInput = document.getElementById('thesisPlaceOther');
    const buffetPlaceEl = document.getElementById('buffetPlace');
    const buffetPlaceOtherWrap = document.getElementById('buffetPlaceOtherWrap');
    const buffetPlaceOtherInput = document.getElementById('buffetPlaceOther');

    function toggleOther(selectEl, wrapEl, inputEl){
        if (!selectEl || !wrapEl) return;
        const isOther = selectEl.value === 'autre';
        if (isOther) {
            wrapEl.classList.remove('hidden');
            wrapEl.style.display = 'block';
            if (inputEl) inputEl.setAttribute('required','');
        } else {
            wrapEl.classList.add('hidden');
            wrapEl.style.display = 'none';
            if (inputEl) { inputEl.removeAttribute('required'); inputEl.value=''; }
        }
    }

    if (thesisPlaceEl && thesisPlaceOtherWrap) {
        thesisPlaceEl.addEventListener('change', ()=> toggleOther(thesisPlaceEl, thesisPlaceOtherWrap, thesisPlaceOtherInput));
        // état initial
        toggleOther(thesisPlaceEl, thesisPlaceOtherWrap, thesisPlaceOtherInput);
    }
    if (buffetPlaceEl && buffetPlaceOtherWrap) {
        buffetPlaceEl.addEventListener('change', ()=> toggleOther(buffetPlaceEl, buffetPlaceOtherWrap, buffetPlaceOtherInput));
        // état initial
        toggleOther(buffetPlaceEl, buffetPlaceOtherWrap, buffetPlaceOtherInput);
    }

    if (sendPersonal) {
        sendPersonal.addEventListener('click', () => {
            const personalText = document.getElementById('personalText')?.value.trim();
            if (!personalText) return alert('Écris d\'abord un message.');
            const msgs = loadChat();
            msgs.push({ from: 'admin', text: personalText, at: new Date().toISOString() });
            saveChat(msgs);
            alert('Message personnalisé envoyé (simulé).');
            const area = document.getElementById('personalText');
            if (area) area.value = '';
        });
    }

    renderBookings();
})();

// (chat supprimé)


