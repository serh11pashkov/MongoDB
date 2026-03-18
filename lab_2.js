// 3.1. AUTH — Реєстрація та авторизація

// POST /auth/register
db.users.insertOne({
  createdAt: new Date(),
  name: "Тест Тестовий",
  phone: "+380991234567",
  email: "test@example.com",
  password: "$2b$10$hashedpassword_test",
  role: "CUSTOMER",
  addresses: [],
  favoriteRestaurants: [],
});

// Перевірити
db.users.findOne({ email: "test@example.com" }, { password: 0 });

// DELETE після POST /auth/register
db.users.deleteOne({ email: "test@example.com" });

// POST /auth/login — пошук за email
db.users.findOne(
  { email: "alice@example.com" },
  {
    _id: 1,
    name: 1,
    phone: 1,
    email: 1,
    role: 1,
    createdAt: 1,
    addresses: 1,
    favoriteRestaurants: 1,
    password: 1,
  },
);

// 3.2. USERS — Профілі, адреси, улюблені ресторани

// GET /users/{id}
const userId = db.users.findOne({ email: "alice@example.com" })._id;
db.users.findOne({ _id: userId }, { password: 0 });

// POST /users/{id}/addresses
const newAddrId = new ObjectId();
db.users.updateOne(
  { _id: userId },
  {
    $push: {
      addresses: {
        _id: newAddrId,
        label: "Спортзал",
        street: "вул. Олімпійська, 100",
        apartment: "1",
        location: { type: "Point", coordinates: [30.521, 50.449] },
      },
    },
  },
);

// Перевірити
db.users.findOne({ _id: userId }, { _id: 0, addresses: 1 });

// DELETE — прибираємо тестову адресу
db.users.updateOne(
  { _id: userId },
  { $pull: { addresses: { _id: newAddrId } } },
);

// POST /users/{id}/favorites/{restaurantId}
const carlaId = db.users.findOne({ email: "carla@example.com" })._id;
const restId = db.restaurants.findOne({ name: "Токіо Бар" })._id;

db.users.updateOne(
  { _id: carlaId },
  { $addToSet: { favoriteRestaurants: restId } },
);

// DELETE /users/{id}/favorites/{restaurantId}
db.users.updateOne(
  { _id: carlaId },
  { $pull: { favoriteRestaurants: restId } },
);

// 3.3. RESTAURANTS — Управління ресторанами

// POST /restaurants
db.restaurants.insertOne({
  createdAt: new Date(),
  name: "Thai Garden",
  description: "Автентична тайська кухня",
  cuisines: ["Тайська", "Азійська"],
  location: { type: "Point", coordinates: [30.54, 50.46] },
  addressText: "вул. Тестова, 5, Київ",
  deliveryFee: Double(40.0),
  menu: [],
  averageRating: Double(0.0),
  reviewCount: NumberInt(0),
  isActive: true,
});

// Перевірити
db.restaurants.findOne({ name: "Thai Garden" });

// DELETE після POST /restaurants
db.restaurants.deleteOne({ name: "Thai Garden" });

// GET /restaurants/{id}
const sushiId = db.restaurants.findOne({ name: "Токіо Бар" })._id;
db.restaurants.findOne({ _id: sushiId });

// GET /restaurants/nearby — спочатку створити індекс (один раз)
db.restaurants.createIndex({ location: "2dsphere" });

// GET /restaurants/nearby?lng=30.5234&lat=50.4501&maxDistance=3000&cuisine=Суші&page=1&limit=20
const page = 1;
const limit = 20;
db.restaurants
  .find({
    location: {
      $near: {
        $geometry: { type: "Point", coordinates: [30.5234, 50.4501] },
        $maxDistance: 3000,
      },
    },
    cuisines: "Суші",
    isActive: true,
  })
  .skip((page - 1) * limit)
  .limit(limit);

// GET /restaurants/search — text index (один раз)
db.restaurants.createIndex({
  name: "text",
  description: "text",
  cuisines: "text",
});

// GET /restaurants/search?q=піца&page=1&limit=20
const q = "піца";
db.restaurants
  .find({ $text: { $search: q } }, { score: { $meta: "textScore" } })
  .sort({ score: { $meta: "textScore" } })
  .skip((page - 1) * limit)
  .limit(limit);

// Альтернатива без text index — regex
db.restaurants
  .find({
    $or: [
      { name: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { cuisines: { $regex: q, $options: "i" } },
    ],
  })
  .skip((page - 1) * limit)
  .limit(limit);

// GET /restaurants/autocomplete?q=burger&limit=5
db.restaurants
  .find(
    { name: { $regex: "burger", $options: "i" }, isActive: true },
    { _id: 1, name: 1 },
  )
  .limit(5);

// 3.4. MENU — Вкладені структури меню та страв

// POST /restaurants/{id}/menu
const burgerId = db.restaurants.findOne({ name: "Burger House" })._id;
const newCatId = new ObjectId();

db.restaurants.updateOne(
  { _id: burgerId },
  { $push: { menu: { _id: newCatId, title: "Десерти", menuItems: [] } } },
);

// Перевірити
db.restaurants.findOne({ _id: burgerId }, { _id: 0, "menu.title": 1 });

// DELETE — прибираємо категорію "Десерти"
db.restaurants.updateOne(
  { _id: burgerId },
  { $pull: { menu: { _id: newCatId } } },
);

// POST /restaurants/{id}/menu/{categoryId}/items
const pizzaId = db.restaurants.findOne({ name: "La Napoli" })._id;
const pizzaCat = db.restaurants
  .findOne({ _id: pizzaId })
  .menu.find((c) => c.title === "Класика");
const newItemId = new ObjectId();

db.restaurants.updateOne(
  { _id: pizzaId, "menu._id": pizzaCat._id },
  {
    $push: {
      "menu.$.menuItems": {
        _id: newItemId,
        name: "Кватро Формаджі",
        description: "Чотири сири на тонкому тісті",
        price: Double(265.0),
        imageUrl: "https://cdn.example.com/quattro.jpg",
        isAvailable: true,
        modifiers: [{ name: "Додатковий сир", extraPrice: Double(30.0) }],
      },
    },
  },
);

// Перевірити
db.restaurants.findOne(
  { _id: pizzaId },
  { _id: 0, "menu.menuItems.name": 1, "menu.menuItems.price": 1 },
);

// DELETE — видаляємо тестову страву
db.restaurants.updateOne(
  { _id: pizzaId, "menu._id": pizzaCat._id },
  { $pull: { "menu.$.menuItems": { _id: newItemId } } },
);

// PATCH /restaurants/{id}/menu/{categoryId}/items/{itemId}
const pizzaRest = db.restaurants.findOne({ name: "La Napoli" });
const klasyka = pizzaRest.menu.find((c) => c.title === "Класика");
const margherita = klasyka.menuItems.find((i) => i.name === "Маргарита");

db.restaurants.updateOne(
  { _id: pizzaRest._id },
  {
    $set: {
      "menu.$[cat].menuItems.$[item].price": Double(210.0),
      "menu.$[cat].menuItems.$[item].isAvailable": true,
    },
  },
  {
    arrayFilters: [{ "cat._id": klasyka._id }, { "item._id": margherita._id }],
  },
);

// Повернути оригінальну ціну
db.restaurants.updateOne(
  { _id: pizzaRest._id },
  { $set: { "menu.$[cat].menuItems.$[item].price": Double(195.0) } },
  {
    arrayFilters: [{ "cat._id": klasyka._id }, { "item._id": margherita._id }],
  },
);

// 3.5. ORDERS — Замовлення та статуси

// POST /orders
const carlaUserId = db.users.findOne({ email: "carla@example.com" })._id;
const burgerRestId = db.restaurants.findOne({ name: "Burger House" })._id;
const classicItemId = db.restaurants
  .findOne({ _id: burgerRestId })
  .menu.flatMap((c) => c.menuItems)
  .find((i) => i.name === "Classic Burger")._id;

const newOrderId = new ObjectId();
db.orders.insertOne({
  _id: newOrderId,
  createdAt: new Date(),
  userId: carlaUserId,
  restaurantId: burgerRestId,
  items: [
    {
      menuItemId: classicItemId,
      name: "Classic Burger",
      quantity: NumberInt(1),
      priceAtOrder: Double(165.0),
      selectedModifiers: ["Бекон"],
    },
  ],
  deliveryLocation: { type: "Point", coordinates: [30.51, 50.442] },
  deliveryAddressText: "вул. Золотоустівська, 10, кв. 3",
  totalPrice: Double(194.0),
  status: "CREATED",
});

// Перевірити
db.orders.findOne({ _id: newOrderId });

// DELETE після POST /orders
db.orders.deleteOne({ _id: newOrderId });

// GET /orders/{id}
const aliceId = db.users.findOne({ email: "alice@example.com" })._id;
db.orders.findOne({ userId: aliceId, status: "DELIVERED" });

// PATCH /orders/{id}/status — CREATED → CONFIRMED → PREPARING → ON_THE_WAY → DELIVERED
const activeOrder = db.orders.findOne({
  userId: aliceId,
  status: "ON_THE_WAY",
});

db.orders.findOneAndUpdate(
  { _id: activeOrder._id },
  { $set: { status: "DELIVERED" } },
  { returnDocument: "after" },
);

// Повернути статус назад
db.orders.updateOne(
  { _id: activeOrder._id },
  { $set: { status: "ON_THE_WAY" } },
);

// GET /users/{id}/orders?page=1&limit=10
db.orders
  .find({ userId: aliceId })
  .sort({ createdAt: -1 })
  .skip((page - 1) * limit)
  .limit(limit);

// 4.1. Оператори порівняння ($eq, $ne, $gt, $gte, $lt, $lte, $in, $nin)

// $eq / $ne
db.users.find({ role: { $eq: "CUSTOMER" } }, { _id: 0, name: 1, role: 1 });
db.users.find({ role: { $ne: "ADMIN" } }, { _id: 0, name: 1, role: 1 });

// $gte / $lte — ресторани з deliveryFee між 30 і 50
db.restaurants.find(
  { deliveryFee: { $gte: 30.0, $lte: 50.0 } },
  { _id: 0, name: 1, deliveryFee: 1 },
);

// $in — замовлення зі статусами DELIVERED або ON_THE_WAY
db.orders.find(
  { status: { $in: ["DELIVERED", "ON_THE_WAY"] } },
  { _id: 0, status: 1, totalPrice: 1 },
);

// $nin — замовлення без CANCELLED та CREATED
db.orders.find(
  { status: { $nin: ["CANCELLED", "CREATED"] } },
  { _id: 0, status: 1, totalPrice: 1 },
);

// 4.2. Логічні оператори ($or, $and, $nor, $not)

// $or — рейтинг > 4.5 АБО deliveryFee < 30
db.restaurants.find(
  {
    $or: [{ averageRating: { $gt: 4.5 } }, { deliveryFee: { $lt: 30.0 } }],
  },
  { _id: 0, name: 1, averageRating: 1, deliveryFee: 1 },
);

// $and — активний ресторан І рейтинг >= 4.5
db.restaurants.find(
  {
    $and: [{ isActive: true }, { averageRating: { $gte: 4.5 } }],
  },
  { _id: 0, name: 1, isActive: 1, averageRating: 1 },
);

// $nor — не DELIVERED і не CANCELLED
db.orders.find(
  {
    $nor: [{ status: "DELIVERED" }, { status: "CANCELLED" }],
  },
  { _id: 0, status: 1 },
);

// $not — totalPrice НЕ більший за 300
db.orders.find(
  { totalPrice: { $not: { $gt: 300 } } },
  { _id: 0, totalPrice: 1, status: 1 },
);

// 4.3. Оператори елементів ($exists, $type)

// $exists: true — користувачі з полем email
db.users.find({ email: { $exists: true } }, { _id: 0, name: 1, email: 1 });

// $exists: false — ресторани без поля description
db.restaurants.find({ description: { $exists: false } }, { _id: 0, name: 1 });

// $type: "double" — averageRating є числом з плаваючою крапкою
db.restaurants.find(
  { averageRating: { $type: "double" } },
  { _id: 0, name: 1, averageRating: 1 },
);

// $type: "int" — reviewCount є цілим числом
db.restaurants.find(
  { reviewCount: { $type: "int" } },
  { _id: 0, name: 1, reviewCount: 1 },
);

// 4.4. Курсор: sort, skip, limit

// Сортування за двома полями: рейтинг ↓, deliveryFee ↑
db.restaurants
  .find({}, { _id: 0, name: 1, averageRating: 1, deliveryFee: 1 })
  .sort({ averageRating: -1, deliveryFee: 1 });

// Пагінація — сторінка 2, по 2 документи (skip=2, limit=2)
db.orders
  .find({}, { _id: 0, totalPrice: 1, status: 1, createdAt: 1 })
  .sort({ createdAt: -1 })
  .skip(2)
  .limit(2);

// 4.5. Підрахунок: countDocuments, estimatedDocumentCount

// countDocuments — точний підрахунок з фільтром
db.orders.countDocuments({ status: "DELIVERED" });

db.users.countDocuments({ role: "CUSTOMER" });

// estimatedDocumentCount — швидкий підрахунок з метаданих (без фільтру)
db.restaurants.estimatedDocumentCount();

// 4.6. Оновлення: $set, $unset, $inc, $mul, $rename, $currentDate

// $set — оновити рейтинг після нового відгуку
db.restaurants.updateOne(
  { name: "Токіо Бар" },
  { $set: { averageRating: Double(4.8) } },
);

// $inc — збільшити reviewCount на 1
db.restaurants.updateOne({ name: "Токіо Бар" }, { $inc: { reviewCount: 1 } });

// Повернути оригінальні значення
db.restaurants.updateOne(
  { name: "Токіо Бар" },
  { $set: { averageRating: Double(4.7) }, $inc: { reviewCount: -1 } },
);

// $mul — збільшити deliveryFee на 10%
db.restaurants.updateOne(
  { name: "Burger House" },
  { $mul: { deliveryFee: 1.1 } },
);

// Повернути оригінальну ціну
db.restaurants.updateOne(
  { name: "Burger House" },
  { $set: { deliveryFee: Double(29.0) } },
);

// $rename — демонстрація (вимикаємо валідацію бо additionalProperties: false)
db.runCommand({ collMod: "orders", validationLevel: "off" });

db.orders.updateOne(
  { status: "DELIVERED" },
  { $rename: { deliveryAddressText: "address" } },
);

// Перевірити
db.orders.findOne(
  { address: { $exists: true } },
  { _id: 0, address: 1, status: 1 },
);

// Повернути назад
db.orders.updateOne(
  { address: { $exists: true } },
  { $rename: { address: "deliveryAddressText" } },
);

// Увімкнути валідацію назад
db.runCommand({ collMod: "orders", validationLevel: "strict" });

// $unset — додаємо тимчасове поле і видаляємо його
db.restaurants.updateOne(
  { name: "La Napoli" },
  { $set: { tempField: "test" } },
);
db.restaurants.updateOne({ name: "La Napoli" }, { $unset: { tempField: "" } });

// $currentDate — записати поточну дату оновлення
db.runCommand({ collMod: "restaurants", validationLevel: "off" });
db.restaurants.updateOne(
  { name: "Burger House" },
  { $currentDate: { updatedAt: true } },
);

// Перевірити
db.restaurants.findOne(
  { name: "Burger House" },
  { _id: 0, name: 1, updatedAt: 1 },
);

// Прибрати поле updatedAt після демо
db.restaurants.updateOne(
  { name: "Burger House" },
  { $unset: { updatedAt: "" } },
);
db.runCommand({ collMod: "restaurants", validationLevel: "strict" });

// 4.7. replaceOne — повна заміна документа

// Вставити тестовий ресторан
db.restaurants.insertOne({
  createdAt: new Date(),
  name: "Old Name",
  cuisines: ["Піца"],
  location: { type: "Point", coordinates: [30.51, 50.45] },
  deliveryFee: Double(50.0),
  menu: [],
  averageRating: Double(0.0),
  reviewCount: NumberInt(0),
  isActive: true,
});

// replaceOne — повна заміна
db.restaurants.replaceOne(
  { name: "Old Name" },
  {
    createdAt: new Date(),
    name: "New Sushi Bar",
    cuisines: ["Суші", "Японська"],
    location: { type: "Point", coordinates: [30.51, 50.45] },
    deliveryFee: Double(55.0),
    menu: [],
    averageRating: Double(0.0),
    reviewCount: NumberInt(0),
    isActive: true,
  },
);

// Перевірити
db.restaurants.findOne({ name: "New Sushi Bar" });

// Видалити після демонстрації
db.restaurants.deleteOne({ name: "New Sushi Bar" });

// 4.8. upsert — оновити або створити

// upsert: true — документа нема → створить новий
db.restaurants.updateOne(
  { name: "Ghost Kitchen" },
  {
    $set: {
      createdAt: new Date(),
      cuisines: ["Американська"],
      location: { type: "Point", coordinates: [30.52, 50.44] },
      deliveryFee: Double(35.0),
      menu: [],
      averageRating: Double(0.0),
      reviewCount: NumberInt(0),
      isActive: true,
    },
  },
  { upsert: true },
);

// Перевірити
db.restaurants.findOne({ name: "Ghost Kitchen" });

// Видалити створений upsert-документ
db.restaurants.deleteOne({ name: "Ghost Kitchen" });

// 4.9. Атомарні методи: findOneAndUpdate, findOneAndDelete

// findOneAndUpdate — знаходить, оновлює, повертає новий документ
const aliceUserId = db.users.findOne({ email: "alice@example.com" })._id;

db.orders.findOneAndUpdate(
  { userId: aliceUserId, status: "ON_THE_WAY" },
  { $set: { status: "DELIVERED" } },
  { returnDocument: "after" },
);

// Повернути статус
db.orders.updateOne(
  {
    userId: aliceUserId,
    status: "DELIVERED",
    createdAt: { $gt: new Date("2026-02-25") },
  },
  { $set: { status: "ON_THE_WAY" } },
);

// findOneAndDelete — вставимо тестовий запис і видалимо атомарно
db.orders.insertOne({
  createdAt: new Date("2025-01-01"),
  userId: aliceUserId,
  restaurantId: db.restaurants.findOne({ name: "Токіо Бар" })._id,
  items: [
    {
      menuItemId: new ObjectId(),
      name: "Test Item",
      quantity: NumberInt(1),
      priceAtOrder: Double(1.0),
      selectedModifiers: [],
    },
  ],
  deliveryLocation: { type: "Point", coordinates: [30.52, 50.45] },
  totalPrice: Double(1.0),
  status: "CANCELLED",
});

// findOneAndDelete — знаходить, видаляє і повертає документ
db.orders.findOneAndDelete({
  status: "CANCELLED",
  createdAt: { $lt: new Date("2025-06-01") },
});

// 4.10. Пошук по масивах: $size, $all, $elemMatch

// $size — користувачі з рівно 2 збереженими адресами
db.users.find({ addresses: { $size: 2 } }, { _id: 0, name: 1 });

// $all — ресторани де є ОДНОЧАСНО "Суші" та "Японська"
db.restaurants.find(
  { cuisines: { $all: ["Суші", "Японська"] } },
  { _id: 0, name: 1, cuisines: 1 },
);

// $elemMatch — замовлення де один item має quantity >= 2 І priceAtOrder > 150
db.orders.find(
  {
    items: {
      $elemMatch: { quantity: { $gte: 2 }, priceAtOrder: { $gt: 150.0 } },
    },
  },
  { _id: 0, totalPrice: 1, status: 1 },
);

// 4.11. Модифікація масивів: $push + $each, $pop

// $push + $each — додати кілька кухонь одразу
db.restaurants.updateOne(
  { name: "Burger House" },
  { $push: { cuisines: { $each: ["Крафт", "Стріт-фуд"] } } },
);

// Перевірити
db.restaurants.findOne({ name: "Burger House" }, { _id: 0, cuisines: 1 });

// $pop: 1 — видалити останній елемент ("Стріт-фуд")
db.restaurants.updateOne({ name: "Burger House" }, { $pop: { cuisines: 1 } });

// $pop: -1 — видалити перший елемент ("Крафт")
db.restaurants.updateOne({ name: "Burger House" }, { $pop: { cuisines: -1 } });

// Перевірити — має повернутись оригінальний масив
db.restaurants.findOne({ name: "Burger House" }, { _id: 0, cuisines: 1 });

// 4.12. Позиційні оператори $ та $[]

// Оператор $ — оновити title конкретної категорії
const tokyoId = db.restaurants.findOne({ name: "Токіо Бар" })._id;
const tokyoCat = db.restaurants.findOne({ _id: tokyoId }).menu[0]._id;

db.restaurants.updateOne(
  { _id: tokyoId, "menu._id": tokyoCat },
  { $set: { "menu.$.title": "Роли та Суші (оновлено)" } },
);

// Перевірити
db.restaurants.findOne({ _id: tokyoId }, { _id: 0, "menu.title": 1 });

// Повернути оригінальну назву
db.restaurants.updateOne(
  { _id: tokyoId, "menu._id": tokyoCat },
  { $set: { "menu.$.title": "Роли та Суші" } },
);

// Оператор $[] — зробити всі страви в усіх категоріях недоступними
db.restaurants.updateOne(
  { _id: tokyoId },
  { $set: { "menu.$[].menuItems.$[].isAvailable": false } },
);

// Перевірити
db.restaurants.findOne(
  { _id: tokyoId },
  { _id: 0, "menu.menuItems.name": 1, "menu.menuItems.isAvailable": 1 },
);

// Повернути доступність
db.restaurants.updateOne(
  { _id: tokyoId },
  { $set: { "menu.$[].menuItems.$[].isAvailable": true } },
);

// 4.13. arrayFilters — фільтрована модифікація вкладених масивів

// arrayFilters — позначити недоступними страви дорожче 200 грн
db.restaurants.updateOne(
  { name: "La Napoli" },
  { $set: { "menu.$[].menuItems.$[item].isAvailable": false } },
  { arrayFilters: [{ "item.price": { $gt: Double(200.0) } }] },
);

// Перевірити
db.restaurants.findOne(
  { name: "La Napoli" },
  {
    _id: 0,
    "menu.menuItems.name": 1,
    "menu.menuItems.price": 1,
    "menu.menuItems.isAvailable": 1,
  },
);

// Повернути доступність
db.restaurants.updateOne(
  { name: "La Napoli" },
  { $set: { "menu.$[].menuItems.$[item].isAvailable": true } },
  { arrayFilters: [{ "item.price": { $gt: Double(200.0) } }] },
);

// arrayFilters по двох рівнях: тільки "Маргарита" у категорії "Класика"
const laNapoliRest = db.restaurants.findOne({ name: "La Napoli" });
const klasykaCat = laNapoliRest.menu.find((c) => c.title === "Класика");
const margheritaItem = klasykaCat.menuItems.find((i) => i.name === "Маргарита");

db.restaurants.updateOne(
  { name: "La Napoli" },
  { $set: { "menu.$[cat].menuItems.$[item].isAvailable": false } },
  {
    arrayFilters: [
      { "cat._id": klasykaCat._id },
      { "item._id": margheritaItem._id },
    ],
  },
);

// Повернути
db.restaurants.updateOne(
  { name: "La Napoli" },
  { $set: { "menu.$[cat].menuItems.$[item].isAvailable": true } },
  {
    arrayFilters: [
      { "cat._id": klasykaCat._id },
      { "item._id": margheritaItem._id },
    ],
  },
);

// 4.14. Dot notation — вкладені поля

// Пошук за вкладеним полем — тип геолокації
db.orders.find(
  { "deliveryLocation.type": "Point" },
  { _id: 0, deliveryAddressText: 1, "deliveryLocation.coordinates": 1 },
);

// Користувачі з адресою "Дім"
db.users.find(
  { "addresses.label": "Дім" },
  { _id: 0, name: 1, "addresses.label": 1, "addresses.street": 1 },
);

// Замовлення де перший item має quantity > 1
db.orders.find(
  { "items.0.quantity": { $gt: 1 } },
  { _id: 0, "items.0.name": 1, "items.0.quantity": 1 },
);

// 4.15. Видалення: deleteOne, deleteMany

// deleteOne — вставимо тестовий документ і видалимо його
db.orders.insertOne({
  createdAt: new Date("2024-12-01"),
  userId: db.users.findOne({ email: "alice@example.com" })._id,
  restaurantId: db.restaurants.findOne({ name: "Burger House" })._id,
  items: [
    {
      menuItemId: new ObjectId(),
      name: "Old Item",
      quantity: NumberInt(1),
      priceAtOrder: Double(10.0),
      selectedModifiers: [],
    },
  ],
  deliveryLocation: { type: "Point", coordinates: [30.52, 50.45] },
  totalPrice: Double(10.0),
  status: "CANCELLED",
});

// deleteOne — видалити одне скасоване замовлення старше 2025 року
db.orders.deleteOne({
  status: "CANCELLED",
  createdAt: { $lt: new Date("2025-01-01") },
});

// deleteMany — якби були неактивні ресторани (результат 0 — всі активні)
db.restaurants.deleteMany({ isActive: false });

// 4.16. bulkWrite — масові операції

db.restaurants.bulkWrite(
  [
    {
      insertOne: {
        document: {
          createdAt: new Date(),
          name: "Bulk Test Restaurant",
          cuisines: ["Тестова"],
          location: { type: "Point", coordinates: [30.5, 50.45] },
          deliveryFee: Double(25.0),
          menu: [],
          averageRating: Double(0.0),
          reviewCount: NumberInt(0),
          isActive: true,
        },
      },
    },
    {
      updateOne: {
        filter: { name: "La Napoli" },
        update: {
          $inc: { reviewCount: 1 },
          $set: { averageRating: Double(4.6) },
        },
      },
    },
    {
      updateMany: {
        filter: { isActive: false },
        update: { $set: { isActive: true } },
      },
    },
    {
      deleteOne: { filter: { name: "Bulk Test Restaurant" } },
    },
  ],
  { ordered: false },
);

// Повернути оригінальні дані La Napoli
db.restaurants.updateOne(
  { name: "La Napoli" },
  { $set: { averageRating: Double(4.5), reviewCount: NumberInt(198) } },
);

// 5. АНАЛІТИКА — часткова реалізація без aggregation

// GET /analytics/restaurants/{id}/daily-revenue
// Отримуємо сирі дані — групування по даті виконується на backend
const tokyoRestId = db.restaurants.findOne({ name: "Токіо Бар" })._id;

db.orders.find(
  {
    restaurantId: tokyoRestId,
    status: "DELIVERED",
    createdAt: { $gte: new Date("2026-02-01"), $lte: new Date("2026-02-28") },
  },
  { _id: 0, createdAt: 1, totalPrice: 1 },
);

// GET /analytics/restaurants/{id}/popular-items
// Отримуємо масиви items — підрахунок totalSold виконується на backend
db.orders.find(
  { restaurantId: tokyoRestId, status: "DELIVERED" },
  { _id: 0, "items.name": 1, "items.quantity": 1 },
);
