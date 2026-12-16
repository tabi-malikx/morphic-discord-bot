require('dotenv').config();

const {
    Client,
    GatewayIntentBits,
    Events,
    EmbedBuilder,
    Collection,
    PermissionFlagsBits,
    ChannelType,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const fs = require('fs');
const path = require('path');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages
    ]
});

// =============================
// COMMAND COLLECTION
// =============================

client.commands = new Collection();

const commandsPath =
    path.join(
        __dirname,
        'commands'
    );

if (
    fs.existsSync(
        commandsPath
    )
) {

    const commandFiles =
        fs
            .readdirSync(
                commandsPath
            )
            .filter(
                file =>
                    file.endsWith('.js')
            );

    for (
        const file of
        commandFiles
    ) {

        const filePath =
            path.join(
                commandsPath,
                file
            );

        const command =
            require(
                filePath
            );

        if (
            'data' in command &&
            'execute' in command
        ) {

            client.commands.set(
                command.data.name,
                command
            );

            console.log(
                `📦 Loaded command: /${command.data.name}`
            );

        } else {

            console.log(
                `⚠️ Command file ${file} is missing data or execute.`
            );
        }
    }
}

// =============================
// IDS
// =============================

const WELCOME_CHANNEL_ID = process.env.WELCOME_CHANNEL_ID;

const MEMBER_LOGS_CHANNEL_ID = process.env.MEMBER_LOGS_CHANNEL_ID;

const MODERATION_LOGS_CHANNEL_ID = process.env.MODERATION_LOGS_CHANNEL_ID;

const BOT_LOGS_CHANNEL_ID = process.env.BOT_LOGS_CHANNEL_ID;

const TICKET_CATEGORY_ID = process.env.TICKET_CATEGORY_ID;

const SUPPORT_ROLE_ID = process.env.SUPPORT_ROLE_ID;

const COMMUNITY_ROLE_ID = process.env.COMMUNITY_ROLE_ID;

// =============================
// SELF ROLE IDS
// =============================

const CODING_ROLE_ID = process.env.CODING_ROLE_ID;

const ART_3D_ROLE_ID = process.env.ART_3D_ROLE_ID;

const ANIMATION_ROLE_ID = process.env.ANIMATION_ROLE_ID;

const GAME_DESIGN_ROLE_ID = process.env.GAME_DESIGN_ROLE_ID;

const AUDIO_ROLE_ID = process.env.AUDIO_ROLE_ID;

// =============================
// BOT READY
// =============================

client.once(
    Events.ClientReady,
    async readyClient => {

        console.log(
            `✅ Morphic is online as ${readyClient.user.tag}`
        );

        console.log(
            `🏠 Connected to ${readyClient.guilds.cache.size} server(s)`
        );

        try {

            const botLogsChannel =
                readyClient.channels.cache.get(
                    BOT_LOGS_CHANNEL_ID
                );

            if (
                botLogsChannel
            ) {

                const onlineEmbed =
                    new EmbedBuilder()
                        .setColor(
                            0x57F287
                        )
                        .setTitle(
                            '🤖 Morphic Online'
                        )
                        .setDescription(
                            'Morphic has successfully connected to Discord.'
                        )
                        .addFields(
                            {
                                name:
                                    'Status',
                                value:
                                    '🟢 Online',
                                inline:
                                    true
                            },
                            {
                                name:
                                    'Servers',
                                value:
                                    `${readyClient.guilds.cache.size}`,
                                inline:
                                    true
                            }
                        )
                        .setFooter({
                            text:
                                'Anamorphic Studios • Bot System'
                        })
                        .setTimestamp();

                await botLogsChannel.send({
                    embeds:
                        [onlineEmbed]
                });
            }

        } catch (error) {

            console.error(
                '❌ BOT READY ERROR:',
                error
            );
        }
    }
);

// =============================
// SLASH COMMAND HANDLER
// =============================

client.on(
    Events.InteractionCreate,
    async interaction => {

        if (
            !interaction.isChatInputCommand()
        ) {
            return;
        }

        const command =
            client.commands.get(
                interaction.commandName
            );

        if (
            !command
        ) {

            console.log(
                `❌ Command not found: /${interaction.commandName}`
            );

            return;
        }

        try {

            console.log(
                `⚡ ${interaction.user.tag} used /${interaction.commandName}`
            );

            await command.execute(
                interaction
            );

        } catch (error) {

            console.error(
                `❌ COMMAND ERROR /${interaction.commandName}:`,
                error
            );

            const errorMessage = {
                content:
                    '❌ Something went wrong while running this command.',
                ephemeral:
                    true
            };

            try {

                if (
                    interaction.replied ||
                    interaction.deferred
                ) {

                    await interaction.followUp(
                        errorMessage
                    );

                } else {

                    await interaction.reply(
                        errorMessage
                    );
                }

            } catch (replyError) {

                console.error(
                    '❌ Could not send command error message:',
                    replyError
                );
            }
        }
    }
);

// =============================
// MEMBER JOIN
// =============================

client.on(
    Events.GuildMemberAdd,
    async member => {

        console.log(
            `🔥 JOIN EVENT DETECTED: ${member.user.tag}`
        );

        try {

            // =============================
            // AUTO COMMUNITY ROLE
            // =============================

            const communityRole =
                member.guild.roles.cache.get(
                    COMMUNITY_ROLE_ID
                );

            if (
                communityRole
            ) {

                try {

                    await member.roles.add(
                        communityRole
                    );

                    console.log(
                        `👥 Community role given to ${member.user.tag}`
                    );

                } catch (error) {

                    console.error(
                        '❌ Could not assign Community role:',
                        error
                    );
                }
            }

            // =============================
            // CHANNELS
            // =============================

            const welcomeChannel =
                member.guild.channels.cache.get(
                    WELCOME_CHANNEL_ID
                );

            const memberLogsChannel =
                member.guild.channels.cache.get(
                    MEMBER_LOGS_CHANNEL_ID
                );

            // =============================
            // WELCOME MESSAGE
            // =============================

            if (
                welcomeChannel
            ) {

                const welcomeEmbed =
                    new EmbedBuilder()
                        .setColor(
                            0xFFFFFF
                        )
                        .setAuthor({
                            name:
                                'ANAMORPHIC STUDIOS',
                            iconURL:
                                member.guild.iconURL()
                        })
                        .setTitle(
                            '🎮 Welcome to Anamorphic Studios!'
                        )
                        .setDescription(
                            `Welcome ${member}!\n\n` +
                            `We're glad to have you in the **Anamorphic Studios** community.\n\n` +
                            `🎮 Follow our games and development\n` +
                            `🛠️ Check out development updates\n` +
                            `🧪 Look out for playtesting opportunities\n` +
                            `💬 Meet and interact with the community\n\n` +
                            `Make sure to check out the rules and explore the server.`
                        )
                        .setThumbnail(
                            member.user.displayAvatarURL({
                                size:
                                    256
                            })
                        )
                        .addFields(
                            {
                                name:
                                    '👤 Member',
                                value:
                                    member.user.username,
                                inline:
                                    true
                            },
                            {
                                name:
                                    '👥 Member Count',
                                value:
                                    `${member.guild.memberCount}`,
                                inline:
                                    true
                            }
                        )
                        .setFooter({
                            text:
                                'Anamorphic Studios • Building Worlds'
                        })
                        .setTimestamp();

                await welcomeChannel.send({
                    content:
                        `👋 Welcome ${member}!`,
                    embeds:
                        [welcomeEmbed]
                });

                console.log(
                    `✅ Welcome message sent for ${member.user.tag}`
                );
            }

            // =============================
            // JOIN LOG
            // =============================

            if (
                memberLogsChannel
            ) {

                const joinLogEmbed =
                    new EmbedBuilder()
                        .setColor(
                            0x57F287
                        )
                        .setTitle(
                            '📥 Member Joined'
                        )
                        .setThumbnail(
                            member.user.displayAvatarURL({
                                size:
                                    256
                            })
                        )
                        .addFields(
                            {
                                name:
                                    'User',
                                value:
                                    member.user.tag,
                                inline:
                                    true
                            },
                            {
                                name:
                                    'User ID',
                                value:
                                    member.user.id,
                                inline:
                                    true
                            },
                            {
                                name:
                                    'Member Count',
                                value:
                                    `${member.guild.memberCount}`,
                                inline:
                                    true
                            },
                            {
                                name:
                                    'Account Created',
                                value:
                                    `<t:${Math.floor(
                                        member.user.createdTimestamp /
                                        1000
                                    )}:R>`
                            }
                        )
                        .setFooter({
                            text:
                                'Anamorphic Studios • Member Logs'
                        })
                        .setTimestamp();

                await memberLogsChannel.send({
                    embeds:
                        [joinLogEmbed]
                });

                console.log(
                    `✅ Join log sent for ${member.user.tag}`
                );
            }

        } catch (error) {

            console.error(
                '❌ JOIN EVENT ERROR:',
                error
            );
        }
    }
);

// =============================
// MEMBER LEAVE
// =============================

client.on(
    Events.GuildMemberRemove,
    async member => {

        console.log(
            `📤 LEAVE EVENT DETECTED: ${member.user.tag}`
        );

        try {

            const memberLogsChannel =
                member.guild.channels.cache.get(
                    MEMBER_LOGS_CHANNEL_ID
                );

            if (
                !memberLogsChannel
            ) {
                return;
            }

            const leaveLogEmbed =
                new EmbedBuilder()
                    .setColor(
                        0xED4245
                    )
                    .setTitle(
                        '📤 Member Left'
                    )
                    .setThumbnail(
                        member.user.displayAvatarURL({
                            size:
                                256
                        })
                    )
                    .addFields(
                        {
                            name:
                                'User',
                            value:
                                member.user.tag,
                            inline:
                                true
                        },
                        {
                            name:
                                'User ID',
                            value:
                                member.user.id,
                            inline:
                                true
                        },
                        {
                            name:
                                'Member Count',
                            value:
                                `${member.guild.memberCount}`,
                            inline:
                                true
                        }
                    )
                    .setFooter({
                        text:
                            'Anamorphic Studios • Member Logs'
                    })
                    .setTimestamp();

            await memberLogsChannel.send({
                embeds:
                    [leaveLogEmbed]
            });

        } catch (error) {

            console.error(
                '❌ LEAVE EVENT ERROR:',
                error
            );
        }
    }
);

// =============================
// BUTTON HANDLER
// =============================

client.on(
    Events.InteractionCreate,
    async interaction => {

        if (
            !interaction.isButton()
        ) {
            return;
        }

        console.log(
            `🔘 BUTTON CLICKED: ${interaction.customId} by ${interaction.user.tag}`
        );

        // =============================
        // SELF ROLE BUTTONS
        // =============================

        const selfRoles = {

            role_coding: {
                id:
                    CODING_ROLE_ID,
                name:
                    '💻 Coding'
            },

            role_3dart: {
                id:
                    ART_3D_ROLE_ID,
                name:
                    '🎨 3D Art'
            },

            role_animation: {
                id:
                    ANIMATION_ROLE_ID,
                name:
                    '🎬 Animation'
            },

            role_gamedesign: {
                id:
                    GAME_DESIGN_ROLE_ID,
                name:
                    '📖 Game Design'
            },

            role_audio: {
                id:
                    AUDIO_ROLE_ID,
                name:
                    '🎵 Audio'
            }
        };

        if (
            selfRoles[
                interaction.customId
            ]
        ) {

            const selectedRole =
                selfRoles[
                    interaction.customId
                ];

            const role =
                interaction.guild.roles.cache.get(
                    selectedRole.id
                );

            if (
                !role
            ) {

                return interaction.reply({
                    content:
                        '❌ That role could not be found.',
                    ephemeral:
                        true
                });
            }

            const member =
                interaction.member;

            try {

                if (
                    member.roles.cache.has(
                        selectedRole.id
                    )
                ) {

                    await member.roles.remove(
                        selectedRole.id
                    );

                    await interaction.reply({
                        content:
                            `➖ Removed **${selectedRole.name}** from your roles.`,
                        ephemeral:
                            true
                    });

                    console.log(
                        `➖ ${interaction.user.tag} removed ${selectedRole.name}`
                    );

                } else {

                    await member.roles.add(
                        selectedRole.id
                    );

                    await interaction.reply({
                        content:
                            `✅ Added **${selectedRole.name}** to your roles.`,
                        ephemeral:
                            true
                    });

                    console.log(
                        `✅ ${interaction.user.tag} selected ${selectedRole.name}`
                    );
                }

            } catch (error) {

                console.error(
                    '❌ SELF ROLE ERROR:',
                    error
                );

                if (
                    !interaction.replied
                ) {

                    await interaction.reply({
                        content:
                            '❌ I could not update your role. Please contact staff.',
                        ephemeral:
                            true
                    });
                }
            }

            return;
        }

        // =============================
        // TICKET TYPES
        // =============================

        const ticketTypes = {

            ticket_bug: {
                name:
                    'bug',
                emoji:
                    '🐞',
                title:
                    'Bug Report'
            },

            ticket_playtest: {
                name:
                    'playtest',
                emoji:
                    '🧪',
                title:
                    'Playtest Help'
            },

            ticket_partnership: {
                name:
                    'partnership',
                emoji:
                    '🤝',
                title:
                    'Partnership'
            },

            ticket_business: {
                name:
                    'business',
                emoji:
                    '💼',
                title:
                    'Business Inquiry'
            },

            ticket_general: {
                name:
                    'support',
                emoji:
                    '🛠️',
                title:
                    'General Support'
            }
        };

        // =============================
        // CREATE TICKET
        // =============================

        if (
            ticketTypes[
                interaction.customId
            ]
        ) {

            const ticketType =
                ticketTypes[
                    interaction.customId
                ];

            const existingTicket =
                interaction.guild.channels.cache.find(
                    channel =>
                        channel.parentId ===
                            TICKET_CATEGORY_ID &&
                        channel.topic?.includes(
                            `ticketOwner:${interaction.user.id}`
                        )
                );

            if (
                existingTicket
            ) {

                return interaction.reply({
                    content:
                        `❌ You already have an open ticket: ${existingTicket}`,
                    ephemeral:
                        true
                });
            }

            await interaction.deferReply({
                ephemeral:
                    true
            });

            try {

                const safeUsername =
                    interaction.user.username
                        .toLowerCase()
                        .replace(
                            /[^a-z0-9]/g,
                            ''
                        )
                        .slice(
                            0,
                            15
                        ) ||
                    'user';

                const ticketChannel =
                    await interaction.guild.channels.create({

                        name:
                            `${ticketType.name}-${safeUsername}`,

                        type:
                            ChannelType.GuildText,

                        parent:
                            TICKET_CATEGORY_ID,

                        topic:
                            `ticketOwner:${interaction.user.id}|type:${ticketType.name}`,

                        permissionOverwrites: [

                            {
                                id:
                                    interaction.guild.roles.everyone.id,

                                deny: [
                                    PermissionFlagsBits.ViewChannel
                                ]
                            },

                            {
                                id:
                                    interaction.user.id,

                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages,
                                    PermissionFlagsBits.ReadMessageHistory,
                                    PermissionFlagsBits.AttachFiles,
                                    PermissionFlagsBits.EmbedLinks
                                ]
                            },

                            {
                                id:
                                    SUPPORT_ROLE_ID,

                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages,
                                    PermissionFlagsBits.ReadMessageHistory,
                                    PermissionFlagsBits.AttachFiles,
                                    PermissionFlagsBits.EmbedLinks
                                ]
                            },

                            {
                                id:
                                    interaction.guild.members.me.id,

                                allow: [
                                    PermissionFlagsBits.ViewChannel,
                                    PermissionFlagsBits.SendMessages,
                                    PermissionFlagsBits.ManageChannels,
                                    PermissionFlagsBits.ManageMessages,
                                    PermissionFlagsBits.ReadMessageHistory
                                ]
                            }
                        ]
                    });

                const ticketEmbed =
                    new EmbedBuilder()
                        .setColor(
                            0xFFFFFF
                        )
                        .setAuthor({
                            name:
                                'ANAMORPHIC STUDIOS',
                            iconURL:
                                interaction.guild.iconURL()
                        })
                        .setTitle(
                            `${ticketType.emoji} ${ticketType.title}`
                        )
                        .setDescription(
                            `Hello ${interaction.user}! 👋\n\n` +
                            `Thank you for contacting **Anamorphic Studios**.\n\n` +
                            `Please explain your request in as much detail as possible. A member of our support team will respond when available.\n\n` +
                            `**Ticket Type:** ${ticketType.title}`
                        )
                        .addFields(
                            {
                                name:
                                    '👤 Opened By',
                                value:
                                    `${interaction.user}`,
                                inline:
                                    true
                            },
                            {
                                name:
                                    '🆔 User ID',
                                value:
                                    interaction.user.id,
                                inline:
                                    true
                            }
                        )
                        .setFooter({
                            text:
                                'Anamorphic Studios • Support'
                        })
                        .setTimestamp();

                const closeRow =
                    new ActionRowBuilder()
                        .addComponents(
                            new ButtonBuilder()
                                .setCustomId(
                                    'ticket_close'
                                )
                                .setLabel(
                                    'Close Ticket'
                                )
                                .setEmoji(
                                    '🔒'
                                )
                                .setStyle(
                                    ButtonStyle.Danger
                                )
                        );

                await ticketChannel.send({
                    content:
                        `${interaction.user} <@&${SUPPORT_ROLE_ID}>`,
                    embeds:
                        [ticketEmbed],
                    components:
                        [closeRow]
                });

                await interaction.editReply({
                    content:
                        `✅ Your ticket has been created: ${ticketChannel}`
                });

            } catch (error) {

                console.error(
                    '❌ TICKET CREATE ERROR:',
                    error
                );

                await interaction.editReply({
                    content:
                        '❌ Something went wrong while creating your ticket.'
                }).catch(
                    () => {}
                );
            }

            return;
        }

        // =============================
        // CLOSE TICKET
        // =============================

        if (
            interaction.customId ===
            'ticket_close'
        ) {

            const topic =
                interaction.channel.topic ||
                '';

            const ownerPart =
                topic
                    .split('|')
                    .find(
                        part =>
                            part.startsWith(
                                'ticketOwner:'
                            )
                    );

            const ownerId =
                ownerPart?.replace(
                    'ticketOwner:',
                    ''
                );

            const hasSupportRole =
                interaction.member.roles.cache.has(
                    SUPPORT_ROLE_ID
                );

            const isOwner =
                interaction.user.id ===
                ownerId;

            if (
                !isOwner &&
                !hasSupportRole
            ) {

                return interaction.reply({
                    content:
                        '❌ You do not have permission to close this ticket.',
                    ephemeral:
                        true
                });
            }

            await interaction.reply({
                content:
                    '🔒 Closing ticket...'
            });

            if (
                ownerId
            ) {

                await interaction.channel
                    .permissionOverwrites
                    .edit(
                        ownerId,
                        {
                            SendMessages:
                                false
                        }
                    )
                    .catch(
                        () => {}
                    );
            }

            const closedEmbed =
                new EmbedBuilder()
                    .setColor(
                        0xED4245
                    )
                    .setTitle(
                        '🔒 Ticket Closed'
                    )
                    .setDescription(
                        `This ticket was closed by ${interaction.user}.`
                    )
                    .setFooter({
                        text:
                            'Anamorphic Studios • Support'
                    })
                    .setTimestamp();

            const deleteRow =
                new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setCustomId(
                                'ticket_delete'
                            )
                            .setLabel(
                                'Delete Ticket'
                            )
                            .setEmoji(
                                '🗑️'
                            )
                            .setStyle(
                                ButtonStyle.Danger
                            )
                    );

            await interaction.channel.send({
                embeds:
                    [closedEmbed],
                components:
                    [deleteRow]
            });

            return;
        }

        // =============================
        // DELETE TICKET
        // =============================

        if (
            interaction.customId ===
            'ticket_delete'
        ) {

            const hasSupportRole =
                interaction.member.roles.cache.has(
                    SUPPORT_ROLE_ID
                );

            if (
                !hasSupportRole
            ) {

                return interaction.reply({
                    content:
                        '❌ Only the support team can delete tickets.',
                    ephemeral:
                        true
                });
            }

            await interaction.reply({
                content:
                    '🗑️ Ticket will be deleted in **5 seconds**...'
            });

            setTimeout(
                async () => {

                    try {

                        await interaction.channel.delete(
                            `Ticket deleted by ${interaction.user.tag}`
                        );

                    } catch (error) {

                        console.error(
                            '❌ TICKET DELETE ERROR:',
                            error
                        );
                    }

                },
                5000
            );
        }
    }
);

// =============================
// LOGIN
// =============================

client.login(
    process.env.DISCORD_TOKEN
);