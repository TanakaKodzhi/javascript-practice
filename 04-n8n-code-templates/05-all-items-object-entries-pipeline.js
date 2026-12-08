// ============================================================================
// ШАБЛОН n8n: Пайплайн нормализации словарей и агрегации (Object.entries + reduce)
// РЕЖИМ НОДЫ: Run Once for All Items
// ВХОД: Единый payload с объектами транзакций и настроек через $input.all()
// ВЫХОД: Один элемент [{ json: { cleanTransactions, summary, activeModules } }]
// ============================================================================

const items = $input.all();

// 1. Извлечение и нормализация словаря транзакций (Object.entries -> filter -> map)
const payload = items[0]?.json?.payload?.transactions ?? {};

const cleanTransactions = Object.entries(payload)
  .filter(transactionStatus => transactionStatus[1]?.status === "succeeded" && transactionStatus[1]?.isTest !== true)
  .map(totaltransaction => {
    return {
      ...totaltransaction[1],
      transactionId: totaltransaction[0],
      netAmount: totaltransaction[1]?.amount - (totaltransaction[1]?.fee ?? 0),
      telegram: totaltransaction[1]?.customer?.contacts?.telegram || "telegram isn't specified",
      plan: totaltransaction[1]?.meta?.plan || "basic",
    };
  });

// 2. Расчёт агрегированной сводки по валидным транзакциям
const totalIncomingCount = Object.keys(payload).length;
const validCount = cleanTransactions.length;
const grossRevenue = cleanTransactions.reduce((sum, totalamount) => sum + (totalamount?.amount ?? 0), 0);
const netRevenue = cleanTransactions.reduce((sum, totalNetAmount) => sum + (totalNetAmount?.netAmount ?? 0), 0);

const summary = {
  totalIncomingCount: totalIncomingCount,
  validCount: validCount,
  grossRevenue: grossRevenue,
  netRevenue: netRevenue
};

// 3. Фильтрация словаря настроек шлюза (оставляем только активные модули)
const gatewayConfig = items[0]?.json?.payload?.gatewayConfig ?? {};
const activeConfig = Object.entries(gatewayConfig)
  .filter(status => status[1] === true);
const activeModules = Object.fromEntries(activeConfig);

// 4. Формирование итогового контракта для следующих нод
return [
  {
    json: {
      cleanTransactions,
      summary,
      activeModules
    }
  }
];
