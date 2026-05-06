import { LightningElement, track } from 'lwc';
import getProducts from '@salesforce/apex/BazaarStoreController.getProducts';
import createOrder from '@salesforce/apex/BazaarStoreController.createOrder';

const currencyFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
});

export default class BazaarStorefront extends LightningElement {
    @track products = [];
    @track cartItems = [];
    searchTerm = '';
    category = 'all';
    errorMessage = '';
    orderMessage = '';
    isLoading = false;
    showCart = false;

    categoryOptions = [
        { label: 'All categories', value: 'all' },
        { label: 'Home', value: 'home' },
        { label: 'Tech', value: 'tech' },
        { label: 'Style', value: 'style' }
    ];

    connectedCallback() {
        this.loadProducts();
    }

    get cartCount() {
        return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    }

    get subtotal() {
        return this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    get formattedSubtotal() {
        return currencyFormatter.format(this.subtotal);
    }

    get isCheckoutDisabled() {
        return this.cartItems.length === 0;
    }

    get hasCartItems() {
        return this.cartItems.length > 0;
    }

    async loadProducts() {
        this.isLoading = true;
        this.errorMessage = '';

        try {
            const products = await getProducts({
                searchTerm: this.searchTerm,
                category: this.category
            });
            this.products = products.map((product) => ({
                ...product,
                formattedPrice: currencyFormatter.format(product.price)
            }));
        } catch (error) {
            this.errorMessage = this.getErrorMessage(error);
        } finally {
            this.isLoading = false;
        }
    }

    handleSearchChange(event) {
        this.searchTerm = event.target.value;
        this.loadProducts();
    }

    handleCategoryChange(event) {
        this.category = event.detail.value;
        this.loadProducts();
    }

    addToCart(event) {
        const product = this.products.find((item) => item.id === event.currentTarget.dataset.id);
        const existing = this.cartItems.find((item) => item.id === product.id);

        this.orderMessage = '';
        if (existing) {
            this.cartItems = this.cartItems.map((item) =>
                item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
            );
        } else {
            this.cartItems = [...this.cartItems, { ...product, quantity: 1 }];
        }

        this.showCart = true;
    }

    removeFromCart(event) {
        const productId = event.currentTarget.dataset.id;
        this.cartItems = this.cartItems
            .map((item) => (item.id === productId ? { ...item, quantity: item.quantity - 1 } : item))
            .filter((item) => item.quantity > 0);
    }

    toggleCart() {
        this.showCart = !this.showCart;
    }

    async checkout() {
        this.errorMessage = '';
        this.orderMessage = '';

        try {
            const result = await createOrder({
                items: this.cartItems.map((item) => ({
                    productId: item.id,
                    quantity: item.quantity
                }))
            });
            this.cartItems = [];
            this.orderMessage = `Order confirmed: ${result.orderId}`;
        } catch (error) {
            this.errorMessage = this.getErrorMessage(error);
        }
    }

    getErrorMessage(error) {
        return error?.body?.message || error?.message || 'Something went wrong.';
    }
}
