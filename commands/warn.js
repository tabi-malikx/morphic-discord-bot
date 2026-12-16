const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const MODERATION_LOGS_CHANNEL_ID = process.env.MODERATION_LOGS_CHANNEL_ID;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Warn a member.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to warn')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the warning')
                .setRequired(true)
                .setMaxLength(500)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ModerateMembers
        ),

    async execute(interaction) {
        const user =
            interaction.options.getUser('user');

        const reason =
            interaction.options.getString('reason');

        if (user.bot) {
            return interaction.reply({
                content:
                    '❌ You cannot warn a bot.',
                ephemeral: true
            });
        }

        if (user.id === interaction.user.id) {
            return interaction.reply({
                content:
                    '😭 You cannot warn yourself.',
                ephemeral: true
            });
        }

        const warningEmbed =
            new EmbedBuilder()
                .setColor(0xFEE75C)
                .setTitle('⚠️ You have been warned')
                .setDescription(
                    `You received a warning in **${interaction.guild.name}**.`
                )
                .addFields(
                    {
                        name: 'Reason',
                        value: reason
                    },
                    {
                        name: 'Moderator',
                        value:
                            interaction.user.username
                    }
                )
                .setFooter({
                    text:
                        'Anamorphic Studios • Moderation'
                })
                .setTimestamp();

        try {
            await user.send({
                embeds: [warningEmbed]
            });
        } catch {
            console.log(
                `⚠️ Could not DM ${user.tag}`
            );
        }

        await interaction.reply({
            content:
                `⚠️ ${user} has been warned.\n**Reason:** ${reason}`,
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
                    .setTitle('⚠️ Member Warned')
                    .setThumbnail(
                        user.displayAvatarURL({
                            size: 256
                        })
                    )
                    .addFields(
                        {
                            name: 'Member',
                            value: `${user}`,
                            inline: true
                        },
                        {
                            name: 'Moderator',
                            value:
                                `${interaction.user}`,
                            inline: true
                        },
                        {
                            name: 'User ID',
                            value: user.id
                        },
                        {
                            name: 'Reason',
                            value: reason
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
    }
};