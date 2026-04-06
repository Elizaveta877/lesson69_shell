const { MongoClient } = require('mongodb');

// URL для підключення (локальний MongoDB)
const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);

async function run() {
    try {
        await client.connect();
        console.log("Успішно підключено до MongoDB");

        const db = client.db('studentDB');
        const collection = db.collection('assignments');

        // --- ЗАВДАННЯ 1 ---
        
        
        await collection.deleteMany({});

       
        const students = [
            { name: "Liza", subject: "Math", score: 90 },
            { name: "Andrii", subject: "Physics", score: 82 },
            { name: "Oksana", subject: "Math", score: 75 },
            { name: "Ivan", subject: "History", score: 88 },
            { name: "Maria", subject: "Physics", score: 70 }
        ];
        await collection.insertMany(students);

        
        const highScorers = await collection.find({ score: { $gt: 80 } }).toArray();
        console.log("Студенти з балом > 80:", highScorers);

       
        await collection.updateOne(
            { score: { $lt: 85 } },
            { $inc: { score: 5 } }
        );

     
        const lowest = await collection.find().sort({ score: 1 }).limit(1).toArray();
        if (lowest.length > 0) {
            await collection.deleteOne({ _id: lowest[0]._id });
        }

     
        const projection = await collection.find({}, { projection: { name: 1, score: 1, _id: 0 } }).toArray();
        console.log("Список (ім'я + бал):", projection);

        // --- ЗАВДАННЯ 2: ---
        const pipeline = [
            { $group: { _id: "$subject", avgScore: { $avg: "$score" } } },
            { $match: { avgScore: { $gt: 75 } } }
        ];
        const aggResult = await collection.aggregate(pipeline).toArray();
        console.log("Агрегація (середній бал > 75):", aggResult);

        // --- ЗАВДАННЯ 3:---
        await collection.createIndex({ name: 1 }, { unique: true });
        
       
        const explanation = await collection.find({ name: /^A/ }).explain("executionStats");
        console.log("Статистика виконання запиту з індексом отримана.");

    } finally {
        await client.close();
    }
}

run().catch(console.dir);