// mongosh "mongodb://localhost:27017/food_delivery" --file seed_data.js

use("food_delivery");

// Користувачі
const userAlice = new ObjectId();
const userBob   = new ObjectId();
const userCarla = new ObjectId();
const userDenys = new ObjectId();
const userEva   = new ObjectId();

// Ресторани
const restaurantSushi  = new ObjectId();
const restaurantPizza  = new ObjectId();
const restaurantBurger = new ObjectId();

// Категорії меню
const categorySushi1  = new ObjectId(); // Роли
const categorySushi2  = new ObjectId(); // Напої
const categoryPizza1  = new ObjectId(); // Класика
const categoryPizza2  = new ObjectId(); // Преміум
const categoryBurger1 = new ObjectId(); // Бургери
const categoryBurger2 = new ObjectId(); // Сайди

// Страви
const itemSalmon     = new ObjectId();
const itemDragon     = new ObjectId();
const itemGreenTea   = new ObjectId();
const itemMargherita = new ObjectId();
const itemPepperoni  = new ObjectId();
const itemCola       = new ObjectId();
const itemClassic    = new ObjectId();
const itemDouble     = new ObjectId();
const itemFries      = new ObjectId();

// USERS (5 документів)
db.users.insertMany([
  {
    _id: userAlice,
    createdAt: new Date("2025-11-10T09:00:00Z"),
    name: "Аліса Мельник",
    phone: "+380671234567",
    email: "alice@example.com",
    password: "$2b$10$hashedpassword1",
    role: "CUSTOMER",
    addresses: [
      {
        _id: new ObjectId(),
        label: "Дім",
        street: "вул. Лесі Українки, 5",
        apartment: "12",
        location: { type: "Point", coordinates: [Double(30.5234), Double(50.4501)] },
      },
      {
        _id: new ObjectId(),
        label: "Робота",
        street: "просп. Перемоги, 26",
        apartment: "3",
        location: { type: "Point", coordinates: [Double(30.515), Double(50.458)] },
      },
    ],
    favoriteRestaurants: [restaurantSushi, restaurantPizza],
  },
  {
    _id: userBob,
    createdAt: new Date("2025-12-01T14:30:00Z"),
    name: "Богдан Ткач",
    phone: "+380509876543",
    email: "bogdan@example.com",
    password: "$2b$10$hashedpassword2",
    role: "CUSTOMER",
    addresses: [
      {
        _id: new ObjectId(),
        label: "Дім",
        street: "вул. Хрещатик, 22",
        apartment: "7",
        location: { type: "Point", coordinates: [Double(30.5253), Double(50.4478)] },
      },
    ],
    favoriteRestaurants: [restaurantBurger],
  },
  {
    _id: userCarla,
    createdAt: new Date("2026-01-05T11:00:00Z"),
    name: "Карла Іванова",
    phone: "+380631112233",
    email: "carla@example.com",
    password: "$2b$10$hashedpassword3",
    role: "CUSTOMER",
    addresses: [],
    favoriteRestaurants: [],
  },
  {
    _id: userDenys,
    createdAt: new Date("2025-10-20T08:00:00Z"),
    name: "Денис Сало",
    phone: "+380443334455",
    email: "denys.salo@example.com",
    password: "$2b$10$hashedpassword4",
    role: "RESTAURANT_OWNER",
    addresses: [
      {
        _id: new ObjectId(),
        label: "Ресторан",
        street: "вул. Саксаганського, 44",
        apartment: "",
        location: { type: "Point", coordinates: [Double(30.51), Double(50.442)] },
      },
    ],
    favoriteRestaurants: [],
  },
  {
    _id: userEva,
    createdAt: new Date("2026-02-01T16:00:00Z"),
    name: "Єва Коваль",
    phone: "+380955556677",
    email: "eva.koval@example.com",
    password: "$2b$10$hashedpassword5",
    role: "COURIER",
    addresses: [
      {
        _id: new ObjectId(),
        label: "Дім",
        street: "вул. Антоновича, 18",
        apartment: "55",
        location: { type: "Point", coordinates: [Double(30.519), Double(50.439)] },
      },
    ],
    favoriteRestaurants: [],
  },
]);

print("✅ Вставлено 5 документів у 'users'");

// RESTAURANTS (3 документи, кожен з меню)
db.restaurants.insertMany([
  {
    _id: restaurantSushi,
    createdAt: new Date("2025-09-01T10:00:00Z"),
    name: "Токіо Бар",
    description: "Автентична японська кухня у серці Києва. Свіжа риба щодня.",
    cuisines: ["Суші", "Японська", "Азійська"],
    location: { type: "Point", coordinates: [Double(30.5234), Double(50.4501)] },
    addressText: "вул. Велика Васильківська, 12, Київ",
    deliveryFee: Double(49.0),
    menu: [
      {
        _id: categorySushi1,
        title: "Роли та Суші",
        menuItems: [
          {
            _id: itemSalmon,
            name: "Лосось Філадельфія",
            description: "Рол з лососем, вершковим сиром та авокадо",
            price: Double(185.0),
            imageUrl: "https://cdn.example.com/salmon-roll.jpg",
            isAvailable: true,
            modifiers: [
              { name: "Подвійний лосось", extraPrice: Double(45.0) },
              { name: "Гостро",           extraPrice: Double(0.0) },
            ],
          },
          {
            _id: itemDragon,
            name: "Дракон",
            description: "Рол з угрем, авокадо та соусом унагі",
            price: Double(220.0),
            imageUrl: "https://cdn.example.com/dragon-roll.jpg",
            isAvailable: true,
            modifiers: [
              { name: "Подвійний угор", extraPrice: Double(60.0) },
            ],
          },
        ],
      },
      {
        _id: categorySushi2,
        title: "Напої",
        menuItems: [
          {
            _id: itemGreenTea,
            name: "Зелений чай",
            description: "Традиційний японський зелений чай",
            price: Double(55.0),
            imageUrl: "https://cdn.example.com/green-tea.jpg",
            isAvailable: true,
            modifiers: [],
          },
        ],
      },
    ],
    averageRating: Double(4.7),
    reviewCount: NumberInt(312),
    isActive: true,
  },
  {
    _id: restaurantPizza,
    createdAt: new Date("2025-08-15T09:00:00Z"),
    name: "La Napoli",
    description: "Піца на дровах за неаполітанськими рецептами",
    cuisines: ["Піца", "Італійська"],
    location: { type: "Point", coordinates: [Double(30.515), Double(50.458)] },
    addressText: "вул. Саксаганського, 44, Київ",
    deliveryFee: Double(35.0),
    menu: [
      {
        _id: categoryPizza1,
        title: "Класика",
        menuItems: [
          {
            _id: itemMargherita,
            name: "Маргарита",
            description: "Томат, моцарела, базилік",
            price: Double(195.0),
            imageUrl: "https://cdn.example.com/margherita.jpg",
            isAvailable: true,
            modifiers: [
              { name: "Додатковий сир", extraPrice: Double(25.0) },
              { name: "Тонке тісто",    extraPrice: Double(0.0) },
            ],
          },
        ],
      },
      {
        _id: categoryPizza2,
        title: "Преміум",
        menuItems: [
          {
            _id: itemPepperoni,
            name: "Пепероні",
            description: "Пепероні, моцарела, томатний соус",
            price: Double(245.0),
            imageUrl: "https://cdn.example.com/pepperoni.jpg",
            isAvailable: true,
            modifiers: [
              { name: "Подвійний пепероні", extraPrice: Double(35.0) },
              { name: "Гострий перець",     extraPrice: Double(10.0) },
            ],
          },
          {
            _id: itemCola,
            name: "Кока-Кола 0.5л",
            description: "",
            price: Double(45.0),
            imageUrl: "https://cdn.example.com/cola.jpg",
            isAvailable: true,
            modifiers: [],
          },
        ],
      },
    ],
    averageRating: Double(4.5),
    reviewCount: NumberInt(198),
    isActive: true,
  },
  {
    _id: restaurantBurger,
    createdAt: new Date("2025-11-20T12:00:00Z"),
    name: "Burger House",
    description: "Соковиті крафтові бургери з натуральної яловичини",
    cuisines: ["Бургери", "Американська", "Фаст-фуд"],
    location: { type: "Point", coordinates: [Double(30.531), Double(50.445)] },
    addressText: "вул. Антоновича, 30, Київ",
    deliveryFee: Double(29.0),
    menu: [
      {
        _id: categoryBurger1,
        title: "Бургери",
        menuItems: [
          {
            _id: itemClassic,
            name: "Classic Burger",
            description: "Котлета 180г, цибуля, помідор, салат, кетчуп",
            price: Double(165.0),
            imageUrl: "https://cdn.example.com/classic-burger.jpg",
            isAvailable: true,
            modifiers: [
              { name: "Подвійна котлета", extraPrice: Double(55.0) },
              { name: "Бекон",            extraPrice: Double(30.0) },
              { name: "Подвійний сир",    extraPrice: Double(20.0) },
            ],
          },
          {
            _id: itemDouble,
            name: "Double BBQ",
            description: "Дві котлети, BBQ соус, мариновані огірки, чедер",
            price: Double(215.0),
            imageUrl: "https://cdn.example.com/double-bbq.jpg",
            isAvailable: true,
            modifiers: [
              { name: "Jalapeño", extraPrice: Double(15.0) },
            ],
          },
        ],
      },
      {
        _id: categoryBurger2,
        title: "Сайди",
        menuItems: [
          {
            _id: itemFries,
            name: "Картопля фрі",
            description: "Хрумка картопля з сіллю",
            price: Double(65.0),
            imageUrl: "https://cdn.example.com/fries.jpg",
            isAvailable: true,
            modifiers: [
              { name: "Велика порція", extraPrice: Double(20.0) },
              { name: "Сирний соус",   extraPrice: Double(25.0) },
            ],
          },
        ],
      },
    ],
    averageRating: Double(4.2),
    reviewCount: NumberInt(87),
    isActive: true,
  },
]);

print("✅ Вставлено 3 документи у 'restaurants'");

// ORDERS (10 документів)
db.orders.insertMany([
  // Аліса — замовлення 1 (доставлено)
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-10T18:30:00Z"),
    userId: userAlice,
    restaurantId: restaurantSushi,
    items: [
      {
        menuItemId: itemSalmon,
        name: "Лосось Філадельфія",
        quantity: NumberInt(2),
        priceAtOrder: Double(185.0),
        selectedModifiers: ["Подвійний лосось"],
      },
      {
        menuItemId: itemGreenTea,
        name: "Зелений чай",
        quantity: NumberInt(1),
        priceAtOrder: Double(55.0),
        selectedModifiers: [],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.5234), Double(50.4501)] },
    deliveryAddressText: "вул. Лесі Українки, 5, кв. 12",
    totalPrice: Double(460.0),
    status: "DELIVERED",
  },
  // Аліса — замовлення 2 (доставлено)
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-15T19:00:00Z"),
    userId: userAlice,
    restaurantId: restaurantPizza,
    items: [
      {
        menuItemId: itemPepperoni,
        name: "Пепероні",
        quantity: NumberInt(1),
        priceAtOrder: Double(245.0),
        selectedModifiers: ["Подвійний пепероні"],
      },
      {
        menuItemId: itemCola,
        name: "Кока-Кола 0.5л",
        quantity: NumberInt(2),
        priceAtOrder: Double(45.0),
        selectedModifiers: [],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.5234), Double(50.4501)] },
    deliveryAddressText: "вул. Лесі Українки, 5, кв. 12",
    totalPrice: Double(370.0),
    status: "DELIVERED",
  },
  // Аліса — замовлення 3 (активне)
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-25T17:45:00Z"),
    userId: userAlice,
    restaurantId: restaurantSushi,
    items: [
      {
        menuItemId: itemDragon,
        name: "Дракон",
        quantity: NumberInt(1),
        priceAtOrder: Double(220.0),
        selectedModifiers: [],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.515), Double(50.458)] },
    deliveryAddressText: "просп. Перемоги, 26, оф. 3",
    totalPrice: Double(269.0),
    status: "ON_THE_WAY",
  },
  // Богдан — замовлення 1
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-18T12:00:00Z"),
    userId: userBob,
    restaurantId: restaurantBurger,
    items: [
      {
        menuItemId: itemClassic,
        name: "Classic Burger",
        quantity: NumberInt(2),
        priceAtOrder: Double(165.0),
        selectedModifiers: ["Бекон"],
      },
      {
        menuItemId: itemFries,
        name: "Картопля фрі",
        quantity: NumberInt(2),
        priceAtOrder: Double(65.0),
        selectedModifiers: ["Сирний соус"],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.5253), Double(50.4478)] },
    deliveryAddressText: "вул. Хрещатик, 22, кв. 7",
    totalPrice: Double(489.0),
    status: "DELIVERED",
  },
  // Богдан — замовлення 2
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-22T20:15:00Z"),
    userId: userBob,
    restaurantId: restaurantBurger,
    items: [
      {
        menuItemId: itemDouble,
        name: "Double BBQ",
        quantity: NumberInt(1),
        priceAtOrder: Double(215.0),
        selectedModifiers: ["Jalapeño"],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.5253), Double(50.4478)] },
    deliveryAddressText: "вул. Хрещатик, 22, кв. 7",
    totalPrice: Double(259.0),
    status: "DELIVERED",
  },
  // Богдан — замовлення 3
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-25T18:00:00Z"),
    userId: userBob,
    restaurantId: restaurantBurger,
    items: [
      {
        menuItemId: itemClassic,
        name: "Classic Burger",
        quantity: NumberInt(1),
        priceAtOrder: Double(165.0),
        selectedModifiers: ["Подвійна котлета", "Подвійний сир"],
      },
      {
        menuItemId: itemFries,
        name: "Картопля фрі",
        quantity: NumberInt(1),
        priceAtOrder: Double(65.0),
        selectedModifiers: [],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.5253), Double(50.4478)] },
    deliveryAddressText: "вул. Хрещатик, 22, кв. 7",
    totalPrice: Double(294.0),
    status: "PREPARING",
  },
  // Карла — замовлення 1
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-20T13:30:00Z"),
    userId: userCarla,
    restaurantId: restaurantPizza,
    items: [
      {
        menuItemId: itemMargherita,
        name: "Маргарита",
        quantity: NumberInt(1),
        priceAtOrder: Double(195.0),
        selectedModifiers: ["Додатковий сир"],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.51), Double(50.442)] },
    deliveryAddressText: "вул. Золотоустівська, 10, кв. 3",
    totalPrice: Double(255.0),
    status: "DELIVERED",
  },
  // Карла — замовлення 2
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-24T19:00:00Z"),
    userId: userCarla,
    restaurantId: restaurantSushi,
    items: [
      {
        menuItemId: itemSalmon,
        name: "Лосось Філадельфія",
        quantity: NumberInt(3),
        priceAtOrder: Double(185.0),
        selectedModifiers: [],
      },
      {
        menuItemId: itemGreenTea,
        name: "Зелений чай",
        quantity: NumberInt(2),
        priceAtOrder: Double(55.0),
        selectedModifiers: [],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.51), Double(50.442)] },
    deliveryAddressText: "вул. Золотоустівська, 10, кв. 3",
    totalPrice: Double(715.0),
    status: "DELIVERED",
  },
  // Аліса — замовлення скасоване
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-01-28T15:00:00Z"),
    userId: userAlice,
    restaurantId: restaurantBurger,
    items: [
      {
        menuItemId: itemDouble,
        name: "Double BBQ",
        quantity: NumberInt(1),
        priceAtOrder: Double(215.0),
        selectedModifiers: [],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.5234), Double(50.4501)] },
    deliveryAddressText: "вул. Лесі Українки, 5, кв. 12",
    totalPrice: Double(264.0),
    status: "CANCELLED",
  },
  // Богдан — замовлення 4
  {
    _id: new ObjectId(),
    createdAt: new Date("2026-02-23T11:00:00Z"),
    userId: userBob,
    restaurantId: restaurantPizza,
    items: [
      {
        menuItemId: itemPepperoni,
        name: "Пепероні",
        quantity: NumberInt(1),
        priceAtOrder: Double(245.0),
        selectedModifiers: [],
      },
      {
        menuItemId: itemCola,
        name: "Кока-Кола 0.5л",
        quantity: NumberInt(1),
        priceAtOrder: Double(45.0),
        selectedModifiers: [],
      },
    ],
    deliveryLocation: { type: "Point", coordinates: [Double(30.5253), Double(50.4478)] },
    deliveryAddressText: "вул. Хрещатик, 22, кв. 7",
    totalPrice: Double(325.0),
    status: "DELIVERED",
  },
]);

print("Вставлено 10 документів у 'orders'");

// Перевірка 
print("\n Статистика після заповнення:");
print("   users:       " + db.users.countDocuments());
print("   restaurants: " + db.restaurants.countDocuments());
print("   orders:      " + db.orders.countDocuments());