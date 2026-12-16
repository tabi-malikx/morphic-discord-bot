const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const fs = require('fs');
const path = require('path');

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

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warnings')
        .setDescription('View a member\'s warnings.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to check')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers
        ),

    async execute(interaction) {

        const user =
            interaction.options.getUser('user');

        const warnings =
            loadWarnings();

        const userWarnings =
            warnings[user.id] || [];

        if (userWarnings.length === 0) {
            return interaction.reply({
                content:
                    `✅ ${user.tag} has no warnings.`,
                ephemeral: true
            });
        }

        const warningText =
            userWarnings.map(
                (warning, index) => {

                    const timestamp =
                        Math.floor(
                            warning.timestamp / 1000
                        );

                    return (
                        `**${index + 1}.** ${warning.reason}\n` +
                        `Moderator: <@${warning.moderatorId}>\n` +
                        `ID: \`${warning.id}\`\n` +
                        `Date: <t:${timestamp}:R>`
                    );
                }
            ).join('\n\n');

        const embed =
            new EmbedBuilder()
                .setColor(0xFEE75C)
                .setTitle(
                    `⚠️ Warnings for ${user.tag}`
                )
                .setThumbnail(
                    user.displayAvatarURL({
                        size: 256
                    })
                )
                .setDescription(warningText)
                .addFields({
                    name: 'Total Warnings',
                    value:
                        `${userWarnings.length}`,
                    inline: true
                })
                .setFooter({
                    text:
                        'Anamorphic Studios • Moderation'
                })
                .setTimestamp();

        await interaction.reply({
            embeds: [embed],
            ephemeral: true
        });
    }
};