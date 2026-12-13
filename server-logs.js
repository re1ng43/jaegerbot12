const channels = require('./log-channels.json');

module.exports = function registerServerLogs(client, guildId, auditEvents) {
    async function send(destination, title, ...lines) {
        return sendCard(destination, { title, description: lines.join('\n').slice(0, 4096) });
    }

    async function sendCard(destination, embed) {
        try {
            const channel = await client.channels.fetch(channels[destination]);
            if (!channel || channel.guildId !== guildId || typeof channel.send !== 'function') {
                throw new Error('Log channel unavailable');
            }
            await channel.send({

                embeds: [embed],
                allowedMentions: { parse: [] }
            });
        } catch (error) {
            console.warn(`[logs] ${destination} (${channels[destination]}): ${error.message}`);
        }
    }

    const memberLabel = id => `<@${id}> (${id})`;
    const channelLabel = id => id ? `<#${id}> (${id})` : '—';
    const roleLabel = role => `<@&${role.id}>`;

    client.on('guildMemberAdd', member => {
        if (member.guild.id === guildId) return send('members', 'Участник вошёл', memberLabel(member.id));
    });
    client.on('guildMemberRemove', member => {
        if (member.guild.id === guildId) return send('members', 'Участник вышел', memberLabel(member.id));
    });
    const thumbnail = user => user?.displayAvatarURL ? { thumbnail: { url: user.displayAvatarURL() } } : {};
    const userLabel = (user, id) => user ? `${user.username} (<@${id}>)` : memberLabel(id);
    const namedChannel = (channel, id) => channel ? `${channel.name} (<#${id}>)` : channelLabel(id);

    const inline = value => value == null || value === ''
        ? '—' : String.fromCharCode(96) + String(value).slice(0, 680).replace(/`/g, 'ˋ').replace(/[\r\n]/g, ' ') + String.fromCharCode(96);

    async function findEditor(member, type, matchesChanges) {
        try {
            const { entries } = await member.guild.fetchAuditLogs({ type, limit: 8 });
            const entry = entries.find(candidate => {
                if (candidate.targetId !== member.id || Math.abs(Date.now() - candidate.createdTimestamp) > 10000) return false;
                return matchesChanges(candidate.changes ?? []);
            });
            return entry?.executorId ? userLabel(entry.executor, entry.executorId) : 'Не определён';
        } catch {
            return 'Не определён';
        }
    }

    client.on('guildMemberUpdate', async (before, after) => {
        if (after.guild.id !== guildId) return;
        const added = after.roles.cache.filter(role => !before.roles.cache.has(role.id));
        const removed = before.roles.cache.filter(role => !after.roles.cache.has(role.id));
        const description = `**Участник:** ${userLabel(after.user, after.id)}`;
        const avatar = thumbnail(after.user);
        if (before.nickname !== after.nickname) {
            const editor = await findEditor(after, auditEvents.MemberUpdate, changes =>
                changes.some(change => change.key === 'nick' &&
                    (change.old ?? null) === before.nickname && (change.new ?? null) === after.nickname));
            await sendCard('rolesAndNicknames', {
                title: '✏️ Изменение участника', color: 0xffffff, ...avatar,
                description: `${description}\n**Редактировал:** ${editor}`,
                fields: [{ name: 'Изменён `Никнейм`', value: `🖍️ было: ${inline(before.nickname)}\n🖊️ стало: ${inline(after.nickname)}` }]
            });
        }
        if (!added.size && !removed.size) return;
        const editor = await findEditor(after, auditEvents.MemberRoleUpdate, changes => {
            const matches = (key, roles) => {
                const changed = changes.find(change => change.key === key)?.new ?? [];
                return Array.isArray(changed) && changed.length === roles.size && changed.every(role => roles.has(role.id));
            };
            return matches('$add', added) && matches('$remove', removed);
        });
        const changes = [
            ...added.map(role => `➕ Добавлена ${roleLabel(role)}`),
            ...removed.map(role => `➖ Снята ${roleLabel(role)}`)
        ];
        const fields = [{ name: 'Изменение ролей', value: changes.slice(0, 30).join('\n') }];
        if (changes.length > 30) fields.push({ name: 'Ещё изменений', value: String(changes.length - 30) });
        await sendCard('rolesAndNicknames', {
            title: '👥 Изменение ролей участника', color: 0xffffff, ...avatar,
            description: `${description}\n**Обновил:** ${editor}`, fields
        });
    });

    client.on('voiceStateUpdate', (before, after) => {
        if (after.guild.id !== guildId || before.channelId === after.channelId) return;
        const moved = before.channelId && after.channelId;
        const connected = Boolean(after.channelId);
        const from = namedChannel(before.channel, before.channelId);
        const to = namedChannel(after.channel, after.channelId);
        const location = moved ? `**Откуда:** ${from}\n**Куда:** ${to}` : `**Канал:** ${connected ? to : from}`;
        const title = moved ? '👥 Перемещение между голосовыми каналами'
            : connected ? '🔊 Подключение к голосовому каналу' : '🔇 Отключение от голосового канала';
        return sendCard('voice', {
            title, color: moved ? 0xffffff : connected ? 0x2ecc71 : 0xed1c24,
            ...thumbnail(after.member?.user),
            description: `**Участник:** ${userLabel(after.member?.user, after.id)}\n${location}`
        });
    });

    const recentTexts = new Map();
    const maxRecentTexts = 5000;

    function canLogMessage(message) {
        return message.guildId === guildId && !message.author?.bot &&
            !Object.values(channels).includes(message.channelId);
    }

    function rememberText(message) {
        if (typeof message.content !== 'string') return;
        recentTexts.delete(message.id);
        recentTexts.set(message.id, { content: message.content, author: message.author });
        if (recentTexts.size > maxRecentTexts) recentTexts.delete(recentTexts.keys().next().value);
    }

    client.on('messageCreate', message => {
        if (canLogMessage(message)) rememberText(message);
    });

    client.on('messageDelete', message => {
        if (!canLogMessage(message)) return;
        const saved = recentTexts.get(message.id);
        recentTexts.delete(message.id);
        const author = message.author ?? saved?.author;
        const body = (message.content ?? saved?.content)?.trim().replace(/`/g, 'ˋ');
        const fence = String.fromCharCode(96).repeat(3);
        const content = body ? fence + '\n' + body.slice(0, 1000) + (body.length > 1000 ? '…' : '') + '\n' + fence
            : message.partial && !saved ? 'Бот не видел сообщение до удаления.' : 'Текст отсутствует.';
        return sendCard('messages', {
            title: '🗑️ Удаление сообщения', color: 0xed1c24, ...thumbnail(author),
            description: `**Автор:** ${author ? userLabel(author, author.id) : 'Неизвестен'}\n**Канал:** ${namedChannel(message.channel, message.channelId)}`,
            fields: [{ name: 'Содержание сообщения', value: content }]
        });
    });
    client.on('messageDeleteBulk', (messages, channel) => {
        if (channel.guildId !== guildId || Object.values(channels).includes(channel.id)) return;
        for (const id of messages.keys()) recentTexts.delete(id);
        return send('messages', 'Массовое удаление сообщений', `Канал: ${channelLabel(channel.id)}`,
            `Количество: ${messages.size}`);
    });
    client.on('messageUpdate', (before, after) => {
        if (!canLogMessage(after)) return;
        const previousText = before.content ?? recentTexts.get(after.id)?.content;
        rememberText(after);
        if (!after.editedTimestamp || before.editedTimestamp === after.editedTimestamp) return;
        if (typeof previousText === 'string' && previousText === after.content) return;
        return sendCard('messages', {
            title: '✏️ Изменение сообщения', color: 0xffffff, ...thumbnail(after.author),
            description: `**Автор:** ${after.author ? userLabel(after.author, after.author.id) : 'Неизвестен'}\n**Канал:** ${namedChannel(after.channel, after.channelId)}`,
            fields: [
                { name: '🖍️ было:', value: typeof previousText === 'string' ? inline(previousText) : 'Бот не видел сообщение до изменения.' },
                { name: '🖊️ стало:', value: inline(after.content) },
                { name: 'Ссылка на сообщение:', value: `[Перейти к сообщению](${after.url})` }
            ]
        });
    });

    client.on('channelCreate', channel => {
        if (channel.guildId === guildId) return send('server', 'Канал создан', channelLabel(channel.id), channel.name);
    });
    client.on('channelDelete', channel => {
        if (channel.guildId === guildId) return send('server', 'Канал удалён', channel.name, `ID: ${channel.id}`);
    });
    client.on('channelUpdate', (before, after) => {
        if (after.guildId === guildId && before.name !== after.name) {
            return send('server', 'Канал переименован', channelLabel(after.id), `${before.name} → ${after.name}`);
        }
    });
    client.on('guildUpdate', (before, after) => {
        if (after.id === guildId && before.name !== after.name) {
            return send('server', 'Сервер переименован', `${before.name} → ${after.name}`);
        }
    });

    for (const [event, title] of [['roleCreate', 'Роль создана'], ['roleDelete', 'Роль удалена']]) {
        client.on(event, role => {
            if (role.guild.id === guildId) return send('rolesAndNicknames', title, role.name, `ID: ${role.id}`);
        });
    }
    client.on('roleUpdate', (before, after) => {
        if (after.guild.id === guildId && before.name !== after.name) {
            return send('rolesAndNicknames', 'Роль переименована', roleLabel(after), `${before.name} → ${after.name}`);
        }
    });
};
