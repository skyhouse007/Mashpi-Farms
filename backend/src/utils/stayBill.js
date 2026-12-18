export function sumOrders(orders) {
  if (!Array.isArray(orders)) return 0;
  return orders.reduce((sum, row) => sum + (Number(row.amount) || 0) * (Number(row.quantity) || 1), 0);
}

export function buildBill(booking) {
  const roomTotal = Number(booking.totalAmount) || 0;
  const ordersTotal = sumOrders(booking.stay?.orders);
  return {
    generatedAt: new Date(),
    roomTotal,
    ordersTotal,
    grandTotal: roomTotal + ordersTotal,
  };
}

export function defaultStay() {
  return {
    checkInChecklist: {
      towels: false,
      roomClean: false,
      bathroomClean: false,
      freebiesGiven: false,
    },
    checkOutChecklist: {
      belongingsCleared: false,
      cottageInspected: false,
      keysReturned: false,
      extrasSettled: false,
    },
    orders: [],
  };
}

export function allChecklistDone(checklist) {
  if (!checklist || typeof checklist !== 'object') return false;
  return Object.values(checklist).every((v) => v === true);
}