const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const MODERATION_LOGS_CHANNEL_ID = process.env.MODERATION_LOGS_CHANNEL_ID;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Ban a member from the server.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to ban')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the ban')
                .setRequired(true)
                .setMaxLength(500)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.BanMembers
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason');

        if (user.id === interaction.user.id) {
            return interaction.reply({
                content: '❌ You cannot ban yourself.',
                ephemeral: true
            });
        }

        if (user.id === interaction.guild.ownerId) {
            return interaction.reply({
                content: '❌ You cannot ban the server owner.',
                ephemeral: true
            });
        }

        try {
            const member =
                await interaction.guild.members.fetch(user.id)
                    .catch(() => null);

            if (member && !member.bannable) {
                return interaction.reply({
                    content: '❌ I cannot ban this member. Check Morphic\'s role position and permissions.',
                    ephemeral: true
                });
            }

            const dmEmbed = new EmbedBuilder()
                .setColor(0xED4245)
                .setTitle('🔨 You were banned')
                .setDescription(
                    `You were banned from **${interaction.guild.name}**.`
                )
                .addFields(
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

            await interaction.guild.members.ban(
                user.id,
                {
                    reason
                }
            );

            await interaction.reply({
                content: `🔨 ${user.tag} has been banned.`,
                ephemeral: true
            });

            const logChannel =
                interaction.guild.channels.cache.get(
                    MODERATION_LOGS_CHANNEL_ID
                );

            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor(0xED4245)
                    .setTitle('🔨 Member Banned')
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
                            name: 'User ID',
                            value: user.id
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
            console.error('❌ BAN ERROR:', error);

            if (!interaction.replied) {
                await interaction.reply({
                    content: '❌ Failed to ban that member.',
                    ephemeral: true
                });
            }
        }
    }
};