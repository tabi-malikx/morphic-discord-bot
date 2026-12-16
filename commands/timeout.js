const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const MODERATION_LOGS_CHANNEL_ID = process.env.MODERATION_LOGS_CHANNEL_ID;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Temporarily timeout a member.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to timeout')
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option
                .setName('minutes')
                .setDescription('Timeout duration in minutes')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(40320)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the timeout')
                .setRequired(true)
                .setMaxLength(500)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const minutes = interaction.options.getInteger('minutes');
        const reason = interaction.options.getString('reason');

        if (user.id === interaction.user.id) {
            return interaction.reply({
                content: '❌ You cannot timeout yourself.',
                ephemeral: true
            });
        }

        const member =
            await interaction.guild.members.fetch(user.id)
                .catch(() => null);

        if (!member) {
            return interaction.reply({
                content: '❌ That user is not currently in the server.',
                ephemeral: true
            });
        }

        if (!member.moderatable) {
            return interaction.reply({
                content: '❌ I cannot timeout this member. Check Morphic\'s role position and permissions.',
                ephemeral: true
            });
        }

        try {
            const durationMs =
                minutes * 60 * 1000;

            await member.timeout(
                durationMs,
                reason
            );

            const dmEmbed = new EmbedBuilder()
                .setColor(0xFEE75C)
                .setTitle('⏳ You have been timed out')
                .setDescription(
                    `You have been temporarily timed out in **${interaction.guild.name}**.`
                )
                .addFields(
                    {
                        name: 'Duration',
                        value: `${minutes} minute(s)`
                    },
                    {
                        name: 'Reason',
                        value: reason
                    },
                    {
                        name: 'Moderator',
                        value: interaction.user.username
                    }
                )
                .setFooter({
                    text: 'Anamorphic Studios • Moderation'
                })
                .setTimestamp();

            try {
                await user.send({
                    embeds: [dmEmbed]
                });
            } catch {
                console.log(`⚠️ Could not DM ${user.tag}`);
            }

            await interaction.reply({
                content:
                    `⏳ ${user.tag} has been timed out for **${minutes} minute(s)**.`,
                ephemeral: true
            });

            const logChannel =
                interaction.guild.channels.cache.get(
                    MODERATION_LOGS_CHANNEL_ID
                );

            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor(0xFEE75C)
                    .setTitle('⏳ Member Timed Out')
                    .setThumbnail(
                        user.displayAvatarURL({
                            size: 256
                        })
                    )
                    .addFields(
                        {
                            name: 'Member',
                            value: user.tag,
                            inline: true
                        },
                        {
                            name: 'Moderator',
                            value: `${interaction.user}`,
                            inline: true
                        },
                        {
                            name: 'Duration',
                            value: `${minutes} minute(s)`,
                            inline: true
                        },
                        {
                            name: 'Reason',
                            value: reason
                        }
                    )
                    .setFooter({
                        text: 'Anamorphic Studios • Moderation Logs'
                    })
                    .setTimestamp();

                await logChannel.send({
                    embeds: [logEmbed]
                });
            }

        } catch (error) {
            console.error('❌ TIMEOUT ERROR:', error);

            if (!interaction.replied) {
                await interaction.reply({
                    content: '❌ Failed to timeout that member.',
                    ephemeral: true
                });
            }
        }
    }
};