package com.testadm.app.product;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    public record ProductVariantDto(
            String id,
            String size,
            String color,
            String colorHex,
            double price,
            int stock,
            String imageUrl) {}

    public record ProductReviewDto(
            String id,
            String author,
            int rating,
            String date,
            String title,
            String comment,
            boolean verifiedPurchase) {}

    public record ProductDto(
            String id,
            String slug,
            String name,
            String category,
            double basePrice,
            String description,
            List<String> images,
            List<ProductVariantDto> variants,
            List<ProductReviewDto> reviews) {}

    private static String svgPlaceholder(String label, String bg, String fg) {
        String svg =
                "<svg xmlns='http://www.w3.org/2000/svg' width='800' height='960' viewBox='0 0 800 960'>"
                        + "<rect width='800' height='960' fill='"
                        + bg
                        + "'/>"
                        + "<rect x='120' y='140' width='560' height='680' rx='24' fill='none' stroke='"
                        + fg
                        + "' stroke-opacity='0.22' stroke-width='2'/>"
                        + "<text x='400' y='470' text-anchor='middle' font-family='Inter,Arial,sans-serif' "
                        + "font-size='28' font-weight='600' letter-spacing='4' fill='"
                        + fg
                        + "'>"
                        + label
                        + "</text></svg>";
        return "data:image/svg+xml;utf8," + svg.replace("#", "%23").replace(" ", "%20");
    }

    private static final List<ProductDto> CATALOG =
            List.of(
                    new ProductDto(
                            "prod-merino-coat",
                            "tailored-merino-overcoat",
                            "Tailored Merino Overcoat",
                            "Outerwear",
                            280.0,
                            "Double-faced Italian merino wool overcoat with a relaxed dropped shoulder, concealed horn button placket, and breathable cupro lining.",
                            List.of(
                                    svgPlaceholder("MERINO OVERCOAT - CHARCOAL", "#1f2937", "#f9fafb"),
                                    svgPlaceholder("MERINO OVERCOAT - DETAIL", "#374151", "#f3f4f6"),
                                    svgPlaceholder("MERINO OVERCOAT - OATMEAL", "#e5dfd5", "#1f2937")),
                            List.of(
                                    new ProductVariantDto(
                                            "var-mc-charcoal-s",
                                            "S",
                                            "Charcoal",
                                            "#1f2937",
                                            280.0,
                                            8,
                                            svgPlaceholder(
                                                    "MERINO OVERCOAT - CHARCOAL",
                                                    "#1f2937",
                                                    "#f9fafb")),
                                    new ProductVariantDto(
                                            "var-mc-charcoal-m",
                                            "M",
                                            "Charcoal",
                                            "#1f2937",
                                            280.0,
                                            3,
                                            svgPlaceholder(
                                                    "MERINO OVERCOAT - CHARCOAL",
                                                    "#1f2937",
                                                    "#f9fafb")),
                                    new ProductVariantDto(
                                            "var-mc-charcoal-l",
                                            "L",
                                            "Charcoal",
                                            "#1f2937",
                                            295.0,
                                            0,
                                            svgPlaceholder(
                                                    "MERINO OVERCOAT - CHARCOAL",
                                                    "#1f2937",
                                                    "#f9fafb")),
                                    new ProductVariantDto(
                                            "var-mc-oatmeal-s",
                                            "S",
                                            "Oatmeal",
                                            "#d6cfc2",
                                            290.0,
                                            5,
                                            svgPlaceholder(
                                                    "MERINO OVERCOAT - OATMEAL",
                                                    "#e5dfd5",
                                                    "#1f2937")),
                                    new ProductVariantDto(
                                            "var-mc-oatmeal-m",
                                            "M",
                                            "Oatmeal",
                                            "#d6cfc2",
                                            290.0,
                                            2,
                                            svgPlaceholder(
                                                    "MERINO OVERCOAT - OATMEAL",
                                                    "#e5dfd5",
                                                    "#1f2937")),
                                    new ProductVariantDto(
                                            "var-mc-oatmeal-l",
                                            "L",
                                            "Oatmeal",
                                            "#d6cfc2",
                                            305.0,
                                            6,
                                            svgPlaceholder(
                                                    "MERINO OVERCOAT - OATMEAL",
                                                    "#e5dfd5",
                                                    "#1f2937"))),
                            List.of(
                                    new ProductReviewDto(
                                            "rev-1",
                                            "Maya Lin",
                                            5,
                                            "2026-11-18",
                                            "Immaculate drape and warmth",
                                            "The double-faced wool feels substantial without being heavy.",
                                            true),
                                    new ProductReviewDto(
                                            "rev-2",
                                            "Daniel Park",
                                            4,
                                            "2026-11-10",
                                            "Clean tailoring",
                                            "Sleeves are slightly long on me, otherwise effortless.",
                                            true),
                                    new ProductReviewDto(
                                            "rev-3",
                                            "Elena Rostova",
                                            5,
                                            "2026-10-29",
                                            "Oatmeal shade is gorgeous",
                                            "Pairs with everything in my wardrobe.",
                                            true),
                                    new ProductReviewDto(
                                            "rev-4",
                                            "Marcus Vance",
                                            5,
                                            "2026-10-14",
                                            "My go-to winter layer",
                                            "Wore it through a week of chilly commutes.",
                                            false))),
                    new ProductDto(
                            "prod-linen-shirt",
                            "relaxed-linen-overshirt",
                            "Relaxed Linen Overshirt",
                            "Shirts",
                            125.0,
                            "Garment-washed European flax linen overshirt with corozo nut buttons and twin chest pockets.",
                            List.of(
                                    svgPlaceholder("LINEN OVERSHIRT - SAGE", "#5f6f65", "#f9fafb"),
                                    svgPlaceholder("LINEN OVERSHIRT - ECRU", "#ede8df", "#1f2937")),
                            List.of(
                                    new ProductVariantDto(
                                            "var-ls-sage-m",
                                            "M",
                                            "Sage",
                                            "#5f6f65",
                                            125.0,
                                            12,
                                            svgPlaceholder(
                                                    "LINEN OVERSHIRT - SAGE",
                                                    "#5f6f65",
                                                    "#f9fafb")),
                                    new ProductVariantDto(
                                            "var-ls-ecru-m",
                                            "M",
                                            "Ecru",
                                            "#ede8df",
                                            125.0,
                                            4,
                                            svgPlaceholder(
                                                    "LINEN OVERSHIRT - ECRU",
                                                    "#ede8df",
                                                    "#1f2937"))),
                            List.of(
                                    new ProductReviewDto(
                                            "rev-5",
                                            "Noah Sterling",
                                            5,
                                            "2026-11-02",
                                            "Soft right out of the box",
                                            "Great weight for transitional weather.",
                                            true))),
                    new ProductDto(
                            "prod-selvedge-trouser",
                            "pleated-wool-trouser",
                            "Pleated Wool Trouser",
                            "Trousers",
                            165.0,
                            "High-waisted single-pleat trouser tailored in breathable worsted wool.",
                            List.of(
                                    svgPlaceholder("WOOL TROUSER - SLATE", "#334155", "#f8fafc"),
                                    svgPlaceholder("WOOL TROUSER - ESPRESSO", "#3f2e26", "#faf5f0")),
                            List.of(
                                    new ProductVariantDto(
                                            "var-wt-slate-m",
                                            "M",
                                            "Slate",
                                            "#334155",
                                            165.0,
                                            7,
                                            svgPlaceholder(
                                                    "WOOL TROUSER - SLATE",
                                                    "#334155",
                                                    "#f8fafc")),
                                    new ProductVariantDto(
                                            "var-wt-espresso-l",
                                            "L",
                                            "Espresso",
                                            "#3f2e26",
                                            175.0,
                                            2,
                                            svgPlaceholder(
                                                    "WOOL TROUSER - ESPRESSO",
                                                    "#3f2e26",
                                                    "#faf5f0"))),
                            List.of(
                                    new ProductReviewDto(
                                            "rev-6",
                                            "Claire Bennett",
                                            4,
                                            "2026-10-20",
                                            "Sharp silhouette",
                                            "Comfortable waistband and crisp crease.",
                                            true))));

    @GetMapping
    public ResponseEntity<List<ProductDto>> listProducts() {
        return ResponseEntity.ok(CATALOG);
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ProductDto> getProductBySlug(@PathVariable String slug) {
        return CATALOG.stream()
                .filter(p -> p.slug().equalsIgnoreCase(slug))
                .findFirst()
                .map(ResponseEntity::ok)
                .orElseThrow(
                        () ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND, "Product not found: " + slug));
    }

    @GetMapping("/health-check")
    public Map<String, Object> productStats() {
        return Map.of("count", CATALOG.size());
    }
}
