# E-Commerce Site

A Salesforce developer project for an e-commerce storefront built with Lightning Web Components, Apex, and custom objects.

## What It Includes

- `bazaarStorefront` LWC for product browsing, search, category filtering, cart, and checkout
- `BazaarStoreController` Apex backend
- Salesforce database objects:
  - `Bazaar_Product__c`
  - `Bazaar_Order__c`
  - `Bazaar_Order_Item__c`
- Permission set: `BazaarBloom_User`
- Sample product CSV: `data/products.csv`
- Scratch org definition: `config/project-scratch-def.json`
- Deployment manifest: `manifest/package.xml`

## Developer Setup

Install:

- Salesforce CLI
- VS Code
- Salesforce Extension Pack for VS Code

Clone the repo:

```bash
git clone https://github.com/CHANDANSINGHrin/bazaarbloom-salesforce.git e-commerce-site
cd e-commerce-site
```

## Deploy To A Developer Org

Authorize a Salesforce org:

```bash
sf org login web --alias ecommerce-dev
```

Deploy metadata:

```bash
sf project deploy start --target-org ecommerce-dev
```

Assign permission set:

```bash
sf org assign permset --name BazaarBloom_User --target-org ecommerce-dev
```

Import sample products:

```bash
sf data import bulk --sobject Bazaar_Product__c --file data/products.csv --target-org ecommerce-dev
```

Run Apex tests:

```bash
sf apex run test --class-names BazaarStoreControllerTest --target-org ecommerce-dev --result-format human --code-coverage
```

## Use

Open Lightning App Builder or Experience Builder and add **BazaarBloom Storefront** to a page.

## Optional Scratch Org Flow

```bash
sf org create scratch --definition-file config/project-scratch-def.json --alias ecommerce-scratch --duration-days 7
sf project deploy start --target-org ecommerce-scratch
sf org assign permset --name BazaarBloom_User --target-org ecommerce-scratch
sf data import bulk --sobject Bazaar_Product__c --file data/products.csv --target-org ecommerce-scratch
sf org open --target-org ecommerce-scratch
```
