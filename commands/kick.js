const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

const MODERATION_LOGS_CHANNEL_ID = process.env.MODERATION_LOGS_CHANNEL_ID;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Kick a member from the server.')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('Member to kick')
                .setRequired(true)
        )
        .addStringOption(option =>
            option
                .setName('reason')
                .setDescription('Reason for the kick')
                .setRequired(true)
                .setMaxLength(500)
        )
        .setDefaultMemberPermissions(
            PermissionFlagsBits.KickMembers
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('user');
        const reason = interaction.options.getString('reason');

        const member = await interaction.guild.members.fetch(user.id);

        if (user.id === interaction.user.id) {
            return interaction.reply({
                content: '❌ You cannot kick yourself.',
                ephemeral: true
            });
        }

        if (user.id === interaction.guild.ownerId) {
            return interaction.reply({
                content: '❌ You cannot kick the server owner.',
                ephemeral: true
            });
        }

        if (!member.kickable) {
            return interaction.reply({
                content: '❌ I cannot kick this member. Check Morphic\'s role position and permissions.',
                ephemeral: true
            });
        }

        try {
            const dmEmbed = new EmbedBuilder()
                .setColor(0xED4245)
                .setTitle('👢 You were kicked')
                .setDescription(
                    `You were kicked from **${interaction.guild.name}**.`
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

            await member.kick(reason);

            await interaction.reply({
                content: `👢 ${user.tag} has been kicked.`,
                ephemeral: true
            });

            const logChannel =
                interaction.guild.channels.cache.get(
                    MODERATION_LOGS_CHANNEL_ID
                );

            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor(0xED4245)
                    .setTitle('👢 Member Kicked')
                    .setThumbnail(
                        user.displayAvatarURL({
                            size: 256
                        })
                    )
                    .addFields(
                        {
                            name: 'Member',
                            value: `${user.tag}`,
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
            console.error('❌ KICK ERROR:', error);

            if (!interaction.replied) {
                await interaction.reply({
                    content: '❌ Failed to kick that member.',
                    ephemeral: true
                });
            }
        }
    }
};