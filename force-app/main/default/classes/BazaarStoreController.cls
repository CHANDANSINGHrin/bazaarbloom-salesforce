public with sharing class BazaarStoreController {
    @AuraEnabled(cacheable=true)
    public static List<ProductDto> getProducts(String searchTerm, String category) {
        String normalizedSearch = String.isBlank(searchTerm) ? '' : searchTerm.trim().toLowerCase();
        String normalizedCategory = String.isBlank(category) || category == 'all' ? '' : category.trim().toLowerCase();
        List<ProductDto> results = new List<ProductDto>();

        for (Bazaar_Product__c product : [
            SELECT Id, Name, Category__c, Price__c, Image_URL__c, Stock__c
            FROM Bazaar_Product__c
            WHERE Active__c = true
            ORDER BY Name
            LIMIT 200
        ]) {
            Boolean matchesSearch = String.isBlank(normalizedSearch)
                || product.Name.toLowerCase().contains(normalizedSearch);
            Boolean matchesCategory = String.isBlank(normalizedCategory)
                || String.valueOf(product.Category__c).toLowerCase() == normalizedCategory;

            if (matchesSearch && matchesCategory) {
                results.add(new ProductDto(product));
            }
        }

        return results;
    }

    @AuraEnabled
    public static OrderResult createOrder(List<CartItemInput> items) {
        if (items == null || items.isEmpty()) {
            throw new AuraHandledException('Cart is empty.');
        }

        Map<Id, Integer> quantitiesByProductId = new Map<Id, Integer>();
        for (CartItemInput item : items) {
            if (String.isBlank(item.productId) || item.quantity == null || item.quantity <= 0) {
                throw new AuraHandledException('Cart has an invalid product.');
            }
            Id productId = (Id) item.productId;
            quantitiesByProductId.put(
                productId,
                quantitiesByProductId.containsKey(productId)
                    ? quantitiesByProductId.get(productId) + item.quantity
                    : item.quantity
            );
        }

        Map<Id, Bazaar_Product__c> productsById = new Map<Id, Bazaar_Product__c>([
            SELECT Id, Name, Price__c, Stock__c
            FROM Bazaar_Product__c
            WHERE Id IN :quantitiesByProductId.keySet()
            AND Active__c = true
        ]);

        if (productsById.size() != quantitiesByProductId.size()) {
            throw new AuraHandledException('One or more products are unavailable.');
        }

        Decimal subtotal = 0;
        List<Bazaar_Order_Item__c> orderItems = new List<Bazaar_Order_Item__c>();

        Bazaar_Order__c order = new Bazaar_Order__c(
            Status__c = 'Confirmed',
            Subtotal__c = 0
        );
        insert order;

        for (Id productId : quantitiesByProductId.keySet()) {
            Bazaar_Product__c product = productsById.get(productId);
            Integer quantity = quantitiesByProductId.get(productId);

            if (product.Stock__c != null && product.Stock__c < quantity) {
                throw new AuraHandledException(product.Name + ' does not have enough stock.');
            }

            Decimal lineTotal = product.Price__c * quantity;
            subtotal += lineTotal;
            orderItems.add(new Bazaar_Order_Item__c(
                Bazaar_Order__c = order.Id,
                Bazaar_Product__c = product.Id,
                Quantity__c = quantity,
                Unit_Price__c = product.Price__c,
                Line_Total__c = lineTotal
            ));
        }

        insert orderItems;
        order.Subtotal__c = subtotal;
        update order;

        return new OrderResult(order.Id, subtotal);
    }

    public class ProductDto {
        @AuraEnabled public String id;
        @AuraEnabled public String name;
        @AuraEnabled public String category;
        @AuraEnabled public String tag;
        @AuraEnabled public Decimal price;
        @AuraEnabled public String image;
        @AuraEnabled public Decimal stock;

        public ProductDto(Bazaar_Product__c product) {
            id = product.Id;
            name = product.Name;
            category = product.Category__c;
            tag = product.Category__c;
            price = product.Price__c;
            image = product.Image_URL__c;
            stock = product.Stock__c;
        }
    }

    public class CartItemInput {
        @AuraEnabled public String productId;
        @AuraEnabled public Integer quantity;
    }

    public class OrderResult {
        @AuraEnabled public String orderId;
        @AuraEnabled public Decimal subtotal;

        public OrderResult(Id orderId, Decimal subtotal) {
            this.orderId = orderId;
            this.subtotal = subtotal;
        }
    }
}
