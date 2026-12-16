const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const MODERATION_LOGS_CHANNEL_ID = process.env.MODERATION_LOGS_CHANNEL_ID;

const WARNINGS_FILE = path.join(
    __dirname,
    '..',
    'warnings.json'
);

function loadWarnings() {
    try {
        return JSON.parse(
            fs.readFileSync(WARNINGS_FILE, 'utf8')
        );
    } catch {
        return {};
    }
}

function saveWarnings(data) {
    fs.writeFileSync(
        WARNINGS_FILE,
        JSON.stringify(data, null, 4)
    );
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removewarn')
        .setDescription('Remove a warning from a member.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member whose warning should be removed')
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName('number')
                .setDescription('Warning number to remove, e.g. 1')
                .setRequired(true)
                .setMinValue(1)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers
        ),

    async execute(interaction) {

        const user =
            interaction.options.getUser('user');

        const warningNumber =
            interaction.options.getInteger('number');

        const warnings = loadWarnings();

        const userWarnings =
            warnings[user.id] || [];

        if (userWarnings.length === 0) {
            return interaction.reply({
                content: `❌ ${user.tag} has no warnings.`,
                ephemeral: true
            });
        }

        if (
            warningNumber < 1 ||
            warningNumber > userWarnings.length
        ) {
            return interaction.reply({
                content:
                    `❌ Invalid warning number.\n` +
                    `${user.tag} currently has **${userWarnings.length}** warning(s).`,
                ephemeral: true
            });
        }

        const removedWarning =
            userWarnings.splice(
                warningNumber - 1,
                1
            )[0];

        if (userWarnings.length === 0) {
            delete warnings[user.id];
        } else {
            warnings[user.id] = userWarnings;
        }

        saveWarnings(warnings);

        await interaction.reply({
            content:
                `✅ Warning **#${warningNumber}** removed from ${user}.\n` +
                `**Reason:** ${removedWarning.reason}`,
            ephemeral: true
        });

        const logChannel =
            interaction.guild.channels.cache.get(
                MODERATION_LOGS_CHANNEL_ID
            );

        if (logChannel) {

            const embed =
                new EmbedBuilder()
                    .setColor(0x57F287)
                    .setTitle('✅ Warning Removed')
                    .addFields(
                        {
                            name: 'Member',
                            value: `${user}`,
                            inline: true
                        },
                        {
                            name: 'Moderator',
                            value: `${interaction.user}`,
                            inline: true
                        },
                        {
                            name: 'Removed Warning',
                            value: `#${warningNumber}`,
                            inline: true
                        },
                        {
                            name: 'Original Reason',
                            value: removedWarning.reason
                        },
                        {
                            name: 'Warnings Remaining',
                            value: `${userWarnings.length}`
                        }
                    )
                    .setFooter({
                        text: 'Anamorphic Studios • Moderation Logs'
                    })
                    .setTimestamp();

            await logChannel.send({
                embeds: [embed]
            });
        }
    }
};