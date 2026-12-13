const channels = require('./log-channels.json');

module.exports = function registerServerLogs(client, guildId) {
    async function send(destination, title, ...lines) {
        try {
            const channel = await client.channels.fetch(channels[destination]);
            if (!channel || channel.guildId !== guildId || typeof channel.send !== 'function') {
                throw new Error('Log channel unavailable');
            }
            await channel.send({
                content: [`**${title}**`, ...lines].join('\n').slice(0, 2000),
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
    client.on('guildMemberUpdate', (before, after) => {
        if (after.guild.id !== guildId) return;
        const added = after.roles.cache.filter(role => !before.roles.cache.has(role.id));
        const removed = before.roles.cache.filter(role => !after.roles.cache.has(role.id));
        const changes = [];
        if (before.nickname !== after.nickname) {
            changes.push(`Ник: ${before.nickname ?? '—'} → ${after.nickname ?? '—'}`);
        }
        if (added.size) changes.push(`Выданы: ${added.map(roleLabel).join(', ')}`);
        if (removed.size) changes.push(`Сняты: ${removed.map(roleLabel).join(', ')}`);
        if (changes.length) return send('rolesAndNicknames', 'Участник обновлён', memberLabel(after.id), ...changes);
    });

    client.on('voiceStateUpdate', (before, after) => {
        if (after.guild.id !== guildId || before.channelId === after.channelId) return;
        return send('voice', 'Перемещение в голосовых каналах', memberLabel(after.id),
            `${channelLabel(before.channelId)} → ${channelLabel(after.channelId)}`);
    });

    function messageDetails(message) {
        return [`Канал: ${channelLabel(message.channelId)}`, `Сообщение: ${message.id}`,
            `Автор: ${message.author ? memberLabel(message.author.id) : 'нет в кэше'}`];
    }

    client.on('messageDelete', message => {
        if (message.guildId !== guildId || message.author?.bot || Object.values(channels).includes(message.channelId)) return;
        return send('messages', 'Сообщение удалено', ...messageDetails(message));
    });
    client.on('messageDeleteBulk', (messages, channel) => {
        if (channel.guildId !== guildId || Object.values(channels).includes(channel.id)) return;
        return send('messages', 'Массовое удаление сообщений', `Канал: ${channelLabel(channel.id)}`,
            `Количество: ${messages.size}`);
    });
    client.on('messageUpdate', (before, after) => {
        if (after.guildId !== guildId || after.author?.bot || Object.values(channels).includes(after.channelId)) return;
        if (!after.editedTimestamp || before.editedTimestamp === after.editedTimestamp) return;
        return send('messages', 'Сообщение изменено', ...messageDetails(after), after.url);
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
