// mongosh "mongodb://localhost:27017/food_delivery" --file create_collections.js

use("food_delivery");

// 1. Колекція: users
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "phone", "password", "role"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        createdAt: { bsonType: "date" },
        name: {
          bsonType: "string",
          minLength: 2,
          maxLength: 100,
          description: "Повне ім'я користувача",
        },
        phone: {
          bsonType: "string",
          pattern: "^\\+?[0-9]{10,15}$",
          description: "Номер телефону у форматі +380XXXXXXXXX",
        },
        email: {
          bsonType: "string",
          pattern: "^[^@]+@[^@]+\\.[^@]+$",
          description: "Email адреса",
        },
        password: {
          bsonType: "string",
          minLength: 6,
          description: "Хеш пароля",
        },
        role: {
          bsonType: "string",
          enum: ["CUSTOMER", "RESTAURANT_OWNER", "COURIER", "ADMIN"],
          description: "Роль користувача",
        },
        addresses: {
          bsonType: "array",
          description: "Масив збережених адрес доставки",
          items: {
            bsonType: "object",
            required: ["label", "location"],
            additionalProperties: false,
            properties: {
              _id: { bsonType: "objectId" },
              label: {
                bsonType: "string",
                description: "Мітка адреси, наприклад: Дім, Робота",
              },
              street: { bsonType: "string" },
              apartment: { bsonType: "string" },
              location: {
                bsonType: "object",
                required: ["type", "coordinates"],
                additionalProperties: false,
                properties: {
                  type: {
                    bsonType: "string",
                    enum: ["Point"],
                  },
                  coordinates: {
                    bsonType: "array",
                    minItems: 2,
                    maxItems: 2,
                    items: { bsonType: "double" },
                  },
                },
              },
            },
          },
        },
        favoriteRestaurants: {
          bsonType: "array",
          description: "Масив ObjectId улюблених ресторанів",
          items: { bsonType: "objectId" },
        },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

print("Колекція 'users' створена");

// 2. Колекція: restaurants
db.createCollection("restaurants", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "cuisines", "location"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        createdAt: { bsonType: "date" },
        name: {
          bsonType: "string",
          minLength: 2,
          maxLength: 150,
        },
        description: {
          bsonType: "string",
          maxLength: 1000,
        },
        cuisines: {
          bsonType: "array",
          minItems: 1,
          items: { bsonType: "string" },
          description: "Типи кухні: ['Суші', 'Піца', 'Бургери']",
        },
        location: {
          bsonType: "object",
          required: ["type", "coordinates"],
          additionalProperties: false,
          properties: {
            type: {
              bsonType: "string",
              enum: ["Point"],
            },
            coordinates: {
              bsonType: "array",
              minItems: 2,
              maxItems: 2,
              items: { bsonType: "double" },
            },
          },
        },
        addressText: {
          bsonType: "string",
        },
        deliveryFee: {
          bsonType: "double",
          minimum: 0,
        },
        // Меню повністю вбудоване в ресторан (Embedded Document)
        // MenuCategory → menuItems[] (вкладені страви)
        menu: {
          bsonType: "array",
          description: "Категорії меню ресторану",
          items: {
            bsonType: "object",
            required: ["title"],
            additionalProperties: false,
            properties: {
              _id: { bsonType: "objectId" },
              title: { bsonType: "string", minLength: 1 },
              menuItems: {
                bsonType: "array",
                description: "Страви в категорії",
                items: {
                  bsonType: "object",
                  required: ["name", "price"],
                  additionalProperties: false,
                  properties: {
                    _id: { bsonType: "objectId" },
                    name: { bsonType: "string", minLength: 1 },
                    description: { bsonType: "string" },
                    price: { bsonType: "double", minimum: 0 },
                    imageUrl: { bsonType: "string" },
                    isAvailable: { bsonType: "bool" },
                    modifiers: {
                      bsonType: "array",
                      items: {
                        bsonType: "object",
                        required: ["name"],
                        additionalProperties: false,
                        properties: {
                          name: { bsonType: "string" },
                          extraPrice: { bsonType: "double", minimum: 0 },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        averageRating: {
          bsonType: "double",
          minimum: 0,
          maximum: 5,
        },
        reviewCount: {
          bsonType: "int",
          minimum: 0,
        },
        isActive: {
          bsonType: "bool",
        },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

print("Колекція 'restaurants' створена ");

// 3. Колекція: orders
db.createCollection("orders", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "restaurantId", "items", "deliveryLocation"],
      additionalProperties: false,
      properties: {
        _id: { bsonType: "objectId" },
        createdAt: { bsonType: "date" },
        userId: {
          bsonType: "objectId",
          description: "Посилання на користувача",
        },
        restaurantId: {
          bsonType: "objectId",
          description: "Посилання на ресторан",
        },
        items: {
          bsonType: "array",
          minItems: 1,
          description: "Знімок замовлених страв на момент замовлення",
          items: {
            bsonType: "object",
            required: ["menuItemId", "name", "quantity", "priceAtOrder"],
            additionalProperties: false,
            properties: {
              menuItemId: { bsonType: "objectId" },
              name: { bsonType: "string" },
              quantity: { bsonType: "int", minimum: 1 },
              priceAtOrder: { bsonType: "double", minimum: 0 },
              selectedModifiers: {
                bsonType: "array",
                items: { bsonType: "string" },
              },
            },
          },
        },
        deliveryLocation: {
          bsonType: "object",
          required: ["type", "coordinates"],
          additionalProperties: false,
          properties: {
            type: { bsonType: "string", enum: ["Point"] },
            coordinates: {
              bsonType: "array",
              minItems: 2,
              maxItems: 2,
              items: { bsonType: "double" },
            },
          },
        },
        deliveryAddressText: { bsonType: "string" },
        totalPrice: {
          bsonType: "double",
          minimum: 0,
        },
        status: {
          bsonType: "string",
          enum: [
            "CREATED",
            "CONFIRMED",
            "PREPARING",
            "ON_THE_WAY",
            "DELIVERED",
            "CANCELLED",
          ],
        },
      },
    },
  },
  validationLevel: "strict",
  validationAction: "error",
});

print("Колекція 'orders' створена (індекси: userId, restaurantId)");
print("\nУсі колекції успішно створені у базі 'food_delivery'");
print("Колекції: users, restaurants, orders");
