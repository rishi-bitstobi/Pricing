const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const csvParser = require('csv-parser');
const { stringify } = require('csv-stringify/sync');

const app = express();
const PORT = 3000;
const CSV_PATH = path.join(__dirname, 'customers.csv');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Utility: Read CSV and return parsed data
const readCustomersFromCSV = () => {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(CSV_PATH)) {
      resolve([]);
      return;
    }

    const results = [];
    fs.createReadStream(CSV_PATH)
      .pipe(csvParser())
      .on('data', (data) => {
        results.push({
          id: data.id,
          name: data.name,
          listPrice: parseFloat(data.listPrice),
          historicMonthlyConsumption: JSON.parse(data.historicMonthlyConsumption)
        });
      })
      .on('end', () => resolve(results))
      .on('error', (err) => reject(err));
  });
};

// Utility: Write customers to CSV
const writeCustomersToCSV = (customers) => {
  const csvData = customers.map(c => ({
    id: c.id,
    name: c.name,
    listPrice: c.listPrice,
    historicMonthlyConsumption: JSON.stringify(c.historicMonthlyConsumption)
  }));

  const csv = stringify(csvData, {
    header: true,
    columns: ['id', 'name', 'listPrice', 'historicMonthlyConsumption']
  });

  fs.writeFileSync(CSV_PATH, csv, 'utf-8');
};

// API: Get all customers
app.get('/api/customers', async (req, res) => {
  try {
    const customers = await readCustomersFromCSV();
    res.json(customers);
  } catch (err) {
    console.error('Error reading CSV:', err);
    res.status(500).json({ error: 'Failed to read customers' });
  }
});

// API: Update a customer's list price
app.put('/api/customers/:id', express.json(), async (req, res) => {
  try {
    const { id } = req.params;
    const { listPrice } = req.body;

    if (listPrice === undefined || isNaN(listPrice)) {
      return res.status(400).json({ error: 'Invalid listPrice' });
    }

    const customers = await readCustomersFromCSV();
    const customer = customers.find(c => c.id === id);

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    customer.listPrice = parseFloat(listPrice);
    writeCustomersToCSV(customers);

    res.json(customer);
  } catch (err) {
    console.error('Error updating customer:', err);
    res.status(500).json({ error: 'Failed to update customer' });
  }
});

// API: Initialize CSV with seed data
app.post('/api/init-seed-data', async (req, res) => {
  try {
    const customers = [];
    const companies = [
      "Lumiere Corp", "Gastronomique SA", "Bistro De Paris", "Chateau Industries", 
      "Alps Manufacturing", "Riviera Logistics", "Lyon Metals", "Marseille Energy", 
      "Bordeaux Estates", "Nantes Heavy Works"
    ];

    const manualVolumes = [5, 12, 22, 35, 7, 14, 18, 40, 2, 28];

    for (let i = 0; i < 10; i++) {
      let totalTarget = manualVolumes[i];
      let history = [];
      let runningTotal = 0;
      
      for (let m = 0; m < 11; m++) {
        let val = parseFloat((Math.random() * (totalTarget / 12)).toFixed(2));
        history.push(val);
        runningTotal += val;
      }
      history.push(parseFloat(Math.max(0, totalTarget - runningTotal).toFixed(2)));

      customers.push({
        id: `CUST-${1000 + i}`,
        name: companies[i],
        listPrice: parseFloat((Math.random() * 10 + 15).toFixed(2)),
        historicMonthlyConsumption: history
      });
    }

    writeCustomersToCSV(customers);
    res.json({ message: 'Seed data initialized', count: customers.length });
  } catch (err) {
    console.error('Error initializing seed data:', err);
    res.status(500).json({ error: 'Failed to initialize seed data' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
