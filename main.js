// Расширенная база данных пользователей профгруппы Дирекции связи
const usersDatabase = {
    'НСЭ': { pass: 'nse77', role: 'admin', name: 'НСЭ (Администратор)' },
    'НСТ': { pass: 'nst11', role: 'member', name: 'НСТ' },
    'НСТ1': { pass: 'nst12', role: 'member', name: 'НСТ1' },
    'НСК': { pass: 'nsk22', role: 'member', name: 'НСК' },
    'НСФЭ': { pass: 'nsfe33', role: 'member', name: 'НСФЭ' },
    'НСАО': { pass: 'nsao44', role: 'member', name: 'НСАО' },
    'НСДР': { pass: 'nsdr55', role: 'member', name: 'НСДР' },
    'ЦТУ': { pass: 'ctu66', role: 'member', name: 'ЦТУ' },
    'ППО': { pass: 'ppo77', role: 'member', name: 'ППО' }
};

// Дефолтные данные для главной страницы
const defaultMainData = [
    { id: 'events', title: 'События Дирекции', records: [{title:'Собрание профкома', date:'28.05.2026', text:'Обсуждение планов распределения путевок на летний период.'}] },
    { id: 'activities', title: 'Мероприятия дирекции', records: [{title:'Турнир по волейболу', date:'Июнь 2026', text:'Регистрация команд Дирекции связи открыта до конца недели.'}] },
    { id: 'vouchers', title: 'Путевки', records: [{title:'Санаторий "Курорт"', date:'Срочно', text:'Доступны льготные путевки для сотрудников и членов их семей.'}] }
];

if (!localStorage.getItem('mainPageData')) {
    localStorage.setItem('mainPageData', JSON.stringify(defaultMainData));
}

function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('active');
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
}

function renderContent() {
    const container = document.getElementById('dynamicContainer');
    if (!container) return;
    const data = JSON.parse(localStorage.getItem('mainPageData'));
    const role = localStorage.getItem('userRole') || 'guest';
    const isLogged = localStorage.getItem('isLogged') === 'true';
    
    container.innerHTML = '';
    data.forEach(block => {
        let blockHTML = `
            <section id="sec-${block.id}">
                <div class="section-title">
                    <span><i class="fa-solid fa-caret-right"></i> ${block.title}</span>
                    <button class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem; display:${role==='admin'?'inline-flex':'none'};" onclick="openRecordModal('${block.id}', '${block.title}')"><i class="fa-solid fa-plus"></i> Добавить запись</button>
                </div>
                <div class="grid-sections">
        `;
        block.records.forEach((rec, idx) => {
            blockHTML += `
                <div class="card">
                    <div style="position: absolute; top: 15px; right: 15px; display:${role==='admin'?'flex':'none'}; gap: 8px; z-index: 5;">
                        <button class="btn-delete" style="display:flex; position:static; background:#e0f2fe; color:#0369a1;" onclick="editRecord('${block.id}', ${idx})" title="Редактировать"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn-delete" style="display:flex; position:static;" onclick="deleteRecord('${block.id}', ${idx})" title="Удалить"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                    <span class="card-date">${rec.date}</span>
                    <h3>${rec.title}</h3>
                    <p>${rec.text}</p>
                </div>
            `;
        });
        blockHTML += `</div></section>`;
        container.innerHTML += blockHTML;
    });

    // УПРАВЛЕНИЕ ОТОБРАЖЕНИЕМ КНОПОК И ДОСТУПОМ
    const adminIndicator = document.getElementById('adminIndicator');
    const addBlockBtn = document.getElementById('addBlockBtn');
    const loginBtn = document.getElementById('loginBtn');
    const secretZoneBtn = document.getElementById('secretZoneBtn'); // Кнопка закрытого раздела

    // ИСПРАВЛЕНО: Кнопка закрытого раздела теперь ПОЛНОСТЬЮ СКРЫТА для неавторизованных пользователей
    if (isLogged) {
        if (secretZoneBtn) secretZoneBtn.style.display = 'inline-flex';
    } else {
        if (secretZoneBtn) secretZoneBtn.style.display = 'none';
    }

    if (role === 'admin') {
        if (adminIndicator) adminIndicator.style.display = 'inline-flex';
        if (addBlockBtn) addBlockBtn.style.display = 'inline-flex';
        if (loginBtn) loginBtn.style.display = 'none';
    } else {
        if (adminIndicator) adminIndicator.style.display = 'none';
        if (addBlockBtn) addBlockBtn.style.display = 'none';
        if (loginBtn) {
            loginBtn.style.display = 'inline-flex';
            if (isLogged) {
                loginBtn.textContent = 'Выйти (' + (localStorage.getItem('userName') || '') + ')';
                loginBtn.onclick = logout;
            } else {
                loginBtn.textContent = 'Войти';
                loginBtn.onclick = () => openModal('authModal');
            }
        }
    }
}

function processLogin() {
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value;
    if (usersDatabase[u] && usersDatabase[u].pass === p) {
        localStorage.setItem('userRole', usersDatabase[u].role);
        localStorage.setItem('userName', usersDatabase[u].name);
        localStorage.setItem('isLogged', 'true');
        closeModal('authModal');
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        window.location.reload();
    } else {
        if (document.getElementById('authError')) document.getElementById('authError').style.display = 'block';
    }
}

function logoutAdmin() { 
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('isLogged');
    window.location.reload(); 
}

function logout() { 
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    localStorage.removeItem('isLogged');
    window.location.reload(); 
}

function goToSecretZone() {
    if (localStorage.getItem('isLogged') === 'true') {
        window.location.href = 'secret.html';
    } else {
        openModal('authModal');
    }
}

let isEditing = false;
let editBlockId = '';
let editRecordIndex = null;

function openRecordModal(blockId, blockTitle) {
    isEditing = false;
    if (document.getElementById('targetBlockId')) document.getElementById('targetBlockId').value = blockId;
    if (document.getElementById('recordModalTitle')) document.getElementById('recordModalTitle').textContent = `Запись в: ${blockTitle}`;
    document.getElementById('recTitle').value = '';
    document.getElementById('recDate').value = '';
    document.getElementById('recText').value = '';
    openModal('addRecordModal');
}

function editRecord(blockId, index) {
    isEditing = true;
    editBlockId = blockId;
    editRecordIndex = index;
    let data = JSON.parse(localStorage.getItem('mainPageData'));
    const record = data.find(b => b.id === blockId).records[index];

    if (document.getElementById('recordModalTitle')) document.getElementById('recordModalTitle').textContent = `Редактирование записи`;
    document.getElementById('recTitle').value = record.title;
    document.getElementById('recDate').value = record.date;
    document.getElementById('recText').value = record.text;
    openModal('addRecordModal');
}

function saveNewRecord() {
    const title = document.getElementById('recTitle').value.trim();
    const date = document.getElementById('recDate').value.trim();
    const text = document.getElementById('recText').value.trim();
    if(!title || !text) return alert('Заполните поля!');
    
    let data = JSON.parse(localStorage.getItem('mainPageData'));
    if (isEditing) {
        data.find(b => b.id === editBlockId).records[editRecordIndex] = { title, date: date || 'Информация', text };
    } else {
        const bId = document.getElementById('targetBlockId').value;
        data.find(b => b.id === bId).records.unshift({ title, date: date || 'Информация', text });
    }
    localStorage.setItem('mainPageData', JSON.stringify(data));
    closeModal('addRecordModal');
    window.location.reload();
}

function deleteRecord(blockId, index) {
    if(!confirm('Удалить эту публикацию?')) return;
    let data = JSON.parse(localStorage.getItem('mainPageData'));
    data.find(b => b.id === blockId).records.splice(index, 1);
    localStorage.setItem('mainPageData', JSON.stringify(data));
    renderContent();
}

function saveNewBlock() {
    const title = document.getElementById('newBlockTitle').value.trim();
    if(!title) return;
    let data = JSON.parse(localStorage.getItem('mainPageData'));
    data.push({ id: 'block-' + Date.now(), title, records: [] });
    localStorage.setItem('mainPageData', JSON.stringify(data));
    window.location.reload();
}

const cursor = document.getElementById('cursor');
document.addEventListener('mousemove', (e) => {
    if(cursor) { cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px'; }
});
window.addEventListener('load', renderContent);
