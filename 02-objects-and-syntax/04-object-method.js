const warehouse = {
  "sku-101": {
    title: "Клавиатура 75%",
    price: 6500,
    inStock: true,
    discount: 500
  },
  "sku-102": {
    title: "Мышь беспроводная",
    price: 3200,
    inStock: false
  },
  "sku-103": {
    title: "Монитор 27\"",
    price: 24000,
    inStock: true,
    discount: 2000
  },
  "sku-104": {
    title: "Коврик XL",
    price: 1500,
    inStock: true
  }
};
// ЗАДАЧА (на чистом JS):
// 1. Получи массив доступных товаров (только где inStock === true).
//    Каждый объект в новом массиве должен содержать:
//    - поле id (взять из ключа, например "sku-101")
//    - все старые поля товара (через ...)
//    - поле finalPrice: price минус discount (если discount нет -> вычитать 0, используй ??)
//
// 2. Посчитай общую стоимость всех доступных товаров (сумму их finalPrice) через .reduce().
//
// 3. Собери ОБЪЕКТ availableCatalog (словарь формата { "sku-101": { ... }, "sku-103": { ... } }),
//    оставив в исходном warehouse только товары в наличии (через Object.entries -> filter -> Object.fromEntries).

const items = Object.entries(warehouse)
.filter(stock => stock[1].inStock === true)
.map(totalItem => {
    return {
    id: totalItem[0],
    ...totalItem[1],
    finalPrice: totalItem[1].price - (totalItem[1]?.discount ?? 0)
    }
})

const totalfinalPrice = items.reduce((sum, totalPrice) => sum + totalPrice.finalPrice, 0)

const availableCatalog = Object.fromEntries(Object.entries(warehouse).filter(stock => stock[1].inStock === true))

console.log(availableCatalog)
console.log("Общая стоимость всех досутпных товаров:", totalfinalPrice)