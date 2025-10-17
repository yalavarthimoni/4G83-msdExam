const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;
app.use(express.json());
const FILE_PATH = './products.json';
function readProducts() {
    try {
        if (!fs.existsSync(FILE_PATH)) return [];
        const data = fs.readFileSync(FILE_PATH, 'utf-8');
        return data ? JSON.parse(data) : [];
    } catch (err) {
        console.error('Error reading file:', err);
        return [];
    }
}

function writeProducts(products) {
    fs.writeFileSync(FILE_PATH, JSON.stringify(products, null, 2));
}

app.get('/', (req, res) => {
    res.send(`
        <h1> Product Inventory API is Running</h1>
        <p>Available endpoints:</p>
        <ul>
            <li>GET /products</li>
            <li>POST /products</li>
            <li>PUT /products/:id</li>
            <li>DELETE /products/:id</li>
            <li>GET /products/instock</li>
        </ul>
    `);
});

app.get('/products', (req, res) => {
    const products = readProducts();
    res.json(products);
});

app.post('/products', (req, res) => {
    const { name, price, inStock } = req.body;

    if (!name || price === undefined || inStock === undefined) {
        return res.status(400).json({ error: 'Invalid product data' });
    }

    const products = readProducts();
    const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
    const newProduct = { id: newId, name, price, inStock };

    products.push(newProduct);
    writeProducts(products);

    res.status(201).json(newProduct);
});

app.put('/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const products = readProducts();
    const product = products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }

    const { name, price, inStock } = req.body;
    if (name !== undefined) product.name = name;
    if (price !== undefined) product.price = price;
    if (inStock !== undefined) product.inStock = inStock;

    writeProducts(products);
    res.json(product);
});

app.delete('/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    let products = readProducts();

    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Product not found' });
    }

    products.splice(index, 1);
    writeProducts(products);
    res.json({ message: `Product with id ${id} deleted successfully` });
});

app.get('/products/instock', (req, res) => {
    const products = readProducts();
    const inStockProducts = products.filter(p => p.inStock);
    res.json(inStockProducts);
});

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
