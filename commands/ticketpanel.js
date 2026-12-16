const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const SUPPORT_CHANNEL_ID = process.env.SUPPORT_CHANNEL_ID;

module.exports = {

    data:
        new SlashCommandBuilder()
            .setName('ticketpanel')
            .setDescription(
                'Post the Anamorphic Studios support ticket panel.'
            )
            .setDefaultMemberPermissions(
                PermissionFlagsBits.ManageGuild
            ),

    async execute(interaction) {

        const channel =
            interaction.guild.channels.cache.get(
                SUPPORT_CHANNEL_ID
            );

        if (!channel) {

            return interaction.reply({
                content:
                    '❌ Support channel not found.',
                ephemeral:
                    true
            });
        }

        const embed =
            new EmbedBuilder()
                .setColor(0xFFFFFF)
                .setAuthor({
                    name:
                        'ANAMORPHIC STUDIOS',
                    iconURL:
                        interaction.guild.iconURL()
                })
                .setTitle(
                    '🎫 Anamorphic Support'
                )
                .setDescription(
                    `Need help or want to get in touch with our team?\n\n` +
                    `Choose an option below and Morphic will create a **private ticket** for you.\n\n` +
                    `🐞 **Bug Report** — Report a game issue\n` +
                    `🧪 **Playtest Help** — Testing support\n` +
                    `🤝 **Partnership** — Collaboration requests\n` +
                    `💼 **Business Inquiry** — Business matters\n` +
                    `🛠️ **General Support** — Anything else`
                )
                .setFooter({
                    text:
                        'Anamorphic Studios • Support Center'
                })
                .setTimestamp();

        const row1 =
            new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(
                            'ticket_bug'
                        )
                        .setLabel(
                            'Bug Report'
                        )
                        .setEmoji('🐞')
                        .setStyle(
                            ButtonStyle.Danger
                        ),

                    new ButtonBuilder()
                        .setCustomId(
                            'ticket_playtest'
                        )
                        .setLabel(
                            'Playtest Help'
                        )
                        .setEmoji('🧪')
                        .setStyle(
                            ButtonStyle.Primary
                        ),

                    new ButtonBuilder()
                        .setCustomId(
                            'ticket_partnership'
                        )
                        .setLabel(
                            'Partnership'
                        )
                        .setEmoji('🤝')
                        .setStyle(
                            ButtonStyle.Success
                        )
                );

        const row2 =
            new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId(
                            'ticket_business'
                        )
                        .setLabel(
                            'Business Inquiry'
                        )
                        .setEmoji('💼')
                        .setStyle(
                            ButtonStyle.Secondary
                        ),

                    new ButtonBuilder()
                        .setCustomId(
                            'ticket_general'
                        )
                        .setLabel(
                            'General Support'
                        )
                        .setEmoji('🛠️')
                        .setStyle(
                            ButtonStyle.Secondary
                        )
                );

        await channel.send({
            embeds:
                [embed],
            components:
                [row1, row2]
        });

        await interaction.reply({
            content:
                '✅ Ticket panel posted successfully.',
            ephemeral:
                true
        });
    }
}; 