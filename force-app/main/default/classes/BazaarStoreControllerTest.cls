@IsTest
private class BazaarStoreControllerTest {
    @IsTest
    static void getsProductsAndCreatesOrder() {
        Bazaar_Product__c product = new Bazaar_Product__c(
            Name = 'Test Desk Lamp',
            Category__c = 'Home',
            Price__c = 76,
            Stock__c = 10,
            Active__c = true,
            Image_URL__c = 'https://example.com/lamp.jpg'
        );
        insert product;

        Test.startTest();
        List<BazaarStoreController.ProductDto> products =
            BazaarStoreController.getProducts('desk', 'home');

        BazaarStoreController.CartItemInput item = new BazaarStoreController.CartItemInput();
        item.productId = product.Id;
        item.quantity = 2;
        BazaarStoreController.OrderResult result =
            BazaarStoreController.createOrder(new List<BazaarStoreController.CartItemInput>{ item });
        Test.stopTest();

        System.assertEquals(1, products.size(), 'Search should return the seeded product.');
        System.assertNotEquals(null, result.orderId, 'Checkout should create an order.');
        System.assertEquals(152, result.subtotal, 'Subtotal should include quantity.');
    }
}
