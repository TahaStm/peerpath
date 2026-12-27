require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Availability = require("./models/Availability");
const Message = require("./models/Message");

async function seed() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MONGO_URI is missing in .env");
        }

        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB for seeding...");

        const passwordHash = await bcrypt.hash("123456", 10);

        // 1. Admin: Elnaz
        await User.findOneAndUpdate(
            { email: "elnaz@ut.edu" },
            {
                email: "elnaz@ut.edu",
                username: "elnaz_admin",
                fullName: "Elnaz Moradi",
                majorRole: "Platform Administrator",
                passwordHash,
                role: "admin",
                isVerified: true,
                isAdminApproved: true,
                timeCredits: 10,
            },
            { upsert: true, returnDocument: "after" }
        );

        // 2. Learner: Negar
        const negar = await User.findOneAndUpdate(
            { email: "negar@aut.edu" },
            {
                email: "negar@aut.edu",
                username: "negar_learner",
                fullName: "Negar Ahmadi",
                majorRole: "Computer Science",
                bio: "Looking to learn Data Structures, Python, and Web Development.",
                passwordHash,
                role: "student",
                isVerified: true,
                isAdminApproved: true,
                timeCredits: 3,
                mySkills: [],
                neededSkills: [
                    { name: "Data Structures", level: 10, info: "Midterm prep" },
                    { name: "Python", level: 11, info: "OOP basics" },
                ],
            },
            { upsert: true, returnDocument: "after" }
        );

        // 3. 10 Mentors (Sina + 9 more university mentors)
        const mentorsData = [
            {
                email: "sina@sharif.edu",
                username: "sina_cs",
                fullName: "Sina Karimi",
                majorRole: "Computer Engineering",
                bio: "TA for Data Structures and Python. Happy to help with algorithms.",
                ratingAvg: 4.9,
                ratingCount: 12,
                mySkills: [
                    { name: "Data Structures", level: 19, info: "Trees, Graphs, and DP" },
                    { name: "Python", level: 18, info: "OOP and FastAPI" },
                ],
            },
            {
                email: "ali@aut.edu",
                username: "ali_react",
                fullName: "Ali Rezaei",
                majorRole: "Software Engineering",
                bio: "Frontend engineer focused on React and Tailwind CSS.",
                ratingAvg: 4.8,
                ratingCount: 9,
                mySkills: [{ name: "React", level: 19, info: "Hooks, Router & State" }],
            },
            {
                email: "sara@ut.edu",
                username: "sara_uiux",
                fullName: "Sara Mohammadi",
                majorRole: "Industrial Design",
                bio: "UI/UX designer passionate about Figma design systems.",
                ratingAvg: 4.7,
                ratingCount: 7,
                mySkills: [{ name: "UI/UX Design", level: 18, info: "Figma & Prototyping" }],
            },
            {
                email: "reza@sharif.edu",
                username: "reza_math",
                fullName: "Reza Hosseini",
                majorRole: "Applied Mathematics",
                bio: "Helping students ace Calculus and Linear Algebra.",
                ratingAvg: 4.6,
                ratingCount: 6,
                mySkills: [{ name: "Calculus II", level: 20, info: "Integrals & Series" }],
            },
            {
                email: "maryam@iust.edu",
                username: "maryam_ml",
                fullName: "Maryam Nouri",
                majorRole: "Artificial Intelligence",
                bio: "Machine Learning researcher and PyTorch mentor.",
                ratingAvg: 4.9,
                ratingCount: 11,
                mySkills: [{ name: "Machine Learning", level: 19, info: "Scikit-learn & PyTorch" }],
            },
            {
                email: "amir@kntu.edu",
                username: "amir_node",
                fullName: "Amir Abbasi",
                majorRole: "Information Technology",
                bio: "Backend developer working with Node.js and MongoDB.",
                ratingAvg: 4.5,
                ratingCount: 5,
                mySkills: [{ name: "Node.js", level: 18, info: "Express & REST APIs" }],
            },
            {
                email: "hasti@sbu.edu",
                username: "hasti_db",
                fullName: "Hasti Rahimi",
                majorRole: "Computer Science",
                bio: "Database design, SQL, and MongoDB optimization.",
                ratingAvg: 4.7,
                ratingCount: 8,
                mySkills: [{ name: "Databases", level: 18, info: "SQL & NoSQL modeling" }],
            },
            {
                email: "parsa@aut.edu",
                username: "parsa_cpp",
                fullName: "Parsa Ghasemi",
                majorRole: "Computer Engineering",
                bio: "Competitive programmer teaching C++ and Algorithms.",
                ratingAvg: 4.8,
                ratingCount: 10,
                mySkills: [{ name: "C++", level: 19, info: "STL & Algorithms" }],
            },
            {
                email: "niloofar@ut.edu",
                username: "niloofar_eng",
                fullName: "Niloofar Kazemi",
                majorRole: "English Literature",
                bio: "Academic writing and IELTS speaking preparation.",
                ratingAvg: 4.6,
                ratingCount: 4,
                mySkills: [{ name: "Academic English", level: 19, info: "Essays & Presentations" }],
            },
            {
                email: "kian@sharif.edu",
                username: "kian_phys",
                fullName: "Kian Tavakoli",
                majorRole: "Physics",
                bio: "Physics I & II problem solving sessions.",
                ratingAvg: 4.5,
                ratingCount: 5,
                mySkills: [{ name: "Physics I", level: 18, info: "Mechanics & Kinematics" }],
            },
        ];

        let sinaDoc = null;
        for (let i = 0; i < mentorsData.length; i++) {
            const m = mentorsData[i];
            const doc = await User.findOneAndUpdate(
                { email: m.email },
                {
                    ...m,
                    passwordHash,
                    role: "student",
                    isVerified: true,
                    isAdminApproved: true,
                    timeCredits: 5,
                },
                { upsert: true, returnDocument: "after" }
            );
            if (m.email === "sina@sharif.edu") sinaDoc = doc;

            // Add a free future slot for each mentor
            const day = String(10 + i).padStart(2, "0");
            await Availability.findOneAndUpdate(
                { mentorId: doc._id, date: `2027-05-${day}`, startTime: "10:00" },
                {
                    mentorId: doc._id,
                    skillName: m.mySkills[0].name,
                    location: "Online",
                    date: `2027-05-${day}`,
                    startTime: "10:00",
                    endTime: "10:45",
                    duration: 45,
                    isBooked: false,
                },
                { upsert: true }
            );
        }

        // Python slot for Sina (used in the demo)
        await Availability.findOneAndUpdate(
            { mentorId: sinaDoc._id, date: "2027-05-10", startTime: "14:00" },
            {
                skillName: "Python",
                location: "Online",
                endTime: "14:45",
                duration: 45,
                isBooked: false,
            },
            { upsert: true }
        );

        // Student who waits for admin approval (used in the demo)
        await User.findOneAndUpdate(
            { email: "mina@aut.edu" },
            {
                username: "mina_new",
                fullName: "Mina Sadeghi",
                majorRole: "Computer Science",
                passwordHash,
                role: "student",
                isVerified: true,
                isAdminApproved: false,
                timeCredits: 3,
            },
            { upsert: true }
        );

        // 4. Flagged Danger Chat for Admin Dashboard demo (money/payment attempt)
        const existingFlag = await Message.findOne({ isFlagged: true });
        if (!existingFlag && sinaDoc) {
            await Message.create({
                senderId: negar._id,
                receiverId: sinaDoc._id,
                text: "Can I pay cash outside the app instead of credits?",
                isFlagged: true,
                flagReason: "Payment / money solicitation",
            });
        }

        console.log("Seed completed successfully! (All passwords: 123456)");
        console.log("Admin:   elnaz@ut.edu    / 123456");
        console.log("Learner: negar@aut.edu   / 123456");
        console.log("Mentor:  sina@sharif.edu / 123456 (+ 9 more mentors)");
        process.exit(0);
    } catch (err) {
        console.error("Seed failed:", err.message);
        process.exit(1);
    }
}

seed();
