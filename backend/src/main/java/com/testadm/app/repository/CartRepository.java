package com.testadm.app.repository;

import com.testadm.app.entity.Cart;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByGuestToken(String guestToken);

    Optional<Cart> findByUser_Id(Long userId);
}
