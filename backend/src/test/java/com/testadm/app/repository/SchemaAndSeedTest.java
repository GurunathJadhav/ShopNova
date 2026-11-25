package com.testadm.app.repository;

import static org.assertj.core.api.Assertions.assertThat;

import com.testadm.app.entity.Cart;
import com.testadm.app.entity.CartItem;
import com.testadm.app.entity.Order;
import com.testadm.app.entity.OrderItem;
import com.testadm.app.entity.Product;
import com.testadm.app.entity.ProductVariant;
import com.testadm.app.entity.User;
import com.testadm.app.seed.DataSeeder;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(
        properties = {
            "spring.datasource.url=jdbc:h2:mem:testdb;MODE=MySQL;DB_CLOSE_DELAY=-1",
            "spring.datasource.driver-class-name=org.h2.Driver",
            "spring.datasource.username=sa",
            "spring.datasource.password=",
            "spring.jpa.hibernate.ddl-auto=create-drop"
        })
class SchemaAndSeedTest {

    @Autowired private CategoryRepository categoryRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private ProductVariantRepository variantRepository;
    @Autowired private ReviewRepository reviewRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private CartRepository cartRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private DataSeeder dataSeeder;

    @Test
    @Transactional
    void seederPopulates18ProductsWithVariantsCategoriesAndPicsumImages() {
        List<Product> products = productRepository.findAll();
        assertThat(products).hasSize(18);
        assertThat(categoryRepository.count()).isGreaterThanOrEqualTo(6);
        assertThat(variantRepository.count()).isGreaterThanOrEqualTo(50);
        assertThat(reviewRepository.count()).isGreaterThanOrEqualTo(18);

        for (Product product : products) {
            assertThat(product.getCategory()).isNotNull();
            assertThat(product.getImages()).isNotEmpty();
            assertThat(product.getImages().get(0)).startsWith("https://picsum.photos/");
            assertThat(product.getVariants()).isNotEmpty();
        }
    }

    @Test
    void seederIsIdempotentWhenRunAgain() {
        long before = productRepository.count();
        dataSeeder.run();
        assertThat(productRepository.count()).isEqualTo(before);
    }

    @Test
    @Transactional
    void userCartAndOrderEntitiesPersistCleanly() {
        User user = userRepository.save(new User("buyer@example.com", "hashed-pw", "Ava Stone", "CUSTOMER"));
        ProductVariant variant = variantRepository.findByExternalId("var-mc-charcoal-s").orElseThrow();

        Cart cart = new Cart(user, "guest-abc");
        cart.addItem(new CartItem(variant, 2));
        Cart savedCart = cartRepository.save(cart);
        assertThat(savedCart.getId()).isNotNull();
        assertThat(savedCart.getItems()).hasSize(1);

        Order order =
                new Order(
                        "ORD-1001",
                        user,
                        user.getEmail(),
                        BigDecimal.valueOf(560.00),
                        BigDecimal.ZERO,
                        BigDecimal.ZERO,
                        BigDecimal.valueOf(560.00),
                        "123 Mercer St, New York, NY");
        order.addItem(new OrderItem("Tailored Merino Overcoat", "S / Charcoal", BigDecimal.valueOf(280.00), 2));
        Order savedOrder = orderRepository.save(order);
        assertThat(savedOrder.getId()).isNotNull();
        assertThat(savedOrder.getItems()).hasSize(1);
    }
}
