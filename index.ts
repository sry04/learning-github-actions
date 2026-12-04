import { SQL } from "bun";

type Product = {
  id: number;
  name: string;
  price: number;
};

const db = new SQL({
  adapter: "mysql",
  hostname: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 3306),
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  allowPublicKeyRetrieval: true,
});

const port = Number(process.env.PORT ?? 3000);

async function getAllProducts(): Promise<Product[]> {
  const rows = await db`
    SELECT id, name, price
    FROM products
    ORDER BY id ASC
  `;

  return Array.isArray(rows)
    ? rows.map((row) => ({
        id: Number(row.id),
        name: String(row.name),
        price: Number(row.price),
      }))
    : [];
}

function renderCrudPage(): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mini Product Service — CRUD</title>
  <style>
    :root {
      --bg: #f6f7f9;
      --card: #ffffff;
      --text: #18181b;
      --muted: #71717a;
      --border: #e4e4e7;
      --accent: #18181b;
      --accent-text: #ffffff;
      --danger: #b91c1c;
      --danger-bg: #fef2f2;
      --ok-bg: #f0fdf4;
      --ok-text: #15803d;
      --err-bg: #fef2f2;
      --err-text: #b91c1c;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      padding: 32px 16px;
    }

    .container {
      max-width: 820px;
      margin: 0 auto;
      display: grid;
      gap: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 8px;
    }

    h1 {
      margin: 0;
      font-size: 1.35rem;
      font-weight: 600;
      letter-spacing: -0.02em;
    }

    .subtitle {
      margin: 0;
      font-size: 0.875rem;
      color: var(--muted);
    }

    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px;
    }

    .card-title {
      margin: 0 0 14px;
      font-size: 0.95rem;
      font-weight: 600;
    }

    form {
      display: grid;
      grid-template-columns: 1fr 180px auto auto;
      gap: 10px;
      align-items: end;
    }

    @media (max-width: 640px) {
      form {
        grid-template-columns: 1fr;
      }
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    label {
      font-size: 0.8rem;
      color: var(--muted);
      font-weight: 500;
    }

    input {
      height: 38px;
      padding: 0 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      font-size: 0.9rem;
      color: var(--text);
      background: #fff;
    }

    input:focus {
      outline: 2px solid var(--text);
      outline-offset: -1px;
    }

    button {
      height: 38px;
      padding: 0 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--text);
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
      white-space: nowrap;
    }

    button:hover {
      background: #f4f4f5;
    }

    button.primary {
      background: var(--accent);
      color: var(--accent-text);
      border-color: var(--accent);
    }

    button.primary:hover {
      opacity: 0.9;
    }

    button.danger {
      color: var(--danger);
      border-color: #fecaca;
      background: #fff;
    }

    button.danger:hover {
      background: var(--danger-bg);
    }

    button.sm {
      height: 30px;
      padding: 0 10px;
      font-size: 0.8rem;
    }

    .alert {
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 0.85rem;
      display: none;
    }

    .alert.show {
      display: block;
    }

    .alert.ok {
      background: var(--ok-bg);
      color: var(--ok-text);
      border: 1px solid #bbf7d0;
    }

    .alert.err {
      background: var(--err-bg);
      color: var(--err-text);
      border: 1px solid #fecaca;
    }

    .table-wrap {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
    }

    th, td {
      text-align: left;
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
    }

    th {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--muted);
      font-weight: 600;
    }

    td.actions {
      text-align: right;
      white-space: nowrap;
    }

    td.actions button + button {
      margin-left: 6px;
    }

    .empty {
      text-align: center;
      color: var(--muted);
      padding: 24px 12px;
      font-size: 0.9rem;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <h1>Mini Product Service</h1>
        <p class="subtitle">Kelola data produk di MySQL lewat Bun + Docker Compose</p>
      </div>
      <button type="button" id="refreshBtn">Muat Ulang</button>
    </div>

    <div id="alertBox" class="alert"></div>

    <div class="card">
      <h2 class="card-title" id="formTitle">Tambah Produk</h2>
      <form id="productForm">
        <input type="hidden" id="productId" />
        <div class="field">
          <label for="nameInput">Nama Produk</label>
          <input id="nameInput" name="name" type="text" placeholder="Contoh: Kopi Gula Aren" required />
        </div>
        <div class="field">
          <label for="priceInput">Harga (Rp)</label>
          <input id="priceInput" name="price" type="number" min="0" step="1" placeholder="22000" required />
        </div>
        <button type="submit" class="primary" id="submitBtn">Simpan</button>
        <button type="button" id="cancelBtn" style="display: none;">Batal</button>
      </form>
    </div>

    <div class="card">
      <h2 class="card-title">Daftar Produk</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th style="width: 70px;">No</th>
              <th>Nama</th>
              <th style="width: 150px;">Harga</th>
              <th style="width: 170px; text-align: right;">Aksi</th>
            </tr>
          </thead>
          <tbody id="productTableBody">
            <tr>
              <td colspan="4" class="empty">Memuat data...</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <script>
    const form = document.getElementById("productForm");
    const formTitle = document.getElementById("formTitle");
    const productIdInput = document.getElementById("productId");
    const nameInput = document.getElementById("nameInput");
    const priceInput = document.getElementById("priceInput");
    const submitBtn = document.getElementById("submitBtn");
    const cancelBtn = document.getElementById("cancelBtn");
    const refreshBtn = document.getElementById("refreshBtn");
    const tbody = document.getElementById("productTableBody");
    const alertBox = document.getElementById("alertBox");

    function showAlert(message, type = "ok") {
      alertBox.textContent = message;
      alertBox.className = "alert show " + type;
    }

    function hideAlert() {
      alertBox.className = "alert";
      alertBox.textContent = "";
    }

    function formatRupiah(num) {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
      }).format(Number(num) || 0);
    }

    function escapeHtml(str) {
      return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
    }

    function resetForm() {
      productIdInput.value = "";
      nameInput.value = "";
      priceInput.value = "";
      formTitle.textContent = "Tambah Produk";
      submitBtn.textContent = "Simpan";
      cancelBtn.style.display = "none";
      nameInput.focus();
    }

    function startEdit(product) {
      hideAlert();
      productIdInput.value = String(product.id);
      nameInput.value = product.name;
      priceInput.value = String(product.price);
      formTitle.textContent = "Edit Produk #" + product.id;
      submitBtn.textContent = "Update";
      cancelBtn.style.display = "inline-block";
      nameInput.focus();
    }

    async function loadProducts() {
      tbody.innerHTML = '<tr><td colspan="4" class="empty">Memuat data...</td></tr>';
      try {
        const res = await fetch("/api/products");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Gagal memuat data produk");
        }

        const list = Array.isArray(data) ? data : [];
        if (list.length === 0) {
          tbody.innerHTML = '<tr><td colspan="4" class="empty">Belum ada data produk di database.</td></tr>';
          return;
        }

        tbody.innerHTML = "";
        for (const [index, item] of list.entries()) {
          const tr = document.createElement("tr");
          tr.innerHTML = \`
            <td>\${index + 1}</td>
            <td>\${escapeHtml(item.name)}</td>
            <td>\${formatRupiah(item.price)}</td>
            <td class="actions">
              <button type="button" class="sm" data-edit="\${item.id}">Edit</button>
              <button type="button" class="sm danger" data-delete="\${item.id}">Hapus</button>
            </td>
          \`;

          tr.querySelector("[data-edit]")?.addEventListener("click", () => startEdit(item));
          tr.querySelector("[data-delete]")?.addEventListener("click", () => deleteProduct(item.id, item.name));
          tbody.appendChild(tr);
        }
      } catch (err) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty">Gagal mengambil data dari server.</td></tr>';
        showAlert(err.message || "Terjadi kesalahan saat memuat data", "err");
      }
    }

    async function deleteProduct(id, name) {
      const yakin = confirm(\`Hapus produk "\${name}" (#\${id})?\`);
      if (!yakin) return;

      try {
        const res = await fetch(\`/api/products/\${id}\`, { method: "DELETE" });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal menghapus produk");
        }
        if (productIdInput.value === String(id)) {
          resetForm();
        }
        showAlert("Produk berhasil dihapus.", "ok");
        await loadProducts();
      } catch (err) {
        showAlert(err.message || "Gagal menghapus produk", "err");
      }
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      hideAlert();

      const id = productIdInput.value.trim();
      const name = nameInput.value.trim();
      const price = Number(priceInput.value);

      if (!name || !Number.isFinite(price) || price < 0) {
        showAlert("Nama produk wajib diisi dan harga harus berupa angka >= 0.", "err");
        return;
      }

      const isEdit = Boolean(id);
      const endpoint = isEdit ? \`/api/products/\${id}\` : "/api/products";
      const method = isEdit ? "PUT" : "POST";

      try {
        submitBtn.disabled = true;
        const res = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, price }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal menyimpan produk");
        }

        resetForm();
        showAlert(isEdit ? "Produk berhasil diperbarui." : "Produk berhasil ditambahkan.", "ok");
        await loadProducts();
      } catch (err) {
        showAlert(err.message || "Gagal menyimpan data", "err");
      } finally {
        submitBtn.disabled = false;
      }
    });

    cancelBtn.addEventListener("click", () => {
      hideAlert();
      resetForm();
    });

    refreshBtn.addEventListener("click", () => {
      hideAlert();
      loadProducts();
    });

    loadProducts();
  </script>
</body>
</html>`;
}

function parseProductId(pathname: string, prefix: string): number | null {
  if (!pathname.startsWith(prefix)) return null;
  const rawId = pathname.slice(prefix.length);
  if (!/^\d+$/.test(rawId)) return null;
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

Bun.serve({
  hostname: "0.0.0.0",
  port,
  async fetch(request) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();

    // Tampilan CRUD UI
    if (method === "GET" && (pathname === "/" || pathname === "/ui")) {
      return new Response(renderCrudPage(), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    // Endpoint kompatibilitas sesuai materi (/products)
    if (method === "GET" && pathname === "/products") {
      try {
        const products = await getAllProducts();
        if (products.length === 0) {
          return Response.json(
            {
              message: "Data produk kosong",
              products: [],
            },
            { status: 200 }
          );
        }
        return Response.json(products);
      } catch (error) {
        console.error("Gagal mengambil data produk dari MySQL:", error);
        return Response.json(
          { error: "Gagal terhubung ke database atau menjalankan query produk" },
          { status: 500 }
        );
      }
    }

    // READ semua produk untuk UI / API
    if (method === "GET" && pathname === "/api/products") {
      try {
        const products = await getAllProducts();
        return Response.json(products);
      } catch (error) {
        console.error("Error GET /api/products:", error);
        return Response.json(
          { error: "Gagal mengambil data produk dari database" },
          { status: 500 }
        );
      }
    }

    // CREATE produk baru
    if (method === "POST" && pathname === "/api/products") {
      try {
        const body = await request.json().catch(() => null);
        const name = typeof body?.name === "string" ? body.name.trim() : "";
        const price = Number(body?.price);

        if (!name || !Number.isFinite(price) || price < 0) {
          return Response.json(
            { error: "Input tidak valid. Isi nama produk dan harga (>= 0)." },
            { status: 400 }
          );
        }

        const result = await db`
          INSERT INTO products (name, price)
          VALUES (${name}, ${Math.round(price)})
        `;

        const insertId = Number(result?.lastInsertRowid ?? result?.insertId ?? 0);
        return Response.json(
          {
            id: insertId,
            name,
            price: Math.round(price),
          },
          { status: 201 }
        );
      } catch (error) {
        console.error("Error POST /api/products:", error);
        return Response.json(
          { error: "Gagal menambah produk ke database" },
          { status: 500 }
        );
      }
    }

    // UPDATE & DELETE produk berdasarkan ID
    const productId = parseProductId(pathname, "/api/products/");
    if (productId !== null) {
      if (method === "PUT") {
        try {
          const body = await request.json().catch(() => null);
          const name = typeof body?.name === "string" ? body.name.trim() : "";
          const price = Number(body?.price);

          if (!name || !Number.isFinite(price) || price < 0) {
            return Response.json(
              { error: "Input tidak valid. Isi nama produk dan harga (>= 0)." },
              { status: 400 }
            );
          }

          const existing = await db`
            SELECT id FROM products WHERE id = ${productId}
          `;
          if (!Array.isArray(existing) || existing.length === 0) {
            return Response.json(
              { error: "Produk tidak ditemukan" },
              { status: 404 }
            );
          }

          await db`
            UPDATE products
            SET name = ${name}, price = ${Math.round(price)}
            WHERE id = ${productId}
          `;

          return Response.json({
            id: productId,
            name,
            price: Math.round(price),
          });
        } catch (error) {
          console.error("Error PUT /api/products/:id:", error);
          return Response.json(
            { error: "Gagal memperbarui produk di database" },
            { status: 500 }
          );
        }
      }

      if (method === "DELETE") {
        try {
          const existing = await db`
            SELECT id FROM products WHERE id = ${productId}
          `;
          if (!Array.isArray(existing) || existing.length === 0) {
            return Response.json(
              { error: "Produk tidak ditemukan" },
              { status: 404 }
            );
          }

          await db`
            DELETE FROM products WHERE id = ${productId}
          `;

          return Response.json({ deleted: true, id: productId });
        } catch (error) {
          console.error("Error DELETE /api/products/:id:", error);
          return Response.json(
            { error: "Gagal menghapus produk dari database" },
            { status: 500 }
          );
        }
      }
    }

    return new Response("Mini Product Service", { status: 404 });
  },
});