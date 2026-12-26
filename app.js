/* =============================================================================
   点々と。 メインアプリケーションロジック Made by Sumogasbord with Google Gemini
   ============================================================================= */

const STORAGE_KEY = 'tabinode_v2_data';
const FEDI_SETTINGS_KEY = 'tabinode_v2_fedi_settings';
const SHARE_FIELDS_KEY = 'tabinode_v2_share_fields';

/**
 * 確定版 details スキーマ（全12キー）
 */
const DETAIL_KEYS = [
    'operator',
    'route',
    'type',
    'nickname',
    'id',
    'destination',
    'vehicle',
    'terminal',
    'track',
    'coach',
    'seat-class',
    'seat-number',
    'note'
];

/**
 * 移動種別ごとの入力フィールド定義（確定版マッピング）
 */
const TRANSIT_CATEGORIES = {
    rail: {
        label: '鉄道',
        emoji: '🚃',
        icon: 'fa-train',
        color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
        badge: 'bg-emerald-600 text-white',
        fields: {
            operator:      { label: '運行会社', placeholder: '例：JR東海 / 東京メトロ' },
            route:         { label: '路線', placeholder: '例：東海道新幹線 / 銀座線' },
            type:          { label: '種別 ※新幹線・種別非表示の場合は入力不要', placeholder: '例：特急 / 快速 / 普通' },
            nickname:      { label: '愛称', placeholder: '例：のぞみ / ソニック' },
            id:            { label: '列車番号・便番号', placeholder: '例：13号 / 1234M' },
            destination:   { label: '行き先', placeholder: '例：新大阪 / 浅草2番線' },
            vehicle:       { label: '使用車両', placeholder: '例：N700S / 883系' },
            track:         { label: 'のりば', placeholder: '例：4 / 0A' },
            'seat-class':  { label: '座席種別', placeholder: '例：グリーン / 指定席 / 自由席' },
            coach:         { label: '号車', placeholder: '例：3' },
            'seat-number': { label: '座席・部屋番号', placeholder: '例：8番A席' },
            note:          { label: '備考', placeholder: '例：海側座席・車内販売なし', full: true }
        }
    },
    air: {
        label: '航空機',
        emoji: '✈️',
        icon: 'fa-plane',
        color: 'text-sky-700 bg-sky-50 border-sky-200',
        badge: 'bg-sky-600 text-white',
        fields: {
            operator:      { label: '運航会社', placeholder: '例：JAL / スターフライヤー' },
            id:            { label: '便名', placeholder: '例：JL665 / SFJ051' },
            destination:   { label: '行き先', placeholder: '例：東京・羽田 / 福岡' },
            vehicle:       { label: '使用機材', placeholder: '例：B787-8 / A320neo' },
            terminal:      { label: 'ターミナル', placeholder: '例：1 / 国内線' },
            track:         { label: '搭乗口', placeholder: '例：12 / 3' },
            'seat-class':  { label: '座席クラス', placeholder: '例：クラスJ / エコノミー' },
            'seat-number': { label: '座席番号', placeholder: '例：14K / 21A' },
            note:          { label: '備考', placeholder: '例：窓側・事前チェックイン済', full: true }
        }
    },
    bus: {
        label: 'バス',
        emoji: '🚌',
        icon: 'fa-bus',
        color: 'text-amber-700 bg-amber-50 border-amber-200',
        badge: 'bg-amber-600 text-white',
        fields: {
            operator:      { label: '運行会社', placeholder: '例：西鉄バス / 大分バス' },
            route:         { label: '路線 ※任意', placeholder: '例：天神～福岡空港国際線 / 大分⇔福岡線' },
            type:          { label: '種別 ※任意', placeholder: '例：ノンストップ / 急行' },
            nickname:      { label: '愛称 ※任意', placeholder: '例：とよのくに号' },
            id:            { label: '系統番号', placeholder: '例：3 / D75' },
            destination:   { label: '行き先', placeholder: '例：西鉄天神高速バスターミナル / 大分新川' },
            vehicle:       { label: '車両番号', placeholder: '例：(ア)0205 / 12345 / 大分 200 あ 12-34' },
            track:         { label: 'のりば', placeholder: '例：3' },
            'seat-class':  { label: '座席種別 ※高速・特急系の場合', placeholder: '例：指定席 / 自由席' },
            coach:         { label: '号車 ※増車があった場合', placeholder: '例：1' },
            'seat-number': { label: '座席番号', placeholder: '例：4A' },
            note:          { label: '備考', placeholder: '例：USB電源あり', full: true }
        }
    },
    ferry: {
        label: 'フェリー',
        emoji: '⛴️',
        icon: 'fa-ship',
        color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
        badge: 'bg-indigo-600 text-white',
        fields: {
            operator:      { label: '運行会社', placeholder: '例：商船三井さんふらわあ / 宇和島運輸' },
            vehicle:       { label: '船名', placeholder: '例：さんふらわあ くれない / あかつき丸' },
            destination:   { label: '行き先', placeholder: '例：大阪南港 / 八幡浜港' },
            terminal:      { label: 'ターミナル', placeholder: '例：さんふらわあFT' },
            'seat-class':  { label: '等級・客室', placeholder: '例：ツーリスト / 2等' },
            'seat-number': { label: '座席・部屋番号', placeholder: '例：612号室' },
            note:          { label: '備考', placeholder: '例：出航30分前までに乗船手続き', full: true }
        }
    },
    other: {
        label: '徒歩・車他',
        emoji: '🚶',
        icon: 'fa-person-walking',
        color: 'text-slate-700 bg-slate-100 border-slate-300',
        badge: 'bg-slate-600 text-white',
        fields: {
            route: { label: '道路名', placeholder: '例：東名高速道路 / 国道2号 / 徒歩' },
            note:  { label: '備考', placeholder: '例：レンタカー移動・所要約20分', full: true }
        }
    }
};

// アプリ状態
let state = {
    title: '',
    date: '',
    note: '',
    nodes: [],
    legs: [],
    hashtags: []
};

// Fediverse設定
let fediSettings = {
    type: 'misskey',
    domain: 'misskey.io'
};

// シェア投稿項目設定（細分化版）
const SHARE_FIELD_DEFS = [
    { key: 'operator',  label: '運行会社' },
    { key: 'route',     label: '路線' },
    { key: 'typeNick',  label: '種別・愛称' },
    { key: 'id',        label: '列車・便番号' },
    { key: 'destination', label: '行き先' },
    { key: 'vehicle',   label: '車両・機材・船名' },
    { key: 'time',      label: '発着時刻' },
    { key: 'terminal',  label: 'ターミナル・のりば' },
    { key: 'coach',     label: '号車' },
    { key: 'seatClass', label: '座席種別・等級' },
    { key: 'seatNum',   label: '座席・部屋番号' },
    { key: 'note',      label: '備考' }
];

let shareFieldSettings = {
    operator:  true,
    route:     true,
    typeNick:  true,
    id:        true,
    destination: true,
    vehicle:   true,
    time:      false,
    terminal:  false,
    coach:     false,
    seatClass: false,
    seatNum:   false,
    note:      true
};

let editingNodeIndex = null;
let editingLegIndex = null;
let currentSelectedCategory = 'rail';
let currentShareLegIndex = null;

/**
 * ヘルパー：空ノード・空区間生成
 */
function createEmptyNode(name = '', memo = '') {
    return {
        id: 'node_' + Math.random().toString(36).slice(2, 9),
        name,
        memo
    };
}

function createEmptyLeg(mode = 'rail', depTime = '', arrTime = '', depDate = '', arrDate = '') {
    const details = {};
    DETAIL_KEYS.forEach(k => { details[k] = ''; });
    return {
        id: 'leg_' + Math.random().toString(36).slice(2, 9),
        mode,
        depDate,
        depTime,
        arrDate,
        arrTime,
        cost: 0,
        details
    };
}

/**
 * 初期化
 */
window.addEventListener('DOMContentLoaded', () => {
    loadFediSettings();
    loadShareFieldSettings();
    loadState();

    if (!state.nodes || state.nodes.length < 2) {
        initEmptyItinerary();
    } else {
        renderAll();
    }
});

function initEmptyItinerary() {
    state = {
        title: '',
        date: new Date().toISOString().split('T')[0],
        note: '',
        nodes: [
            createEmptyNode('', ''),
            createEmptyNode('', '')
        ],
        legs: [
            createEmptyLeg('rail', '', '')
        ],
        hashtags: [
            { tag: '#旅の記録', active: true },
            { tag: '#乗りつぶし', active: false },
            { tag: '#移動中', active: true }
        ]
    };
    renderAll();
}

/**
 * ローカルストレージ保存・読込
 */
function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
        console.error('Save error:', e);
    }
}

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.nodes)) {
                state = parsed;
                if (!Array.isArray(state.hashtags)) {
                    state.hashtags = [
                        { tag: '#旅の記録', active: true },
                        { tag: '#乗りつぶし', active: false }
                    ];
                }
            }
        }
    } catch (e) {
        console.error('Load error:', e);
    }
}

function loadFediSettings() {
    try {
        const raw = localStorage.getItem(FEDI_SETTINGS_KEY);
        if (raw) {
            fediSettings = { ...fediSettings, ...JSON.parse(raw) };
        }
    } catch (e) {}
}

function saveFediSettings() {
    const rawDomain = document.getElementById('fedi-domain-input').value.trim();
    fediSettings.domain = rawDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
    localStorage.setItem(FEDI_SETTINGS_KEY, JSON.stringify(fediSettings));
    updateFediverseButtonUI();
}

function loadShareFieldSettings() {
    try {
        const raw = localStorage.getItem(SHARE_FIELDS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.service !== undefined) {
                parsed.operator = parsed.service;
                parsed.route = parsed.service;
                parsed.typeNick = parsed.service;
                parsed.id = parsed.service;
                delete parsed.service;
            }
            shareFieldSettings = { ...shareFieldSettings, ...parsed };
        }
    } catch (e) {}
}

function saveShareFieldSettings() {
    try {
        localStorage.setItem(SHARE_FIELDS_KEY, JSON.stringify(shareFieldSettings));
    } catch (e) {}
}

/**
 * 所要時間の計算
 */
function calcDurationText(depTime, arrTime, depDate = '', arrDate = '') {
    if (!depTime || !arrTime) return '';

    let diffMin = 0;
    if (depDate && arrDate) {
        const start = new Date(`${depDate}T${depTime}`);
        const end = new Date(`${arrDate}T${arrTime}`);
        if (isNaN(start.getTime()) || isNaN(end.getTime())) return '';
        diffMin = Math.round((end - start) / 60000);
        if (diffMin <= 0) return '';
    } else {
        const [dh, dm] = depTime.split(':').map(Number);
        const [ah, am] = arrTime.split(':').map(Number);
        if (isNaN(dh) || isNaN(dm) || isNaN(ah) || isNaN(am)) return '';

        diffMin = (ah * 60 + am) - (dh * 60 + dm);
        if (diffMin < 0) diffMin += 24 * 60;
        if (diffMin === 0) return '';
    }

    const h = Math.floor(diffMin / 60);
    const m = diffMin % 60;
    if (h > 0 && m > 0) return `${h}時間${m}分`;
    if (h > 0) return `${h}時間`;
    return `${m}分`;
}

/**
 * 全体描画
 */
function renderAll() {
    document.getElementById('trip-title').value = state.title || '';
    document.getElementById('trip-date').value = state.date || '';
    document.getElementById('trip-note').value = state.note || '';

    renderTimeline();
    updateSummary();
    saveState();
}

function updateTripMeta() {
    state.title = document.getElementById('trip-title').value;
    state.date = document.getElementById('trip-date').value;
    state.note = document.getElementById('trip-note').value;
    saveState();
}

function updateSummary() {
    document.getElementById('summary-nodes').textContent = state.nodes.length;
    document.getElementById('summary-legs').textContent = state.legs.length;
    const totalCost = state.legs.reduce((sum, leg) => sum + (Number(leg.cost) || 0), 0);
    document.getElementById('summary-cost').textContent = `¥${totalCost.toLocaleString()}`;
}

/**
 * タイムライン描画
 */
function renderTimeline() {
    const container = document.getElementById('timeline-container');
    let html = '';

    for (let i = 0; i < state.nodes.length; i++) {
        const node = state.nodes[i];
        const isFirst = i === 0;
        const isLast = i === state.nodes.length - 1;

        let badgeLabel = '経由地';
        let ringClass = 'border-teal-500 bg-white text-teal-600';
        if (isFirst) {
            badgeLabel = '出発地';
            ringClass = 'border-emerald-600 bg-emerald-600 text-white';
        } else if (isLast) {
            badgeLabel = '目的地';
            ringClass = 'border-rose-600 bg-rose-600 text-white';
        }

        html += `
            <div class="node-box relative flex items-start gap-3 sm:gap-4">
                <div class="flex flex-col items-center shrink-0 w-9 pt-2">
                    <div class="w-8 h-8 rounded-full border-2 ${ringClass} flex items-center justify-center shadow-xs z-10 font-bold text-xs">
                        ${isFirst ? '<i class="fa-solid fa-play text-[10px] ml-0.5"></i>' : (isLast ? '<i class="fa-solid fa-flag-checkered text-xs"></i>' : (i + 1))}
                    </div>
                </div>

                <div onclick="openNodeModal(${i})" class="flex-1 bg-white hover:bg-slate-50/90 rounded-2xl border border-slate-200/90 hover:border-teal-400 p-3.5 sm:p-4 shadow-2xs transition cursor-pointer group">
                    <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2 mb-1">
                                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${isFirst ? 'bg-emerald-100 text-emerald-800' : (isLast ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600')}">
                                    ${badgeLabel}
                                </span>
                            </div>
                            <h3 class="text-base sm:text-lg font-bold ${node.name ? 'text-slate-800' : 'text-slate-400 italic'} truncate">
                                ${node.name ? escapeHtml(node.name) : '（地点名をクリックして入力）'}
                            </h3>
                            ${node.memo ? `<p class="text-xs text-slate-500 mt-1 flex items-center gap-1.5"><i class="fa-regular fa-note-sticky text-slate-400"></i>${escapeHtml(node.memo)}</p>` : ''}
                        </div>

                        <div class="flex items-center gap-1 shrink-0 hide-in-shot" onclick="event.stopPropagation()">
                            <button onclick="openNodeModal(${i})" class="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition" title="地点を編集">
                                <i class="fa-solid fa-pen text-xs"></i>
                            </button>
                            ${state.nodes.length > 2 ? `
                                <button onclick="deleteNode(${i})" class="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition" title="この地点を削除">
                                    <i class="fa-solid fa-trash-can text-xs"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;

        if (i < state.legs.length) {
            const leg = state.legs[i];
            const modeKey = leg.mode || leg.category || 'rail';
            const cat = TRANSIT_CATEGORIES[modeKey] || TRANSIT_CATEGORIES.rail;
            const d = leg.details || {};

            const destStr = d.destination ? (/[行]$/.test(d.destination) ? d.destination : `${d.destination}行`) : '';
            const primaryParts = [d.operator, d.route, d.type, d.nickname, d.id, destStr].filter(Boolean);
            const primaryTitle = primaryParts.length > 0 ? primaryParts.join(' ') : `${cat.label}で移動`;

            const formatShortDate = (dStr) => {
                if (!dStr) return '';
                const parts = dStr.split('-');
                return parts.length === 3 ? `${Number(parts[1])}/${Number(parts[2])} ` : '';
            };

            const durationText = calcDurationText(leg.depTime, leg.arrTime, leg.depDate, leg.arrTime ? leg.arrDate : '');
            let timeBadgeHtml = '';
            if (leg.depDate || leg.depTime || leg.arrDate || leg.arrTime) {
                const depPart = `${formatShortDate(leg.depDate)}${escapeHtml(leg.depTime || '')}`.trim();
                const arrPart = `${formatShortDate(leg.arrDate)}${escapeHtml(leg.arrTime || '')}`.trim();
                const depStr = depPart ? `${depPart} 発` : '';
                const arrStr = arrPart ? `${arrPart} 着` : '';
                const arrow = (depStr && arrStr) ? ' → ' : '';
                const dur = durationText ? ` <span class="text-teal-700 font-bold">(${durationText})</span>` : '';
                timeBadgeHtml = `
                    <div class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200/80">
                        <i class="fa-regular fa-clock text-teal-600"></i>
                        <span>${depStr}${arrow}${arrStr}${dur}</span>
                    </div>
                `;
            }

            const chips = [];
            if (d.vehicle) chips.push({ label: cat.fields.vehicle?.label || '車両/機材', val: d.vehicle });
            if (d.terminal) chips.push({ label: 'ターミナル', val: d.terminal });
            if (d.track) chips.push({ label: cat.fields.track?.label || 'のりば', val: d.track });
            if (d.coach) chips.push({ label: '号車', val: d.coach });
            if (d['seat-class']) chips.push({ label: cat.fields['seat-class']?.label || '座席種別', val: d['seat-class'] });
            if (d['seat-number']) chips.push({ label: '席番', val: d['seat-number'] });
            if (Number(leg.cost) > 0) chips.push({ label: '運賃', val: `¥${Number(leg.cost).toLocaleString()}` });

            html += `
                <div class="relative flex items-stretch gap-3 sm:gap-4 my-1">
                    <div class="flex flex-col items-center shrink-0 w-9">
                        <div class="w-0.5 flex-1 bg-slate-300"></div>
                        <div class="w-7 h-7 rounded-full ${cat.badge} flex items-center justify-center text-xs shadow-xs my-1">
                            <i class="fa-solid ${cat.icon}"></i>
                        </div>
                        <div class="w-0.5 flex-1 bg-slate-300"></div>
                    </div>

                    <div class="flex-1 py-2">
                        <div onclick="openLegModal(${i})" class="leg-card bg-white hover:bg-slate-50/90 rounded-2xl border border-slate-200 hover:border-teal-400 p-3.5 sm:p-4 shadow-2xs transition cursor-pointer">
                            <div class="flex flex-wrap items-start justify-between gap-2">
                                <div class="space-y-1.5 flex-1 min-w-0">
                                    <div class="flex flex-wrap items-center gap-2">
                                        <span class="text-[11px] font-bold px-2 py-0.5 rounded-md border ${cat.color}">
                                            ${cat.label}
                                        </span>
                                        ${timeBadgeHtml}
                                    </div>

                                    <div class="font-bold text-sm sm:text-base text-slate-800 break-words">
                                        ${escapeHtml(primaryTitle)}
                                    </div>

                                    ${chips.length > 0 ? `
                                        <div class="flex flex-wrap gap-1.5 pt-0.5">
                                            ${chips.map(c => `
                                                <span class="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200/70">
                                                    <span class="text-slate-400">${escapeHtml(c.label)}:</span>
                                                    <strong class="font-semibold">${escapeHtml(c.val)}</strong>
                                                </span>
                                            `).join('')}
                                        </div>
                                    ` : ''}

                                    ${d.note ? `
                                        <p class="text-xs text-slate-600 bg-amber-50/70 border border-amber-200/60 rounded-lg px-2.5 py-1.5 mt-1">
                                            <i class="fa-solid fa-circle-info text-amber-500 mr-1"></i>${escapeHtml(d.note)}
                                        </p>
                                    ` : ''}
                                </div>

                                <div class="flex items-center gap-1 shrink-0 hide-in-shot" onclick="event.stopPropagation()">
                                    <button onclick="openShareModal(${i})" class="px-2.5 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-600 text-teal-700 hover:text-white border border-teal-200 hover:border-teal-600 text-xs font-bold transition flex items-center gap-1" title="この移動をSNSでシェア">
                                        <i class="fa-solid fa-share-nodes"></i>
                                        <span class="hidden sm:inline">シェア</span>
                                    </button>
                                    <button onclick="openLegModal(${i})" class="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition" title="移動情報を編集">
                                        <i class="fa-solid fa-pen text-xs"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="flex justify-center mt-2 hide-in-shot">
                            <button onclick="insertLegAt(${i})" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-slate-400 hover:text-teal-700 hover:bg-teal-50 border border-transparent hover:border-teal-200 transition">
                                <i class="fa-solid fa-plus text-[9px]"></i>
                                <span>ここに経由地・区間を挿入</span>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    container.innerHTML = html;
}

/**
 * 行程の追加・挿入・削除ロジック
 */
function prependLeg() {
    state.nodes.unshift(createEmptyNode('', ''));
    state.legs.unshift(createEmptyLeg('rail', '', ''));
    renderAll();
    openNodeModal(0);
    showToast('先頭に新しい出発地と移動区間を追加しました');
}

function appendLeg() {
    state.nodes.push(createEmptyNode('', ''));
    state.legs.push(createEmptyLeg('rail', '', ''));
    renderAll();
    openLegModal(state.legs.length - 1);
}

function insertLegAt(legIndex) {
    state.nodes.splice(legIndex + 1, 0, createEmptyNode('', ''));
    state.legs.splice(legIndex + 1, 0, createEmptyLeg('rail', '', ''));
    renderAll();
    openNodeModal(legIndex + 1);
    showToast('途中に新しい経由地を挿入しました');
}

function deleteNode(nodeIndex) {
    if (state.nodes.length <= 2) return;
    const nodeName = state.nodes[nodeIndex].name || 'この地点';
    openConfirmModal(
        '地点の削除',
        `「${nodeName}」を削除しますか？前後の移動区間は自動的に再連結されます。`,
        () => {
            if (nodeIndex === 0) {
                state.nodes.shift();
                state.legs.shift();
            } else if (nodeIndex === state.nodes.length - 1) {
                state.nodes.pop();
                state.legs.pop();
            } else {
                state.nodes.splice(nodeIndex, 1);
                state.legs.splice(nodeIndex, 1);
            }
            renderAll();
            showToast('地点を削除しました');
        }
    );
}

/**
 * モーダル1: 地点（Node）編集
 */
function openNodeModal(index) {
    editingNodeIndex = index;
    const node = state.nodes[index];
    const isFirst = index === 0;
    const isLast = index === state.nodes.length - 1;
    const roleLabel = isFirst ? '出発地' : (isLast ? '目的地' : `経由地 #${index + 1}`);

    document.getElementById('node-modal-title').textContent = `${roleLabel}の編集`;
    document.getElementById('node-name-input').value = node.name || '';
    document.getElementById('node-memo-input').value = node.memo || '';

    const modal = document.getElementById('node-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => document.getElementById('node-name-input').focus(), 50);
}

function closeNodeModal() {
    const modal = document.getElementById('node-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    editingNodeIndex = null;
}

function saveNodeEdit() {
    if (editingNodeIndex === null) return;
    const node = state.nodes[editingNodeIndex];
    node.name = document.getElementById('node-name-input').value.trim();
    node.memo = document.getElementById('node-memo-input').value.trim();
    closeNodeModal();
    renderAll();
    showToast('地点情報を保存しました');
}

/**
 * モーダル2: 移動区間（Leg）編集
 */
function openLegModal(index) {
    editingLegIndex = index;
    const leg = state.legs[index];
    const fromName = state.nodes[index]?.name || '出発地';
    const toName = state.nodes[index + 1]?.name || '目的地';

    document.getElementById('leg-modal-title').textContent = `移動編集: ${fromName} ➔ ${toName}`;
    document.getElementById('leg-dep-date').value = leg.depDate || state.date || '';
    document.getElementById('leg-dep-time').value = leg.depTime || '';
    document.getElementById('leg-arr-date').value = leg.arrDate || leg.depDate || state.date || '';
    document.getElementById('leg-arr-time').value = leg.arrTime || '';
    document.getElementById('leg-cost').value = leg.cost || '';

    const modeKey = leg.mode || leg.category || 'rail';
    selectLegCategory(modeKey, leg.details || {});

    const modal = document.getElementById('leg-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeLegModal() {
    const modal = document.getElementById('leg-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    editingLegIndex = null;
}

function selectLegCategory(catKey, existingDetails = null) {
    currentSelectedCategory = catKey;

    const currentValues = existingDetails ? { ...existingDetails } : {};
    if (!existingDetails) {
        DETAIL_KEYS.forEach(k => {
            const el = document.getElementById(`detail-field-${k}`);
            if (el) currentValues[k] = el.value;
        });
    }

    document.querySelectorAll('.cat-btn').forEach(btn => {
        const isSelected = btn.dataset.cat === catKey;
        btn.className = `cat-btn flex flex-col items-center justify-center py-2 px-1 rounded-xl border text-xs font-bold transition ${
            isSelected
                ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
        }`;
    });

    const catDef = TRANSIT_CATEGORIES[catKey] || TRANSIT_CATEGORIES.rail;
    const container = document.getElementById('dynamic-details-container');
    let fieldsHtml = '';

    const fieldOrder = [...DETAIL_KEYS];
    const coachIndex = fieldOrder.indexOf('coach');
    fieldOrder.splice(coachIndex, 2, 'seat-class', 'coach');

    fieldOrder.forEach(key => {
        const fieldSpec = catDef.fields[key];
        if (!fieldSpec) return;

        const val = currentValues[key] || '';
        const colSpan = fieldSpec.full ? 'sm:col-span-2' : '';

        fieldsHtml += `
            <div class="${colSpan}">
                <label class="block text-[11px] font-bold text-slate-600 mb-1">${escapeHtml(fieldSpec.label)}</label>
                <input type="text" id="detail-field-${key}" value="${escapeHtml(val)}" placeholder="${escapeHtml(fieldSpec.placeholder)}"
                    class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 focus:outline-none">
            </div>
        `;
    });

    container.innerHTML = fieldsHtml;
}

function saveLegEdit() {
    if (editingLegIndex === null) return;
    const leg = state.legs[editingLegIndex];
    leg.mode = currentSelectedCategory;
    leg.depDate = document.getElementById('leg-dep-date').value;
    leg.depTime = document.getElementById('leg-dep-time').value;
    leg.arrDate = document.getElementById('leg-arr-date').value;
    leg.arrTime = document.getElementById('leg-arr-time').value;
    leg.cost = Number(document.getElementById('leg-cost').value) || 0;

    const newDetails = {};
    DETAIL_KEYS.forEach(k => {
        const el = document.getElementById(`detail-field-${k}`);
        newDetails[k] = el ? el.value.trim() : '';
    });
    leg.details = newDetails;

    closeLegModal();
    renderAll();
    showToast('移動情報を保存しました');
}

/**
 * モーダル3: SNS実況シェア
 */
function openShareModal(legIndex) {
    currentShareLegIndex = legIndex;

    const domainInput = document.getElementById('fedi-domain-input');
    if (domainInput) domainInput.value = fediSettings.domain;
    updateFediTypeToggleUI();
    updateFediverseButtonUI();

    renderShareFieldToggles();
    renderHashtagPills();
    generateShareText();

    const modal = document.getElementById('share-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        modal.style.display = 'flex';
    }
}

function closeShareModal() {
    const modal = document.getElementById('share-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        modal.style.display = 'none';
    }
    currentShareLegIndex = null;
}

function renderShareFieldToggles() {
    const container = document.getElementById('share-fields-toggles');
    container.innerHTML = SHARE_FIELD_DEFS.map(item => {
        const active = !!shareFieldSettings[item.key];
        return `
            <button type="button" onclick="toggleShareField('${item.key}')"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold transition ${
                    active
                        ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                        : 'bg-white text-slate-500 border-slate-300 hover:bg-slate-100'
                }">
                <i class="fa-solid ${active ? 'fa-check' : 'fa-plus'} text-[10px]"></i>
                <span>${escapeHtml(item.label)}</span>
            </button>
        `;
    }).join('');
}

function toggleShareField(key) {
    shareFieldSettings[key] = !shareFieldSettings[key];
    saveShareFieldSettings();
    renderShareFieldToggles();
    generateShareText();
}

function renderHashtagPills() {
    const container = document.getElementById('hashtag-pills');
    if (!state.hashtags || state.hashtags.length === 0) {
        container.innerHTML = '<span class="text-[11px] text-slate-400">登録されたハッシュタグはありません</span>';
        return;
    }
    container.innerHTML = state.hashtags.map((item, idx) => `
        <div class="inline-flex items-center rounded-full border text-xs font-semibold transition ${
            item.active
                ? 'bg-teal-600 text-white border-teal-600'
                : 'bg-white text-slate-500 border-slate-300'
        }">
            <button type="button" onclick="toggleHashtag(${idx})" class="px-2.5 py-1 flex items-center gap-1">
                <i class="fa-solid ${item.active ? 'fa-check' : 'fa-plus'} text-[10px]"></i>
                <span>${escapeHtml(item.tag)}</span>
            </button>
            <button type="button" onclick="removeHashtag(${idx})" class="pr-2 pl-0.5 py-1 opacity-70 hover:opacity-100" title="タグを削除">
                <i class="fa-solid fa-xmark text-[10px]"></i>
            </button>
        </div>
    `).join('');
}

function toggleHashtag(idx) {
    state.hashtags[idx].active = !state.hashtags[idx].active;
    saveState();
    renderHashtagPills();
    generateShareText();
}

function addHashtag() {
    const input = document.getElementById('new-hashtag-input');
    let raw = input.value.trim().replace(/\s+/g, '_');
    if (!raw) return;
    if (!raw.startsWith('#') && !raw.startsWith('＃')) {
        raw = '#' + raw;
    }
    if (!state.hashtags.some(h => h.tag === raw)) {
        state.hashtags.push({ tag: raw, active: true });
        saveState();
    }
    input.value = '';
    renderHashtagPills();
    generateShareText();
}

function removeHashtag(idx) {
    state.hashtags.splice(idx, 1);
    saveState();
    renderHashtagPills();
    generateShareText();
}

function generateShareText() {
    if (currentShareLegIndex === null) return;
    const leg = state.legs[currentShareLegIndex];
    const fromNode = state.nodes[currentShareLegIndex] || {};
    const toNode = state.nodes[currentShareLegIndex + 1] || {};
    const modeKey = leg.mode || leg.category || 'rail';
    const cat = TRANSIT_CATEGORIES[modeKey] || TRANSIT_CATEGORIES.rail;
    const d = leg.details || {};

    const fromName = fromNode.name || '出発地';
    const toName = toNode.name || '目的地';

    const operatorParts = [];
    if (shareFieldSettings.operator && d.operator) operatorParts.push(d.operator);
    if (shareFieldSettings.route && d.route) operatorParts.push(d.route);

    const serviceParts = [];
    if (shareFieldSettings.typeNick) {
        if (d.type) serviceParts.push(d.type);
        if (d.nickname) serviceParts.push(d.nickname);
    }
    if (shareFieldSettings.id && d.id) serviceParts.push(d.id);
　　if (shareFieldSettings.destination && d.destination) {
    const destStr = /[行]$/.test(d.destination) ? d.destination : `${d.destination}行`;
    serviceParts.push(destStr);
}

    const hasOperatorFlag = shareFieldSettings.operator || shareFieldSettings.route;
    const hasAnyServiceFlag = shareFieldSettings.typeNick || shareFieldSettings.id || shareFieldSettings.destination;
    const operatorLine = hasOperatorFlag && operatorParts.length > 0 ? `${operatorParts.join(' / ')}` : '';
    const serviceLine = hasAnyServiceFlag && serviceParts.length > 0 ? `${serviceParts.join(' ')}` : '';
    const serviceStr = [operatorLine, serviceLine].filter(Boolean).join('\n');
    const vehicleStr = (shareFieldSettings.vehicle && d.vehicle) ? `（${d.vehicle}）` : '';

    const transitInfoText = `${serviceStr}${vehicleStr}`.trim();

    let timeLine = '';
    if (shareFieldSettings.time) {
        const fmtD = (dStr) => {
            if (!dStr) return '';
            const p = dStr.split('-');
            return p.length === 3 ? `${Number(p[1])}/${Number(p[2])} ` : '';
        };
        const depPart = `${fmtD(leg.depDate)}${leg.depTime || ''}`.trim();
        const arrPart = `${fmtD(leg.arrDate)}${leg.arrTime || ''}`.trim();
        const depStr = depPart ? `${depPart}発` : '';
        const arrStr = arrPart ? `${arrPart}着` : '';
        if (depStr || arrStr) {
            timeLine = `🕒 ${[depStr, arrStr].filter(Boolean).join(' → ')}`;
        }
    }

    const detailParts = [];
    if (shareFieldSettings.terminal) {
        if (d.terminal) detailParts.push(d.terminal);
        if (d.track) detailParts.push(d.track);
    }
    if (shareFieldSettings.coach && d.coach) {
        detailParts.push(d.coach);
    }
    if (shareFieldSettings.seatClass && d['seat-class']) {
        detailParts.push(d['seat-class']);
    }
    if (shareFieldSettings.seatNum && d['seat-number']) {
        detailParts.push(d['seat-number']);
    }
    const seatLine = detailParts.length > 0 ? `\n💺 ${detailParts.join(' / ')}` : '';

    const noteLine = (shareFieldSettings.note && d.note) ? `\n📝 ${d.note}` : '';

    const modeEmoji = cat.emoji || '🚃';
    const transitRow = transitInfoText ? `\n${modeEmoji} ${transitInfoText}` : '';
    const body = `${timeLine}${transitRow}\n${fromName} ➔ ${toName}${seatLine}${noteLine}`;

    const activeTags = state.hashtags.filter(h => h.active).map(h => h.tag).join(' ');
    const fullText = activeTags ? `${body}\n${activeTags}` : body;

    document.getElementById('share-textarea').value = fullText;
    updateShareCharCount();
}

function updateShareCharCount() {
    const len = document.getElementById('share-textarea').value.length;
    document.getElementById('share-char-count').textContent = `${len} 文字`;
}

function setFediType(type) {
    fediSettings.type = type;
    updateFediTypeToggleUI();
    saveFediSettings();
}

function applyFediPreset(type, domain) {
    fediSettings.type = type;
    fediSettings.domain = domain;
    document.getElementById('fedi-domain-input').value = domain;
    updateFediTypeToggleUI();
    saveFediSettings();
}

function updateFediTypeToggleUI() {
    const isMisskey = fediSettings.type === 'misskey';
    const btnMk = document.getElementById('fedi-type-misskey');
    const btnMstdn = document.getElementById('fedi-type-mastodon');
    btnMk.className = `px-2.5 py-1 rounded-md transition ${isMisskey ? 'bg-lime-500 text-white' : 'text-slate-600 hover:bg-slate-100'}`;
    btnMstdn.className = `px-2.5 py-1 rounded-md transition ${!isMisskey ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`;
}

function updateFediverseButtonUI() {
    const domain = fediSettings.domain || 'misskey.io';
    const softwareLabel = fediSettings.type === 'misskey' ? 'Misskey' : 'Mastodon';
    document.getElementById('btn-post-fedi-label').textContent = `${softwareLabel} (${domain}) に投稿する`;
}

function shareToFediverse() {
    const text = document.getElementById('share-textarea').value;
    const domain = (fediSettings.domain || 'misskey.io').trim();
    const encoded = encodeURIComponent(text);
    const url = `https://${domain}/share?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
}

function shareToX() {
    const text = document.getElementById('share-textarea').value;
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
}

function copyShareText() {
    const textarea = document.getElementById('share-textarea');
    textarea.select();
    textarea.setSelectionRange(0, 99999);
    try {
        document.execCommand('copy');
        showToast('投稿文面をクリップボードにコピーしました');
    } catch (e) {
        showToast('コピーに失敗しました');
    }
}

/**
 * =========================================================
 * スクリーンショット生成・共有保存機能（印刷機能の代替）
 * =========================================================
 */
let latestScreenshotBlob = null;
let latestScreenshotDataUrl = null;
let latestScreenshotFilename = 'itinerary.png';

async function captureScreenshot() {
    if (typeof html2canvas === 'undefined') {
        showToast('画像生成ライブラリの読み込み中です。少し待って再度お試しください');
        return;
    }

    const target = document.getElementById('capture-area');
    showToast('スクリーンショットを生成中...');

    // 編集ボタンなどを一時的に非表示
    target.classList.add('capturing-screenshot');

    try {
        const canvas = await html2canvas(target, {
            scale: 2,
            backgroundColor: '#f1f5f9',
            useCORS: true,
            logging: false
        });

        latestScreenshotDataUrl = canvas.toDataURL('image/png');
        latestScreenshotFilename = `${(state.title || 'itinerary').replace(/[\\/:*?"<>|]/g, '_')}.png`;

        canvas.toBlob((blob) => {
            latestScreenshotBlob = blob;
        }, 'image/png');

        document.getElementById('screenshot-preview-img').src = latestScreenshotDataUrl;
        const shareBtn = document.getElementById('screenshot-share-btn');
        shareBtn.onclick = () => shareScreenshotImage();

        const modal = document.getElementById('screenshot-modal');
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    } catch (err) {
        console.error('Screenshot error:', err);
        showToast('スクリーンショットの生成に失敗しました');
    } finally {
        target.classList.remove('capturing-screenshot');
    }
}

async function shareScreenshotImage() {
    // 1. Android等のスマホ向け：Web Share API（ファイル共有シート）
    if (latestScreenshotBlob && navigator.canShare) {
        try {
            const file = new File([latestScreenshotBlob], latestScreenshotFilename, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: state.title || '旅程タイムライン'
                });
                return;
            }
        } catch (e) {
            if (e.name === 'AbortError') return;
            console.warn('Web Share image fallback:', e);
        }
    }

    // 2. フォールバック：通常のダウンロード試行
    if (latestScreenshotDataUrl) {
        const a = document.createElement('a');
        a.href = latestScreenshotDataUrl;
        a.download = latestScreenshotFilename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast('画像を保存しました（保存されない場合は画像を長押ししてください）');
    }
}

function closeScreenshotModal() {
    const modal = document.getElementById('screenshot-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

/**
 * 新規クリア
 */
function confirmNewTrip() {
    openConfirmModal(
        '新規旅程の作成',
        '現在の旅程データをクリアして新しく作成しますか？（必要に応じて先にJSON・CSVで保存してください）',
        () => {
            initEmptyItinerary();
            showToast('新しい旅程を作成しました');
        }
    );
}

/**
 * =========================================================
 * スマホ対応 JSON / CSV エクスポート・インポート
 * =========================================================
 */
function exportJSON() {
    const exportObj = {
        version: '2.2',
        exportedAt: new Date().toISOString(),
        trip: {
            title: state.title,
            date: state.date,
            note: state.note
        },
        nodes: state.nodes,
        legs: state.legs,
        hashtags: state.hashtags
    };
    const jsonText = JSON.stringify(exportObj, null, 2);
    const filename = `${(state.title || 'itinerary').replace(/[\\/:*?"<>|]/g, '_')}.json`;
    openMobileExportModal(jsonText, 'application/json', filename, 'JSONデータ出力', false);
}

function exportCSV() {
    const headers = [
        'leg_index',
        'from_name',
        'to_name',
        'mode',
        'dep_date',
        'dep_time',
        'arr_date',
        'arr_time',
        'cost',
        ...DETAIL_KEYS,
        'from_memo',
        'to_memo'
    ];

    const rows = [headers.join(',')];

    state.legs.forEach((leg, i) => {
        const fromNode = state.nodes[i] || {};
        const toNode = state.nodes[i + 1] || {};
        const d = leg.details || {};

        const cols = [
            i + 1,
            fromNode.name || '',
            toNode.name || '',
            leg.mode || leg.category || 'rail',
            leg.depDate || '',
            leg.depTime || '',
            leg.arrDate || '',
            leg.arrTime || '',
            leg.cost || 0,
            ...DETAIL_KEYS.map(k => d[k] || ''),
            fromNode.memo || '',
            toNode.memo || ''
        ];

        rows.push(cols.map(csvEscape).join(','));
    });

    const csvText = rows.join('\r\n');
    const filename = `${(state.title || 'itinerary').replace(/[\\/:*?"<>|]/g, '_')}.csv`;
    openMobileExportModal(csvText, 'text/csv', filename, 'CSVデータ出力', true);
}

function csvEscape(val) {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

/**
 * スマホ（Android WebView等）でも確実に保存・持ち出しできるエクスポート処理
 */
async function shareTextAsFileOrSheet(textContent, mimeType, filename, withBom = false) {
    const parts = withBom ? [new Uint8Array([0xEF, 0xBB, 0xBF]), textContent] : [textContent];
    const blob = new Blob(parts, { type: `${mimeType};charset=utf-8` });
    const file = new File([blob], filename, { type: mimeType });

    // Android等の共有シート（Googleドライブ / Files / メモアプリ等へ直接保存可能）
    if (navigator.share) {
        try {
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: filename
                });
                return true;
            }
            // ファイル共有非対応ブラウザの場合はテキストとして共有シートを開く
            await navigator.share({
                title: filename,
                text: textContent
            });
            return true;
        } catch (e) {
            if (e.name === 'AbortError') return true;
            console.warn('Web Share API fallback:', e);
        }
    }
    return false;
}

function executeLegacyDownload(textContent, mimeType, filename, withBom = false) {
    try {
        const parts = withBom ? [new Uint8Array([0xEF, 0xBB, 0xBF]), textContent] : [textContent];
        const blob = new Blob(parts, { type: `${mimeType};charset=utf-8` });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 1500);
    } catch (e) {
        const prefix = withBom ? '\uFEFF' : '';
        const dataUrl = `data:${mimeType};charset=utf-8,${encodeURIComponent(prefix + textContent)}`;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }
}

function openMobileExportModal(textContent, mimeType, filename, modalTitle, withBom = false) {
    document.getElementById('export-modal-title').textContent = `${modalTitle} (${filename})`;
    document.getElementById('export-preview-textarea').value = textContent;

    const shareBtn = document.getElementById('export-share-btn');
    shareBtn.onclick = async () => {
        const shared = await shareTextAsFileOrSheet(textContent, mimeType, filename, withBom);
        if (!shared) {
            showToast('このブラウザでは共有シートが使えないため、全文コピーをご利用ください');
        }
    };

    const retryBtn = document.getElementById('export-retry-btn');
    retryBtn.onclick = () => {
        executeLegacyDownload(textContent, mimeType, filename, withBom);
        showToast('ダウンロードをリクエストしました');
    };

    const modal = document.getElementById('export-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeExportModal() {
    const modal = document.getElementById('export-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function copyExportText() {
    const textarea = document.getElementById('export-preview-textarea');
    textarea.select();
    textarea.setSelectionRange(0, 999999);
    try {
        document.execCommand('copy');
        showToast('出力データをクリップボードにコピーしました');
    } catch (e) {
        showToast('コピーに失敗しました');
    }
}

/**
 * インポート処理
 */
function handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const content = e.target.result;
        try {
            if (file.name.toLowerCase().endsWith('.json') || content.trim().startsWith('{')) {
                importFromJSON(content);
            } else {
                importFromCSV(content);
            }
        } catch (err) {
            console.error(err);
            showToast('ファイルの読み込みに失敗しました');
        }
        event.target.value = '';
    };
    reader.readAsText(file, 'UTF-8');
}

function importFromJSON(text) {
    const data = JSON.parse(text);
    if (data.nodes && data.legs) {
        state.title = data.trip?.title || data.title || '';
        state.date = data.trip?.date || data.date || '';
        state.note = data.trip?.note || data.note || '';
        state.nodes = data.nodes.map(n => ({
            id: n.id || 'node_' + Math.random().toString(36).slice(2, 9),
            name: n.name || '',
            memo: n.memo || ''
        }));
        state.legs = data.legs.map(l => {
            const normalizedDetails = {};
            DETAIL_KEYS.forEach(k => {
                normalizedDetails[k] = (l.details && l.details[k]) ? l.details[k] : '';
            });
            return {
                id: l.id || 'leg_' + Math.random().toString(36).slice(2, 9),
                mode: l.mode || l.category || 'rail',
                depDate: l.depDate || '',
                depTime: l.depTime || '',
                arrDate: l.arrDate || '',
                arrTime: l.arrTime || '',
                cost: Number(l.cost) || 0,
                details: normalizedDetails
            };
        });
        if (Array.isArray(data.hashtags)) {
            state.hashtags = data.hashtags;
        }
        renderAll();
        showToast('JSONデータを読み込みました');
    } else {
        throw new Error('Invalid JSON structure');
    }
}

function importFromCSV(text) {
    const cleanText = text.replace(/^\uFEFF/, '');
    const lines = parseCSVLines(cleanText);
    if (lines.length < 2) throw new Error('Empty CSV');

    const headers = lines[0];
    const idxMap = {};
    headers.forEach((h, i) => { idxMap[h.trim()] = i; });

    const newNodes = [];
    const newLegs = [];

    for (let r = 1; r < lines.length; r++) {
        const row = lines[r];
        if (row.length < 3 || row.every(c => !c.trim())) continue;

        const getCol = (name) => (idxMap[name] !== undefined ? (row[idxMap[name]] || '').trim() : '');

        if (r === 1) {
            newNodes.push(createEmptyNode(getCol('from_name'), getCol('from_memo')));
        }
        newNodes.push(createEmptyNode(getCol('to_name'), getCol('to_memo')));

        const leg = createEmptyLeg(
            getCol('mode') || 'rail',
            getCol('dep_time'),
            getCol('arr_time'),
            getCol('dep_date'),
            getCol('arr_date')
        );
        leg.cost = Number(getCol('cost')) || 0;
        DETAIL_KEYS.forEach(k => {
            leg.details[k] = getCol(k);
        });
        newLegs.push(leg);
    }

    if (newNodes.length >= 2 && newLegs.length >= 1) {
        state.nodes = newNodes;
        state.legs = newLegs;
        renderAll();
        showToast('CSVデータを読み込みました');
    } else {
        throw new Error('Insufficient CSV rows');
    }
}

function parseCSVLines(text) {
    const result = [];
    let row = [];
    let cur = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const next = text[i + 1];

        if (inQuotes) {
            if (ch === '"' && next === '"') {
                cur += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                cur += ch;
            }
        } else {
            if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                row.push(cur);
                cur = '';
            } else if (ch === '\r' && next === '\n') {
                row.push(cur);
                result.push(row);
                row = [];
                cur = '';
                i++;
            } else if (ch === '\n' || ch === '\r') {
                row.push(cur);
                result.push(row);
                row = [];
                cur = '';
            } else {
                cur += ch;
            }
        }
    }
    if (cur.length > 0 || row.length > 0) {
        row.push(cur);
        result.push(row);
    }
    return result;
}

/**
 * 汎用確認モーダル & トースト & エスケープユーティリティ
 */
let confirmCallback = null;

function openConfirmModal(title, message, onOk) {
    const titleEl = document.getElementById('confirm-title');
    const msgEl = document.getElementById('confirm-message');
    const okBtn = document.getElementById('confirm-ok-btn');
    const modal = document.getElementById('confirm-modal');

    if (!modal || !okBtn) {
        if (typeof onOk === 'function') onOk();
        return;
    }

    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.textContent = message;
    confirmCallback = onOk;

    okBtn.onclick = (e) => {
        if (e) e.preventDefault();
        const cb = confirmCallback;
        closeConfirmModal();
        if (typeof cb === 'function') cb();
    };

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.style.display = 'flex';
}

function closeConfirmModal() {
    const modal = document.getElementById('confirm-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        modal.style.display = 'none';
    }
    confirmCallback = null;
}

let toastTimer = null;
function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-message').textContent = msg;
    toast.classList.remove('translate-y-20', 'opacity-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 2800);
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
