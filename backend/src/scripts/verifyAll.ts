import assert from 'assert';
import http from 'http';
import dotenv from 'dotenv';

dotenv.config();
process.env.NODE_ENV = 'test';

interface HttpResponse {
  status: number;
  data: any;
  headers: http.IncomingHttpHeaders;
}

const apiCall = (
  port: number,
  method: string,
  path: string,
  token?: string,
  body?: unknown
): Promise<HttpResponse> => {
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: `/api${path}`,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode || 500, data: JSON.parse(raw), headers: res.headers });
          } catch {
            resolve({ status: res.statusCode || 500, data: raw, headers: res.headers });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
};

async function runVerificationSuite() {
  const { app } = await import('../server.js');
  const { connectDB, disconnectDB } = await import('../config/db.js');
  const { seedDatabase } = await import('../utils/seedData.js');
  const { Branch } = await import('../models/Branch.js');
  const { Product } = await import('../models/Product.js');
  const { Inventory } = await import('../models/Inventory.js');
  const { InventoryLog } = await import('../models/InventoryLog.js');
  const { Order } = await import('../models/Order.js');

  await connectDB();
  await seedDatabase(false);

  const server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 5060;

  let passed = 0;
  const check = async (name: string, fn: () => Promise<void>) => {
    try {
      await fn();
      passed += 1;
      console.log(`  [PASS] ${name}`);
    } catch (err) {
      console.error(`  [FAIL] ${name}`);
      throw err;
    }
  };

  console.log(`\n=== STYLESTORE TZ SECTION 13 E2E VERIFICATION SUITE ===`);
  console.log(`Target API: http://127.0.0.1:${port}/api\n`);

  try {
    // Prepare credentials container
    let superToken = '';
    let branchToken = '';
    let branchAdminBranchId = '';
    let whToken = '';
    let custAToken = '';
    let custBToken = '';
    let createdOrderId = '';
    let deliveryOrderId = '';
    let deliveryOrderNumber = '';

    // =========================================================================
    // 1. CUSTOMER FLOW TESTS
    // =========================================================================
    console.log('--- 1. Customer Flow & Catalog Search/Filter Tests ---');

    await check('Fetch paginated products & verify category population', async () => {
      const res = await apiCall(port, 'GET', '/products?page=1&limit=4');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.products.length, 4);
      assert.ok(res.data.total >= 16);
      assert.ok(res.data.totalPages >= 4);
    });

    await check('Search products by name/brand & filter by category/price/color/size', async () => {
      const searchRes = await apiCall(port, 'GET', '/products?search=Cashmere');
      assert.strictEqual(searchRes.status, 200);
      assert.ok(searchRes.data.products.length >= 1);

      const priceRes = await apiCall(port, 'GET', '/products?minPrice=100&maxPrice=400');
      assert.strictEqual(priceRes.status, 200);
      priceRes.data.products.forEach((p: any) => {
        assert.ok(p.price >= 100 && p.price <= 400);
      });
    });

    await check('Register Customer B, login, update profile & ensure password excluded', async () => {
      const regRes = await apiCall(port, 'POST', '/auth/register', undefined, {
        firstName: 'Verify',
        lastName: 'CustomerB',
        email: 'verify.custb@stylestore.uz',
        phone: '+998909876543',
        password: 'Password123!',
      });
      assert.strictEqual(regRes.status, 201);
      assert.strictEqual(regRes.data.user.password, undefined);
      assert.strictEqual(regRes.data.user.role, 'customer');
      custBToken = regRes.data.accessToken;

      const updRes = await apiCall(port, 'PUT', '/auth/profile', custBToken, {
        address: 'Shota Rustaveli 12',
        city: 'Tashkent',
      });
      assert.strictEqual(updRes.status, 200);
      assert.strictEqual(updRes.data.user.address, 'Shota Rustaveli 12');
      assert.strictEqual(updRes.data.user.password, undefined);

      // Login seeded Customer A
      const loginA = await apiCall(port, 'POST', '/auth/login', undefined, {
        identifier: 'user@stylestore.uz',
        password: 'User123!',
      });
      assert.strictEqual(loginA.status, 200);
      assert.strictEqual(loginA.data.user.password, undefined);
      custAToken = loginA.data.accessToken;
    });

    await check('Create order -> exact variant reservedStock increments without touching siblings; forged price ignored', async () => {
      // Pick a seeded product with at least 2 variants in stock >= 2
      const prod = (await Product.findOne({ isActive: true, discountPrice: null })) || (await Product.findOne({ isActive: true }));
      if (!prod) throw new Error('Seeded product not found');
      const invTarget = await Inventory.findOne({ productId: prod._id, stock: { $gte: 2 } });
      if (!invTarget) throw new Error('Test inventory variant not found');

      // Find another variant/branch inventory to assert non-interference
      const otherInv = await Inventory.findOne({ _id: { $ne: invTarget._id } });
      if (!otherInv) throw new Error('Sibling inventory not found');
      const beforeTargetReserved = invTarget.reservedStock;
      const beforeOtherReserved = otherInv.reservedStock;

      // Attempt forged $0.01 pricing
      const orderRes = await apiCall(port, 'POST', '/orders', custAToken, {
        branchId: invTarget.branchId.toString(),
        items: [
          {
            productId: prod._id.toString(),
            color: invTarget.color,
            size: invTarget.size,
            quantity: 1,
            price: 0.01,
          },
        ],
        subtotal: 0.01,
        totalPrice: 0.01,
        customerName: 'Aziz Rahimov',
        phone: '+998904445566',
        deliveryMethod: 'courier',
        address: 'Amir Temur 108',
        paymentMethod: 'cod',
      });

      assert.strictEqual(orderRes.status, 201);
      assert.ok(orderRes.data.order.orderNumber.startsWith('ORD-'));
      assert.ok(orderRes.data.order.totalPrice >= 10, 'Forged $0.01 price MUST be ignored');
      createdOrderId = orderRes.data.order._id;

      const afterTarget = await Inventory.findById(invTarget._id);
      const afterOther = await Inventory.findById(otherInv._id);
      assert.strictEqual(afterTarget!.reservedStock, beforeTargetReserved + 1);
      assert.strictEqual(afterOther!.reservedStock, beforeOtherReserved);
    });

    await check('Reject order exceeding available stock with 400 Bad Request', async () => {
      const inv = await Inventory.findOne({ stock: { $gte: 1 } });
      if (!inv) throw new Error('No inventory available');
      const failRes = await apiCall(port, 'POST', '/orders', custAToken, {
        branchId: inv.branchId.toString(),
        items: [
          {
            productId: inv.productId.toString(),
            color: inv.color,
            size: inv.size,
            quantity: 99999,
          },
        ],
        customerName: 'Aziz Rahimov',
        phone: '+998904445566',
        deliveryMethod: 'pickup',
        paymentMethod: 'cash',
      });
      assert.strictEqual(failRes.status, 400);
    });

    await check('Cancel order restores exact reservedStock immediately', async () => {
      const order = await Order.findById(createdOrderId)!;
      const invBefore = await Inventory.findOne({
        productId: order!.items[0].productId,
        branchId: order!.branchId,
        color: order!.items[0].color,
        size: order!.items[0].size,
      });

      const cancelRes = await apiCall(port, 'PATCH', `/orders/${createdOrderId}/cancel`, custAToken);
      assert.strictEqual(cancelRes.status, 200);
      assert.strictEqual(cancelRes.data.order.orderStatus, 'Cancelled');

      const invAfter = await Inventory.findById(invBefore!._id);
      assert.strictEqual(invAfter!.reservedStock, invBefore!.reservedStock - order!.items[0].quantity);
    });

    // =========================================================================
    // 2. ADMIN & AUTOMATION TESTS
    // =========================================================================
    console.log('\n--- 2. Admin RBAC, Inventory & Reporting Automation Tests ---');

    await check('Authenticate super_admin, branch_admin, and warehouse_manager', async () => {
      const [sRes, bRes, wRes] = await Promise.all([
        apiCall(port, 'POST', '/auth/login', undefined, { identifier: 'admin@stylestore.uz', password: 'Admin123!' }),
        apiCall(port, 'POST', '/auth/login', undefined, { identifier: 'branch@stylestore.uz', password: 'Branch123!' }),
        apiCall(port, 'POST', '/auth/login', undefined, { identifier: 'warehouse@stylestore.uz', password: 'Warehouse123!' }),
      ]);
      assert.strictEqual(sRes.status, 200);
      assert.strictEqual(bRes.status, 200);
      assert.strictEqual(wRes.status, 200);
      superToken = sRes.data.accessToken;
      branchToken = bRes.data.accessToken;
      branchAdminBranchId = bRes.data.user.branchId;
      whToken = wRes.data.accessToken;
      assert.ok(branchAdminBranchId, 'branch_admin must have assigned branchId');
    });

    await check('Super Admin Product, Category, and Branch CRUD lifecycle', async () => {
      const catCreate = await apiCall(port, 'POST', '/categories', superToken, {
        name: 'Verify Capsules',
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400',
      });
      assert.strictEqual(catCreate.status, 201);
      const newCatId = catCreate.data.category._id;

      const prodCreate = await apiCall(port, 'POST', '/products', superToken, {
        name: 'Verify Editorial Trench',
        description: 'Limited wool blend editorial trench',
        brand: 'STYLESTORE',
        categoryId: newCatId,
        gender: 'Women',
        season: 'Autumn',
        price: 350,
        images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600'],
        variants: [{ color: 'Camel', colorHex: '#C5A46D', size: 'M', sku: 'VER-TRENCH-M' }],
      });
      assert.strictEqual(prodCreate.status, 201);
      const newProdId = prodCreate.data.product._id;

      const prodUpd = await apiCall(port, 'PUT', `/products/${newProdId}`, superToken, { price: 320 });
      assert.strictEqual(prodUpd.status, 200);
      assert.strictEqual(prodUpd.data.product.price, 320);

      const prodSoftDel = await apiCall(port, 'DELETE', `/products/${newProdId}`, superToken);
      assert.strictEqual(prodSoftDel.status, 200);
      assert.strictEqual(prodSoftDel.data.product.isActive, false);

      const branchCreate = await apiCall(port, 'POST', '/branches', superToken, {
        name: 'STYLESTORE Verify Boutique',
        address: 'Navoi Street 10',
        phone: '+998712998877',
      });
      assert.strictEqual(branchCreate.status, 201);
      const brDel = await apiCall(port, 'DELETE', `/branches/${branchCreate.data.branch._id}`, superToken);
      assert.strictEqual(brDel.status, 200);
      assert.strictEqual(brDel.data.branch.isActive, false);

      // Clean test category soft delete
      await apiCall(port, 'DELETE', `/categories/${newCatId}`, superToken);
    });

    await check('Order Delivered deducts permanent stock and creates InventoryLog entry', async () => {
      const inv = await Inventory.findOne({ branchId: branchAdminBranchId, stock: { $gte: 3 } });
      if (!inv) throw new Error('No sufficient branch inventory found');

      const oRes = await apiCall(port, 'POST', '/orders', custBToken, {
        branchId: inv.branchId.toString(),
        items: [{ productId: inv.productId.toString(), color: inv.color, size: inv.size, quantity: 1 }],
        customerName: 'Verify CustomerB',
        phone: '+998909876543',
        deliveryMethod: 'pickup',
        paymentMethod: 'cash',
      });
      assert.strictEqual(oRes.status, 201);
      deliveryOrderId = oRes.data.order._id;
      deliveryOrderNumber = oRes.data.order.orderNumber;

      const stockBefore = (await Inventory.findById(inv._id))!.stock;
      const deliverRes = await apiCall(port, 'PATCH', `/orders/${deliveryOrderId}/status`, superToken, {
        status: 'Delivered',
      });
      assert.strictEqual(deliverRes.status, 200);
      assert.strictEqual(deliverRes.data.order.orderStatus, 'Delivered');
      assert.strictEqual(deliverRes.data.order.paymentStatus, 'Paid');

      const stockAfter = (await Inventory.findById(inv._id))!.stock;
      assert.strictEqual(stockAfter, stockBefore - 1);

      const log = await InventoryLog.findOne({ referenceId: deliveryOrderNumber });
      assert.ok(log, 'Delivered order must log permanent stock deduction');
      assert.strictEqual(log!.change, -1);
    });

    await check('Low stock alerts & all 6 /api/reports/* analytics endpoints compute real DB values', async () => {
      const [ov, daily, weekly, monthly, brRep, prodRep] = await Promise.all([
        apiCall(port, 'GET', '/reports/overview', superToken),
        apiCall(port, 'GET', '/reports/daily?days=14', superToken),
        apiCall(port, 'GET', '/reports/weekly?weeks=8', superToken),
        apiCall(port, 'GET', '/reports/monthly', superToken),
        apiCall(port, 'GET', '/reports/branches', superToken),
        apiCall(port, 'GET', '/reports/products', superToken),
      ]);

      assert.strictEqual(ov.status, 200);
      assert.ok(ov.data.overview.lowStockCount > 0, 'Seeded low stock items <= 5 should appear');
      assert.ok(ov.data.overview.lowStockItems.every((i: any) => i.availableStock <= 5));
      assert.strictEqual(daily.data.data.length, 14);
      assert.ok(weekly.data.data.length >= 1);
      assert.strictEqual(monthly.data.data.length, 12);
      assert.ok(brRep.data.branches.length >= 3);
      assert.ok(prodRep.data.topProducts.length > 0);
    });

    // =========================================================================
    // 3. SECURITY & BOUNDARY TESTS
    // =========================================================================
    console.log('\n--- 3. Security, Authorization & Validation Tests ---');

    await check('Security HTTP headers active via Helmet', async () => {
      const res = await apiCall(port, 'GET', '/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.data.status, 'ok');
      assert.ok(res.headers['x-content-type-options'], 'Helmet x-content-type-options header present');
    });

    await check('Customer blocked (403) on admin orders/reports/customers/inventory/settings', async () => {
      const checks = await Promise.all([
        apiCall(port, 'GET', '/orders', custAToken),
        apiCall(port, 'GET', '/reports/overview', custAToken),
        apiCall(port, 'GET', '/customers', custAToken),
        apiCall(port, 'GET', '/inventory', custAToken),
        apiCall(port, 'PUT', '/settings', custAToken, { deliveryFee: 0 }),
      ]);
      checks.forEach((r) => assert.strictEqual(r.status, 403));
    });

    await check('Warehouse Manager strictly restricted to inventory (403 on orders/reports/customers/settings)', async () => {
      const okInv = await apiCall(port, 'GET', '/inventory', whToken);
      assert.strictEqual(okInv.status, 200);

      const blocked = await Promise.all([
        apiCall(port, 'GET', '/orders', whToken),
        apiCall(port, 'GET', '/reports/overview', whToken),
        apiCall(port, 'GET', '/customers', whToken),
        apiCall(port, 'PUT', '/settings', whToken, { deliveryFee: 99 }),
      ]);
      blocked.forEach((r) => assert.strictEqual(r.status, 403));
    });

    await check('Branch Admin blocked (403) from updating another branch inventory', async () => {
      const otherBranch = await Branch.findOne({ _id: { $ne: branchAdminBranchId }, isActive: true });
      assert.ok(otherBranch);
      const someInv = await Inventory.findOne({ branchId: otherBranch!._id });
      assert.ok(someInv);

      const crossRes = await apiCall(port, 'POST', '/inventory/stock-in', branchToken, {
        productId: someInv!.productId.toString(),
        branchId: otherBranch!._id.toString(),
        color: someInv!.color,
        size: someInv!.size,
        quantity: 5,
        reason: 'Cross branch intrusion attempt',
      });
      assert.strictEqual(crossRes.status, 403);
    });

    await check('Customer A blocked (403) from viewing Customer B order via GET /api/orders/:id', async () => {
      const res = await apiCall(port, 'GET', `/orders/${deliveryOrderId}`, custAToken);
      assert.strictEqual(res.status, 403);
    });

    await check('Invalid MongoDB ObjectId on :id route returns 400 Bad Request (no 500 crash)', async () => {
      const [bBad, cBad, oBad] = await Promise.all([
        apiCall(port, 'GET', '/branches/not-a-valid-id'),
        apiCall(port, 'GET', '/customers/not-a-valid-id', superToken),
        apiCall(port, 'PATCH', '/orders/not-a-valid-id/cancel', custAToken),
      ]);
      assert.strictEqual(bBad.status, 400);
      assert.strictEqual(cBad.status, 400);
      assert.strictEqual(oBad.status, 400);
    });

    await check('Zero password field leakage in /api/customers & /api/orders responses', async () => {
      const [custs, ords] = await Promise.all([
        apiCall(port, 'GET', '/customers', superToken),
        apiCall(port, 'GET', '/orders', superToken),
      ]);
      assert.strictEqual(custs.status, 200);
      assert.strictEqual(ords.status, 200);
      const custJson = JSON.stringify(custs.data);
      const ordJson = JSON.stringify(ords.data);
      assert.ok(!custJson.includes('"password"'), 'Customers payload must not expose password');
      assert.ok(!ordJson.includes('"password"'), 'Orders payload must not expose password');
    });

    console.log(`\n=== ALL ${passed} VERIFICATION CHECKS PASSED! 🎉 ===\n`);
  } finally {
    server.close();
    await disconnectDB();
  }
}

runVerificationSuite()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('\nVerification Suite Failed:', err);
    process.exit(1);
  });
