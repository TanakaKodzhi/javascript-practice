// ============================================================
// ШАБЛОН n8n: Фильтрация, сортировка без мутаций и агрегация заказов
// РЕЖИМ НОДЫ: Run Once for All Items
// ВХОД: Единый payload со словарём orders через $input.all()
// ВЫХОД: Один элемент [{ json: { totalIncoming, topPaidOrders, totalRevenue, isOriginalSafe } }]
// ============================================================

const items = $input.all();
const before = JSON.stringify(items);

// 1. Извлечение словаря заказов и подсчёт общего количества на входе
const order = items[0]?.json?.orders ?? {};
const totalIncoming = Object.keys(order).length;

// 2. Фильтрация оплаченных заказов, сортировка по убыванию и нормализация (топ-2)
const paidEntries = Object.entries(order)
  .filter(entry => entry[1]?.status === "paid");

const topPaidOrders = [...paidEntries]
  .sort((a, b) => (b[1]?.amount ?? 0) - (a[1]?.amount ?? 0))
  .map(entry => {
    return {
      id: entry[1]?.id ?? "id isn't detected",
      clientName: entry[1]?.client?.name || "Без имени",
      amount: entry[1]?.amount ?? 0
    };
  })
  .slice(0, 2);

// Безопасное добавление поля vip к самому дорогому заказу (без мутации исходника)
if (topPaidOrders[0]) {
  topPaidOrders[0] = {
    ...topPaidOrders[0],
    vip: true
  };
}

// 3. Расчёт общей выручки по всем оплаченным заказам
const totalRevenue = paidEntries
  .reduce((sum, entry) => sum + (entry[1]?.amount ?? 0), 0);

// 4. Контрольная проверка целостности исходных данных
const isOriginalSafe = before === JSON.stringify(items);

// 5. Формирование итогового контракта для следующих нод
return [
  {
    json: {
      totalIncoming,
      topPaidOrders,
      totalRevenue,
      isOriginalSafe
    }
  }
];