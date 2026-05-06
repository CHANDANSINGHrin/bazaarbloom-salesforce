# BazaarBloom Salesforce

BazaarBloom is a Salesforce e-commerce starter built with Lightning Web Components, Apex, and custom objects.

## What It Includes

- `bazaarStorefront` LWC for product browsing, search, category filtering, cart, and checkout
- `BazaarStoreController` Apex backend
- Salesforce database objects:
  - `Bazaar_Product__c`
  - `Bazaar_Order__c`
  - `Bazaar_Order_Item__c`
- Permission set: `BazaarBloom_User`
- Sample product CSV: `data/products.csv`

## Deploy

Authorize a Salesforce org:

```bash
sf org login web --alias bazaarbloom
```

Deploy metadata:

```bash
sf project deploy start --target-org bazaarbloom
```

Assign permission set:

```bash
sf org assign permset --name BazaarBloom_User --target-org bazaarbloom
```

Import sample products:

```bash
sf data import bulk --sobject Bazaar_Product__c --file data/products.csv --target-org bazaarbloom
```

## Use

Open Lightning App Builder or Experience Builder and add **BazaarBloom Storefront** to a page.
