// GET /analytics/restaurants/{id}/daily-revenue

const tokyoId = db.restaurants.findOne({ name: "Токіо Бар" })._id;

db.orders.aggregate([
  // 1. $match першим — фільтруємо по restaurantId та статусу
  {
    $match: {
      restaurantId: tokyoId,
      status: "DELIVERED",
      createdAt: {
        $gte: new Date("2026-02-01"),
        $lte: new Date("2026-02-28T23:59:59Z"),
      },
    },
  },
  // 2. Групуємо по даті (день), рахуємо дохід і кількість замовлень
  {
    $group: {
      _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
      dailyRevenue: { $sum: "$totalPrice" },
      ordersCount: { $sum: 1 },
    },
  },
  // 3. Сортуємо за датою за зростанням
  { $sort: { _id: 1 } },
  // 4. Форматуємо вихідні поля
  {
    $project: {
      _id: 0,
      date: "$_id",
      dailyRevenue: 1,
      ordersCount: 1,
    },
  },
]);

// GET /analytics/restaurants/{id}/popular-items
db.orders.aggregate([
  // 1. $match першим — тільки доставлені замовлення цього ресторану
  {
    $match: {
      restaurantId: tokyoId,
      status: "DELIVERED",
    },
  },
  // 2. $unwind — розгортаємо масив items
  { $unwind: "$items" },
  // 3. $group — групуємо по страві, рахуємо загальну кількість
  {
    $group: {
      _id: "$items.menuItemId",
      itemName: { $first: "$items.name" },
      totalSold: { $sum: "$items.quantity" },
      revenue: {
        $sum: { $multiply: ["$items.quantity", "$items.priceAtOrder"] },
      },
    },
  },
  // 4. Сортуємо по totalSold за спаданням
  { $sort: { totalSold: -1 } },
  { $limit: 10 },
  {
    $project: {
      _id: 0,
      itemName: 1,
      totalSold: 1,
      revenue: 1,
    },
  },
]);

// GET /users/{id}/orders — замовлення користувача з деталями ресторанів
const aliceId = db.users.findOne({ email: "alice@example.com" })._id;

db.orders.aggregate([
  // 1. $match першим — тільки замовлення цього користувача
  { $match: { userId: aliceId } },
  // 2. $sort — новіші першими
  { $sort: { createdAt: -1 } },
  // 3. $lookup — приєднуємо дані ресторану (LEFT JOIN)
  {
    $lookup: {
      from: "restaurants",
      localField: "restaurantId",
      foreignField: "_id",
      as: "restaurant",
    },
  },
  // 4. $unwind — перетворюємо масив [restaurant] на об'єкт
  {
    $unwind: {
      path: "$restaurant",
      preserveNullAndEmptyArrays: true,
    },
  },
  // 5. $project — вибираємо потрібні поля
  {
    $project: {
      _id: 1,
      createdAt: 1,
      status: 1,
      totalPrice: 1,
      items: 1,
      "restaurant.name": 1,
      "restaurant.cuisines": 1,
    },
  },
]);

// GET /analytics/top-restaurants — топ ресторанів за доходом
db.orders.aggregate([
  // 1. Тільки доставлені замовлення
  { $match: { status: "DELIVERED" } },
  // 2. Групуємо по restaurantId
  {
    $group: {
      _id: "$restaurantId",
      totalRevenue: { $sum: "$totalPrice" },
      ordersCount: { $sum: 1 },
      avgOrderValue: { $avg: "$totalPrice" },
    },
  },
  // 3. Сортуємо за доходом
  { $sort: { totalRevenue: -1 } },
  { $limit: 10 },
  // 4. $lookup — отримуємо назву та рейтинг ресторану
  {
    $lookup: {
      from: "restaurants",
      localField: "_id",
      foreignField: "_id",
      as: "info",
    },
  },
  { $unwind: "$info" },
  {
    $project: {
      _id: 0,
      restaurantName: "$info.name",
      averageRating: "$info.averageRating",
      totalRevenue: 1,
      ordersCount: 1,
      avgOrderValue: { $round: ["$avgOrderValue", 2] },
    },
  },
]);

// GET /restaurants?page=1&limit=2&cuisine=Японська
const page = 1;
const limit = 2;

db.restaurants.aggregate([
  // 1. $match першим — фільтрація, до $facet
  {
    $match: {
      cuisines: "Японська",
      isActive: true,
    },
  },
  // 2. $facet — дві незалежні гілки
  {
    $facet: {
      // Гілка 1: сторінка даних
      data: [
        { $sort: { averageRating: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $project: {
            name: 1,
            cuisines: 1,
            averageRating: 1,
            deliveryFee: 1,
            addressText: 1,
          },
        },
      ],
      // Гілка 2: загальна кількість
      total: [{ $count: "count" }],
    },
  },
  // 3. Нормалізуємо результат
  {
    $project: {
      data: 1,
      totalCount: { $arrayElemAt: ["$total.count", 0] },
      page: { $literal: page },
      limit: { $literal: limit },
    },
  },
]);

// GET /restaurants/search?q=піца&page=1&limit=2

// db.restaurants.createIndex({ name: "text", description: "text", cuisines: "text" })

const q = "піца";
const page2 = 1;
const lim2 = 2;

db.restaurants.aggregate([
  // 1. $match з $text — ОБОВ'ЯЗКОВО першим при використанні text-індексу
  {
    $match: {
      $text: { $search: q },
    },
  },
  // 2. Додаємо textScore для сортування за релевантністю
  {
    $addFields: {
      score: { $meta: "textScore" },
    },
  },
  // 3. $facet — дані + підрахунок
  {
    $facet: {
      data: [
        { $sort: { score: -1 } },
        { $skip: (page2 - 1) * lim2 },
        { $limit: lim2 },
        { $project: { name: 1, cuisines: 1, averageRating: 1, score: 1 } },
      ],
      total: [{ $count: "count" }],
    },
  },
  {
    $project: {
      data: 1,
      totalCount: { $arrayElemAt: ["$total.count", 0] },
    },
  },
]);

// GET /users/{id}/orders?page=1&limit=3
const aliceId2 = db.users.findOne({ email: "alice@example.com" })._id;
const page3 = 1;
const lim3 = 3;

db.orders.aggregate([
  // 1. $match першим
  { $match: { userId: aliceId2 } },
  // 2. $facet
  {
    $facet: {
      data: [
        { $sort: { createdAt: -1 } },
        { $skip: (page3 - 1) * lim3 },
        { $limit: lim3 },
        {
          $project: {
            createdAt: 1,
            status: 1,
            totalPrice: 1,
            items: 1,
          },
        },
      ],
      total: [{ $count: "count" }],
      // Бонусна гілка: загальна сума витрат користувача
      totalSpent: [{ $group: { _id: null, sum: { $sum: "$totalPrice" } } }],
    },
  },
  {
    $project: {
      data: 1,
      totalCount: { $arrayElemAt: ["$total.count", 0] },
      totalSpent: { $arrayElemAt: ["$totalSpent.sum", 0] },
    },
  },
]);

// Одиночний індекс — пошук замовлень користувача
db.orders.createIndex({ userId: 1 }, { name: "idx_orders_userId" });

// Одиночний індекс — пошук замовлень ресторану
db.orders.createIndex({ restaurantId: 1 }, { name: "idx_orders_restaurantId" });

// Складений індекс — userId + createdAt для пагінації з сортуванням
// Правило ESR: Equality (userId) → Sort (createdAt)
db.orders.createIndex(
  { userId: 1, createdAt: -1 },
  { name: "idx_orders_userId_createdAt" },
);

// Частковий індекс — тільки DELIVERED замовлення (аналітика доходів)
db.orders.createIndex(
  { restaurantId: 1, createdAt: -1 },
  {
    partialFilterExpression: { status: "DELIVERED" },
    name: "idx_orders_delivered_restaurant",
  },
);

// === Індекси для колекції restaurants ===

// Геопросторовий — для /restaurants/nearby
db.restaurants.createIndex(
  { location: "2dsphere" },
  { name: "idx_restaurants_location" },
);

// === Індекси для колекції users ===

// Унікальний — для /auth/login пошук та реєстрація
db.users.createIndex(
  { email: 1 },
  { unique: true, sparse: true, name: "idx_users_email_unique" },
);

// Переглянути всі індекси
db.orders.getIndexes();
db.restaurants.getIndexes();
db.users.getIndexes();

// === explain()

db.orders
  .find({ userId: db.users.findOne({ email: "alice@example.com" })._id })
  .explain("executionStats");

// Без індексу:
// winningPlan.stage: "COLLSCAN"
// totalDocsExamined: 10
// totalDocsReturned: 4
// executionTimeMillis: ~2 мс

// === explain() після створення індексу — IXSCAN ===
db.orders
  .find({ userId: db.users.findOne({ email: "alice@example.com" })._id })
  .explain("executionStats");

// З індексом idx_orders_userId:
// winningPlan.stage: "IXSCAN"
// indexName: "idx_orders_userId"
// totalDocsExamined: 4
// totalDocsReturned: 4

db.restaurants.createIndex(
  {
    name: "text",
    description: "text",
    cuisines: "text",
  },
  {
    name: "idx_restaurants_text",
    weights: {
      name: 10,
      cuisines: 5,
      description: 1,
    },
    default_language: "none",
  },
);

// GET /restaurants/search?q=суші — пошук по слову
db.restaurants
  .find(
    { $text: { $search: "суші" } },
    { score: { $meta: "textScore" }, name: 1, cuisines: 1, _id: 0 },
  )
  .sort({ score: { $meta: "textScore" } });

// GET /restaurants/search?q=бургери крафт — пошук по кількох словах
db.restaurants
  .find(
    { $text: { $search: "бургери крафт" } },
    { score: { $meta: "textScore" }, name: 1, _id: 0 },
  )
  .sort({ score: { $meta: "textScore" } });

// GET /restaurants/search?q="японська кухня" — точна фраза
db.restaurants.find(
  { $text: { $search: " японська кухня" } },
  { name: 1, _id: 0 },
);
