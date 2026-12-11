
const Database = require("better-sqlite3");
const path = require("path");

// Initialisation de la base de données
const dbPath = process.env.DB_PATH || path.join(__dirname, "../../tombola.db");
const db = new Database(dbPath);

// Configuration SQLite
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

// Création des tables
db.exec(`
    CREATE TABLE IF NOT EXISTS campaigns (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active'
            CHECK(status IN ('active', 'inactive')),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS prizes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        campaign_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        stock INTEGER NOT NULL CHECK(stock >= 0),
        probability REAL NOT NULL
            CHECK(probability >= 0 AND probability <= 100),

        FOREIGN KEY (campaign_id)
            REFERENCES campaigns(id)
            ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS participations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        campaign_id INTEGER NOT NULL,
        player_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        result TEXT NOT NULL CHECK(result IN ('won', 'lost')),
        prize_id INTEGER,
        participation_date TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (campaign_id)
            REFERENCES campaigns(id),

        FOREIGN KEY (prize_id)
            REFERENCES prizes(id),

        UNIQUE(campaign_id, phone, participation_date),

        CHECK(
            (result = 'won' AND prize_id IS NOT NULL)
            OR
            (result = 'lost' AND prize_id IS NULL)
        )
    );

    CREATE INDEX IF NOT EXISTS idx_participations_campaign
    ON participations(campaign_id);

    CREATE INDEX IF NOT EXISTS idx_participations_date
    ON participations(participation_date);
`);

// Création d'une campagne de démonstration
const campaignExists = db
    .prepare("SELECT id FROM campaigns LIMIT 1")
    .get();

if (!campaignExists) {
    const createCampaign = db.prepare(`
        INSERT INTO campaigns (name, status)
        VALUES (?, ?)
    `);

    const result = createCampaign.run(
        "Tombola YSB Technologies",
        "active"
    );

    const campaignId = result.lastInsertRowid;

    const insertPrize = db.prepare(`
        INSERT INTO prizes (campaign_id, name, stock, probability)
        VALUES (?, ?, ?, ?)
    `);

    const prizes = [
        ["Smartphone", 5, 5],
        ["Casque Bluetooth", 10, 10],
        ["Power Bank", 15, 15]
    ];

    const insertManyPrizes = db.transaction((items) => {
        for (const prize of items) {
            insertPrize.run(campaignId, ...prize);
        }
    });

    insertManyPrizes(prizes);

    console.log("Campagne de démonstration créée.");
}

console.log("Base de données SQLite initialisée.");

module.exports = db;
