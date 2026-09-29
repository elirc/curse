/**
 * Database Seed Script
 * Creates sample data for development
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Clean existing data
    await prisma.answerAttempt.deleteMany();
    await prisma.player.deleteMany();
    await prisma.gameSession.deleteMany();
    await prisma.question.deleteMany();
    await prisma.category.deleteMany();
    await prisma.gameShare.deleteMany();
    await prisma.game.deleteMany();
    await prisma.friendship.deleteMany();
    await prisma.friendRequest.deleteMany();
    await prisma.passwordReset.deleteMany();
    await prisma.user.deleteMany();

    console.log('✓ Cleaned existing data');

    // Create demo users
    const passwordHash = await bcrypt.hash('password123', 12);

    const alice = await prisma.user.create({
        data: {
            email: 'alice@example.com',
            username: 'alice',
            passwordHash,
        },
    });

    const bob = await prisma.user.create({
        data: {
            email: 'bob@example.com',
            username: 'bob',
            passwordHash,
        },
    });

    const charlie = await prisma.user.create({
        data: {
            email: 'charlie@example.com',
            username: 'charlie',
            passwordHash,
        },
    });

    console.log('✓ Created demo users (alice, bob, charlie - password: password123)');

    // Create friendships (alice <-> bob)
    await prisma.friendship.createMany({
        data: [
            { userId: alice.id, friendId: bob.id },
            { userId: bob.id, friendId: alice.id },
        ],
    });

    // Create pending friend request (charlie -> alice)
    await prisma.friendRequest.create({
        data: {
            senderId: charlie.id,
            receiverId: alice.id,
            status: 'PENDING',
        },
    });

    console.log('✓ Created friendships and friend requests');

    // Create sample games
    const scienceGame = await prisma.game.create({
        data: {
            title: 'Science Trivia Night',
            description: 'Test your knowledge of science facts!',
            ownerId: alice.id,
            isPublic: true,
            categories: {
                create: [
                    {
                        name: 'BIOLOGY',
                        displayOrder: 0,
                        questions: {
                            create: [
                                { pointValue: 200, clueText: 'This organ pumps blood throughout the body', answer: 'What is the heart?' },
                                { pointValue: 400, clueText: 'The powerhouse of the cell', answer: 'What is the mitochondria?' },
                                { pointValue: 600, clueText: 'This molecule carries genetic information', answer: 'What is DNA?' },
                                { pointValue: 800, clueText: 'Process by which plants convert sunlight to energy', answer: 'What is photosynthesis?' },
                                { pointValue: 1000, clueText: 'The largest organ in the human body', answer: 'What is the skin?', isDailyDouble: true },
                            ],
                        },
                    },
                    {
                        name: 'CHEMISTRY',
                        displayOrder: 1,
                        questions: {
                            create: [
                                { pointValue: 200, clueText: 'Chemical symbol for gold', answer: 'What is Au?' },
                                { pointValue: 400, clueText: 'Number of elements in the periodic table (approx)', answer: 'What is 118?' },
                                { pointValue: 600, clueText: 'pH level of pure water', answer: 'What is 7?' },
                                { pointValue: 800, clueText: 'The most abundant gas in Earth\'s atmosphere', answer: 'What is nitrogen?' },
                                { pointValue: 1000, clueText: 'Process of a solid turning directly into gas', answer: 'What is sublimation?' },
                            ],
                        },
                    },
                    {
                        name: 'PHYSICS',
                        displayOrder: 2,
                        questions: {
                            create: [
                                { pointValue: 200, clueText: 'Force that keeps us on the ground', answer: 'What is gravity?' },
                                { pointValue: 400, clueText: 'Speed of light in km/s (approx)', answer: 'What is 300,000?' },
                                { pointValue: 600, clueText: 'Unit of electrical resistance', answer: 'What is the ohm?' },
                                { pointValue: 800, clueText: 'E equals MC what?', answer: 'What is squared?' },
                                { pointValue: 1000, clueText: 'Smallest particle of an element', answer: 'What is an atom?' },
                            ],
                        },
                    },
                    {
                        name: 'ASTRONOMY',
                        displayOrder: 3,
                        questions: {
                            create: [
                                { pointValue: 200, clueText: 'The closest star to Earth', answer: 'What is the Sun?' },
                                { pointValue: 400, clueText: 'Number of planets in our solar system', answer: 'What is 8?' },
                                { pointValue: 600, clueText: 'The red planet', answer: 'What is Mars?' },
                                { pointValue: 800, clueText: 'Galaxy containing our solar system', answer: 'What is the Milky Way?' },
                                { pointValue: 1000, clueText: 'First human to walk on the moon', answer: 'Who is Neil Armstrong?', isDailyDouble: true },
                            ],
                        },
                    },
                    {
                        name: 'TECHNOLOGY',
                        displayOrder: 4,
                        questions: {
                            create: [
                                { pointValue: 200, clueText: 'What does CPU stand for?', answer: 'What is Central Processing Unit?' },
                                { pointValue: 400, clueText: 'Programming language named after a type of coffee', answer: 'What is Java?' },
                                { pointValue: 600, clueText: 'What does HTML stand for?', answer: 'What is HyperText Markup Language?' },
                                { pointValue: 800, clueText: 'Company founded by Steve Jobs', answer: 'What is Apple?' },
                                { pointValue: 1000, clueText: 'Year the World Wide Web was invented', answer: 'What is 1989?' },
                            ],
                        },
                    },
                    {
                        name: 'MATH',
                        displayOrder: 5,
                        questions: {
                            create: [
                                { pointValue: 200, clueText: 'Value of Pi to two decimal places', answer: 'What is 3.14?' },
                                { pointValue: 400, clueText: 'Square root of 144', answer: 'What is 12?' },
                                { pointValue: 600, clueText: 'The study of triangles', answer: 'What is trigonometry?' },
                                { pointValue: 800, clueText: 'Number of sides on a hexagon', answer: 'What is 6?' },
                                { pointValue: 1000, clueText: 'The only even prime number', answer: 'What is 2?' },
                            ],
                        },
                    },
                ],
            },
        },
    });

    console.log('✓ Created Science Trivia Night game');

    // Create a game shared with bob
    const historyGame = await prisma.game.create({
        data: {
            title: 'World History Challenge',
            description: 'Journey through time with these history questions!',
            ownerId: alice.id,
            isPublic: false,
            categories: {
                create: [
                    { name: 'Ancient Civilizations', displayOrder: 0 },
                    { name: 'Medieval Times', displayOrder: 1 },
                    { name: 'Renaissance', displayOrder: 2 },
                    { name: 'Modern History', displayOrder: 3 },
                    { name: 'World Wars', displayOrder: 4 },
                    { name: 'Recent Events', displayOrder: 5 },
                ],
            },
        },
    });

    // Share with bob (view only)
    await prisma.gameShare.create({
        data: {
            gameId: historyGame.id,
            userId: bob.id,
            canEdit: false,
        },
    });

    console.log('✓ Created World History Challenge game (shared with bob)');

    // Create bob's game
    const popCultureGame = await prisma.game.create({
        data: {
            title: 'Pop Culture Showdown',
            description: 'Movies, music, and more!',
            ownerId: bob.id,
            isPublic: true,
            categories: {
                create: [
                    { name: 'Movies', displayOrder: 0 },
                    { name: 'TV Shows', displayOrder: 1 },
                    { name: 'Music', displayOrder: 2 },
                    { name: 'Celebrities', displayOrder: 3 },
                    { name: 'Video Games', displayOrder: 4 },
                    { name: 'Sports', displayOrder: 5 },
                ],
            },
        },
    });

    // Share with alice (can edit - collaborative)
    await prisma.gameShare.create({
        data: {
            gameId: popCultureGame.id,
            userId: alice.id,
            canEdit: true,
        },
    });

    console.log('✓ Created Pop Culture Showdown game (collaborative with alice)');

    console.log('\n✅ Seeding complete!\n');
    console.log('Demo accounts:');
    console.log('  - alice@example.com / password123');
    console.log('  - bob@example.com / password123');
    console.log('  - charlie@example.com / password123');
}

main()
    .catch((e) => {
        console.error('Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
