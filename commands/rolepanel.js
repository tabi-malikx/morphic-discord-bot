const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const ROLES_CHANNEL_ID = process.env.ROLES_CHANNEL_ID;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rolepanel')
        .setDescription('Post the Anamorphic Studios self-role panel.')
        .setDefaultMemberPermissions(
            PermissionFlagsBits.ManageGuild
        ),

    async execute(interaction) {

        const channel =
            interaction.guild.channels.cache.get(
                ROLES_CHANNEL_ID
            );

        if (!channel) {
            return interaction.reply({
                content: '❌ Roles channel not found.',
                ephemeral: true
            });
        }

        const embed = new EmbedBuilder()
            .setColor(0xFFFFFF)
            .setAuthor({
                name: 'ANAMORPHIC STUDIOS',
                iconURL: interaction.guild.iconURL()
            })
            .setTitle('🎭 Choose Your Interests')
            .setDescription(
                `Choose the roles that match your interests.\n\n` +
                `You can select as many as you like. Clicking a role again will remove it.\n\n` +
                `💻 **Coding** — Programming & game development\n` +
                `🎨 **3D Art** — Modeling, environments & materials\n` +
                `🎬 **Animation** — Character and gameplay animation\n` +
                `📖 **Game Design** — Mechanics, systems & level design\n` +
                `🎵 **Audio** — Music, sound design & audio production`
            )
            .setFooter({
                text: 'Anamorphic Studios • Community Roles'
            });

        const row = new ActionRowBuilder()
            .addComponents(

                new ButtonBuilder()
                    .setCustomId('role_coding')
                    .setLabel('Coding')
                    .setEmoji('💻')
                    .setStyle(ButtonStyle.Secondary),

                new ButtonBuilder()
                    .setCustomId('role_3dart')
                    .setLabel('3D Art')
                    .setEmoji('🎨')
                    .setStyle(ButtonStyle.Secondary),

                new ButtonBuilder()
                    .setCustomId('role_animation')
                    .setLabel('Animation')
                    .setEmoji('🎬')
                    .setStyle(ButtonStyle.Secondary),

                new ButtonBuilder()
                    .setCustomId('role_gamedesign')
                    .setLabel('Game Design')
                    .setEmoji('📖')
                    .setStyle(ButtonStyle.Secondary),

                new ButtonBuilder()
                    .setCustomId('role_audio')
                    .setLabel('Audio')
                    .setEmoji('🎵')
                    .setStyle(ButtonStyle.Secondary)
            );

        await channel.send({
            embeds: [embed],
            components: [row]
        });

        await interaction.reply({
            content: '✅ Self-role panel posted.',
            ephemeral: true
        });
    }
};