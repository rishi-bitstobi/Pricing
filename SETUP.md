# Pricing App with CSV Backend

## Setup

### Prerequisites
- Node.js (v14+)
- npm

### Installation

```bash
npm install
```

### Running the Application

```bash
npm start
```

The app will:
1. Start the Express server on `http://localhost:3000`
2. Serve the static files (HTML, CSS, JS)
3. Initialize CSV data on first run
4. Save all price edits to `customers.csv`

Open your browser to `http://localhost:3000` to access the pricing dashboard.

## Features

- **CSV Persistence**: All customer data and price changes are saved to `customers.csv`
- **RESTful API**: 
  - `GET /api/customers` - Fetch all customers
  - `PUT /api/customers/:id` - Update a customer's list price
  - `POST /api/init-seed-data` - Initialize seed data

- **Real-time Updates**: When you edit a price and click "Save", it:
  - Updates the CSV file
  - Refreshes the global revenue calculation
  - Shows visual feedback

## Data Structure

The `customers.csv` file stores:
- `id`: Customer ID
- `name`: Company name
- `listPrice`: Current list price (updates on edit)
- `historicMonthlyConsumption`: 12 months of consumption data (JSON array)

## API Usage

### Get all customers
```bash
curl http://localhost:3000/api/customers
```

### Update a customer's price
```bash
curl -X PUT http://localhost:3000/api/customers/CUST-1000 \
  -H "Content-Type: application/json" \
  -d '{"listPrice": 25.99}'
```

### Initialize seed data
```bash
curl -X POST http://localhost:3000/api/init-seed-data
```
