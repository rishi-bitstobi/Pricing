# Pricing App Context

## Company Overview
- **Industry:** Energy company selling LPG gas.
- **Product Management Categories (PMCs):** Cylinder, Bulk, AutoGas.
- **Sub-segments (within PMCs):** Domestic, Industrial, Restaurants.
- **Scope:** Operating globally. The specific tool being developed is for the **France** business unit.

## Application Goal
Develop a tier-based pricing application.

## Data Available
- **Customer Base:** 50,000 distinct customers.
- **Metrics:** Monthly consumption data for the last 12 months for these customers.
- **Pricing:** List price for these customers.

## Discount Logic (Tier-Based)
Discounts are applied based on consumption volume:
- **0 to 8**: 0% discount
- **8 to 15**: 5% discount
- **15 to 25**: 10% discount
- **> 25**: 15% discount
