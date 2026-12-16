const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const MODERATION_LOGS_CHANNEL_ID = process.env.MODERATION_LOGS_CHANNEL_ID;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Delete messages from the current channel.')
        .addIntegerOption(option =>
            option
                .setName('amount')
                .setDescription('Number of messages to delete')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageMessages
        ),

    async execute(interaction) {
        const amount =
            interaction.options.getInteger('amount');

        try {
            const deleted =
                await interaction.channel.bulkDelete(
                    amount,
                    true
                );

            await interaction.reply({
                content:
                    `🧹 Deleted **${deleted.size}** messages.`,
                ephemeral: true
            });

            const logChannel =
                interaction.guild.channels.cache.get(
                    MODERATION_LOGS_CHANNEL_ID
                );

            if (logChannel) {
                const logEmbed =
                    new EmbedBuilder()
                        .setColor(0xFEE75C)
                        .setTitle('🧹 Messages Cleared')
                        .addFields(
                            {
                                name: 'Moderator',
                                value:
                                    `${interaction.user}`,
                                inline: true
                            },
                            {
                                name: 'Messages',
                                value:
                                    `${deleted.size}`,
                                inline: true
                            },
                            {
                                name: 'Channel',
                                value:
                                    `${interaction.channel}`,
                                inline: true
                            }
                        )
                        .setFooter({
                            text:
                                'Anamorphic Studios • Moderation Logs'
                        })
                        .setTimestamp();

                await logChannel.send({
                    embeds: [logEmbed]
                });
            }

        } catch (error) {
            console.error(
                '❌ CLEAR COMMAND ERROR:',
                error
            );

            if (!interaction.replied) {
                await interaction.reply({
                    content:
                        '❌ I could not delete those messages.',
                    ephemeral: true
                });
            }
        }
    }
};