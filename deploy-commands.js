require('dotenv').config();

const {
    REST,
    Routes
} = require('discord.js');

const clearCommand =
    require('./commands/clear');

const warnCommand =
    require('./commands/warn');

const warningsCommand =
    require('./commands/warnings');

const removeWarnCommand =
    require('./commands/removewarn');

const kickCommand =
    require('./commands/kick');

const banCommand =
    require('./commands/ban');

const timeoutCommand =
    require('./commands/timeout');

const ticketPanelCommand =
    require('./commands/ticketpanel');

const rolePanelCommand =
    require('./commands/rolepanel');

const commands = [
    clearCommand.data.toJSON(),
    warnCommand.data.toJSON(),
    warningsCommand.data.toJSON(),
    removeWarnCommand.data.toJSON(),
    kickCommand.data.toJSON(),
    banCommand.data.toJSON(),
    timeoutCommand.data.toJSON(),
    ticketPanelCommand.data.toJSON(),
    rolePanelCommand.data.toJSON()
];

const rest =
    new REST({
        version: '10'
    }).setToken(
        process.env.DISCORD_TOKEN
    );

(async () => {

    try {

        console.log(
            '🔄 Registering Morphic commands...'
        );

        await rest.put(
            Routes.applicationGuildCommands(
                process.env.CLIENT_ID,
                process.env.GUILD_ID
            ),
            {
                body: commands
            }
        );

        console.log(
            '✅ Slash commands registered!'
        );

        console.log('🧹 /clear');
        console.log('⚠️ /warn');
        console.log('📋 /warnings');
        console.log('✅ /removewarn');
        console.log('👢 /kick');
        console.log('🔨 /ban');
        console.log('⏳ /timeout');
        console.log('🎫 /ticketpanel');
        console.log('🎭 /rolepanel');

    } catch (error) {

        console.error(
            '❌ Failed to register commands:',
            error
        );
    }

})();