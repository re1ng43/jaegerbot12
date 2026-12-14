const { Client, GatewayIntentBits, AuditLogEvent, Partials, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionsBitField, ChannelType, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require('discord.js');
const fs = require('fs');
require('dotenv').config();

const client = new Client({ intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildPresences
], partials: [Partials.Message] });

client.setMaxListeners(25);

// ========== КОНФИГУРАЦИЯ ИЗ .env ==========
const GUILD_ID = process.env.GUILD_ID;
const APP_CHANNEL_ID = process.env.APPLICATION_CHANNEL_ID;
const LOG_CHANNEL_ID = process.env.LOG_CHANNEL_ID;
const CATEGORY_ID = process.env.CATEGORY_ID;
const CONTROL_PANEL_CHANNEL_ID = process.env.CONTROL_PANEL_CHANNEL_ID;
const TEMP_VOICE_CATEGORY_ID = process.env.TEMP_VOICE_CATEGORY_ID;
const CREATE_VOICE_CHANNEL_ID = process.env.CREATE_VOICE_CHANNEL_ID;
const PORTFOLIO_CATEGORY_ID = process.env.PORTFOLIO_CATEGORY_ID;
const PORTFOLIO_CHANNEL_ID = process.env.PORTFOLIO_CHANNEL_ID;
const PORTFOLIO_LOG_CHANNEL_ID = process.env.PORTFOLIO_LOG_CHANNEL_ID;
const AFK_CHANNEL_ID = process.env.AFK_CHANNEL_ID;
const ARCHIVE_CHANNEL_ID = process.env.ARCHIVE_CHANNEL_ID;
const BANNER_APPLICATION_URL = process.env.BANNER_APPLICATION_URL;
const BANNER_AFK_URL = process.env.BANNER_AFK_URL;
const BANNER_ARCHIVE_URL = process.env.BANNER_ARCHIVE_URL;
const PROMOTION_CHANNEL_ID = process.env.PROMOTION_CHANNEL_ID;
const PROMOTION_BUTTON_CHANNEL_ID = process.env.PROMOTION_BUTTON_CHANNEL_ID;
const STATS_CHANNEL_ID = process.env.STATS_CHANNEL_ID;
const VACATION_CHANNEL_ID = process.env.VACATION_CHANNEL_ID;
const VACATION_LOG_CHANNEL_ID = process.env.VACATION_LOG_CHANNEL_ID;

const RECRUIT_REPORT_CHANNEL_ID = process.env.RECRUIT_REPORT_CHANNEL_ID;
const RECRUIT_LOG_CHANNEL_ID = require('./log-channels.json').recruit;
const PAYMENTS_CHANNEL_ID = process.env.PAYMENTS_CHANNEL_ID;

// ========== НОВЫЕ КАНАЛЫ ДЛЯ ЛОГОВ И ЗАЯВОК ==========
const APPLICATION_RESULT_CHANNEL_ID = process.env.APPLICATION_RESULT_CHANNEL_ID || 'ID_КАНАЛА_ЗАЯВОК'; // Сюда идут итоги заявок

// ========== РОЛИ ==========
const STAFF_ROLE_IDS = (process.env.STAFF_ROLE_ID || '').split(',').map(id => id.trim()).filter(id => id);
const STAFF_ACCESS_ROLE_IDS = (process.env.STAFF_ACCESS_ROLE_ID || '').split(',').map(id => id.trim()).filter(id => id);
const RECRUITER_ROLE_IDS = (process.env.RECRUITER_ROLE_ID || '').split(',').map(id => id.trim()).filter(id => id);

const STAFF_ROLE_ID = STAFF_ROLE_IDS[0];
const STAFF_ACCESS_ROLE_ID = STAFF_ACCESS_ROLE_IDS[0];
const RECRUITER_ROLE_ID = RECRUITER_ROLE_IDS[0];

// ========== ТВОИ РОЛИ ==========
const CAPT_TAG_ROLES = ['1578374761698955274', '1578374760264503408', '1578374755206041610'];
const APPLICATION_TAG_ROLES = ['1578374753863860234', '1578374752580538439'];
const TEST_ROLE_ID = '1578374758540648488'; 
const YOUNG_ROLE_ID = '1578374756846145676'; 

// ========== НАСТРОЙКИ ==========
const INACTIVE_DAYS = 30;
const CHECK_INTERVAL = 6 * 60 * 60 * 1000;
const PAYMENT_HOUR = 20;
const DEFAULT_COLOR = 0xFFFFFF;

// ========== ЭМОДЗИ (КАСТОМНЫЕ) ==========
const EMOTE_BIGCROWN = `<:898867guitar:1579183376039018516>`;
const EMOTE_DRIPHEART = `<:18947gothheart:1579183365322449026>`;
const EMOTE_PAWS = `<:846634boneslip:1579183373685883000>`;
const EMOTE_CROSS = `<:50217lblackcross:1579183367335973055>`;
const EMOTE_GUN = `<:898867guitar:1579183376039018516>`;
const EMOTE_ANGEL = `<:158750gothicheartredblack:1579183363414302740>`;
const EMOTE_ARROW = `<:28608blackrose:1579183359165333556>`;
const EMOTE_BOOK = `<:509499music:1579183369273475254>`;
const EMOTE_GOTHIC = `<:83814blackpinkguitar:1579183361304559626>`;
const EMOTE_YES = `<:702149black3dshinnyrose:1579183371538661466>`;
const EMOTE_BLACKHEART = `<:18947gothheart:1579183365322449026>`;
const EMOTE_WARN = `<:158750gothicheartredblack:1579183363414302740>`;
const EMOTE_SABER = `<:50217lblackcross:1579183367335973055>`;
const EMOTE_FIRE = `<:83814blackpinkguitar:1579183361304559626>`;
const EMOTE_CROWN = `<:28608blackrose:1579183359165333556>`;

const EMOJI_ID_YES = '1579183371538661466';
const EMOJI_ID_CROSS = '1579183367335973055';
const EMOJI_ID_BOOK = '1579183369273475254';
const EMOJI_ID_ARROW = '1579183359165333556';
const EMOJI_ID_CROWN = '1579183359165333556';
const EMOJI_ID_FIRE = '1579183361304559626';
const EMOJI_ID_GOTHIC = '1579183367335973055';

// ========== ПРОВЕРКА РОЛЕЙ ==========
function hasStaffRole(member) {
    return STAFF_ROLE_IDS.some(roleId => member.roles.cache.has(roleId));
}

function hasRecruiterRole(member) {
    if (RECRUITER_ROLE_IDS.length > 0 && RECRUITER_ROLE_IDS.some(roleId => member.roles.cache.has(roleId))) return true;
    return hasStaffRole(member);
}

function hasStaffAccess(member) {
    return STAFF_ACCESS_ROLE_IDS.some(roleId => member.roles.cache.has(roleId));
}

function getEmbedColor() {
    if (process.env.EMBED_COLOR) {
        try { return parseInt(process.env.EMBED_COLOR.replace('#', ''), 16); } catch(e) { return DEFAULT_COLOR; }
    }
    return DEFAULT_COLOR;
}

function saveColorToEnv(colorHex) {
    try {
        const envPath = '.env';
        let envContent = fs.readFileSync(envPath, 'utf8');
        if (envContent.includes('EMBED_COLOR=')) envContent = envContent.replace(/EMBED_COLOR=.*/, `EMBED_COLOR=${colorHex}`);
        else envContent += `\nEMBED_COLOR=${colorHex}`;
        fs.writeFileSync(envPath, envContent);
        process.env.EMBED_COLOR = colorHex;
        return true;
    } catch(e) { return false; }
}

// ========== ХРАНИЛИЩА ==========
const activeApplications = new Map();
const tempVoiceChannels = new Map();
const activeEvents = new Map();
const eventTimers = new Map();
const activePortfolios = new Map();
const afkUsers = new Map();
const promotionRequests = new Map();
const vacationRequests = new Map();
const agitationReports = [];
let afkMessageId = null;

const EVENTS_FILE = './events.json';
const STATS_FILE = './stats.json';

// ========== ОЧИСТКА СТАТИСТИКИ ==========
let stats = {
    total: 0, accepted: 0, rejected: 0, staff: {},
    daily: { date: new Date().toDateString(), total: 0, accepted: 0, rejected: 0 },
    statsMessageId: null
};

try {
    if (fs.existsSync(STATS_FILE)) {
        fs.unlinkSync(STATS_FILE); 
        console.log(`[OK] Старый файл статистики удален для очистки.`);
    }
} catch(e) {}

function saveEventsToFile() {
    try {
        const data = {};
        for (const [key, value] of activeEvents.entries()) data[key] = value;
        fs.writeFileSync(EVENTS_FILE, JSON.stringify(data, null, 2));
    } catch(e) {}
}

function loadEventsFromFile() {
    try {
        if (fs.existsSync(EVENTS_FILE)) {
            const data = JSON.parse(fs.readFileSync(EVENTS_FILE, 'utf8'));
            for (const [key, value] of Object.entries(data)) activeEvents.set(key, value);
            console.log(`[OK] Загружено каптов: ${Object.keys(data).length}`);
        }
    } catch(e) {}
}

function saveStats() { try { fs.writeFileSync(STATS_FILE, JSON.stringify(stats, null, 2)); } catch(e) {} }

function updateStats(isAccepted, staffId, staffName) {
    stats.total++;
    if (isAccepted) stats.accepted++; else stats.rejected++;
    const today = new Date().toDateString();
    if (stats.daily.date !== today) stats.daily = { date: today, total: 0, accepted: 0, rejected: 0 };
    stats.daily.total++;
    if (isAccepted) stats.daily.accepted++; else stats.daily.rejected++;
    if (!stats.staff[staffId]) stats.staff[staffId] = { name: staffName, total: 0, accepted: 0, rejected: 0 };
    stats.staff[staffId].total++;
    if (isAccepted) stats.staff[staffId].accepted++; else stats.staff[staffId].rejected++;
    saveStats();
    updateStatsChannel();
}

async function updateStatsChannel() {
    if (!STATS_CHANNEL_ID) return;
    const channel = await client.channels.fetch(STATS_CHANNEL_ID).catch(() => null);
    if (!channel) return;
    
    const staffList = Object.values(stats.staff).map(s => `${s.name}: ${s.total} (${EMOTE_YES}${s.accepted} ${EMOTE_CROSS}${s.rejected})`).join('\n') || 'Нет данных';
    
    const embed = new EmbedBuilder()
        .setTitle(`${EMOTE_BOOK} Статистика заявок`)
        .setColor(getEmbedColor())
        .setDescription(`**Общая статистика:**\n${EMOTE_PAWS} Всего заявок: ${stats.total}\n${EMOTE_YES} Принято: ${stats.accepted}\n${EMOTE_CROSS} Отклонено: ${stats.rejected}\n${EMOTE_FIRE} Процент принятых: ${stats.total > 0 ? Math.round(stats.accepted / stats.total * 100) : 0}%`)
        .addFields(
            { name: `${EMOTE_CROWN} Сегодня`, value: `Всего: ${stats.daily.total}\n${EMOTE_YES} Принято: ${stats.daily.accepted}\n${EMOTE_CROSS} Отклонено: ${stats.daily.rejected}`, inline: true },
            { name: `${EMOTE_GOTHIC} Сотрудники`, value: staffList, inline: false }
        ).setFooter({ text: `Обновлено: ${new Date().toLocaleString('ru-RU')}` }).setTimestamp();
    
    if (stats.statsMessageId) {
        try { 
            const msg = await channel.messages.fetch(stats.statsMessageId); 
            await msg.edit({ embeds: [embed] }); 
            return; 
        } 
        catch(e) { 
            stats.statsMessageId = null; 
            saveStats(); 
        }
    }
    
    try {
        const messages = await channel.messages.fetch({ limit: 10 });
        for (const msg of messages.filter(m => m.author.id === client.user.id).values()) {
            await msg.delete().catch(() => {});
        }
        const msg = await channel.send({ embeds: [embed] }); 
        stats.statsMessageId = msg.id; 
        saveStats(); 
    } catch(e) {}
}

async function updateControlPanel() {
    if (!CONTROL_PANEL_CHANNEL_ID) return;
    const panelChannel = await client.channels.fetch(CONTROL_PANEL_CHANNEL_ID).catch(() => null);
    if (!panelChannel) return;
    
    const messages = await panelChannel.messages.fetch({ limit: 10 });
    for (const msg of messages.filter(m => m.author.id === client.user.id).values()) await msg.delete().catch(() => {});
    
    const embed = new EmbedBuilder().setTitle('🎙️ Панель управления комнатами').setColor(getEmbedColor())
        .setDescription(`Чтобы управлять комнатой, используй кнопки ниже\n\n**Для создания комнаты зайди в канал <#${CREATE_VOICE_CHANNEL_ID}>**\n\n**Кнопки управления:**\n[1] - Выгнать участника\n[2] - Закрыть/открыть комнату\n[3] - Изменить название\n[4] - Передать права\n[5] - Установить лимит участников\n[6] - Замьютить/размьютить участника\n[7] - Информация о комнате\n\n> *Временные комнаты автоматически удаляются, когда все выходят*`);
    
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('voice_help').setLabel('Помощь').setStyle(ButtonStyle.Secondary).setEmoji(EMOJI_ID_BOOK));
    await panelChannel.send({ embeds: [embed], components: [row] });
}

function getTierRequirements(tier) {
    const requirements = {
        3: '**Для повышения со 2-го на 3-й ранг:**\n• 3 скрина с мп ,участие в мп семьи ,1 откат с капта',
        4: '**Для повышения с 3-го на 4-й ранг:**\n• 10 скринов с мп ,3 отката с капта, 5 арен'
    };
    return requirements[tier] || 'Требования уточняются';
}

async function sendToArchive(applicant, staff, charName, staticId, fullName, age, experience, shooting, virgin, isAccepted, statusText) {
    if (!ARCHIVE_CHANNEL_ID || ARCHIVE_CHANNEL_ID === 'id_канала') return;
    const archiveChannel = await client.channels.fetch(ARCHIVE_CHANNEL_ID).catch(() => null);
    if (!archiveChannel) return;
    
    try {
        const embed = new EmbedBuilder().setTitle(`${EMOTE_BOOK} Архив заявки | ${charName}`)
            .setColor(isAccepted ? 0x00FF00 : 0xFF0000).setThumbnail(applicant.displayAvatarURL({ dynamic: true, size: 256 }))
            .setDescription(`**${EMOTE_CROWN} Заявитель:** ${applicant} (\`${applicant.id}\`)\n**${EMOTE_GUN} Static ID:** ||${staticId}||\n**${EMOTE_FIRE} Статус:** ${statusText}`)
            .addFields(
                { name: `${EMOTE_CROWN} Ник`, value: fullName || 'Не указано', inline: true },
                { name: `${EMOTE_GOTHIC} Возраст`, value: age || 'Не указан', inline: true },
                { name: `${EMOTE_FIRE} Опыт игры`, value: String(experience || 'Не указан').slice(0, 1024), inline: false },
                { name: `${EMOTE_GUN} Откат со стрельбой`, value: String(shooting || 'Не указан').slice(0, 1024), inline: false },
                { name: `${EMOTE_ANGEL} История семей?`, value: virgin || 'Не указано', inline: true },
                { name: `${EMOTE_SABER} Рассмотрел`, value: `${staff} (${staff.tag})`, inline: true },
                { name: `${EMOTE_DRIPHEART} Дата обработки`, value: new Date().toLocaleString('ru-RU'), inline: true }
            ).setFooter({ text: `ID заявки: ${Date.now()}` }).setTimestamp();
        
        if (BANNER_ARCHIVE_URL && BANNER_ARCHIVE_URL.startsWith('http')) embed.setImage(BANNER_ARCHIVE_URL);
        await archiveChannel.send({ embeds: [embed] });
    } catch(e) {}
}

async function updateAFKPanel() {
    if (!AFK_CHANNEL_ID) return;
    const channel = await client.channels.fetch(AFK_CHANNEL_ID).catch(() => null);
    if (!channel) return;
    
    const afkList = Array.from(afkUsers.entries());
    let description = afkList.length === 0 ? `${EMOTE_WARN} Сейчас никто не находится в AFK.\n\nНажмите, чтобы встать в AFK.\n\n**[ Встать ]**\n\nНажмите, чтобы выйти из AFK.\n\n**[ Выйти ]**\n\n*AFK снимается автоматически по таймеру*` : `**${EMOTE_FIRE} Сейчас в AFK:**\n\n`;
    
    if (afkList.length > 0) {
        let list = '';
        for (const [userId, data] of afkUsers) {
            const user = await client.users.fetch(userId).catch(() => null);
            if (user) {
                const timeLeft = Math.max(0, Math.floor((data.endTime - Date.now()) / 1000 / 60));
                const hours = Math.floor(timeLeft / 60), minutes = timeLeft % 60;
                let timeStr = hours > 0 ? `${hours}ч ` : '';
                timeStr += (minutes > 0 || hours === 0) ? `${minutes}м` : '';
                if (timeStr === '') timeStr = 'Скоро выйдет';
                list += `• **${user}** - ${data.reason} (${timeStr})\n`;
            }
        }
        description += list + `\nНажмите, чтобы встать в AFK.\n\n**[ Встать ]**\n\nНажмите, чтобы выйти из AFK.\n\n**[ Выйти ]**\n\n*AFK снимается автоматически по таймеру*`;
    }
    
    const embed = new EmbedBuilder().setTitle(`# ${EMOTE_WARN} AFK`).setColor(getEmbedColor()).setDescription(description);
    if (BANNER_AFK_URL && BANNER_AFK_URL.startsWith('http')) embed.setImage(BANNER_AFK_URL);
    
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('afk_stand').setLabel('Встать').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
        new ButtonBuilder().setCustomId('afk_leave').setLabel('Выйти').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS)
    );
    
    if (afkMessageId) {
        try { const msg = await channel.messages.fetch(afkMessageId); await msg.edit({ embeds: [embed], components: [row] }); return; } 
        catch(e) { afkMessageId = null; }
    }
    const msg = await channel.send({ embeds: [embed], components: [row] });
    afkMessageId = msg.id;
}

async function leaveAFK(userId) {
    if (!afkUsers.has(userId)) return;
    afkUsers.delete(userId);
    try {
        const guild = await client.guilds.fetch(GUILD_ID);
        const member = await guild.members.fetch(userId).catch(() => null);
        if (member && member.displayName.startsWith('[AFK] ')) await member.setNickname(member.displayName.replace('[AFK] ', ''));
    } catch(e) {}
    await updateAFKPanel();
    try { const user = await client.users.fetch(userId); await user.send(`${EMOTE_YES} Вы вышли из AFK!`); } catch(e) {}
}

async function logPortfolioDeletion(channelName, userId, user, daysInactive, reason) {
    if (!PORTFOLIO_LOG_CHANNEL_ID) return;
    try {
        const logChannel = await client.channels.fetch(PORTFOLIO_LOG_CHANNEL_ID).catch(() => null);
        if (!logChannel) return;
        const embed = new EmbedBuilder().setTitle(`${EMOTE_BLACKHEART} Портфель удалён`).setColor(0xFF0000)
            .setDescription(`**Владелец:** ${user ? user : `<@${userId}>`}\n**Канал:** \`${channelName}\`\n**Причина:** ${reason}`)
            .addFields(
                { name: `${EMOTE_CROWN} Пользователь`, value: user ? `${user}` : `<@${userId}>`, inline: true },
                { name: `${EMOTE_BOOK} Канал`, value: `\`${channelName}\``, inline: true },
                { name: `${EMOTE_WARN} Неактивен`, value: `${daysInactive} дней`, inline: true }
            ).setFooter({ text: `Jaeger | Портфели` }).setTimestamp();
        await logChannel.send({ embeds: [embed] });
    } catch(e) {}
}

async function checkInactivePortfolios() {
    const guild = await client.guilds.fetch(GUILD_ID).catch(() => null);
    if (!guild) return;
    const now = Date.now(), maxInactive = INACTIVE_DAYS * 24 * 60 * 60 * 1000;
    for (const [channelId, data] of Array.from(activePortfolios.entries())) {
        try {
            const channel = await guild.channels.fetch(channelId).catch(() => null);
            if (!channel) { activePortfolios.delete(channelId); continue; }
            const messages = await channel.messages.fetch({ limit: 1 }).catch(() => null);
            let lastActivity = data.createdAt || data.lastActivity || 0;
            if (messages && messages.size > 0) lastActivity = Math.max(lastActivity, messages.first().createdTimestamp);
            if (now - lastActivity > maxInactive) {
                const daysInactive = Math.floor((now - lastActivity) / (24 * 60 * 60 * 1000));
                const owner = await client.users.fetch(data.userId).catch(() => null);
                await logPortfolioDeletion(channel.name, data.userId, owner, daysInactive, `${INACTIVE_DAYS} дней неактивности`);
                await channel.delete().catch(() => {});
                activePortfolios.delete(channelId);
            }
        } catch(e) {}
    }
}

async function sendVacationButton() {
    if (!VACATION_CHANNEL_ID || VACATION_CHANNEL_ID === 'id_канала') return;
    const channel = await client.channels.fetch(VACATION_CHANNEL_ID).catch(() => null);
    if (!channel) return;
    try {
        const messages = await channel.messages.fetch({ limit: 10 });
        if (!messages.some(m => m.author.id === client.user.id && m.components.length > 0)) {
            const embed = new EmbedBuilder().setTitle(`${EMOTE_CROWN} Заявка на отпуск`).setColor(0xFFA500)
                .setDescription(`Нажмите кнопку ниже, чтобы подать заявку на отпуск.\n\n**В форме укажите причину и длительность.**\nЗаявка будет рассмотрена руководством.\n\n> **by: ${client.user.username}**`).setTimestamp();
            const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('open_vacation').setLabel('Подать заявку на отпуск').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_CROWN));
            await channel.send({ embeds: [embed], components: [row] });
        }
    } catch(e) {}
}

async function sendRecruitReportButton() {
    if (!RECRUIT_REPORT_CHANNEL_ID || RECRUIT_REPORT_CHANNEL_ID === 'id_канала') return;
    const channel = await client.channels.fetch(RECRUIT_REPORT_CHANNEL_ID).catch(() => null);
    if (!channel) return;
    try {
        const messages = await channel.messages.fetch({ limit: 10 });
        if (!messages.some(m => m.author.id === client.user.id && m.components.length > 0)) {
            const embed = new EmbedBuilder().setTitle('📋 Отчёты рекрутов').setColor(getEmbedColor())
                .setDescription(`**Принят** — отчёт о принятом новобранце\n**Не принят** — отчёт об отказе\n**Агитка** — отчёт по агитации\n\n> **by: ${client.user.username}**`).setTimestamp();
            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('recruit_accepted').setLabel('Принят').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
                new ButtonBuilder().setCustomId('recruit_rejected').setLabel('Не принят').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS),
                new ButtonBuilder().setCustomId('recruit_agitation').setLabel('Агитка').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_BOOK)
            );
            await channel.send({ embeds: [embed], components: [row] });
        }
    } catch(e) {}
}

async function sendEventReminder(messageId) {
    const eventData = activeEvents.get(messageId);
    if (!eventData) return;
    try {
        const channel = await client.channels.fetch(eventData.channelId).catch(() => null);
        if (!channel) return;
        const guild = await client.guilds.fetch(GUILD_ID);
        const allParticipants = [...eventData.participants, ...eventData.reserves];
        let voiceChannel = guild.channels.cache.find(c => c.type === ChannelType.GuildVoice && c.name.toLowerCase().includes(eventData.eventName.toLowerCase()));
        let notInVoice = voiceChannel ? allParticipants.filter(p => { const member = guild.members.cache.get(p.id); return !member || member.voice.channelId !== voiceChannel.id; }) : allParticipants;
        
        const roleMentions = CAPT_TAG_ROLES.map(id => `<@&${id}>`).join(' ');
        
        if (notInVoice.length === 0) return await channel.send({ content: `${roleMentions} ${EMOTE_WARN} **${eventData.eventName}** через **10 минут**!\n${EMOTE_YES} Все в голосовом!` });
        
        const mentions = notInVoice.map(p => `<@${p.id}>`).join(' ');
        const embed = new EmbedBuilder().setTitle(`${EMOTE_WARN} Напоминание о мероприятии`).setColor(0xFFA500)
            .setDescription(`**${eventData.eventName}** через **10 минут**!\n\n${EMOTE_FIRE} **Не в голосовом:**\n${mentions}\n\n${voiceChannel ? `**Зайдите в:** ${voiceChannel}` : '⚠️ Канал не найден'}`).setTimestamp();
        await channel.send({ content: `${roleMentions} ${mentions}`, embeds: [embed] });
    } catch(e) {}
}

async function updateCaptEmbed(messageId, eventData) {
    try {
        const channel = await client.channels.fetch(eventData.channelId).catch(() => null);
        if (!channel) return;
        const message = await channel.messages.fetch(messageId).catch(() => null);
        if (!message) return;
        
        const participantsList = eventData.participants.length > 0 ? eventData.participants.map(p => `• <@${p.id}>${eventData.marked.includes(p.id) ? ` ${EMOTE_YES}` : ''}`).join('\n') : 'Пусто';
        const reservesList = eventData.reserves.length > 0 ? eventData.reserves.map(p => `• <@${p.id}>`).join('\n') : 'Пусто';
        
        const embed = new EmbedBuilder().setTitle(`${EMOTE_FIRE} Новое мероприятие`).setColor(getEmbedColor())
            .setDescription(`**${eventData.eventName.toUpperCase()}**\n\n**Создал:** <@${eventData.authorId}>\n**Время:** ${eventData.time}${eventData.note !== 'Не указано' ? `\n**Примечание:** ${eventData.note}` : ''}`)
            .addFields(
                { name: `Участники (${eventData.participants.length}/${eventData.maxPlayers})`, value: participantsList.slice(0, 1024), inline: false },
                { name: `Резерв (${eventData.reserves.length})`, value: reservesList.slice(0, 1024), inline: false }
            ).setFooter({ text: message.embeds[0]?.footer?.text || `by: ${eventData.authorId}` }).setTimestamp();
        
        if (BANNER_APPLICATION_URL && BANNER_APPLICATION_URL.startsWith('http')) embed.setImage(BANNER_APPLICATION_URL);
        
        await message.edit({ embeds: [embed] });
        saveEventsToFile();
    } catch(e) {}
}

client.on('messageCreate', async message => {
    if (message.author.bot || !message.guild) return;
    if (activePortfolios.has(message.channel.id)) {
        const data = activePortfolios.get(message.channel.id);
        data.lastActivity = Date.now();
        activePortfolios.set(message.channel.id, data);
    }
});

// ==================== ОТЧЁТЫ РЕКРУТОВ ====================
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'recruit_accepted' || interaction.replied || interaction.deferred) return;
    try {
        const modal = new ModalBuilder().setCustomId('recruit_accepted_modal').setTitle('Новобранец принят');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('recruit_name').setLabel('Имя Фамилия новобранца *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Иван Иванов').setMaxLength(100)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('recruit_static').setLabel('Статик ID *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('666666').setMaxLength(10)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('recruit_comment').setLabel('Комментарий').setStyle(TextInputStyle.Paragraph).setRequired(false).setPlaceholder('Дополнительная информация...').setMaxLength(500))
        );
        await interaction.showModal(modal);
    } catch (error) {}
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit() || interaction.customId !== 'recruit_accepted_modal' || interaction.replied || interaction.deferred) return;
    await interaction.deferReply({ flags: 64 });
    const name = interaction.fields.getTextInputValue('recruit_name');
    const staticId = interaction.fields.getTextInputValue('recruit_static');
    const comment = interaction.fields.getTextInputValue('recruit_comment') || 'Не указан';
    const embed = new EmbedBuilder().setTitle('✅ Принят новобранец').setColor(0x00FF00).setThumbnail(interaction.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .addFields(
            { name: '👤 Имя Фамилия', value: name, inline: true },
            { name: '🆔 Статик ID', value: `\`${staticId}\``, inline: true },
            { name: '📝 Комментарий', value: comment, inline: false },
            { name: '⚙️ Отправил', value: `${interaction.user}`, inline: false }
        ).setFooter({ text: `by: ${interaction.user.username}` }).setTimestamp();
    if (RECRUIT_LOG_CHANNEL_ID && RECRUIT_LOG_CHANNEL_ID !== 'id_канала') {
        try {
            const logChannel = await client.channels.fetch(RECRUIT_LOG_CHANNEL_ID);
            if (logChannel) await logChannel.send({ embeds: [embed] });
        } catch(e) {}
    }
    await interaction.editReply({ content: '✅ Отчёт о принятии отправлен!' });
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'recruit_rejected' || interaction.replied || interaction.deferred) return;
    try {
        const modal = new ModalBuilder().setCustomId('recruit_rejected_modal').setTitle('Новобранец не принят');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('reject_name').setLabel('Имя Фамилия *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Иван Иванов').setMaxLength(100)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('reject_static').setLabel('Статик ID *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('666666').setMaxLength(10)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('reject_reason').setLabel('Причина отказа *').setStyle(TextInputStyle.Paragraph).setRequired(true).setPlaceholder('Причина отказа...').setMaxLength(500))
        );
        await interaction.showModal(modal);
    } catch (error) {}
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit() || interaction.customId !== 'recruit_rejected_modal' || interaction.replied || interaction.deferred) return;
    await interaction.deferReply({ flags: 64 });
    const name = interaction.fields.getTextInputValue('reject_name');
    const staticId = interaction.fields.getTextInputValue('reject_static');
    const reason = interaction.fields.getTextInputValue('reject_reason');
    const embed = new EmbedBuilder().setTitle('❌ Новобранец не принят').setColor(0xFF0000).setThumbnail(interaction.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .addFields(
            { name: '👤 Имя Фамилия', value: name, inline: true },
            { name: '🆔 Статик ID', value: `\`${staticId}\``, inline: true },
            { name: '📝 Причина отказа', value: reason, inline: false },
            { name: '⚙️ Отправил', value: `${interaction.user}`, inline: false }
        ).setFooter({ text: `by: ${interaction.user.username}` }).setTimestamp();
    if (RECRUIT_LOG_CHANNEL_ID && RECRUIT_LOG_CHANNEL_ID !== 'id_канала') {
        try {
            const logChannel = await client.channels.fetch(RECRUIT_LOG_CHANNEL_ID);
            if (logChannel) await logChannel.send({ embeds: [embed] });
        } catch(e) {}
    }
    await interaction.editReply({ content: '✅ Отчёт об отказе отправлен!' });
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'recruit_agitation' || interaction.replied || interaction.deferred) return;
    try {
        const modal = new ModalBuilder().setCustomId('recruit_agitation_modal').setTitle('Отчёт по агитации');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('agitation_screenshot').setLabel('Скрин агитки *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Ссылка на медиа: скрин агитки & цена').setMaxLength(300)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('agitation_price').setLabel('Цена БЕЗ ПРОБЕЛОВ *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Пример: 12000').setMaxLength(10))
        );
        await interaction.showModal(modal);
    } catch (error) {}
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit() || interaction.customId !== 'recruit_agitation_modal' || interaction.replied || interaction.deferred) return;
    await interaction.deferReply({ flags: 64 });
    const screenshot = interaction.fields.getTextInputValue('agitation_screenshot');
    const price = interaction.fields.getTextInputValue('agitation_price');
    agitationReports.push({ userId: interaction.user.id, username: interaction.user.username, screenshot, price: parseInt(price) || 0, timestamp: Date.now() });
    const embed = new EmbedBuilder().setTitle('📢 Отчёт по агитации').setColor(0x5865F2).setThumbnail(interaction.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .addFields(
            { name: '📸 Скрин агитки', value: screenshot, inline: false },
            { name: '💰 Цена', value: `${price}`, inline: true },
            { name: '⚙️ Отправил', value: `${interaction.user}`, inline: true }
        ).setFooter({ text: `by: ${interaction.user.username} • ${new Date().toLocaleString('ru-RU')}` }).setTimestamp();
    if (RECRUIT_LOG_CHANNEL_ID && RECRUIT_LOG_CHANNEL_ID !== 'id_канала') {
        try {
            const logChannel = await client.channels.fetch(RECRUIT_LOG_CHANNEL_ID);
            if (logChannel) await logChannel.send({ embeds: [embed] });
        } catch(e) {}
    }
    await interaction.editReply({ content: '✅ Отчёт по агитации отправлен!' });
});

async function sendPaymentReport() {
    if (!PAYMENTS_CHANNEL_ID || PAYMENTS_CHANNEL_ID === 'id_канала') return;
    const channel = await client.channels.fetch(PAYMENTS_CHANNEL_ID).catch(() => null);
    if (!channel) return;
    const userTotals = {};
    for (const report of agitationReports) {
        if (!userTotals[report.userId]) userTotals[report.userId] = { username: report.username, total: 0, count: 0 };
        userTotals[report.userId].total += report.price;
        userTotals[report.userId].count++;
    }
    if (Object.keys(userTotals).length === 0) return;
    let list = '', totalSum = 0;
    for (const [userId, data] of Object.entries(userTotals)) { list += `<@${userId}> — **${data.total}**\n`; totalSum += data.total; }
    const now = new Date(), yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const period = `${yesterday.toLocaleDateString('ru-RU')} ${yesterday.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })} — ${now.toLocaleDateString('ru-RU')} ${now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
    const embed = new EmbedBuilder().setTitle('Пора выплатить за агитации').setColor(0xFFA500)
        .setDescription(`${list}\n**Общая сумма**\n${totalSum}\n\n**Период**\n${period}`).setFooter({ text: `by: ${client.user.username}` }).setTimestamp();
    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('payment_paid').setLabel('Выплатил').setStyle(ButtonStyle.Success).setEmoji('✅'));
    await channel.send({ content: '@here', embeds: [embed], components: [row] });
    agitationReports.length = 0;
}

client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'payment_paid' || interaction.replied || interaction.deferred) return;
    if (!hasStaffRole(interaction.member)) return interaction.reply({ content: '❌ Нет прав!', flags: 64 });
    await interaction.reply({ content: '✅ Выплата подтверждена!', flags: 64 });
    setTimeout(async () => { try { await interaction.message.delete(); } catch(e) {} }, 3000);
});

// ==================== ОТПУСКА ====================
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'open_vacation' || interaction.replied || interaction.deferred) return;
    try {
        const modal = new ModalBuilder().setCustomId('vacation_modal').setTitle('📅 Заявка на отпуск');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('vacation_reason').setLabel('Причина *').setStyle(TextInputStyle.Paragraph).setRequired(true).setPlaceholder('Укажите причину').setMaxLength(500)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('vacation_duration').setLabel('Длительность *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('СТРОГО: 20.09 число.месяц').setMaxLength(100))
        );
        await interaction.showModal(modal);
    } catch (error) {}
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit() || interaction.customId !== 'vacation_modal' || interaction.replied || interaction.deferred) return;
    await interaction.deferReply({ flags: 64 });
    const reason = interaction.fields.getTextInputValue('vacation_reason');
    const duration = interaction.fields.getTextInputValue('vacation_duration');
    const guild = await client.guilds.fetch(GUILD_ID);
    const member = await guild.members.fetch(interaction.user.id);
    const category = CATEGORY_ID && CATEGORY_ID !== 'id_категории' ? await guild.channels.fetch(CATEGORY_ID).catch(() => null) : null;
    const channel = await guild.channels.create({
        name: `отпуск-${interaction.user.username.toLowerCase()}-${Date.now().toString().slice(-6)}`,
        type: ChannelType.GuildText,
        parent: category ? category.id : null,
        permissionOverwrites: [
            { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
            { id: member.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.SendMessages] }
        ]
    });
    for (const roleId of STAFF_ROLE_IDS) await channel.permissionOverwrites.create(roleId, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true }).catch(() => {});
    for (const roleId of RECRUITER_ROLE_IDS) await channel.permissionOverwrites.create(roleId, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true }).catch(() => {});
    
    const embed = new EmbedBuilder().setTitle(`${EMOTE_CROWN} Заявка на отпуск`).setColor(0xFFA500).setThumbnail(interaction.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .setDescription(`**${EMOTE_CROWN} Заявитель:** ${interaction.user}\n**${EMOTE_GOTHIC} Ник:** \`${member.displayName}\``)
        .addFields(
            { name: `${EMOTE_PAWS} Причина`, value: reason || 'Не указана', inline: false },
            { name: `${EMOTE_ARROW} Длительность`, value: `\`${duration}\``, inline: false },
            { name: `${EMOTE_DRIPHEART} Дата подачи`, value: new Date().toLocaleString('ru-RU'), inline: false }
        ).setFooter({ text: `ID: ${Date.now()}` }).setTimestamp();
    
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`vacation_accept_${channel.id}`).setLabel('Одобрить').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
        new ButtonBuilder().setCustomId(`vacation_deny_${channel.id}`).setLabel('Отклонить').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS)
    );
    await channel.send({ content: `${EMOTE_CROWN} **Новая заявка на отпуск от ${interaction.user}**`, embeds: [embed], components: [row] });
    vacationRequests.set(channel.id, { userId: interaction.user.id, username: member.displayName, reason, duration, createdAt: Date.now() });
    await interaction.editReply({ content: `${EMOTE_YES} Ваша заявка на отпуск отправлена! Канал: ${channel}` });
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.replied || interaction.deferred) return;
    if (interaction.customId.startsWith('vacation_accept_') || interaction.customId.startsWith('vacation_deny_')) {
        const channelId = interaction.customId.split('_')[2];
        const appData = vacationRequests.get(channelId);
        if (!appData) return interaction.reply({ content: `${EMOTE_CROSS} Заявка не найдена!`, flags: 64 });
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        await interaction.deferReply({ flags: 64 });
        const isAccepted = interaction.customId.startsWith('vacation_accept_');
        const statusText = isAccepted ? `${EMOTE_YES} ОДОБРЕНО` : `${EMOTE_CROSS} ОТКЛОНЕНО`;
        try {
            const channel = await client.channels.fetch(channelId);
            const messages = await channel.messages.fetch({ limit: 10 });
            const embedMessage = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
            if (embedMessage) {
                const updatedEmbed = EmbedBuilder.from(embedMessage.embeds[0]);
                updatedEmbed.setColor(isAccepted ? 0x00FF00 : 0xFF0000).setFooter({ text: `Рассмотрено: ${interaction.user.tag}` });
                updatedEmbed.addFields({ name: `${EMOTE_WARN} Результат`, value: statusText, inline: false });
                await embedMessage.edit({ embeds: [updatedEmbed], components: [] });
            }
        } catch(e) {}
        if (VACATION_LOG_CHANNEL_ID && VACATION_LOG_CHANNEL_ID !== 'id_канала') {
            const logChannel = await client.channels.fetch(VACATION_LOG_CHANNEL_ID).catch(() => null);
            if (logChannel) {
                await logChannel.send({ embeds: [new EmbedBuilder().setTitle(`${EMOTE_CROWN} Отпуск ${isAccepted ? 'одобрен' : 'отклонён'}`).setColor(isAccepted ? 0x00FF00 : 0xFF0000)
                    .setDescription(`**Статус:** ${statusText}`)
                    .addFields(
                        { name: `${EMOTE_CROWN} Сотрудник`, value: `<@${appData.userId}> (\`${appData.username}\`)`, inline: true },
                        { name: `${EMOTE_ARROW} Длительность`, value: appData.duration, inline: true },
                        { name: `${EMOTE_PAWS} Причина`, value: appData.reason, inline: false },
                        { name: `${EMOTE_SABER} Рассмотрел`, value: interaction.user.tag, inline: true },
                        { name: `${EMOTE_DRIPHEART} Дата`, value: new Date().toLocaleString('ru-RU'), inline: true }
                    ).setTimestamp()] });
            }
        }
        try {
            const user = await client.users.fetch(appData.userId);
            if (isAccepted) await user.send(`## ${EMOTE_YES} Заявка на отпуск **одобрена**!\n\n**Длительность:** ${appData.duration}\n**Причина:** ${appData.reason}`);
            else await user.send(`## ${EMOTE_CROSS} Заявка на отпуск **отклонена**.\n\n**Причина:** ${appData.reason}`);
        } catch(e) {}
        await interaction.editReply({ content: `${EMOTE_YES} Заявка ${isAccepted ? 'одобрена' : 'отклонена'}!` });
        setTimeout(async () => { try { const ch = await client.channels.fetch(channelId).catch(() => null); if (ch) await ch.delete(); vacationRequests.delete(channelId); } catch(e) {} }, 5000);
    }
});

// ==================== ЗАЯВКИ В СЕМЬЮ ====================
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'open_application' || interaction.replied || interaction.deferred) return;
    try {
        const modal = new ModalBuilder().setCustomId('application_modal').setTitle('📝 Заявление');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('nick_static').setLabel('Ник & Статик & Возраст *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Shurik | 666 | 25').setMaxLength(100)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('source').setLabel('Откуда узнали? *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('От друзей / YouTube').setMaxLength(200)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('families').setLabel('Семьи ранее? *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Allegri, Majestic').setMaxLength(300)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('shooting').setLabel('Откат стрельбы *').setStyle(TextInputStyle.Paragraph).setRequired(true).setPlaceholder('Оцените скилл').setMaxLength(1024)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('screenshot').setLabel('Скриншот персонажей *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Ссылка').setMaxLength(300))
        );
        await interaction.showModal(modal);
    } catch (error) {}
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit() || interaction.customId !== 'application_modal' || interaction.replied || interaction.deferred) return;
    await interaction.deferReply({ flags: 64 });
    const nickStatic = interaction.fields.getTextInputValue('nick_static');
    const parts = nickStatic.split('|').map(s => s.trim());
    const charName = parts[0] || 'Неизвестно';
    const staticId = parts[1] || 'Не указан';
    const age = parts[2] || 'Не указан';
    const source = interaction.fields.getTextInputValue('source');
    const families = interaction.fields.getTextInputValue('families');
    const shooting = interaction.fields.getTextInputValue('shooting');
    const screenshot = interaction.fields.getTextInputValue('screenshot');
    
    const guild = await client.guilds.fetch(GUILD_ID);
    const member = await guild.members.fetch(interaction.user.id);
    const category = CATEGORY_ID && CATEGORY_ID !== 'id_категории' ? await guild.channels.fetch(CATEGORY_ID).catch(() => null) : null;
    
    const channel = await guild.channels.create({
        name: `заявление-${charName.toLowerCase().replace(/[^a-zа-я0-9]/gi, '-').slice(0, 15)}-${Date.now().toString().slice(-6)}`,
        type: ChannelType.GuildText,
        parent: category ? category.id : null,
        permissionOverwrites: [
            { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
            { id: member.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.SendMessages] }
        ]
    });
    
    for (const roleId of STAFF_ROLE_IDS) await channel.permissionOverwrites.create(roleId, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true }).catch(() => {});
    for (const roleId of RECRUITER_ROLE_IDS) await channel.permissionOverwrites.create(roleId, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true }).catch(() => {});
    for (const roleId of APPLICATION_TAG_ROLES) await channel.permissionOverwrites.create(roleId, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true }).catch(() => {});
    
    const embed = new EmbedBuilder().setTitle(`${EMOTE_BOOK} Заявление`).setColor(getEmbedColor())
        .addFields(
            { name: `${EMOTE_CROWN} Ник & Статик & Возраст`, value: `${charName} | ${staticId} | ${age}`, inline: false },
            { name: `${EMOTE_PAWS} Откуда узнали?`, value: source || 'Не указано', inline: false },
            { name: `${EMOTE_GOTHIC} Семьи ранее`, value: families || 'Не указано', inline: false },
            { name: `${EMOTE_GUN} Откат стрельбы`, value: shooting.slice(0, 1024) || 'Не указано', inline: false },
            { name: `${EMOTE_DRIPHEART} Скриншот`, value: screenshot || 'Не указано', inline: false },
            { name: `${EMOTE_SABER} Пользователь`, value: `${interaction.user} | \`${interaction.user.username}\` | \`${interaction.user.id}\``, inline: false }
        ).setFooter({ text: `by: ${interaction.member.displayName}` }).setTimestamp();
    
    if (BANNER_APPLICATION_URL && BANNER_APPLICATION_URL.startsWith('http')) embed.setImage(BANNER_APPLICATION_URL);
    
    const row1 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`app_test_${channel.id}`).setLabel('Принять на test').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
        new ButtonBuilder().setCustomId(`app_young_${channel.id}`).setLabel('Принять на young').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
        new ButtonBuilder().setCustomId(`app_review_${channel.id}`).setLabel('На рассмотрение').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_BOOK),
        new ButtonBuilder().setCustomId(`app_voice_${channel.id}`).setLabel('Позвать в войс').setStyle(ButtonStyle.Secondary).setEmoji(EMOJI_ID_ARROW)
    );
    const row2 = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`app_deny_${channel.id}`).setLabel('Отклонить').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS),
        new ButtonBuilder().setCustomId(`app_deny_blacklist_${channel.id}`).setLabel('Отклонить с ЧС').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS)
    );
    
    const sentMessage = await channel.send({ content: `${APPLICATION_TAG_ROLES.map(id => `<@&${id}>`).join(' ')}\n${EMOTE_BOOK} **Новое заявление**`, embeds: [embed], components: [row1, row2] });
    activeApplications.set(channel.id, { userId: interaction.user.id, charName, staticId, age, source, families, shooting, screenshot, messageId: sentMessage.id, createdAt: Date.now() });
    await interaction.editReply({ content: `${EMOTE_YES} Ваше заявление отправлено! Канал: ${channel}` });
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.replied || interaction.deferred) return;
    
    if (interaction.customId.startsWith('app_test_') || interaction.customId.startsWith('app_young_') || interaction.customId.startsWith('app_review_') || interaction.customId.startsWith('app_voice_') || (interaction.customId.startsWith('app_deny_') && !interaction.customId.startsWith('app_deny_blacklist_')) || interaction.customId.startsWith('app_deny_blacklist_')) {
        const channelId = interaction.customId.split('_').pop();
        const appData = activeApplications.get(channelId);
        if (!appData) return interaction.reply({ content: `${EMOTE_CROSS} Заявка не найдена!`, flags: 64 });
        if (!hasRecruiterRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        
        await interaction.deferReply({ flags: 64 });
        
        if (interaction.customId.startsWith('app_test_')) {
            let roleAdded = false, roleError = '';
            try { const member = await interaction.guild.members.fetch(appData.userId); await member.roles.add(TEST_ROLE_ID); roleAdded = true; } catch(e) { roleError = e.message; }
            const channel = await client.channels.fetch(channelId);
            const messages = await channel.messages.fetch({ limit: 10 });
            const embedMessage = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
            if (embedMessage) {
                const updatedEmbed = EmbedBuilder.from(embedMessage.embeds[0]);
                updatedEmbed.setColor(0x00FF00).setFooter({ text: `Принят на test: ${interaction.user.tag}` });
                updatedEmbed.addFields({ name: `${EMOTE_WARN} Результат`, value: `${EMOTE_YES} **ПРИНЯТ НА TEST**\n${roleAdded ? `${EMOTE_YES} Роль выдана` : `⚠️ ${roleError}`}`, inline: false });
                await embedMessage.edit({ embeds: [updatedEmbed], components: [] });
            }
            updateStats(true, interaction.user.id, interaction.member.displayName || interaction.user.tag);
            try { const user = await client.users.fetch(appData.userId); await user.send(`## ${EMOTE_YES} Поздравляем! Вас приняли на **Test**!`); } catch(e) {}
            await sendToArchive(interaction.user, interaction.user, appData.charName, appData.staticId, appData.charName, appData.age, appData.shooting, appData.screenshot, appData.families, true, `${EMOTE_YES} ПРИНЯТ НА TEST`);
            await interaction.editReply({ content: `${EMOTE_YES} Заявка принята! ${roleAdded ? 'Роль выдана.' : `⚠️ ${roleError}`}` });
            setTimeout(async () => { try { const ch = await client.channels.fetch(channelId).catch(() => null); if (ch) await ch.delete(); activeApplications.delete(channelId); } catch(e) {} }, 5000);
        } else if (interaction.customId.startsWith('app_young_')) {
            let roleAdded = false, roleError = '';
            try { const member = await interaction.guild.members.fetch(appData.userId); await member.roles.add(YOUNG_ROLE_ID); roleAdded = true; } catch(e) { roleError = e.message; }
            const channel = await client.channels.fetch(channelId);
            const messages = await channel.messages.fetch({ limit: 10 });
            const embedMessage = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
            if (embedMessage) {
                const updatedEmbed = EmbedBuilder.from(embedMessage.embeds[0]);
                updatedEmbed.setColor(0x00FF00).setFooter({ text: `Принят на young: ${interaction.user.tag}` });
                updatedEmbed.addFields({ name: `${EMOTE_WARN} Результат`, value: `${EMOTE_YES} **ПРИНЯТ НА YOUNG**\n${roleAdded ? `${EMOTE_YES} Роль выдана` : `⚠️ ${roleError}`}`, inline: false });
                await embedMessage.edit({ embeds: [updatedEmbed], components: [] });
            }
            updateStats(true, interaction.user.id, interaction.member.displayName || interaction.user.tag);
            try { const user = await client.users.fetch(appData.userId); await user.send(`## ${EMOTE_YES} Поздравляем! Вас приняли на **Young**!`); } catch(e) {}
            await sendToArchive(interaction.user, interaction.user, appData.charName, appData.staticId, appData.charName, appData.age, appData.shooting, appData.screenshot, appData.families, true, `${EMOTE_YES} ПРИНЯТ НА YOUNG`);
            await interaction.editReply({ content: `${EMOTE_YES} Заявка принята! ${roleAdded ? 'Роль выдана.' : `⚠️ ${roleError}`}` });
            setTimeout(async () => { try { const ch = await client.channels.fetch(channelId).catch(() => null); if (ch) await ch.delete(); activeApplications.delete(channelId); } catch(e) {} }, 5000);
        } else if (interaction.customId.startsWith('app_review_')) {
            const channel = await client.channels.fetch(channelId);
            const messages = await channel.messages.fetch({ limit: 10 });
            const embedMessage = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
            if (embedMessage) {
                const updatedEmbed = EmbedBuilder.from(embedMessage.embeds[0]);
                updatedEmbed.setColor(0xFFA500).setFooter({ text: `На рассмотрении: ${interaction.user.tag}` });
                updatedEmbed.addFields({ name: `${EMOTE_WARN} Результат`, value: `${EMOTE_CROWN} **НА РАССМОТРЕНИИ**`, inline: false });
                await embedMessage.edit({ embeds: [updatedEmbed] });
            }
            await interaction.editReply({ content: `${EMOTE_BOOK} Заявка на рассмотрении!` });
        } else if (interaction.customId.startsWith('app_voice_')) {
            const voiceChannels = interaction.guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice && c.id !== CREATE_VOICE_CHANNEL_ID);
            const selectMenu = new StringSelectMenuBuilder().setCustomId(`app_voice_select_${channelId}`).setPlaceholder('Выберите канал')
                .addOptions(voiceChannels.map(c => new StringSelectMenuOptionBuilder().setLabel(c.name).setValue(c.id)).slice(0, 25));
            await interaction.editReply({ content: '🎙️ Выберите канал:', components: [new ActionRowBuilder().addComponents(selectMenu)] });
        } else if (interaction.customId.startsWith('app_deny_blacklist_')) {
            let banned = false, banError = '';
            try {
                const member = await interaction.guild.members.fetch(appData.userId);
                try { await member.send(`## ${EMOTE_ANGEL} Вы в ЧС Jaeger\nЗабанены навсегда.`); } catch(e) {}
                await member.ban({ reason: `ЧС | ${interaction.user.tag}`, deleteMessageSeconds: 0 }); banned = true;
            } catch(e) { banError = e.message; }
            const channel = await client.channels.fetch(channelId);
            const messages = await channel.messages.fetch({ limit: 10 });
            const embedMessage = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
            if (embedMessage) {
                const updatedEmbed = EmbedBuilder.from(embedMessage.embeds[0]);
                updatedEmbed.setColor(0x000000).setFooter({ text: `ЧС: ${interaction.user.tag}` });
                updatedEmbed.addFields({ name: `${EMOTE_WARN} Результат`, value: `${EMOTE_ANGEL} **ОТКЛОНЕНО С ЧС + БАН**\n${banned ? `${EMOTE_YES} Забанен` : `⚠️ ${banError}`}`, inline: false });
                await embedMessage.edit({ embeds: [updatedEmbed], components: [] });
            }
            updateStats(false, interaction.user.id, interaction.member.displayName || interaction.user.tag);
            await sendToArchive(interaction.user, interaction.user, appData.charName, appData.staticId, appData.charName, appData.age, appData.shooting, appData.screenshot, appData.families, false, `${EMOTE_ANGEL} ОТКЛОНЕНО С ЧС`);
            await interaction.editReply({ content: `${EMOTE_YES} Отклонено с ЧС! ${banned ? 'Забанен.' : `⚠️ ${banError}`}` });
            setTimeout(async () => { try { const ch = await client.channels.fetch(channelId).catch(() => null); if (ch) await ch.delete(); activeApplications.delete(channelId); } catch(e) {} }, 5000);
        } else if (interaction.customId.startsWith('app_deny_')) {
            const channel = await client.channels.fetch(channelId);
            const messages = await channel.messages.fetch({ limit: 10 });
            const embedMessage = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
            if (embedMessage) {
                const updatedEmbed = EmbedBuilder.from(embedMessage.embeds[0]);
                updatedEmbed.setColor(0xFF0000).setFooter({ text: `Отклонено: ${interaction.user.tag}` });
                updatedEmbed.addFields({ name: `${EMOTE_WARN} Результат`, value: `${EMOTE_CROSS} **ОТКЛОНЕНО**`, inline: false });
                await embedMessage.edit({ embeds: [updatedEmbed], components: [] });
            }
            updateStats(false, interaction.user.id, interaction.member.displayName || interaction.user.tag);
            try { const user = await client.users.fetch(appData.userId); await user.send(`## ${EMOTE_CROSS} Заявка отклонена.\nПовторная через 7 дней.`); } catch(e) {}
            await sendToArchive(interaction.user, interaction.user, appData.charName, appData.staticId, appData.charName, appData.age, appData.shooting, appData.screenshot, appData.families, false, `${EMOTE_CROSS} ОТКЛОНЕНО`);
            await interaction.editReply({ content: `${EMOTE_YES} Отклонено!` });
            setTimeout(async () => { try { const ch = await client.channels.fetch(channelId).catch(() => null); if (ch) await ch.delete(); activeApplications.delete(channelId); } catch(e) {} }, 5000);
        }
    }
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isStringSelectMenu() || !interaction.customId.startsWith('app_voice_select_')) return;
    const channelId = interaction.customId.replace('app_voice_select_', '');
    const appData = activeApplications.get(channelId);
    if (!appData) return interaction.reply({ content: `${EMOTE_CROSS} Заявка не найдена!`, flags: 64 });
    await interaction.deferReply({ flags: 64 });
    const voiceChannel = await client.channels.fetch(interaction.values[0]).catch(() => null);
    if (!voiceChannel) return interaction.editReply({ content: `${EMOTE_CROSS} Канал не найден!` });
    try { const user = await client.users.fetch(appData.userId); await user.send(`## 🎙️ Вас вызвали в **${voiceChannel.name}**!`); } catch(e) {}
    await interaction.editReply({ content: `${EMOTE_YES} Приглашение отправлено!`, components: [] });
});

// ==================== ПОВЫШЕНИЯ ====================
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'open_promotion' || interaction.replied || interaction.deferred) return;
    try {
        const modal = new ModalBuilder().setCustomId('promotion_modal').setTitle('📈 Заявка на повышение');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('current_tier').setLabel('Текущий ранг *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('2 или 3').setMaxLength(2)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('target_tier').setLabel('Целевой ранг *').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('3 или 4').setMaxLength(2)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('promotion_reason').setLabel('Причина').setStyle(TextInputStyle.Paragraph).setRequired(false).setPlaceholder('Почему заслуживаете?').setMaxLength(500))
        );
        await interaction.showModal(modal);
    } catch (error) {}
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit() || interaction.customId !== 'promotion_modal' || interaction.replied || interaction.deferred) return;
    await interaction.deferReply({ flags: 64 });
    const currentTier = interaction.fields.getTextInputValue('current_tier');
    const targetTier = interaction.fields.getTextInputValue('target_tier');
    const reason = interaction.fields.getTextInputValue('promotion_reason') || 'Не указана';
    const guild = await client.guilds.fetch(GUILD_ID);
    const member = await guild.members.fetch(interaction.user.id);
    const category = CATEGORY_ID && CATEGORY_ID !== 'id_категории' ? await guild.channels.fetch(CATEGORY_ID).catch(() => null) : null;
    const channel = await guild.channels.create({
        name: `повышение-${interaction.user.username.toLowerCase()}`, type: ChannelType.GuildText, parent: category ? category.id : null,
        permissionOverwrites: [
            { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
            { id: member.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.SendMessages] }
        ]
    });
    for (const roleId of STAFF_ROLE_IDS) await channel.permissionOverwrites.create(roleId, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true }).catch(() => {});
    const embed = new EmbedBuilder().setTitle(`${EMOTE_FIRE} Заявка на повышение`).setColor(getEmbedColor()).setThumbnail(interaction.user.displayAvatarURL({ dynamic: true, size: 256 }))
        .setDescription(`**${EMOTE_CROWN} Заявитель:** ${interaction.user}`)
        .addFields(
            { name: `${EMOTE_SABER} Текущий`, value: `${currentTier}-й`, inline: true },
            { name: `${EMOTE_FIRE} Целевой`, value: `${targetTier}-й`, inline: true },
            { name: `${EMOTE_PAWS} Причина`, value: reason, inline: false },
            { name: `${EMOTE_GOTHIC} Требования`, value: getTierRequirements(parseInt(targetTier)), inline: false }
        ).setTimestamp();
    const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`promo_accept_${channel.id}`).setLabel('Одобрить').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
        new ButtonBuilder().setCustomId(`promo_deny_${channel.id}`).setLabel('Отклонить').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS)
    );
    await channel.send({ content: `${EMOTE_FIRE} **Повышение для ${interaction.user}**`, embeds: [embed], components: [row] });
    promotionRequests.set(channel.id, { userId: interaction.user.id, currentTier, targetTier, reason, createdAt: Date.now() });
    await interaction.editReply({ content: `${EMOTE_YES} Заявка отправлена! Канал: ${channel}` });
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.replied || interaction.deferred) return;
    if (interaction.customId.startsWith('promo_accept_') || interaction.customId.startsWith('promo_deny_')) {
        const channelId = interaction.customId.split('_')[2];
        const appData = promotionRequests.get(channelId);
        if (!appData) return interaction.reply({ content: `${EMOTE_CROSS} Заявка не найдена!`, flags: 64 });
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        await interaction.deferReply({ flags: 64 });
        const isAccepted = interaction.customId.startsWith('promo_accept_');
        const statusText = isAccepted ? `${EMOTE_YES} ОДОБРЕНО` : `${EMOTE_CROSS} ОТКЛОНЕНО`;
        try {
            const channel = await client.channels.fetch(channelId);
            const messages = await channel.messages.fetch({ limit: 10 });
            const embedMessage = messages.find(m => m.author.id === client.user.id && m.embeds.length > 0);
            if (embedMessage) {
                const updatedEmbed = EmbedBuilder.from(embedMessage.embeds[0]);
                updatedEmbed.setColor(isAccepted ? 0x00FF00 : 0xFF0000).setFooter({ text: `Рассмотрено: ${interaction.user.tag}` });
                updatedEmbed.addFields({ name: `${EMOTE_WARN} Результат`, value: statusText, inline: false });
                await embedMessage.edit({ embeds: [updatedEmbed], components: [] });
            }
        } catch(e) {}
        try {
            const candidate = await client.users.fetch(appData.userId);
            if (isAccepted) await candidate.send(`## ${EMOTE_YES} Вы повышены до **${appData.targetTier}-го ранга**!`);
            else await candidate.send(`## ${EMOTE_CROSS} Заявка на повышение отклонена.`);
        } catch(e) {}
        await interaction.editReply({ content: `${EMOTE_YES} Заявка ${isAccepted ? 'одобрена' : 'отклонена'}!` });
        setTimeout(async () => { try { const channel = await client.channels.fetch(channelId); if (channel) await channel.delete(); promotionRequests.delete(channelId); } catch(e) {} }, 5000);
    }
});

// ==================== ПОРТФЕЛЬ ====================
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'create_portfolio' || interaction.replied || interaction.deferred) return;
    await interaction.deferReply({ flags: 64 });
    const guild = await client.guilds.fetch(GUILD_ID);
    const category = PORTFOLIO_CATEGORY_ID && PORTFOLIO_CATEGORY_ID !== 'id_категории' ? await guild.channels.fetch(PORTFOLIO_CATEGORY_ID).catch(() => null) : null;
    const channelName = `портфель-${interaction.user.username.toLowerCase()}`;
    const existing = guild.channels.cache.find(c => c.name === channelName && c.parentId === (category ? category.id : null));
    if (existing) return interaction.editReply({ content: `${EMOTE_CROSS} Портфель уже есть: ${existing}` });
    const channel = await guild.channels.create({
        name: channelName, type: ChannelType.GuildText, parent: category ? category.id : null,
        permissionOverwrites: [
            { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
            { id: interaction.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.SendMessages] }
        ]
    });
    for (const roleId of STAFF_ROLE_IDS) await channel.permissionOverwrites.create(roleId, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true }).catch(() => {});
    const embed = new EmbedBuilder().setTitle(`# ${EMOTE_BLACKHEART} Портфель`).setColor(getEmbedColor())
        .setDescription(`\n**${EMOTE_CROWN} Владелец:** ${interaction.user}\n\n**Здесь вы можете выкладывать свои откаты.**\n\n**Как правильно выкладывать:**\n1. Без монтажа\n2. С вашим POV\n3. Кратко опишите момент\n4. Укажите оружие\n\n${EMOTE_WARN} *Удаляется через ${INACTIVE_DAYS} дней неактивности*\n\n> **Jaeger Famq**\n        `).setTimestamp();
    await channel.send({ content: `${EMOTE_BLACKHEART} **Портфель пользователя ${interaction.user}**`, embeds: [embed] });
    activePortfolios.set(channel.id, { userId: interaction.user.id, createdAt: Date.now(), lastActivity: Date.now() });
    await interaction.editReply({ content: `${EMOTE_YES} Ваш портфель создан: ${channel}` });
});

// ==================== AFK ====================
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'afk_stand' || interaction.replied || interaction.deferred) return;
    if (afkUsers.has(interaction.user.id)) return interaction.reply({ content: `${EMOTE_CROSS} Вы уже в AFK!`, flags: 64 });
    try {
        const modal = new ModalBuilder().setCustomId('afk_modal').setTitle('🟢 Встать в AFK');
        modal.addComponents(
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('afk_reason').setLabel('Причина').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('Отошел поесть').setMaxLength(100)),
            new ActionRowBuilder().addComponents(new TextInputBuilder().setCustomId('afk_time').setLabel('Минуты (макс 60)').setStyle(TextInputStyle.Short).setRequired(true).setPlaceholder('10').setMaxLength(3))
        );
        await interaction.showModal(modal);
    } catch (error) {}
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.customId !== 'afk_leave' || interaction.replied || interaction.deferred) return;
    if (!afkUsers.has(interaction.user.id)) return interaction.reply({ content: `${EMOTE_CROSS} Вы не в AFK!`, flags: 64 });
    await leaveAFK(interaction.user.id);
    await interaction.reply({ content: `${EMOTE_YES} Вы вышли из AFK!`, flags: 64 });
});

client.on('interactionCreate', async interaction => {
    if (!interaction.isModalSubmit() || interaction.customId !== 'afk_modal' || interaction.replied || interaction.deferred) return;
    await interaction.deferReply({ flags: 64 });
    const reason = interaction.fields.getTextInputValue('afk_reason');
    const minutes = parseInt(interaction.fields.getTextInputValue('afk_time'));
    if (isNaN(minutes) || minutes < 1 || minutes > 60) return interaction.editReply({ content: `${EMOTE_CROSS} 1-60 минут!` });
    if (afkUsers.has(interaction.user.id)) return interaction.editReply({ content: `${EMOTE_CROSS} Вы уже в AFK!` });
    try {
        const guild = await client.guilds.fetch(GUILD_ID);
        const member = await guild.members.fetch(interaction.user.id);
        const currentNick = member.displayName;
        if (!currentNick.startsWith('[AFK] ')) await member.setNickname(`[AFK] ${currentNick}`);
    } catch(e) {}
    afkUsers.set(interaction.user.id, { reason, startTime: Date.now(), endTime: Date.now() + minutes * 60 * 1000, minutes });
    await updateAFKPanel();
    await interaction.editReply({ content: `${EMOTE_YES} AFK на ${minutes} мин!\nПричина: ${reason}` });
    setTimeout(() => { leaveAFK(interaction.user.id); }, minutes * 60 * 1000);
});

// ==================== КАПТЫ ====================
client.on('interactionCreate', async interaction => {
    if (!interaction.isButton() || interaction.replied || interaction.deferred) return;
    
    if (interaction.customId.startsWith('capt_join_')) {
        const messageId = interaction.customId.replace('capt_join_', '');
        const eventData = activeEvents.get(messageId);
        if (!eventData) return interaction.reply({ content: `${EMOTE_CROSS} Не найдено (создай новое)`, flags: 64 });
        if (eventData.participants.some(p => p.id === interaction.user.id)) return interaction.reply({ content: `${EMOTE_CROSS} Уже в списке!`, flags: 64 });
        await interaction.deferReply({ flags: 64 });
        eventData.reserves = eventData.reserves.filter(p => p.id !== interaction.user.id);
        if (eventData.participants.length < eventData.maxPlayers) {
            eventData.participants.push({ id: interaction.user.id, name: `${interaction.user}` });
            activeEvents.set(messageId, eventData);
            await updateCaptEmbed(messageId, eventData);
            return interaction.editReply({ content: `${EMOTE_YES} В основном списке!` });
        } else {
            eventData.reserves.push({ id: interaction.user.id, name: `${interaction.user}` });
            activeEvents.set(messageId, eventData);
            await updateCaptEmbed(messageId, eventData);
            return interaction.editReply({ content: `${EMOTE_YES} В резерве!` });
        }
    }
    if (interaction.customId.startsWith('capt_reserve_')) {
        const messageId = interaction.customId.replace('capt_reserve_', '');
        const eventData = activeEvents.get(messageId);
        if (!eventData) return interaction.reply({ content: `${EMOTE_CROSS} Не найдено!`, flags: 64 });
        if (eventData.reserves.some(p => p.id === interaction.user.id)) return interaction.reply({ content: `${EMOTE_CROSS} Уже в резерве!`, flags: 64 });
        await interaction.deferReply({ flags: 64 });
        eventData.participants = eventData.participants.filter(p => p.id !== interaction.user.id);
        eventData.reserves.push({ id: interaction.user.id, name: `${interaction.user}` });
        activeEvents.set(messageId, eventData);
        await updateCaptEmbed(messageId, eventData);
        return interaction.editReply({ content: `${EMOTE_YES} В резерве!` });
    }
    if (interaction.customId.startsWith('capt_leave_')) {
        const messageId = interaction.customId.replace('capt_leave_', '');
        const eventData = activeEvents.get(messageId);
        if (!eventData) return interaction.reply({ content: `${EMOTE_CROSS} Не найдено!`, flags: 64 });
        const inMain = eventData.participants.some(p => p.id === interaction.user.id);
        const inReserve = eventData.reserves.some(p => p.id === interaction.user.id);
        if (!inMain && !inReserve) return interaction.reply({ content: `${EMOTE_CROSS} Вы не записаны!`, flags: 64 });
        await interaction.deferReply({ flags: 64 });
        eventData.participants = eventData.participants.filter(p => p.id !== interaction.user.id);
        eventData.reserves = eventData.reserves.filter(p => p.id !== interaction.user.id);
        eventData.marked = eventData.marked.filter(id => id !== interaction.user.id);
        activeEvents.set(messageId, eventData);
        await updateCaptEmbed(messageId, eventData);
        return interaction.editReply({ content: `${EMOTE_CROSS} Покинули!` });
    }
    if (interaction.customId.startsWith('capt_mark_')) {
        const messageId = interaction.customId.replace('capt_mark_', '');
        const eventData = activeEvents.get(messageId);
        if (!eventData) return interaction.reply({ content: `${EMOTE_CROSS} Не найдено!`, flags: 64 });
        if (!eventData.participants.some(p => p.id === interaction.user.id)) return interaction.reply({ content: `${EMOTE_CROSS} Вас нет в списке!`, flags: 64 });
        await interaction.deferReply({ flags: 64 });
        if (eventData.marked.includes(interaction.user.id)) {
            eventData.marked = eventData.marked.filter(id => id !== interaction.user.id);
            activeEvents.set(messageId, eventData);
            await updateCaptEmbed(messageId, eventData);
            return interaction.editReply({ content: `${EMOTE_CROSS} Сняли отметку!` });
        } else {
            eventData.marked.push(interaction.user.id);
            activeEvents.set(messageId, eventData);
            await updateCaptEmbed(messageId, eventData);
            return interaction.editReply({ content: `${EMOTE_YES} Отметились!` });
        }
    }
    if (interaction.customId.startsWith('capt_check_')) {
        const messageId = interaction.customId.replace('capt_check_', '');
        const eventData = activeEvents.get(messageId);
        if (!eventData) return interaction.reply({ content: `${EMOTE_CROSS} Не найдено!`, flags: 64 });
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        await interaction.deferReply({ flags: 64 });
        const guild = interaction.guild;
        const allParticipants = [...eventData.participants, ...eventData.reserves];
        const inVoice = [], notInVoice = [];
        for (const p of allParticipants) {
            const member = guild.members.cache.get(p.id);
            if (member && member.voice.channelId) inVoice.push(p); else notInVoice.push(p);
        }
        const embed = new EmbedBuilder().setTitle('🎙️ Проверка по войсу').setColor(getEmbedColor()).setDescription(`**Мероприятие:** ${eventData.eventName}`)
            .addFields(
                { name: `${EMOTE_YES} В голосе (${inVoice.length})`, value: inVoice.length > 0 ? inVoice.map(p => `${EMOTE_YES} <@${p.id}>`).join('\n').slice(0, 1024) : 'Никто', inline: false },
                { name: `${EMOTE_CROSS} Не в голосе (${notInVoice.length})`, value: notInVoice.length > 0 ? notInVoice.map(p => `${EMOTE_CROSS} <@${p.id}>`).join('\n').slice(0, 1024) : 'Все в войсе!', inline: false }
            ).setTimestamp();
        return interaction.editReply({ embeds: [embed] });
    }
});

// ==================== КОМАНДЫ ====================
client.on('interactionCreate', async interaction => {
    if (!interaction.isCommand() || interaction.replied || interaction.deferred) return;
    if (interaction.commandName === 'stats') {
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        return interaction.reply({ embeds: [new EmbedBuilder().setTitle(`${EMOTE_BOOK} Статистика`).setColor(getEmbedColor())
            .setDescription(`${EMOTE_PAWS} Всего: ${stats.total}\n${EMOTE_YES} Принято: ${stats.accepted}\n${EMOTE_CROSS} Отклонено: ${stats.rejected}`)
            .addFields({ name: `${EMOTE_GOTHIC} Сотрудники`, value: Object.values(stats.staff).map(s => `${s.name}: ${s.total}`).join('\n') || 'Нет данных' }).setTimestamp()], flags: 64 });
    }
    if (interaction.commandName === 'theme') {
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        const color = interaction.options.getString('color');
        if (!/^#([A-Fa-f0-9]{6})$/.test(color)) return interaction.reply({ content: `${EMOTE_CROSS} Неверный формат!`, flags: 64 });
        if (saveColorToEnv(color)) { await updateControlPanel(); return interaction.reply({ content: `${EMOTE_YES} Цвет изменён!`, flags: 64 }); }
        return interaction.reply({ content: `${EMOTE_CROSS} Ошибка!`, flags: 64 });
    }
    if (interaction.commandName === 'theme_reset') {
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        if (saveColorToEnv('#FFFFFF')) { await updateControlPanel(); return interaction.reply({ content: `${EMOTE_YES} Сброшен на белый!`, flags: 64 }); }
        return interaction.reply({ content: `${EMOTE_CROSS} Ошибка!`, flags: 64 });
    }
    
    if (interaction.commandName === 'capt_create') {
        const canCreateCapt = hasStaffRole(interaction.member) || interaction.memberPermissions?.has(PermissionsBitField.Flags.ManageEvents);
        if (!canCreateCapt) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        const eventName = interaction.options.getString('event_name');
        const time = interaction.options.getString('time');
        const maxPlayers = interaction.options.getInteger('max_players');
        const note = interaction.options.getString('note') || 'Не указано';
        
        await interaction.deferReply({ flags: 64 });
        
        let eventTime = null;
        const tm = time.match(/^(\d{1,2}):(\d{2})$/);
        if (tm) {
            eventTime = new Date();
            eventTime.setHours(parseInt(tm[1]), parseInt(tm[2]), 0, 0);
            if (eventTime < new Date()) eventTime.setDate(eventTime.getDate() + 1);
        }
        
        const embed = new EmbedBuilder()
            .setTitle(`${EMOTE_FIRE} Новое мероприятие`)
            .setColor(getEmbedColor())
            .setDescription(`**${eventName.toUpperCase()}**\n\n**Создал:** ${interaction.user}\n**Время:** ${time}${note !== 'Не указано' ? `\n**Примечание:** ${note}` : ''}`)
            .addFields(
                { name: `Участники (0/${maxPlayers})`, value: 'Пусто' }, 
                { name: `Резерв (0)`, value: 'Пусто' }
            )
            .setFooter({ text: `by: ${interaction.member.displayName}` })
            .setTimestamp();

        if (BANNER_APPLICATION_URL && BANNER_APPLICATION_URL.startsWith('http')) embed.setImage(BANNER_APPLICATION_URL);
        
        const tempId = Date.now().toString();
        
        const row1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`capt_join_${tempId}`).setLabel('Присоединиться').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_YES),
            new ButtonBuilder().setCustomId(`capt_reserve_${tempId}`).setLabel('В резерв').setStyle(ButtonStyle.Secondary).setEmoji(EMOJI_ID_ARROW)
        );
        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`capt_leave_${tempId}`).setLabel('Покинуть').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS)
        );
        const row3 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`capt_mark_${tempId}`).setLabel('Отметиться').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
            new ButtonBuilder().setCustomId(`capt_check_${tempId}`).setLabel('Проверка').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_BOOK)
        );
        
        const sentMessage = await interaction.channel.send({ 
            content: `${CAPT_TAG_ROLES.map(id => `<@&${id}>`).join(' ')}\n${EMOTE_FIRE} **Мероприятие**`, 
            embeds: [embed], 
            components: [row1, row2, row3] 
        });
        
        const newRow1 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`capt_join_${sentMessage.id}`).setLabel('Присоединиться').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_YES),
            new ButtonBuilder().setCustomId(`capt_reserve_${sentMessage.id}`).setLabel('В резерв').setStyle(ButtonStyle.Secondary).setEmoji(EMOJI_ID_ARROW)
        );
        const newRow2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`capt_leave_${sentMessage.id}`).setLabel('Покинуть').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS)
        );
        const newRow3 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`capt_mark_${sentMessage.id}`).setLabel('Отметиться').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
            new ButtonBuilder().setCustomId(`capt_check_${sentMessage.id}`).setLabel('Проверка').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_BOOK)
        );
        
        await sentMessage.edit({ components: [newRow1, newRow2, newRow3] });
        
        const eventData = { messageId: sentMessage.id, channelId: interaction.channel.id, eventName, time, eventTime, maxPlayers, note, participants: [], reserves: [], marked: [], authorId: interaction.user.id, createdAt: Date.now() };
        activeEvents.set(sentMessage.id, eventData);
        saveEventsToFile();
        
        if (eventTime) {
            const delay = (eventTime.getTime() - 10 * 60 * 1000) - Date.now();
            if (delay > 0) {
                const timer = setTimeout(async () => { await sendEventReminder(sentMessage.id); }, delay);
                eventTimers.set(sentMessage.id, timer);
            }
        }
        
        return interaction.editReply({ content: `${EMOTE_YES} Мероприятие **${eventName}** создано!` });
    }
    
    if (interaction.commandName === 'capt_delete') {
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        const messageId = interaction.options.getString('message_id');
        try {
            const message = await interaction.channel.messages.fetch(messageId);
            if (!activeEvents.get(messageId)) return interaction.reply({ content: `${EMOTE_CROSS} Не найдено!`, flags: 64 });
            if (eventTimers.has(messageId)) { clearTimeout(eventTimers.get(messageId)); eventTimers.delete(messageId); }
            await message.delete();
            activeEvents.delete(messageId);
            saveEventsToFile();
            return interaction.reply({ content: `${EMOTE_YES} Удалено!`, flags: 64 });
        } catch (error) {
            return interaction.reply({ content: `${EMOTE_CROSS} Не найдено!`, flags: 64 });
        }
    }
    
    if (interaction.commandName === 'delete_portfolio') {
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        const userId = interaction.options.getString('user_id');
        const guild = await client.guilds.fetch(GUILD_ID);
        const found = guild.channels.cache.find(c => c.name.startsWith('портфель-') && c.topic?.includes(userId));
        if (found) { await found.delete(); return interaction.reply({ content: `${EMOTE_YES} Удалён!`, flags: 64 }); }
        return interaction.reply({ content: `${EMOTE_CROSS} Не найден!`, flags: 64 });
    }
    
    if (interaction.commandName === 'promote') {
        if (!hasStaffRole(interaction.member)) return interaction.reply({ content: `${EMOTE_CROSS} Нет прав!`, flags: 64 });
        const targetUser = interaction.options.getUser('user');
        const currentTier = interaction.options.getInteger('current_tier');
        const targetTier = interaction.options.getInteger('target_tier');
        const reason = interaction.options.getString('reason') || 'Не указана';
        await interaction.deferReply({ flags: 64 });
        const guild = interaction.guild;
        const category = CATEGORY_ID && CATEGORY_ID !== 'id_категории' ? await guild.channels.fetch(CATEGORY_ID).catch(() => null) : null;
        const channel = await guild.channels.create({
            name: `повышение-${targetUser.username.toLowerCase()}`, type: ChannelType.GuildText, parent: category ? category.id : null,
            permissionOverwrites: [
                { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
                { id: targetUser.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.ReadMessageHistory, PermissionsBitField.Flags.SendMessages] }
            ]
        });
        for (const roleId of STAFF_ROLE_IDS) await channel.permissionOverwrites.create(roleId, { ViewChannel: true, ReadMessageHistory: true, SendMessages: true }).catch(() => {});
        const embed = new EmbedBuilder().setTitle(`${EMOTE_FIRE} Заявка на повышение`).setColor(getEmbedColor()).setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 256 }))
            .setDescription(`**${EMOTE_CROWN} Кандидат:** ${targetUser}\n**${EMOTE_SABER} Создал:** ${interaction.user}`)
            .addFields(
                { name: `${EMOTE_SABER} Текущий`, value: `${currentTier}-й`, inline: true },
                { name: `${EMOTE_FIRE} Целевой`, value: `${targetTier}-й`, inline: true },
                { name: `${EMOTE_PAWS} Причина`, value: reason },
                { name: `${EMOTE_GOTHIC} Требования`, value: getTierRequirements(targetTier) }
            ).setTimestamp();
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId(`promo_accept_${channel.id}`).setLabel('Одобрить').setStyle(ButtonStyle.Success).setEmoji(EMOJI_ID_YES),
            new ButtonBuilder().setCustomId(`promo_deny_${channel.id}`).setLabel('Отклонить').setStyle(ButtonStyle.Danger).setEmoji(EMOJI_ID_CROSS)
        );
        await channel.send({ content: `${EMOTE_FIRE} **Повышение для ${targetUser}**`, embeds: [embed], components: [row] });
        promotionRequests.set(channel.id, { userId: targetUser.id, currentTier, targetTier, reason, createdAt: Date.now() });
        return interaction.editReply({ content: `${EMOTE_YES} Создана: ${channel}` });
    }
});

// ==================== ЗАПУСК ====================
client.once('clientReady', async () => {
    console.log(`[OK] Бот ${client.user.tag} запущен!`);
    const guild = await client.guilds.fetch(GUILD_ID).catch(() => { console.log(`❌ Сервер ${GUILD_ID} не найден`); process.exit(1); });
    
    // Загрузка портфелей
    try {
        const allChannels = await guild.channels.fetch();
        for (const [id, ch] of allChannels) {
            if (ch.parentId === PORTFOLIO_CATEGORY_ID && ch.name.startsWith('портфель-')) {
                const overwrites = ch.permissionOverwrites.cache;
                let ownerId = null;
                for (const [targetId, overwrite] of overwrites) {
                    if (overwrite.allow.has(PermissionsBitField.Flags.ViewChannel) && !STAFF_ROLE_IDS.includes(targetId) && !RECRUITER_ROLE_IDS.includes(targetId) && targetId !== guild.id) {
                        ownerId = targetId; break;
                    }
                }
                if (ownerId) activePortfolios.set(ch.id, { userId: ownerId, createdAt: ch.createdTimestamp || Date.now(), lastActivity: ch.createdTimestamp || Date.now() });
            }
        }
    } catch(e) {}
    
    // Регистрация команд
    try {
        await guild.commands.create({ name: 'stats', description: 'Статистика заявок' });
        await guild.commands.create({ name: 'theme', description: 'Изменить цвет', options: [{ name: 'color', description: 'HEX', type: 3, required: true }] });
        await guild.commands.create({ name: 'theme_reset', description: 'Сбросить цвет' });
        await guild.commands.create({ name: 'promote', description: 'Заявка на повышение', options: [
            { name: 'user', description: 'Игрок', type: 6, required: true },
            { name: 'current_tier', description: 'Текущий', type: 4, required: true, choices: [{ name: '2-й', value: 2 }, { name: '3-й', value: 3 }] },
            { name: 'target_tier', description: 'Целевой', type: 4, required: true, choices: [{ name: '3-й', value: 3 }, { name: '4-й', value: 4 }] },
            { name: 'reason', description: 'Причина', type: 3, required: false }
        ]});
        await guild.commands.create({ name: 'capt_create', description: '🎯 Создать капт', options: [
            { name: 'event_name', description: 'Название', type: 3, required: true },
            { name: 'time', description: 'Время', type: 3, required: true },
            { name: 'max_players', description: 'Макс', type: 4, required: true, min_value: 1, max_value: 100 },
            { name: 'note', description: 'Примечание', type: 3, required: false }
        ]});
        await guild.commands.create({ name: 'capt_delete', description: '🗑️ Удалить капт', options: [{ name: 'message_id', description: 'ID', type: 3, required: true }] });
        await guild.commands.create({ name: 'delete_portfolio', description: 'Удалить портфель', options: [{ name: 'user_id', description: 'ID', type: 3, required: true }] });
        console.log(`[OK] Команды зарегистрированы`);
    } catch(e) { console.log(`[!] Ошибка команд: ${e.message}`); }
    
    loadEventsFromFile();
    await updateControlPanel();
    
    // Кнопка заявок
    const channel = await client.channels.fetch(APP_CHANNEL_ID).catch((err) => {
        console.log(`[ОШИБКА] Не удалось найти канал заявок: ${err.message}`);
        return null;
    });
    if (channel) {
        console.log(`[ОК] Канал заявок найден: ${channel.name}. Пытаюсь отправить сообщение...`);
        try {
            const embed = new EmbedBuilder()
                .setTitle(`${EMOTE_CROWN} Вступление в семью Jaeger`)
                .setColor(getEmbedColor())
                .setDescription('Заполни анкету — руководство проверит её и свяжется с тобой.\n\u200b')
                .addFields(
                    { name: `${EMOTE_DRIPHEART} Кто рассматривает`, value: '> Рекрут , Хайка , Помощник Лидера' },
                    { name: `${EMOTE_CROWN} Что подготовить`, value: '> Nick_Name, Static ID, возраст, онлайн, часовой пояс и игровой опыт.' },
                    { name: `${EMOTE_GOTHIC} Требования`, value: '> Адекватность, активность, микрофон, Discord и готовность участвовать в жизни семьи.' },
                    { name: `${EMOTE_FIRE} После одобрения`, value: '> Ты получишь роль **Family** и форму в ЛС.' }
                ).setFooter({ text: 'Jaeger Famq • Нажми кнопку ниже' }).setTimestamp();
            
            if (BANNER_APPLICATION_URL && BANNER_APPLICATION_URL.startsWith('http')) embed.setImage(BANNER_APPLICATION_URL);
            
            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('open_application').setLabel('Подать заявку в семью').setStyle(ButtonStyle.Primary) // БЕЗ ЭМОДЗИ
            );
            
            await channel.send({ embeds: [embed], components: [row] });
            console.log(`[ОК] Сообщение с кнопкой заявки успешно отправлено!`);
        } catch(e) {
            console.log(`[ОШИБКА] Не удалось отправить сообщение: ${e.message}`);
        }
    }
    
    // Кнопка повышений
    if (PROMOTION_BUTTON_CHANNEL_ID) {
        const pc = await client.channels.fetch(PROMOTION_BUTTON_CHANNEL_ID).catch(() => null);
        if (pc) {
            try {
                const messages = await pc.messages.fetch({ limit: 10 });
                if (!messages.some(m => m.author.id === client.user.id && m.components.length > 0)) {
                    const embed = new EmbedBuilder().setTitle(`${EMOTE_FIRE} Система повышений`).setColor(getEmbedColor())
                        .setDescription(`**Хочешь повышение?**\n\n**Требования:**\n> 2→3: 3 скрина с мп, 1 откат с капта, 3 скрина арены\n> 3→4: 10 скринов с мп, 3 отката с капта, 5 скринов арены`).setTimestamp();
                    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('open_promotion').setLabel('Подать заявку').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_FIRE));
                    await pc.send({ embeds: [embed], components: [row] });
                }
            } catch(e) {}
        }
    }
    
    // Кнопка портфеля
    if (PORTFOLIO_CHANNEL_ID && PORTFOLIO_CHANNEL_ID !== 'id_канала') {
        const pch = await client.channels.fetch(PORTFOLIO_CHANNEL_ID).catch(() => null);
        if (pch) {
            try {
                const messages = await pch.messages.fetch({ limit: 10 });
                if (!messages.some(m => m.author.id === client.user.id && m.components.length > 0)) {
                    const embed = new EmbedBuilder().setTitle(`# ${EMOTE_BLACKHEART} Создание портфеля`).setColor(getEmbedColor())
                        .setDescription(`\nУчастники <@&${STAFF_ROLE_ID}> в приватном канале оценят ваши откаты.\n\n**Видеоматериалы заливать на YouTube/Rutube**\n\n${EMOTE_WARN} *Портфель удаляется через ${INACTIVE_DAYS} дней неактивности*\n\n> **Jaeger Famq**`).setTimestamp();
                    const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('create_portfolio').setLabel('Создать личный канал').setStyle(ButtonStyle.Primary).setEmoji(EMOJI_ID_BOOK));
                    await pch.send({ embeds: [embed], components: [row] });
                }
            } catch(e) {}
        }
    }
    
    await sendVacationButton();
    await sendRecruitReportButton();
    
    if (AFK_CHANNEL_ID) {
        await updateAFKPanel();
        setInterval(updateAFKPanel, 60000);
    }
    await updateStatsChannel();
    
    if (PORTFOLIO_LOG_CHANNEL_ID) {
        setTimeout(() => checkInactivePortfolios(), 60 * 1000);
        setInterval(checkInactivePortfolios, CHECK_INTERVAL);
    }
    
    setInterval(async () => {
        const now = new Date();
        if (now.getHours() === PAYMENT_HOUR && now.getMinutes() === 0) await sendPaymentReport();
    }, 60 * 1000);
});

// ========== ВРЕМЕННЫЕ ВОЙСЫ ==========
client.on('voiceStateUpdate', async (oldState, newState) => {
    if (newState.channelId === CREATE_VOICE_CHANNEL_ID) {
        const guild = newState.guild;
        const member = newState.member;
        const category = TEMP_VOICE_CATEGORY_ID ? await guild.channels.fetch(TEMP_VOICE_CATEGORY_ID).catch(() => null) : null;
        const channel = await guild.channels.create({
            name: `Комната ${member.displayName}`, type: ChannelType.GuildVoice, parent: category ? category.id : null,
            permissionOverwrites: [
                { id: guild.id, deny: [PermissionsBitField.Flags.Connect] },
                { id: member.id, allow: [PermissionsBitField.Flags.Connect, PermissionsBitField.Flags.ManageChannels, PermissionsBitField.Flags.MuteMembers, PermissionsBitField.Flags.DeafenMembers, PermissionsBitField.Flags.MoveMembers] }
            ]
        });
        await member.voice.setChannel(channel);
        tempVoiceChannels.set(channel.id, { ownerId: member.id, createdAt: Date.now() });
    }
    if (oldState.channelId && tempVoiceChannels.has(oldState.channelId)) {
        const channel = oldState.channel;
        if (channel && channel.members.size === 0) {
            setTimeout(async () => {
                try {
                    const freshChannel = await oldState.guild.channels.fetch(oldState.channelId).catch(() => null);
                    if (freshChannel && freshChannel.members.size === 0) {
                        await freshChannel.delete();
                        tempVoiceChannels.delete(oldState.channelId);
                    }
                } catch(e) {}
            }, 5000);
        }
    }
});

require('./server-logs')(client, GUILD_ID, AuditLogEvent);
client.login(process.env.TOKEN);