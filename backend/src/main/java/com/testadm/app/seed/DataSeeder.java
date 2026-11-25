package com.testadm.app.seed;

import com.testadm.app.entity.Category;
import com.testadm.app.entity.Product;
import com.testadm.app.entity.ProductVariant;
import com.testadm.app.entity.Review;
import com.testadm.app.repository.CategoryRepository;
import com.testadm.app.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public DataSeeder(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (productRepository.count() > 0) {
            return;
        }

        Category outerwear =
                saveCategory("Outerwear", "outerwear", "Tailored coats, jackets, and seasonal layers.");
        Category shirts =
                saveCategory("Shirts", "shirts", "Crisp poplin, washed linen, and overshirts.");
        Category trousers =
                saveCategory("Trousers", "trousers", "Pleated wool, Japanese selvedge, and relaxed silhouettes.");
        Category knitwear =
                saveCategory("Knitwear", "knitwear", "Fine merino, cashmere, and textured rib knits.");
        Category footwear =
                saveCategory("Footwear", "footwear", "Minimalist leather sneakers, loafers, and boots.");
        Category accessories =
                saveCategory("Accessories", "accessories", "Structured totes, scarves, and leather belts.");

        Map<String, Category> cats =
                Map.of(
                        "Outerwear", outerwear,
                        "Shirts", shirts,
                        "Trousers", trousers,
                        "Knitwear", knitwear,
                        "Footwear", footwear,
                        "Accessories", accessories);

        seedFeaturedOvercoat(outerwear);

        List<SeedSpec> catalog =
                List.of(
                        new SeedSpec(
                                "prod-linen-shirt",
                                "relaxed-linen-overshirt",
                                "Relaxed Linen Overshirt",
                                "Shirts",
                                125.00,
                                "Garment-washed European flax linen overshirt with corozo nut buttons and twin chest pockets.",
                                "Sage",
                                "#5f6f65",
                                "Ecru",
                                "#ede8df",
                                12),
                        new SeedSpec(
                                "prod-selvedge-trouser",
                                "pleated-wool-trouser",
                                "Pleated Wool Trouser",
                                "Trousers",
                                165.00,
                                "High-waisted single-pleat trouser tailored in breathable worsted wool.",
                                "Slate",
                                "#334155",
                                "Espresso",
                                "#3f2e26",
                                7),
                        new SeedSpec(
                                "prod-cashmere-crew",
                                "brushed-cashmere-crewneck",
                                "Brushed Cashmere Crewneck",
                                "Knitwear",
                                210.00,
                                "Grade-A Inner Mongolian cashmere knitted at a medium gauge for lofty warmth.",
                                "Oatmeal",
                                "#d6cfc2",
                                "Obsidian",
                                "#111827",
                                9),
                        new SeedSpec(
                                "prod-waxed-field-jacket",
                                "waxed-cotton-field-jacket",
                                "Waxed Cotton Field Jacket",
                                "Outerwear",
                                245.00,
                                "Weather-resistant Scottish waxed canvas jacket with storm flap and corduroy collar.",
                                "Olive",
                                "#4a5d4e",
                                "Navy",
                                "#1e293b",
                                5),
                        new SeedSpec(
                                "prod-poplin-shirt",
                                "crisp-poplin-atelier-shirt",
                                "Crisp Poplin Atelier Shirt",
                                "Shirts",
                                110.00,
                                "Long-staple organic cotton poplin shirt with mother-of-pearl buttons and French seams.",
                                "Optic White",
                                "#f8fafc",
                                "Sky",
                                "#93c5fd",
                                14),
                        new SeedSpec(
                                "prod-selvedge-denim",
                                "raw-selvedge-straight-jean",
                                "Raw Selvedge Straight Jean",
                                "Trousers",
                                175.00,
                                "13.5oz Japanese shuttle-loom selvedge denim in a clean straight leg cut.",
                                "Indigo",
                                "#1e3a5f",
                                "Washed Black",
                                "#27272a",
                                10),
                        new SeedSpec(
                                "prod-merino-cardigan",
                                "ribbed-merino-cardigan",
                                "Ribbed Merino Cardigan",
                                "Knitwear",
                                185.00,
                                "Full-needle ribbed extra-fine merino cardigan with horn buttons and welt pockets.",
                                "Camel",
                                "#c29b61",
                                "Charcoal",
                                "#374151",
                                6),
                        new SeedSpec(
                                "prod-cropped-trench",
                                "double-breasted-cropped-trench",
                                "Double-Breasted Cropped Trench",
                                "Outerwear",
                                260.00,
                                "Water-repellent cotton gabardine cropped trench with raglan sleeves and storm yoke.",
                                "Stone",
                                "#d6d3cd",
                                "Black",
                                "#18181b",
                                4),
                        new SeedSpec(
                                "prod-oxford-button-down",
                                "heavyweight-oxford-shirt",
                                "Heavyweight Oxford Shirt",
                                "Shirts",
                                98.00,
                                "Brushed organic cotton oxford cloth with locker loop and relaxed box pleat.",
                                "Chambray",
                                "#64748b",
                                "Chalk",
                                "#f1f5f9",
                                15),
                        new SeedSpec(
                                "prod-drawstring-chino",
                                "relaxed-twill-drawstring-trouser",
                                "Relaxed Twill Drawstring Trouser",
                                "Trousers",
                                140.00,
                                "Peached organic cotton twill trouser with concealed internal drawcord.",
                                "Sand",
                                "#c8b9a6",
                                "Forest",
                                "#2d4235",
                                11),
                        new SeedSpec(
                                "prod-mockneck-sweater",
                                "seamless-lambswool-mockneck",
                                "Seamless Lambswool Mockneck",
                                "Knitwear",
                                155.00,
                                "Whole-garment knitted Geelong lambswool sweater with zero-bulk shoulder seams.",
                                "Rust",
                                "#9a3412",
                                "Heather Grey",
                                "#9ca3af",
                                8),
                        new SeedSpec(
                                "prod-leather-sneaker",
                                "minimalist-calfskin-sneaker",
                                "Minimalist Calfskin Sneaker",
                                "Footwear",
                                220.00,
                                "Full-grain Italian calfskin low-top sneaker on a stitched Margom cupsole.",
                                "White",
                                "#f8fafc",
                                "Taupe",
                                "#a89f91",
                                9),
                        new SeedSpec(
                                "prod-chelsea-boot",
                                "suede-chelsea-boot",
                                "Suede Chelsea Boot",
                                "Footwear",
                                295.00,
                                "Goodyear-welted water-repellent Repello suede boot with storm welt.",
                                "Snuff",
                                "#78533a",
                                "Black",
                                "#18181b",
                                5),
                        new SeedSpec(
                                "prod-penny-loafer",
                                "handsewn-leather-loafer",
                                "Handsewn Leather Loafer",
                                "Footwear",
                                265.00,
                                "Unlined Horween chromexcel penny loafer with flexible leather outsole.",
                                "Burgundy",
                                "#581c24",
                                "Espresso",
                                "#3b261d",
                                6),
                        new SeedSpec(
                                "prod-leather-tote",
                                "structured-bridle-leather-tote",
                                "Structured Bridle Leather Tote",
                                "Accessories",
                                310.00,
                                "Vegetable-tanned bridle leather everyday tote with solid brass hardware.",
                                "Chestnut",
                                "#6b3e26",
                                "Black",
                                "#111827",
                                4),
                        new SeedSpec(
                                "prod-cashmere-scarf",
                                "woven-cashmere-scarf",
                                "Woven Cashmere Scarf",
                                "Accessories",
                                115.00,
                                "Generously proportioned Scottish-woven cashmere scarf with hand-twisted fringe.",
                                "Oatmeal",
                                "#e5dfd5",
                                "Charcoal",
                                "#374151",
                                13),
                        new SeedSpec(
                                "prod-calf-belt",
                                "reversible-calfskin-belt",
                                "Reversible Calfskin Belt",
                                "Accessories",
                                95.00,
                                "30mm reversible box-calf dress belt with brushed palladium buckle.",
                                "Black/Brown",
                                "#1f2937",
                                "Cognac",
                                "#854d27",
                                16));

        for (SeedSpec spec : catalog) {
            seedStandardProduct(cats.get(spec.category()), spec);
        }
    }

    private Category saveCategory(String name, String slug, String description) {
        return categoryRepository.save(new Category(name, slug, description));
    }

    private void seedFeaturedOvercoat(Category outerwear) {
        String imgCharcoal = "https://picsum.photos/seed/tailored-merino-overcoat-charcoal/800/960";
        String imgDetail = "https://picsum.photos/seed/tailored-merino-overcoat-detail/800/960";
        String imgOatmeal = "https://picsum.photos/seed/tailored-merino-overcoat-oatmeal/800/960";

        Product coat =
                new Product(
                        "prod-merino-coat",
                        "tailored-merino-overcoat",
                        "Tailored Merino Overcoat",
                        outerwear,
                        BigDecimal.valueOf(280.00),
                        "Double-faced Italian merino wool overcoat with a relaxed dropped shoulder, concealed horn button placket, and breathable cupro lining.");
        coat.setImages(List.of(imgCharcoal, imgDetail, imgOatmeal));

        coat.addVariant(new ProductVariant("var-mc-charcoal-s", "S", "Charcoal", "#1f2937", BigDecimal.valueOf(280.00), 8, imgCharcoal));
        coat.addVariant(new ProductVariant("var-mc-charcoal-m", "M", "Charcoal", "#1f2937", BigDecimal.valueOf(280.00), 3, imgCharcoal));
        coat.addVariant(new ProductVariant("var-mc-charcoal-l", "L", "Charcoal", "#1f2937", BigDecimal.valueOf(295.00), 0, imgCharcoal));
        coat.addVariant(new ProductVariant("var-mc-oatmeal-s", "S", "Oatmeal", "#d6cfc2", BigDecimal.valueOf(290.00), 5, imgOatmeal));
        coat.addVariant(new ProductVariant("var-mc-oatmeal-m", "M", "Oatmeal", "#d6cfc2", BigDecimal.valueOf(290.00), 2, imgOatmeal));
        coat.addVariant(new ProductVariant("var-mc-oatmeal-l", "L", "Oatmeal", "#d6cfc2", BigDecimal.valueOf(305.00), 6, imgOatmeal));

        coat.addReview(new Review("rev-1", "Maya Lin", 5, "2026-11-18", "Immaculate drape and warmth", "The double-faced wool feels substantial without being heavy.", true));
        coat.addReview(new Review("rev-2", "Daniel Park", 4, "2026-11-10", "Clean tailoring", "Sleeves are slightly long on me, otherwise effortless.", true));
        coat.addReview(new Review("rev-3", "Elena Rostova", 5, "2026-10-29", "Oatmeal shade is gorgeous", "Pairs with everything in my wardrobe.", true));
        coat.addReview(new Review("rev-4", "Marcus Vance", 5, "2026-10-14", "My go-to winter layer", "Wore it through a week of chilly commutes.", false));

        productRepository.save(coat);
    }

    private void seedStandardProduct(Category category, SeedSpec spec) {
        String imgPrimary = "https://picsum.photos/seed/" + spec.slug() + "-1/800/960";
        String imgSecondary = "https://picsum.photos/seed/" + spec.slug() + "-2/800/960";

        Product product =
                new Product(
                        spec.externalId(),
                        spec.slug(),
                        spec.name(),
                        category,
                        BigDecimal.valueOf(spec.basePrice()),
                        spec.description());
        product.setImages(List.of(imgPrimary, imgSecondary));

        String prefix = spec.externalId().replace("prod-", "var-");
        product.addVariant(
                new ProductVariant(
                        prefix + "-s",
                        "S",
                        spec.colorOne(),
                        spec.colorOneHex(),
                        BigDecimal.valueOf(spec.basePrice()),
                        spec.stock(),
                        imgPrimary));
        product.addVariant(
                new ProductVariant(
                        prefix + "-m",
                        "M",
                        spec.colorOne(),
                        spec.colorOneHex(),
                        BigDecimal.valueOf(spec.basePrice()),
                        Math.max(2, spec.stock() - 2),
                        imgPrimary));
        product.addVariant(
                new ProductVariant(
                        prefix + "-l",
                        "L",
                        spec.colorTwo(),
                        spec.colorTwoHex(),
                        BigDecimal.valueOf(spec.basePrice() + 10.0),
                        Math.max(1, spec.stock() - 3),
                        imgSecondary));

        product.addReview(
                new Review(
                        "rev-" + spec.slug(),
                        "Alex Mercer",
                        5,
                        "2026-11-12",
                        "Exceptional fabric and fit",
                        "Exactly as described with clean finishing throughout.",
                        true));

        productRepository.save(product);
    }

    private record SeedSpec(
            String externalId,
            String slug,
            String name,
            String category,
            double basePrice,
            String description,
            String colorOne,
            String colorOneHex,
            String colorTwo,
            String colorTwoHex,
            int stock) {}
}
